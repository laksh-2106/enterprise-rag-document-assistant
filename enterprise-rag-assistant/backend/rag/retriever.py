
from backend.rag.vector_store import search_similar


def retrieve_context(
    query: str,
    top_k: int = 5
) -> list:
    """
    Retrieve the most relevant document chunks
    from ChromaDB for a user question.
    """

    if not query.strip():
        raise ValueError("Query cannot be empty")

    results = search_similar(
        query=query,
        top_k=top_k
    )

    retrieved_context = []

    for result in results:

        retrieved_context.append({
            "text": result["text"],
            "filename": result["metadata"].get("filename", "Unknown"),
            "page": result["metadata"].get("page"),
            "chunk_index": result["metadata"].get("chunk_index"),
            "distance": result["distance"]
        })

    return retrieved_context
