


import re
from typing import List, Dict, Any

class LogicNormalizer:
    @staticmethod
    def normalize_text(raw_text: str) -> Dict[str, Any]:
        """
        Converts raw text/pseudocode into a Unified Logic Representation (ULR).
        Step 3: Bridges labeled Vision output into a Mathematical Graph.
        """
        # Split by lines and remove empty ones
        lines = [line.strip() for line in raw_text.split('\n') if line.strip()]
        nodes = []
        connections = []
        
        # EXPANDED PATTERNS: Supports Step 2 Vision Labels + Common OCR errors
        PATTERNS = {
            "START": r"\[START/END/OVAL\]|START|BEGIN|COMMENCE|ST4RT|INIT",
            "END": r"STOP|FINISH|TERMINATE|EXIT|HALT|\[END\]", 
            "DECISION": r"\[DECISION/DIAMOND\]|IF|ELSE|ELIF|WHILE|FOR|CASE|SWITCH|UNTIL|DO",
            "IO": r"READ|INPUT|GET|PRINT|OUTPUT|DISPLAY|WRITE|SHOW|PROMPT",
            "FUNCTION": r"FUNCTION|PROCEDURE|METHOD|CALL|RETURN|DEF",
            "DATA_STRUCT": r"ARRAY|LIST|MAP|SET|STACK|QUEUE|STRUCT",
            "PROCESS": r"\[BLOCK\]|\[PROCESS/TEXT\]|SET|CALCULATE|COMPUTE"
        }

        for index, line in enumerate(lines):
            clean_line = line.upper()
            node_type = "PROCESS" # Default fallback

            # 1. Identify Node Types using Regex
            for t_name, pattern in PATTERNS.items():
                if re.search(pattern, clean_line):
                    node_type = t_name
                    break

            # 2. Cleanup: If the vision service labeled it [END], override any other match
            if "[START/END/OVAL]" in clean_line and "END" in clean_line:
                node_type = "END"
            elif "[START/END/OVAL]" in clean_line and "START" in clean_line:
                node_type = "START"

            # Deduplication Logic: Ensure only the first START is flagged as entry
            if node_type == "START" and any(n["type"] == "START" for n in nodes):
                node_type = "PROCESS"

            # Create the Node
            nodes.append({
                "id": str(index), # String IDs are better for NetworkX
                "type": node_type,
                "raw_text": line.split("]:")[-1].strip() if "]:" in line else line,
                "step_number": len(nodes) + 1,
                "confidence_score": 1.0 
            })

            # 3. Step 3 Logic: Sequential Edge Creation
            # Connect current node to the previous one to form the 'Linear Path'
            if len(nodes) > 1:
                connections.append({
                    "from": nodes[-2]["id"], 
                    "to": nodes[-1]["id"],
                    "label": "next"
                })

        # 4. Final ULR Construction for Step 3 Evaluation
        return {
            "ulr_version": "1.2",
            "total_steps": len(nodes),
            "logic_map": {
                "nodes": nodes,
                "edges": connections
            },
            "metadata": {
                "has_start": any(n["type"] == "START" for n in nodes),
                "has_end": any(n["type"] == "END" for n in nodes),
                "complexity_score": len(nodes) * 1.5,
                "types_found": list(set(n["type"] for n in nodes))
            }
        }