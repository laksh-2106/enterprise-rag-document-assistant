
from backend.rag.chunker import chunk_documents


def test_chunking():

    documents = [{
        "text": "This is a sample sentence. " * 200,
        "metadata": {
            "filename": "sample.txt",
            "file_type": "txt",
            "page": None
        }
    }]

    chunks = chunk_documents(documents)

    assert len(chunks) > 1

    assert all(chunk["text"] for chunk in chunks)

    assert all(chunk["id"] for chunk in chunks)

    assert all(
        chunk["metadata"]["filename"] == "sample.txt"
        for chunk in chunks
    )

    assert all(
        len(chunk["text"]) <= 1000
        for chunk in chunks
    )

    print("\nTotal chunks:", len(chunks))

    print("\nFirst chunk:")
    print(chunks[0]["text"])

    print("\nFirst chunk metadata:")
    print(chunks[0]["metadata"])


def test_empty_documents():

    result = chunk_documents([])

    assert result == []

    print("\nEmpty document validation working!")
