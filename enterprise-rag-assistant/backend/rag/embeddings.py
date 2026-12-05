
from sentence_transformers import SentenceTransformer

# Free local embedding model
MODEL_NAME = "sentence-transformers/all-MiniLM-L6-v2"

# Model will load only when first required
_model = None

def get_embedding_model():
    """
    Load the embedding model once and reuse it.
    """

    global _model

    if _model is None:

        print("Loading embedding model...")

        _model = SentenceTransformer(MODEL_NAME)

        print("Embedding model loaded successfully!")

    return _model

def generate_embeddings(texts: list[str]) -> list[list[float]]:
    """
    Convert a list of text strings into numerical vectors.
    """

    if not texts:
        return []

    model = get_embedding_model()

    embeddings = model.encode(
        texts,
        normalize_embeddings=True,
        show_progress_bar=False
    )

    return embeddings.tolist()

def generate_single_embedding(text: str) -> list[float]:
    """
    Generate an embedding for one text.
    """

    if not text.strip():
        raise ValueError("Text cannot be empty")

    result = generate_embeddings([text])

    return result[0]

def get_embedding_dimension() -> int:
    """
    Return the embedding vector dimensions.
    """

    model = get_embedding_model()

    return model.get_sentence_embedding_dimension()