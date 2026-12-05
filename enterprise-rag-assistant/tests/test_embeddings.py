
from backend.rag.embeddings import (
    generate_embeddings,
    generate_single_embedding,
    get_embedding_dimension
)

def test_single_embedding():

    text = "Employees receive annual leave."

    vector = generate_single_embedding(text)

    assert len(vector) == 384

    assert all(isinstance(value, float) for value in vector)

    print("\nVector dimensions:", len(vector))

def test_multiple_embeddings():

    texts = [
        "Employees receive annual leave.",
        "Cloud computing provides scalable resources."
    ]

    vectors = generate_embeddings(texts)

    assert len(vectors) == 2

    assert all(len(vector) == 384 for vector in vectors)

    print("\nGenerated vectors:", len(vectors))

def test_embedding_dimension():

    dimension = get_embedding_dimension()

    assert dimension == 384

    print("\nEmbedding dimension:", dimension)