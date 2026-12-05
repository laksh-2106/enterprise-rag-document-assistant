
from pathlib import Path

import chromadb

from backend.rag.embeddings import (
    generate_embeddings,
    generate_single_embedding
)


# --------------------------------------------------
# 1. CHROMADB CONFIGURATION
# --------------------------------------------------

BASE_DIR = Path(__file__).resolve().parents[2]

DB_PATH = BASE_DIR / "data" / "chroma_db"

DB_PATH.mkdir(parents=True, exist_ok=True)

client = chromadb.PersistentClient(
    path=str(DB_PATH)
)

collection = client.get_or_create_collection(
    name="enterprise_documents",
    metadata={
        "hnsw:space": "cosine"
    }
)


# --------------------------------------------------
# 2. ADD DOCUMENT CHUNKS
# --------------------------------------------------

def add_chunks(chunks: list) -> int:
    """
    Generate embeddings and store document chunks in ChromaDB.
    """

    if not chunks:
        return 0

    texts = [
        chunk["text"]
        for chunk in chunks
    ]

    ids = [
        chunk["id"]
        for chunk in chunks
    ]

    embeddings = generate_embeddings(texts)

    metadatas = []

    for chunk in chunks:

        metadata = chunk.get("metadata", {})

        clean_metadata = {
            key: value
            for key, value in metadata.items()
            if value is not None
            and isinstance(value, (str, int, float, bool))
        }

        metadatas.append(clean_metadata)

    collection.upsert(
        ids=ids,
        documents=texts,
        embeddings=embeddings,
        metadatas=metadatas
    )

    return len(chunks)


# --------------------------------------------------
# 3. SEMANTIC SEARCH
# --------------------------------------------------

def search_similar(
    query: str,
    top_k: int = 5
) -> list:
    """
    Search for semantically similar document chunks.
    """

    if not query.strip():
        raise ValueError("Search query cannot be empty")

    if top_k < 1:
        raise ValueError("top_k must be at least 1")

    total_documents = collection.count()

    if total_documents == 0:
        return []

    query_embedding = generate_single_embedding(query)

    results = collection.query(
        query_embeddings=[query_embedding],
        n_results=min(top_k, total_documents),
        include=[
            "documents",
            "metadatas",
            "distances"
        ]
    )

    matches = []

    result_ids = results["ids"][0]
    result_documents = results["documents"][0]
    result_metadatas = results["metadatas"][0]
    result_distances = results["distances"][0]

    for index, document in enumerate(result_documents):

        matches.append({
            "id": result_ids[index],
            "text": document,
            "metadata": result_metadatas[index] or {},
            "distance": result_distances[index]
        })

    return matches


# --------------------------------------------------
# 4. LIST ALL DOCUMENTS
# --------------------------------------------------

def list_documents() -> list:
    """
    Return documents grouped by upload_id.

    Older documents without upload_id are grouped
    using their filename.
    """

    results = collection.get(
        include=["metadatas"]
    )

    grouped_documents = {}

    for index, chunk_id in enumerate(results["ids"]):

        metadata = results["metadatas"][index] or {}

        filename = metadata.get("filename", "unknown")
        upload_id = metadata.get("upload_id")

        if upload_id:
            document_id = str(upload_id)
        else:
            document_id = f"legacy:{filename}"

        if document_id not in grouped_documents:

            grouped_documents[document_id] = {
                "document_id": document_id,
                "upload_id": upload_id,
                "filename": filename,
                "file_path": metadata.get("file_path"),
                "chunks": 0,
                "pages": set()
            }

        document = grouped_documents[document_id]

        document["chunks"] += 1

        page = metadata.get("page")

        if page is not None:
            document["pages"].add(str(page))

    documents = []

    for document in grouped_documents.values():

        document["pages"] = sorted(document["pages"])

        document["total_pages"] = len(document["pages"])

        documents.append(document)

    return sorted(
        documents,
        key=lambda item: item["filename"].lower()
    )


# --------------------------------------------------
# 5. GET ONE DOCUMENT
# --------------------------------------------------

def get_document(document_id: str):
    """
    Get details of a document using upload_id.

    Legacy documents can be retrieved using:
    legacy:filename.pdf
    """

    if not document_id or not document_id.strip():
        raise ValueError("Document ID cannot be empty")

    if document_id.startswith("legacy:"):

        filename = document_id[len("legacy:"):]

        results = collection.get(
            where={"filename": filename},
            include=["metadatas"]
        )

    else:

        results = collection.get(
            where={"upload_id": document_id},
            include=["metadatas"]
        )

    if not results["ids"]:
        return None

    metadatas = results["metadatas"] or []

    first_metadata = metadatas[0] if metadatas else {}

    pages = {
        str(metadata["page"])
        for metadata in metadatas
        if metadata and metadata.get("page") is not None
    }

    return {
        "document_id": document_id,
        "upload_id": first_metadata.get("upload_id"),
        "filename": first_metadata.get("filename", "unknown"),
        "file_path": first_metadata.get("file_path"),
        "chunks": len(results["ids"]),
        "pages": sorted(pages),
        "total_pages": len(pages)
    }


# --------------------------------------------------
# 6. DELETE DOCUMENT
# --------------------------------------------------

def delete_document(document_id: str) -> int:
    """
    Delete all chunks belonging to one document.

    New documents are deleted using upload_id.
    Legacy documents are deleted using filename.
    """

    if not document_id or not document_id.strip():
        raise ValueError("Document ID cannot be empty")

    if document_id.startswith("legacy:"):

        filename = document_id[len("legacy:"):]

        existing = collection.get(
            where={"filename": filename},
            include=[]
        )

    else:

        existing = collection.get(
            where={"upload_id": document_id},
            include=[]
        )

    ids = existing["ids"]

    if ids:
        collection.delete(ids=ids)

    return len(ids)


# --------------------------------------------------
# 7. COLLECTION STATISTICS
# --------------------------------------------------

def get_collection_count() -> int:
    """
    Return total number of stored chunks.
    """

    return collection.count()


def get_document_count() -> int:
    """
    Return total number of unique documents.
    """

    return len(list_documents())
