import os
import cv2
import numpy as np
import logging

logger = logging.getLogger("conceptvision.cv")

# Try to import Ultralytics YOLOv8, set a flag if unavailable
YOLO_AVAILABLE = False
try:
    from ultralytics import YOLO
    YOLO_AVAILABLE = True
except ImportError:
    logger.warning("Ultralytics YOLO package is not installed. Will fall back to OpenCV + Gemini for object detection.")

class CVService:
    def __init__(self):
        self.model = None
        if YOLO_AVAILABLE:
            try:
                # Load YOLOv8 Nano model (downloads automatically if not local)
                # In production, this would be a custom trained model for educational elements.
                # Here we load yolov8n.pt and handle fallback if custom model isn't trained yet.
                self.model = YOLO("yolov8n.pt")
                logger.info("YOLOv8 model loaded successfully.")
            except Exception as e:
                logger.error(f"Error loading YOLOv8 model: {e}. Falling back to OpenCV contour detection.")
                self.model = None

    def preprocess_image(self, image_path: str) -> str:
        """
        Preprocess image for better OCR and object detection:
        - Grayscale conversion
        - Bilateral filtering to remove noise while keeping edges sharp
        - Adaptive thresholding (optional, we'll save a cleaned grayscale/denoised version)
        """
        try:
            img = cv2.imread(image_path)
            if img is None:
                raise ValueError("Image could not be read")

            # 1. Convert to grayscale
            gray = cv2.cvtColor(img, cv2.COLOR_BGR2GRAY)

            # 2. Denoise with bilateral filter (preserves edges better than Gaussian blur)
            denoised = cv2.bilateralFilter(gray, 9, 75, 75)

            # Save the preprocessed image with a prefix
            dir_name = os.path.dirname(image_path)
            base_name = os.path.basename(image_path)
            preprocessed_path = os.path.join(dir_name, "processed_" + base_name)
            
            cv2.imwrite(preprocessed_path, denoised)
            return preprocessed_path
        except Exception as e:
            logger.error(f"Image preprocessing failed: {e}. Returning original path.")
            return image_path

    def detect_educational_objects(self, image_path: str) -> list:
        """
        Detects educational objects: Diagrams, Graphs, Flowcharts, Circuit diagrams, Lab apparatus, Equations.
        If YOLOv8 is available, runs object detection.
        If YOLOv8 is unavailable or doesn't find custom classes, falls back to OpenCV contour detection
        which will be cross-referenced with Gemini.
        Returns a list of dictionaries with bounding boxes:
        [{"class": "diagram", "bbox": [x1, y1, x2, y2], "confidence": 0.85}]
        """
        detections = []
        try:
            img = cv2.imread(image_path)
            if img is None:
                return detections
            
            height, width, _ = img.shape

            # 1. Try YOLO detection if loaded
            if YOLO_AVAILABLE and self.model is not None:
                results = self.model(image_path, verbose=False)
                for r in results:
                    boxes = r.boxes
                    for box in boxes:
                        # Get coords in [x1, y1, x2, y2]
                        x1, y1, x2, y2 = box.xyxy[0].tolist()
                        conf = float(box.conf[0])
                        cls = int(box.cls[0])
                        coco_name = self.model.names[cls]

                        # Since standard YOLOv8n only has COCO classes, we map COCO objects to approximate
                        # educational classes or log them. In a real-world scenario, we'd train on custom labels.
                        # We will map standard book/laptop/scissors/tv/microwave classes to educational elements,
                        # and use OpenCV for rest.
                        mapped_class = None
                        if coco_name in ["book", "cup", "keyboard", "laptop", "mouse", "scissors"]:
                            mapped_class = f"Apparatus/Tool ({coco_name})"
                        
                        if mapped_class:
                            detections.append({
                                "class": mapped_class,
                                "bbox": [int(x1), int(y1), int(x2), int(y2)],
                                "confidence": round(conf, 2),
                                "source": "YOLOv8"
                            })

            # 2. Add OpenCV Contour detection as a general region locator (fallback/supplement)
            # Find contours to detect diagrams/equations (large text blocks or shapes)
            gray = cv2.cvtColor(img, cv2.COLOR_BGR2GRAY)
            blurred = cv2.GaussianBlur(gray, (5, 5), 0)
            edged = cv2.Canny(blurred, 50, 150)
            
            # Dilate the edges to group text lines and diagrams into block contours
            kernel = cv2.getStructuringElement(cv2.MORPH_RECT, (15, 15))
            dilated = cv2.dilate(edged, kernel, iterations=2)
            
            contours, _ = cv2.findContours(dilated, cv2.RETR_EXTERNAL, cv2.CHAIN_APPROX_SIMPLE)
            
            for c in contours:
                x, y, w, h = cv2.boundingRect(c)
                area = w * h
                aspect_ratio = float(w) / h
                
                # Filter out too small/large areas (noise / background)
                if 1000 < area < (width * height * 0.9):
                    # Guess class based on aspect ratio and size
                    if aspect_ratio > 4.0 and h < 80:
                        detected_class = "Mathematical equation"
                    elif aspect_ratio > 0.8 and aspect_ratio < 1.25 and area > 10000:
                        detected_class = "Diagram/Graph"
                    else:
                        detected_class = "Content Region"

                    # Check if this contour overlaps significantly with any YOLO detection
                    # if so, skip to avoid duplicates
                    overlap = False
                    for det in detections:
                        dx1, dy1, dx2, dy2 = det["bbox"]
                        # Check intersection
                        ix1 = max(x, dx1)
                        iy1 = max(y, dy1)
                        ix2 = min(x + w, dx2)
                        iy2 = min(y + h, dy2)
                        if ix1 < ix2 and iy1 < iy2:
                            intersection_area = (ix2 - ix1) * (iy2 - iy1)
                            if intersection_area / min(area, (dx2-dx1)*(dy2-dy1)) > 0.5:
                                overlap = True
                                break
                    
                    if not overlap:
                        detections.append({
                            "class": detected_class,
                            "bbox": [int(x), int(y), int(x + w), int(y + h)],
                            "confidence": 0.70,
                            "source": "OpenCV Contours"
                        })
            
            # Sort detections by size (largest first)
            detections.sort(key=lambda d: (d["bbox"][2] - d["bbox"][0]) * (d["bbox"][3] - d["bbox"][1]), reverse=True)
            return detections
            
        except Exception as e:
            logger.error(f"Educational object detection failed: {e}")
            return detections

cv_service = CVService()
