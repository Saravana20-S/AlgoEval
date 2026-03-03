import cv2
import numpy as np
import pytesseract

class FlowchartVision:
    @staticmethod
    def detect_shapes_and_text(image_bytes):
       
        nparr = np.frombuffer(image_bytes, np.uint8)
        img = cv2.imdecode(nparr, cv2.IMREAD_COLOR)
        
      
        gray = cv2.cvtColor(img, cv2.COLOR_BGR2GRAY)
        blurred = cv2.GaussianBlur(gray, (5, 5), 0)
        edged = cv2.Canny(blurred, 50, 150)

    
        contours, _ = cv2.findContours(edged.copy(), cv2.RETR_EXTERNAL, cv2.CHAIN_APPROX_SIMPLE)
        
        extracted_logic = []

        for cnt in contours:
           
            peri = cv2.arcLength(cnt, True)
            approx = cv2.approxPolyDP(cnt, 0.04 * peri, True)
            
            x, y, w, h = cv2.boundingRect(approx)
            roi = gray[y:y+h, x:x+w] 

          
            shape_type = "UNKNOWN"
            num_vertices = len(approx)

            if num_vertices == 4:
                aspect_ratio = float(w) / h
                shape_type = "PROCESS" if aspect_ratio > 1.2 else "START/END"
            elif num_vertices > 4:
                shape_type = "DECISION" 

            text = pytesseract.image_to_string(roi, config='--psm 6').strip()
            
            if text:
                extracted_logic.append({
                    "type": shape_type,
                    "text": text,
                    "box": [x, y, w, h]
                })

        return extracted_logic