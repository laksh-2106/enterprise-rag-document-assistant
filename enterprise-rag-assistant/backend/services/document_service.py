
from pathlib import Path

from backend.rag.loader import load_document
from backend.rag.chunker import chunk_documents
from backend.rag.vector_store import (
    add_chunks,
    list_documents,
    get_document,
    delete_document,
)


def process_document(file_path: str, upload_id: str = None) -> dict:
    """
    Process an uploaded document:
    1. Extract text.
    2. Add document metadata.
    3. Split text into chunks.
    4. Generate embeddings and store chunks.
    """

    path = Path(file_path)

    # Step 1: Extract document text
    documents = load_document(str(path))

    if not documents:
        raise ValueError("No readable text found in the document.")

    # Step 2: Add metadata BEFORE chunking.
    # This ensures upload_id is included in each chunk ID.
    for document in documents:
        metadata = document.setdefault("metadata", {})

        metadata["filename"] = path.name
        metadata["file_path"] = str(path)

        if upload_id:
            metadata["upload_id"] = upload_id

    # Step 3: Split extracted text into chunks
    chunks = chunk_documents(documents)

    if not chunks:
        raise ValueError(
            "Document could not be converted into chunks."
        )

    # Step 4: Store chunks in ChromaDB
    stored_count = add_chunks(chunks)

    return {
        "filename": path.name,
        "upload_id": upload_id,
        "pages_or_sections": len(documents),
        "chunks_created": len(chunks),
        "chunks_stored": stored_count,
        "status": "success"
    }


def get_all_documents() -> list:
    """
    Return all uploaded documents from ChromaDB.
    """

    return list_documents()


def get_document_details(document_id: str):
    """
    Return details of one document using its document ID.
    """

    return get_document(document_id)


def remove_document(document_id: str) -> int:
    """
    Delete a document and its chunks from ChromaDB.
    """

    return delete_document(document_id)
