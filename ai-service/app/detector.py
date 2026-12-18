import base64
import io
import os
from typing import Dict, Tuple

import cv2
import numpy as np
from PIL import Image

EMOTION_LABELS = ["happy", "sad", "angry", "neutral", "surprise", "fear", "disgust"]


class EmotionDetector:
    """
    In-memory facial emotion detector powered by DeepFace + OpenCV.
    Never writes webcam frames to disk.
    """

    def __init__(self) -> None:
        self.backend = os.getenv("AI_MODEL_BACKEND", "deepface").lower()
        self._deepface = None
        self._face_cascade = cv2.CascadeClassifier(
            cv2.data.haarcascades + "haarcascade_frontalface_default.xml"
        )
        self._load_model()

    def _load_model(self) -> None:
        if self.backend == "deepface":
            try:
                from deepface import DeepFace  # type: ignore

                self._deepface = DeepFace
            except Exception as exc:
                print(f"[AI-Service] DeepFace unavailable, falling back to OpenCV heuristic: {exc}")
                self._deepface = None

    @staticmethod
    def decode_base64_image(image_base64: str) -> np.ndarray:
        if "," in image_base64:
            image_base64 = image_base64.split(",", 1)[1]
        image_bytes = base64.b64decode(image_base64)
        pil_img = Image.open(io.BytesIO(image_bytes)).convert("RGB")
        rgb_array = np.array(pil_img)
        return cv2.cvtColor(rgb_array, cv2.COLOR_RGB2BGR)

    def _detect_face_box(self, bgr_img: np.ndarray) -> Tuple[bool, Tuple[int, int, int, int]]:
        gray = cv2.cvtColor(bgr_img, cv2.COLOR_BGR2GRAY)
        faces = self._face_cascade.detectMultiScale(
            gray, scaleFactor=1.1, minNeighbors=5, minSize=(48, 48)
        )
        if len(faces) == 0:
            return False, (0, 0, bgr_img.shape[1], bgr_img.shape[0])
        largest = max(faces, key=lambda rect: rect[2] * rect[3])
        return True, tuple(int(v) for v in largest)

    def _analyze_with_deepface(self, bgr_img: np.ndarray) -> Dict:
        result = self._deepface.analyze(
            img_path=bgr_img,
            actions=["emotion"],
            enforce_detection=False,
            detector_backend="opencv",
            silent=True,
        )
        analysis = result[0] if isinstance(result, list) else result
        raw_emotions = analysis.get("emotion", {})
        emotions = {
            label.capitalize(): round(float(raw_emotions.get(label, 0.0)), 2)
            for label in EMOTION_LABELS
        }
        dominant = str(analysis.get("dominant_emotion", "neutral")).capitalize()
        confidence = emotions.get(dominant, 75.0)
        face_detected = bool(analysis.get("face_confidence", 0.9) > 0.2)

        return {
            "dominant_emotion": dominant,
            "confidence": round(confidence, 2),
            "emotions": emotions,
            "face_detected": face_detected,
            "model_used": "DeepFace (FER2013 CNN)",
        }

    def _analyze_opencv_fallback(self, bgr_img: np.ndarray, face_detected: bool, box: Tuple[int, int, int, int]) -> Dict:
        x, y, w, h = box
        roi = cv2.cvtColor(bgr_img[y : y + h, x : x + w], cv2.COLOR_BGR2GRAY)
        mean_val = float(np.mean(roi)) if roi.size else 120.0
        std_val = float(np.std(roi)) if roi.size else 40.0

        scores = {
            "Happy": 38.0 if mean_val > 115 else 18.0,
            "Neutral": 30.0,
            "Surprise": 14.0 if std_val > 52 else 8.0,
            "Sad": 22.0 if mean_val <= 115 else 9.0,
            "Angry": 12.0 if std_val > 58 else 6.0,
            "Fear": 6.0,
            "Disgust": 4.0,
        }
        total = sum(scores.values())
        normalized = {k: round((v / total) * 100, 2) for k, v in scores.items()}
        dominant = max(normalized, key=normalized.get)

        return {
            "dominant_emotion": dominant,
            "confidence": normalized[dominant],
            "emotions": normalized,
            "face_detected": face_detected,
            "model_used": "OpenCV Heuristic Fallback",
        }

    def predict(self, image_base64: str) -> Dict:
        bgr_img = self.decode_base64_image(image_base64)
        face_detected, box = self._detect_face_box(bgr_img)

        if self._deepface is not None:
            try:
                res = self._analyze_with_deepface(bgr_img)
                if not face_detected:
                    res["face_detected"] = res.get("face_detected", False)
                return res
            except Exception as exc:
                print(f"[AI-Service] DeepFace inference error, using fallback: {exc}")

        return self._analyze_opencv_fallback(bgr_img, face_detected, box)
