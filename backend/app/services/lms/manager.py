import httpx
import logging

logger = logging.getLogger("uvicorn.error")

class LMSManager:
    @staticmethod
    async def send_grade(callback_url: str, score: float, lms_user_id: str) -> bool:
        """
        Sends the calculated score back to the LMS.
        """
        if not callback_url:
            logger.info(f"No callback URL provided. Score for {lms_user_id} logged: {score}")
            return True

        payload = {
            "lms_user_id": lms_user_id,
            "grade": score,
            "provider": "AlgoEval-AI"
        }

        try:
            async with httpx.AsyncClient() as client:
                response = await client.post(callback_url, json=payload, timeout=10.0)
                return response.status_code == 200
        except Exception as e:
            logger.error(f"LMS Callback Failed: {e}")
            return False