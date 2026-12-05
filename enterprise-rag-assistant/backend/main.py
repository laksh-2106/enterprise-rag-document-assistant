
from fastapi import FastAPI
from fastapi.middleware.cors import CORSMiddleware

from backend.api import health, chat, upload

app = FastAPI(
    title="Enterprise AI Knowledge Base",
    description="RAG-powered Document Assistant API",
    version="1.0.0"
)

# CORS Configuration
app.add_middleware(
    CORSMiddleware,
    allow_origins=[
        "http://localhost:5173",
        "http://127.0.0.1:5173",
    ],
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"],
)

# Health API
app.include_router(
    health.router,
    prefix="/api",
    tags=["Health"]
)

# Chat API
app.include_router(
    chat.router,
    prefix="/api",
    tags=["Chat"]
)

# Document Upload API
app.include_router(
    upload.router,
    prefix="/api",
    tags=["Documents"]
)

@app.get("/")
def home():
    return {
        "message": "Welcome to Enterprise RAG Assistant",
        "status": "running"
    }
