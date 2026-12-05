
from backend.rag.retriever import retrieve_context
from backend.rag.generator import generate_rag_answer


def answer_question(
    question: str,
    top_k: int = 5
) -> dict:
    """
    Complete RAG pipeline:
    1. Retrieve relevant chunks.
    2. Generate an answer using Gemini.
    3. Return answer with source information.
    """

    if not question.strip():
        raise ValueError("Question cannot be empty")

    # Step 1: Retrieve relevant context
    context = retrieve_context(
        query=question,
        top_k=top_k
    )

    # Step 2: Generate grounded answer
    answer = generate_rag_answer(
        question=question,
        retrieved_context=context
    )

    # Step 3: Prepare source citations
    sources = []
    seen_sources = set()

    for item in context:

        filename = item["filename"]
        page = item["page"]

        source_key = (filename, page)

        if source_key in seen_sources:
            continue

        seen_sources.add(source_key)

        sources.append({
            "filename": filename,
            "page": page,
            "distance": item["distance"]
        })

    return {
        "answer": answer,
        "sources": sources,
        "retrieved_chunks": len(context)
    }
