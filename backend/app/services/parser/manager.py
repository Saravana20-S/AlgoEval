import io
import cv2
import numpy as np
import pytesseract
import os
from PIL import Image
from fastapi import UploadFile
from app.services.parser.handlers import DocumentHandlers

# --- WINDOWS TESSERACT CONFIGURATION ---
TESSERACT_PATH = r'C:\Program Files\Tesseract-OCR\tesseract.exe'
if os.path.exists(TESSERACT_PATH):
    pytesseract.pytesseract.tesseract_cmd = TESSERACT_PATH

class ParserManager:
    @staticmethod
    async def process_file(file: UploadFile, mime_type: str) -> str:
        """Entry point for immediate FastAPI uploads"""
        content = await file.read()
        return await ParserManager.process_file_content(content, mime_type)

    @staticmethod
    async def process_file_content(content: bytes, mime_type: str) -> str:
        """
        Comprehensive logic for all supported file formats.
        Step 2: Hybrid Vision Logic implemented for Image formats.
        """
        extracted_text = ""
        
        try:
            # 1. Handle Document Formats
            if mime_type == "application/pdf":
                extracted_text = DocumentHandlers.extract_text_from_pdf(content)
                
            elif "wordprocessingml" in mime_type:
                extracted_text = DocumentHandlers.extract_text_from_docx(content)

            elif "presentationml" in mime_type:
                extracted_text = DocumentHandlers.extract_text_from_pptx(content)
                
            # 2. Handle Image Formats (Step 2: Hybrid Vision Parser)
            elif "image" in mime_type or mime_type == "application/octet-stream":
                try:
                    nparr = np.frombuffer(content, np.uint8)
                    img = cv2.imdecode(nparr, cv2.IMREAD_COLOR)

                    if img is not None:
                        # --- STEP 2a: SHAPE DETECTION ---
                        gray = cv2.cvtColor(img, cv2.COLOR_BGR2GRAY)
                        # Use Bilateral Filter to keep edges sharp while removing noise
                        blurred = cv2.bilateralFilter(gray, 9, 75, 75)
                        edged = cv2.Canny(blurred, 50, 150)
                        
                        contours, _ = cv2.findContours(edged.copy(), cv2.RETR_EXTERNAL, cv2.CHAIN_APPROX_SIMPLE)
                        
                        logic_chunks = []
                        
                        for cnt in contours:
                            peri = cv2.arcLength(cnt, True)
                            approx = cv2.approxPolyDP(cnt, 0.02 * peri, True)
                            
                            # Get coordinates for cropping
                            x, y, w, h = cv2.boundingRect(approx)
                            
                            # Filter out very small noise
                            if w < 30 or h < 30: continue
                            
                            roi = gray[y:y+h, x:x+w]
                            
                            # Identify Shape Type based on Vertices
                            vertices = len(approx)
                            shape_type = "PROCESS/TEXT"
                            
                            if vertices == 4:
                                aspect_ratio = float(w) / h
                                # Diamonds often appear as 4 vertices but with different angles
                                # For now, we distinguish basic process blocks
                                shape_type = "BLOCK"
                            elif 4 < vertices <= 8:
                                shape_type = "DECISION/DIAMOND"
                            else:
                                shape_type = "START/END/OVAL"

                            # --- STEP 2b: TARGETED OCR ---
                            # Upscale the ROI for better OCR accuracy
                            roi_scaled = cv2.resize(roi, None, fx=2, fy=2, interpolation=cv2.INTER_CUBIC)
                            chunk_text = pytesseract.image_to_string(roi_scaled, config='--psm 6').strip()
                            
                            if chunk_text:
                                logic_chunks.append(f"[{shape_type}]: {chunk_text}")

                        # If contours found nothing, fallback to full page OCR
                        if not logic_chunks:
                            custom_config = r'--oem 3 --psm 11'
                            extracted_text = pytesseract.image_to_string(gray, config=custom_config)
                        else:
                            extracted_text = "\n".join(logic_chunks)
                    else:
                        extracted_text = content.decode("utf-8", errors="ignore")
                except Exception as img_err:
                    print(f"Vision Error: {img_err}")
                    extracted_text = content.decode("utf-8", errors="ignore")
            
            # 3. Handle Plain Text or Fallbacks
            elif "text/plain" in mime_type:
                extracted_text = content.decode("utf-8")
            
            else:
                try:
                    extracted_text = content.decode("utf-8")
                except UnicodeDecodeError:
                    extracted_text = content.decode("latin-1", errors="ignore")

            return extracted_text.strip()
            
        except Exception as e:
            print(f"DEBUG [ParserManager]: {str(e)}")
            raise Exception(f"Parser error for {mime_type}: {str(e)}")


