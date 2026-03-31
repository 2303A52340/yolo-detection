from fastapi import FastAPI, File, UploadFile
from fastapi.middleware.cors import CORSMiddleware
from fastapi.responses import JSONResponse
from pydantic import BaseModel
import cv2
import numpy as np
from ultralytics import YOLO
import base64
import time

app = FastAPI(title="YOLOv8 Real-Time Object Detection API")

app.add_middleware(
    CORSMiddleware,
    allow_origins=["http://localhost:5173", "http://localhost:3000"],
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"],
)

# Load YOLOv8 nano model (fastest, good for real-time)
print("Loading YOLOv8 model...")
model = YOLO("yolov8n.pt")
print("Model loaded successfully!")

# Color palette for bounding boxes (one per class index mod 20)
COLORS = [
    (255, 56, 56), (255, 157, 151), (255, 112, 31), (255, 178, 29),
    (207, 210, 49), (72, 249, 10), (146, 204, 23), (61, 219, 134),
    (26, 147, 52), (0, 212, 187), (44, 153, 168), (0, 194, 255),
    (52, 69, 147), (100, 115, 255), (0, 24, 236), (132, 56, 255),
    (82, 0, 133), (203, 56, 255), (255, 149, 200), (255, 55, 199)
]


class FrameData(BaseModel):
    image: str  # base64 encoded
    confidence: float = 0.4


@app.get("/")
def root():
    return {
        "message": "YOLOv8 Object Detection API",
        "model": "yolov8n",
        "classes": len(model.names),
        "status": "ready"
    }


@app.get("/classes")
def get_classes():
    return {"classes": model.names}


@app.post("/detect/frame")
async def detect_from_base64(data: FrameData):
    start_time = time.time()

    try:
        # Decode base64 image
        image_data = data.image.split(",")[1] if "," in data.image else data.image
        img_bytes = base64.b64decode(image_data)
        nparr = np.frombuffer(img_bytes, np.uint8)
        img = cv2.imdecode(nparr, cv2.IMREAD_COLOR)

        if img is None:
            return JSONResponse({"error": "Invalid image data"}, status_code=400)

        h, w = img.shape[:2]

        # Run YOLOv8 inference
        results = model(img, conf=data.confidence, verbose=False)

        detections = []
        class_counts = {}

        for r in results:
            for box in r.boxes:
                x1, y1, x2, y2 = box.xyxy[0].tolist()
                conf = float(box.conf[0])
                cls = int(box.cls[0])
                label = model.names[cls]

                detections.append({
                    "label": label,
                    "confidence": round(conf, 3),
                    "bbox": {
                        "x1": round(x1 / w, 4),
                        "y1": round(y1 / h, 4),
                        "x2": round(x2 / w, 4),
                        "y2": round(y2 / h, 4),
                    },
                    "color": COLORS[cls % len(COLORS)]
                })

                class_counts[label] = class_counts.get(label, 0) + 1

        inference_time = round((time.time() - start_time) * 1000, 1)

        return JSONResponse({
            "detections": detections,
            "count": len(detections),
            "class_counts": class_counts,
            "inference_ms": inference_time,
            "image_size": {"width": w, "height": h}
        })

    except Exception as e:
        return JSONResponse({"error": str(e)}, status_code=500)


@app.post("/detect/upload")
async def detect_from_upload(
    file: UploadFile = File(...),
    confidence: float = 0.4
):
    start_time = time.time()

    contents = await file.read()
    nparr = np.frombuffer(contents, np.uint8)
    img = cv2.imdecode(nparr, cv2.IMREAD_COLOR)

    if img is None:
        return JSONResponse({"error": "Invalid image"}, status_code=400)

    h, w = img.shape[:2]
    results = model(img, conf=confidence, verbose=False)

    detections = []
    for r in results:
        for box in r.boxes:
            x1, y1, x2, y2 = box.xyxy[0].tolist()
            conf = float(box.conf[0])
            cls = int(box.cls[0])
            label = model.names[cls]

            detections.append({
                "label": label,
                "confidence": round(conf, 3),
                "bbox": {
                    "x1": round(x1 / w, 4),
                    "y1": round(y1 / h, 4),
                    "x2": round(x2 / w, 4),
                    "y2": round(y2 / h, 4),
                },
                "color": COLORS[cls % len(COLORS)]
            })

    return JSONResponse({
        "detections": detections,
        "count": len(detections),
        "inference_ms": round((time.time() - start_time) * 1000, 1)
    })
