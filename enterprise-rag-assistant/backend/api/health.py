from fastapi import APIRouter

router = APIRouter()


@router.get("/health")
def health_check():

    return {
        "status": "healthy",
        "message": "Enterprise RAG Assistant Backend is running"
    }