from fastapi import APIRouter
from app.api.v1.endpoints import (
    users, upload, history, lms, 
    challenges, rubrics, auth, evaluator, 
    submissions, admin  
)

api_router = APIRouter()


api_router.include_router(auth.router, prefix="/auth", tags=["Identity"])
api_router.include_router(users.router, prefix="/users", tags=["Users"])



api_router.include_router(admin.router, prefix="/admin", tags=["Root Authority"])


api_router.include_router(rubrics.router, prefix="/rubrics", tags=["Rubric Architect"])
api_router.include_router(challenges.router, prefix="/challenges", tags=["Terminal Bank"])


api_router.include_router(upload.router, prefix="/upload", tags=["Upload"])
api_router.include_router(history.router, prefix="/history", tags=["History"])

api_router.include_router(submissions.router, prefix="/submissions", tags=["Submissions"])
api_router.include_router(evaluator.router, prefix="/evaluator", tags=["Evaluator Suite"])


api_router.include_router(lms.router, prefix="/lms", tags=["LMS"])


