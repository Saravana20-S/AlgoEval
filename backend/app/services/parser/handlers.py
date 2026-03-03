



import fitz  # PyMuPDF
from docx import Document
from pptx import Presentation # Added for PowerPoint support
import io

class DocumentHandlers:
    @staticmethod
    def extract_text_from_pdf(content: bytes) -> str:
        """Extracts text from each page of a PDF."""
        text = ""
        try:
            with fitz.open(stream=content, filetype="pdf") as doc:
                for page in doc:
                    text += page.get_text()
            return text
        except Exception as e:
            return f"[PDF Extraction Error]: {str(e)}"

    @staticmethod
    def extract_text_from_docx(content: bytes) -> str:
        """Extracts text from paragraphs in a .docx file."""
        try:
            doc = Document(io.BytesIO(content))
            return "\n".join([para.text for para in doc.paragraphs])
        except Exception as e:
            return f"[DOCX Extraction Error]: {str(e)}"

    @staticmethod
    def extract_text_from_pptx(content: bytes) -> str:
        """
        NEW: Extracts text from all shapes/slides in a .pptx file.
        Requires: pip install python-pptx
        """
        try:
            prs = Presentation(io.BytesIO(content))
            text_runs = []
            for slide in prs.slides:
                for shape in slide.shapes:
                    if hasattr(shape, "text"):
                        text_runs.append(shape.text)
            return "\n".join(text_runs)
        except Exception as e:
            return f"[PPTX Extraction Error]: {str(e)}"

    @staticmethod
    def extract_text_from_bytes(content: bytes) -> str:
        """
        NEW: Fallback for .txt or .octet-stream files.
        Attempts to decode raw bytes into readable text.
        """
        try:
            return content.decode("utf-8")
        except UnicodeDecodeError:
            return content.decode("latin-1", errors="ignore")