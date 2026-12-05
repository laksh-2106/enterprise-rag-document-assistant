
import hashlib

from langchain_text_splitters import RecursiveCharacterTextSplitter


# Chunking configuration
CHUNK_SIZE = 1000
CHUNK_OVERLAP = 200


def chunk_documents(documents: list) -> list:
    """
    Split extracted documents into smaller overlapping chunks.
    Preserve original metadata and generate unique chunk IDs.
    """

    if not documents:
        return []

    splitter = RecursiveCharacterTextSplitter(
        chunk_size=CHUNK_SIZE,
        chunk_overlap=CHUNK_OVERLAP,
        separators=["\n\n", "\n", ". ", " ", ""],
        length_function=len
    )

    all_chunks = []

    for document in documents:

        text = document.get("text", "").strip()
        metadata = document.get("metadata", {})

        if not text:
            continue

        text_chunks = splitter.split_text(text)

        for index, chunk_text in enumerate(text_chunks):

            upload_id = metadata.get("upload_id", "legacy")

            chunk_id = hashlib.sha256(
                (
                    str(upload_id)
                    + str(metadata.get("filename", "unknown"))
                    + str(metadata.get("page", "none"))
                    + str(index)
                    + chunk_text
                ).encode("utf-8")
            ).hexdigest()

            chunk = {
                "id": chunk_id,
                "text": chunk_text,
                "metadata": {
                    **metadata,
                    "chunk_index": index,
                    "chunk_size": len(chunk_text)
                }
            }

            all_chunks.append(chunk)

    return all_chunks
