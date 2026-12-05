
from pathlib import Path

import pymupdf
from docx import Document


def load_pdf(file_path: str) -> list:
    """
    Extract text from every PDF page.
    Preserve page numbers and document metadata.
    """

    documents = []

    path = Path(file_path)

    with pymupdf.open(path) as pdf:

        for page_number, page in enumerate(pdf, start=1):

            text = page.get_text("text").strip()

            if not text:
                continue

            documents.append({
                "text": text,
                "metadata": {
                    "filename": path.name,
                    "file_type": "pdf",
                    "page": page_number
                }
            })

    return documents


def load_docx(file_path: str) -> list:
    """
    Extract paragraphs and tables from DOCX documents.
    """

    path = Path(file_path)
    doc = Document(path)

    content = []

    # Extract paragraphs
    for paragraph in doc.paragraphs:

        text = paragraph.text.strip()

        if text:
            content.append(text)

    # Extract tables
    for table in doc.tables:

        for row in table.rows:

            row_text = " | ".join(
                cell.text.strip() for cell in row.cells
            )

            if row_text.strip():
                content.append(row_text)

    full_text = "\n".join(content).strip()

    if not full_text:
        return []

    return [{
        "text": full_text,
        "metadata": {
            "filename": path.name,
            "file_type": "docx",
            "page": None
        }
    }]


def load_txt(file_path: str) -> list:
    """
    Extract text from TXT documents.
    """

    path = Path(file_path)

    text = path.read_text(
        encoding="utf-8-sig"
    ).strip()

    if not text:
        return []

    return [{
        "text": text,
        "metadata": {
            "filename": path.name,
            "file_type": "txt",
            "page": None
        }
    }]


def load_document(file_path: str) -> list:
    """
    Automatically identify and load supported documents.
    """

    path = Path(file_path)

    if not path.exists():
        raise FileNotFoundError(
            f"Document not found: {path}"
        )

    if not path.is_file():
        raise ValueError("Provided path is not a file")

    extension = path.suffix.lower()

    if extension == ".pdf":
        return load_pdf(str(path))

    elif extension == ".docx":
        return load_docx(str(path))

    elif extension == ".txt":
        return load_txt(str(path))

    else:
        raise ValueError(
            f"Unsupported file format: {extension}"
        )
