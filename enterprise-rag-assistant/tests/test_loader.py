
from pathlib import Path
from tempfile import TemporaryDirectory

from backend.rag.loader import load_document


def test_txt_loader():

    with TemporaryDirectory() as temp_dir:

        file_path = Path(temp_dir) / "sample.txt"

        file_path.write_text(
            "This is a sample document for RAG testing.",
            encoding="utf-8"
        )

        result = load_document(str(file_path))

        assert len(result) == 1

        assert "sample document" in result[0]["text"]

        assert result[0]["metadata"]["filename"] == "sample.txt"

        assert result[0]["metadata"]["file_type"] == "txt"

        print("\nExtracted text:", result[0]["text"])
        print("Metadata:", result[0]["metadata"])


def test_unsupported_file():

    with TemporaryDirectory() as temp_dir:

        file_path = Path(temp_dir) / "sample.xlsx"
        file_path.touch()

        try:
            load_document(str(file_path))
            assert False, "Expected ValueError"

        except ValueError:
            print("\nUnsupported file validation working!")


def test_missing_file():

    try:
        load_document("missing_document.pdf")
        assert False, "Expected FileNotFoundError"

    except FileNotFoundError:
        print("\nMissing file validation working!")
