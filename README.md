# Face/Object Detection Project Guidelines & Plan

## 1. Project Overview
A secure, high-performance, multi-camera face/object detection system with:
- Real-time detection via Pigo (lightweight) or gocv DNN (accurate)
- Optional gender, age, object recognition (via TensorFlow Lite/ONNX)
- Multi-camera support (IP cameras, webcams)
- Real-time WebSocket feed to frontend
- Modern Tailwind dashboard
- Secure encrypted storage of face embeddings (no raw images)
- Scalable architecture with queues and caching
- Japanese market compliance (APPI)

## 2. Infrastructure
- **Go Backend**: `backend/` handles camera feeds, WebSocket broadcasting, and ML model inference.
- **Frontend**: `frontend/` presents a Tailwind+Vanilla JS dashboard with Chart.js analytics.
- **Models**: `models/` is the storage location for OpenCV/Pigo or ONNX cascades.
- **Deployment**: `docker/` provides Containerization configurations (Dockerfile + Docker Compose) for app, Redis, and Postgres.

## 3. Key Components
See `backend/` sources for clear abstraction mapping.
- **camera.go**: Gocv frame acquisition and resize/preprocessing.
- **detector.go**: Multi-model inference handler.
- **embeddings.go**: Storage conversion and AES-256 formatting.
- **queue.go**: Message-queue integration for scalability beyond single machine limits.
- **websocket.go**: Delivery of canvas paints and notification packets to UI.

## 4. Phase-Wise Development Plan
| Phase | Task |
|---|---|
| 1 | Setup Go project, gocv, Pigo/gocv DNN, connect 1 camera, detect faces |
| 2 | Multi-camera support + WebSocket feed |
| 3 | Generate & encrypt embeddings + store in DB |
| 4 | Tailwind dashboard: live feed, analytics, overlays |
| 5 | Add optional age/gender/object recognition (TFLite/ONNX) |
| 6 | Queue system for multi-camera scalability |
| 7 | Lux, distance handling, camera calibration |
| 8 | Benchmarking & performance tuning |
| 9 | Security & APPI compliance |
| 10 | Optional: Typesense search, alerts, push notifications |

## 5. Security & Compliance
- Embeddings are encrypted using **AES-256** before storage.
- Storage does **NOT retain raw images** to ensure **APPI Compliance** (Act on the Protection of Personal Information). Data retention policy implemented (e.g., 90 days wipe).

---

_This repository is initialized and ready for code generators inside `.go` files._
