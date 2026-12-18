import os
from typing import Dict

from fastapi import FastAPI, HTTPException
from fastapi.middleware.cors import CORSMiddleware
from pydantic import BaseModel, Field

from app.detector import EmotionDetector

app = FastAPI(
    title="Moodify AI Emotion Detection Service",
    description="FastAPI + OpenCV + DeepFace microservice for real-time facial emotion recognition.",
    version="1.0.0",
)

allowed_origins = os.getenv("ALLOWED_ORIGINS", "http://localhost:5000,http://localhost:5173").split(",")

app.add_middleware(
    CORSMiddleware,
    allow_origins=allowed_origins,
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"],
)

detector = EmotionDetector()


class EmotionRequest(BaseModel):
    image_base64: str = Field(..., description="Base64 encoded JPEG/PNG webcam frame")


class EmotionResponse(BaseModel):
    dominant_emotion: str
    confidence: float
    emotions: Dict[str, float]
    face_detected: bool
    model_used: str


@app.get("/health")
def health_check():
    return {
        "status": "ok",
        "service": "moodify-ai-service",
        "deepface_loaded": detector._deepface is not None,
    }


@app.post("/api/ai/detect-emotion", response_model=EmotionResponse)
def detect_emotion(payload: EmotionRequest):
    if not payload.image_base64 or len(payload.image_base64) < 32:
        raise HTTPException(status_code=400, detail="Invalid or empty image payload.")

    try:
        result = detector.predict(payload.image_base64)
        return EmotionResponse(**result)
    except Exception as exc:
        raise HTTPException(status_code=422, detail=f"Failed to process facial frame: {str(exc)}")
