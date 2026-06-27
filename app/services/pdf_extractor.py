import pdfplumber
import io
import logging

logger = logging.getLogger("app")

class PDFExtractorService:
    @staticmethod
    def extract_text_from_bytes(file_bytes: bytes) -> str:
        """
        Extracts clean, structured text from PDF file bytes.
        Handles formatting and eliminates redundant whitespaces.
        """
        logger.info("Initializing PDF text extraction with pdfplumber...")
        try:
            extracted_pages = []
            # Wrap bytes in a BytesIO stream
            with pdfplumber.open(io.BytesIO(file_bytes)) as pdf:
                for idx, page in enumerate(pdf.pages):
                    page_text = page.extract_text()
                    if page_text:
                        extracted_pages.append(page_text)
                    else:
                        logger.warning(f"No text extracted on page {idx + 1}. Page might be empty or image-only.")
            
            # Combine all pages
            full_text = "\n\n".join(extracted_pages)
            
            # Clean up double whitespaces or layout alignment issues
            clean_text = "\n".join(
                [line.strip() for line in full_text.split("\n") if line.strip()]
            )
            
            logger.info("Successfully extracted and cleaned resume text.")
            return clean_text
            
        except Exception as e:
            logger.error(f"Error extracting PDF text: {str(e)}")
            raise ValueError(f"Failed to parse PDF document: {str(e)}")
