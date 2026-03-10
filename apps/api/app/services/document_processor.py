"""LegalMind India — Document Processor.

Extracts text from PDF, DOCX, and scanned documents using Tesseract / PyMuPDF.
"""

import io
import structlog
from pathlib import Path

logger = structlog.get_logger(__name__)


class DocumentProcessor:
    """Extract raw text from uploaded documents."""

    # ── PDF ───────────────────────────────────────────────
    @staticmethod
    async def extract_text_pdf(content: bytes) -> str:
        """Extract text from a PDF using PyMuPDF."""
        try:
            import fitz  # PyMuPDF

            doc = fitz.open(stream=content, filetype="pdf")
            pages: list[str] = []
            for page in doc:
                text = page.get_text("text")
                if text.strip():
                    pages.append(text)
                else:
                    # Fallback: OCR the page image
                    pix = page.get_pixmap(dpi=300)
                    img_bytes = pix.tobytes("png")
                    ocr_text = await DocumentProcessor._ocr_image(img_bytes)
                    if ocr_text.strip():
                        pages.append(ocr_text)
            doc.close()
            return "\n\n".join(pages)
        except Exception as exc:
            logger.error("pdf_extraction_failed", error=str(exc))
            raise

    # ── DOCX ──────────────────────────────────────────────
    @staticmethod
    async def extract_text_docx(content: bytes) -> str:
        """Extract text from a DOCX file."""
        try:
            from docx import Document

            doc = Document(io.BytesIO(content))
            paragraphs = [p.text for p in doc.paragraphs if p.text.strip()]
            return "\n\n".join(paragraphs)
        except Exception as exc:
            logger.error("docx_extraction_failed", error=str(exc))
            raise

    # ── Plain Text ────────────────────────────────────────
    @staticmethod
    async def extract_text_plain(content: bytes) -> str:
        """Decode plain text (UTF-8 fallback to Latin-1)."""
        try:
            return content.decode("utf-8")
        except UnicodeDecodeError:
            return content.decode("latin-1")

    # ── OCR ───────────────────────────────────────────────
    @staticmethod
    async def _ocr_image(image_bytes: bytes) -> str:
        """OCR an image using Tesseract (supports English + Hindi)."""
        try:
            import pytesseract
            from PIL import Image

            img = Image.open(io.BytesIO(image_bytes))
            text = pytesseract.image_to_string(img, lang="eng+hin")
            return text
        except Exception as exc:
            logger.warning("ocr_failed", error=str(exc))
            return ""

    # ── Router ────────────────────────────────────────────
    @classmethod
    async def extract_text(cls, content: bytes, mime_type: str) -> str:
        """Route to the correct extractor based on MIME type."""
        extractors = {
            "application/pdf": cls.extract_text_pdf,
            "application/vnd.openxmlformats-officedocument.wordprocessingml.document": cls.extract_text_docx,
            "application/msword": cls.extract_text_docx,  # best-effort for .doc
            "text/plain": cls.extract_text_plain,
        }
        extractor = extractors.get(mime_type)
        if extractor is None:
            raise ValueError(f"Unsupported MIME type: {mime_type}")

        text = await extractor(content)
        if not text.strip():
            logger.warning("empty_extraction", mime_type=mime_type)
        return text
