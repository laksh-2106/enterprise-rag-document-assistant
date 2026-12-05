
from backend.rag.vector_store import (
    add_chunks,
    search_similar,
    delete_document,
    get_collection_count
)

def test_vector_database():

    filename = "rag_test_document.txt"

    sample_chunks = [
        {
            "id": "rag-test-001",
            "text": "Employees receive 20 days of annual leave.",
            "metadata": {
                "filename": filename,
                "file_type": "txt",
                "page": None,
                "chunk_index": 0
            }
        },
        {
            "id": "rag-test-002",
            "text": "Cloud computing provides scalable infrastructure.",
            "metadata": {
                "filename": filename,
                "file_type": "txt",
                "page": None,
                "chunk_index": 1
            }
        }
    ]

    # Remove old test records if they exist
    delete_document(filename)

    # Insert chunks
    inserted = add_chunks(sample_chunks)

    assert inserted == 2

    assert get_collection_count() >= 2

    # Semantic search
    results = search_similar(
        "How much annual leave do employees get?",
        top_k=2
    )

    assert len(results) > 0

    assert filename == results[0]["metadata"]["filename"]

    assert "annual leave" in results[0]["text"]

    print("\nSearch result:")
    print(results[0])

    # Clean up test records
    deleted = delete_document(filename)

    assert deleted == 2

    print("\nInserted:", inserted)
    print("Deleted:", deleted)
    print("Vector database test successful!")