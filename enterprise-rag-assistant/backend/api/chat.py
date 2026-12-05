
from fastapi import APIRouter, HTTPException
from pydantic import BaseModel, Field

from backend.rag.pipeline import answer_question


router = APIRouter()


class ChatRequest(BaseModel):

    message: str = Field(
        min_length=1,
        max_length=10000
    )

    top_k: int = Field(
        default=5,
        ge=1,
        le=10
    )


class SourceResponse(BaseModel):

    filename: str

    page: int | None = None

    distance: float


class ChatResponse(BaseModel):

    answer: str

    sources: list[SourceResponse]

    retrieved_chunks: int


@router.post("/chat", response_model=ChatResponse)
def chat_with_ai(request: ChatRequest):

    try:

        result = answer_question(
            question=request.message,
            top_k=request.top_k
        )

        return result

    except ValueError as error:

        raise HTTPException(
            status_code=400,
            detail=str(error)
        ) from error

    except Exception as error:

        raise HTTPException(
            status_code=502,
            detail=f"RAG pipeline failed: {str(error)}"
        ) from error
