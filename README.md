# 🎯 YOLOdetect — Real-Time Object Detection App

A full-stack AI app using **YOLOv8 + FastAPI + React** that detects objects via webcam in real time.

---

## 📁 Project Structure

```
yolo-detection/
├── backend/          ← FastAPI + YOLOv8 Python server
│   ├── main.py
│   └── requirements.txt
└── frontend/         ← React + Vite UI
    ├── src/
    │   ├── App.jsx
    │   ├── App.css
    │   └── components/
    │       ├── WebcamDetector.jsx
    │       └── StatsPanel.jsx
    ├── index.html
    ├── package.json
    └── vite.config.js
```

---

## ⚡ Quick Start

### 1. Backend Setup

```bash
cd backend

# Create virtual environment
python -m venv venv
source venv/bin/activate      # Windows: venv\Scripts\activate

# Install dependencies (YOLOv8 will auto-download yolov8n.pt on first run)
pip install -r requirements.txt

# Run the server
uvicorn main:app --reload --host 0.0.0.0 --port 8000
```

✅ Backend runs at: http://localhost:8000  
✅ API docs at: http://localhost:8000/docs

### 2. Frontend Setup

```bash
cd frontend

# Install dependencies
npm install

# Start dev server
npm run dev
```

✅ App opens at: http://localhost:5173

---

## 🚀 Features

- **Real-time detection** — 5 API calls/sec, smooth 30fps canvas overlay
- **80 object classes** — COCO dataset (person, car, phone, laptop, chair, etc.)
- **Adjustable confidence** — slider to tune detection sensitivity
- **Live stats** — FPS counter, inference time, session timer, total count
- **Corner bracket boxes** — clean bounding box style (not just rectangles)
- **Per-class color coding** — each object class gets a unique color

---

## 🔌 API Endpoints

| Method | Endpoint | Description |
|--------|----------|-------------|
| GET | `/` | Health check |
| GET | `/classes` | List all 80 YOLO classes |
| POST | `/detect/frame` | Detect from base64 image |
| POST | `/detect/upload` | Detect from file upload |

### Example POST `/detect/frame`

```json
{
  "image": "data:image/jpeg;base64,/9j/...",
  "confidence": 0.4
}
```

### Example Response

```json
{
  "detections": [
    {
      "label": "person",
      "confidence": 0.89,
      "bbox": { "x1": 0.12, "y1": 0.05, "x2": 0.45, "y2": 0.98 },
      "color": [255, 56, 56]
    }
  ],
  "count": 1,
  "class_counts": { "person": 1 },
  "inference_ms": 42.5,
  "image_size": { "width": 1280, "height": 720 }
}
```

---

## 🎓 Resume Talking Points

- Built real-time computer vision pipeline (YOLOv8 → REST API → React)
- Achieved ~40ms inference latency using YOLOv8n optimized model
- Engineered async frame capture with non-blocking canvas overlay rendering
- Designed RESTful API with FastAPI supporting both streaming and upload modes
- Implemented normalized bounding box coordinates for resolution-independent rendering

---

## 🔧 Possible Upgrades

- [ ] Switch to WebSocket for lower latency (from polling to push)
- [ ] Add model selector (YOLOv8n / YOLOv8s / YOLOv8m)
- [ ] Save detection snapshots to disk
- [ ] Add object tracking (ByteTrack)
- [ ] Deploy backend to Render/Railway, frontend to Vercel
- [ ] Add heatmap overlay showing detection density zones
