

import os
import asyncio
import json
import logging
import re
import time
from datetime import datetime
from typing import Dict, Any, List
import google.generativeai as genai
from motor.motor_asyncio import AsyncIOMotorClient # Scalable logging
from dotenv import load_dotenv

logging.basicConfig(level=logging.INFO)
logger = logging.getLogger(__name__)

load_dotenv()

class GeminiFeedbackService:
    def __init__(self, db_client: AsyncIOMotorClient = None):
        self.api_key = os.getenv("GEMINI_API_KEY")
        if not self.api_key:
            raise ValueError("GEMINI_API_KEY not found in environment.")
        
        genai.configure(api_key=self.api_key)
        
        # --- 7-TIER MODEL HIERARCHY (2026 Scalability) ---
        self.model_tiers = [
            'gemini-3-flash-preview',  # Tier 1
            'gemini-2.5-pro',          # Tier 2
            'gemini-2.0-pro-exp',      # Tier 3
            'gemini-2.0-flash',        # Tier 4
            'gemini-1.5-pro',          # Tier 5
            'gemini-1.5-flash',        # Tier 6
            'gemini-1.5-flash-8b'      # Tier 7
        ]
        
        # --- PROMPT VERSIONING REPOSITORY ---
        self.current_version = "v4" 
        self.prompt_repo = {
            "v1": {
                "role": "Basic Code Assistant",
                "goal": "Provide a simple summary of the code.",
                "structure": {
                    "executive_summary": "Simple feedback.",
                    "level_up_roadmap": ["One tip"]
                }
            },
            "v2": {
                "role": "Technical Reviewer",
                "goal": "Review code for complexity and structure.",
                "structure": {
                    "executive_summary": "Technical summary.",
                    "complexity_analysis": "Basic Big O.",
                    "level_up_roadmap": ["Step 1", "Step 2"]
                }
            },
            "v3": {
                "role": "CS Instructor",
                "goal": "Explain errors and provide a learning path.",
                "structure": {
                    "executive_summary": "Educational summary.",
                    "complexity_analysis": "O(n) breakdown.",
                    "rubric_justification": "Why you failed.",
                    "level_up_roadmap": ["Step 1", "Step 2", "Step 3"]
                }
            },
            "v4": {
                "role": "CS Professor & Senior Algorithm Mentor",
                "goal": "Explain WHY rubrics failed and suggest structural improvements.",
                "structure": {
                    "executive_summary": "Two sentences on the logic quality.",
                    "complexity_analysis": "Critique of efficiency based on node flow.",
                    "rubric_justification": "Explain exactly why these failed: {failed_list}",
                    "level_up_roadmap": ["Step 1", "Step 2", "Step 3"],
                    "interactive_challenge": "A high-level 'what-if' question."
                }
            }
        }
        
        self.db = db_client.get_database("algo_eval_db") if db_client else None
        logger.info(f"AI Mentor Service Online | Active Version: {self.current_version}")

    async def _log_interaction(self, tier: str, latency: float, status: str, error: str = None):
        """Requirement: Prompt Logging in ai_logs for scalability metrics."""
        if self.db is not None:
            log_entry = {
                "timestamp": datetime.utcnow(),
                "version": self.current_version,
                "tier": tier,
                "latency_sec": round(latency, 3),
                "status": status,
                "error": error
            }
            asyncio.create_task(self.db.ai_logs.insert_one(log_entry))

    async def generate_feedback(self, raw_text: str, logic_map: Dict, evaluation: Dict) -> Dict[str, Any]:
        """Entry point with 10s Overload Handling."""
        start_time = time.time()
        prompt = self._build_versioned_prompt(raw_text, logic_map, evaluation)

        try:
            return await asyncio.wait_for(
                self._run_failover_loop(prompt, start_time), 
                timeout=10.0
            )
        except asyncio.TimeoutError:
            logger.error(f"10s Timeout exceeded on {self.current_version}. Returning Overload Template.")
            await self._log_interaction("TIMEOUT", 10.0, "OVERLOAD_TRIGGERED")
            return self._get_overload_template()

    def _build_versioned_prompt(self, raw_text: str, logic_map: Dict, evaluation: Dict) -> str:
        """Requirement: Prompt Versioning Logic."""
        config = self.prompt_repo.get(self.current_version, self.prompt_repo["v1"])
        failed = [i['name'] for i in evaluation.get('breakdown', []) if i['status'] == 'FAILED']
        
        # Inject context into the structure string if needed
        structure_str = json.dumps(config['structure'], indent=2)
        if "{failed_list}" in structure_str:
            structure_str = structure_str.replace("{failed_list}", ", ".join(failed))

        return f"""
        Role: {config['role']}
        Goal: {config['goal']}

        [STUDENT CONTEXT]
        Input: {raw_text}
        Judge Score: {evaluation.get('score_summary', {}).get('total', 0)}/25
        Logic Nodes: {len(logic_map.get('nodes', []))}
        Failed Rubrics: {", ".join(failed)}

        [REQUIRED JSON STRUCTURE]
        {structure_str}

        Return ONLY the raw JSON object. No markdown. No prose.
        """

    async def _run_failover_loop(self, prompt: str, start_time: float) -> Dict:
        """Cycles through 7 tiers for reliability."""
        for attempt_idx, model_name in enumerate(self.model_tiers):
            tier_start = time.time()
            try:
                # Check if we have enough time left for another attempt
                if (time.time() - start_time) > 8.5:
                    break

                logger.info(f"Attempting Tier {attempt_idx + 1}: {model_name}")
                model = genai.GenerativeModel(model_name)
                response = await model.generate_content_async(prompt)
                
                if response and response.text:
                    latency = time.time() - tier_start
                    result = json.loads(self._clean_json_string(response.text))
                    
                    await self._log_interaction(model_name, latency, "SUCCESS")
                    return result
                
                raise ValueError("Empty response")

            except Exception as e:
                latency = time.time() - tier_start
                logger.warning(f"Tier {model_name} failed: {str(e)}")
                await self._log_interaction(model_name, latency, "FAILED", str(e))
                
                if attempt_idx < len(self.model_tiers) - 1:
                    await asyncio.sleep(0.3) # Fast retry
        
        return self._get_fallback_json("Logic reasoning engine exhausted all available models.")

    def _clean_json_string(self, text: str) -> str:
        text = re.sub(r'```json\s*|```\s*', '', text)
        return text.strip()

    def _get_overload_template(self) -> Dict:
        """Requirement: 10s Overload Handling Template."""
        return {
            "executive_summary": "Great logic! I'm still analyzing your specific edge cases...",
            "complexity_analysis": "O(n) - Analyzing specific structural branches.",
            "rubric_justification": "The system is currently processing high-density logical paths. Check the rubric breakdown for immediate gaps.",
            "level_up_roadmap": ["Refine node transitions", "Ensure circular logic is handled"],
            "interactive_challenge": "How would your logic change if the input size doubled?"
        }

    def _get_fallback_json(self, msg: str) -> Dict:
        return {
            "executive_summary": "AI Mentor is currently undergoing maintenance.",
            "complexity_analysis": "Analysis Unavailable.",
            "rubric_justification": msg,
            "level_up_roadmap": ["Review Judge's rubric breakdown for improvements."],
            "interactive_challenge": "Please try a new upload in a few minutes."
        }