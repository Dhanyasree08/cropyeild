"""Predict crop yield from a JSON payload.

Usage:
    python predict.py "{\"rainfall\": 850, \"temperature\": 27, \"soil\": \"Loamy\", \"crop\": \"Rice\"}"

The script prints a single JSON object to stdout so Node.js can consume it.
"""

from __future__ import annotations

import json
import sys
from pathlib import Path

import joblib
import pandas as pd


BASE_DIR = Path(__file__).resolve().parent
MODEL_PATH = BASE_DIR / "trained_model.joblib"

REQUIRED_FIELDS = ["rainfall", "temperature", "soil", "crop"]


def parse_payload() -> dict:
    if len(sys.argv) < 2:
        raise ValueError("Missing JSON input argument.")

    try:
        payload = json.loads(sys.argv[1])
    except json.JSONDecodeError as exc:
        raise ValueError("Input must be valid JSON.") from exc

    missing = [field for field in REQUIRED_FIELDS if field not in payload]
    if missing:
        raise ValueError(f"Missing required fields: {missing}")

    return payload


def predict(payload: dict) -> dict:
    if not MODEL_PATH.exists():
        raise FileNotFoundError(
            "Trained model not found. Run `python train_model.py` in ml-model first."
        )

    model_artifact = joblib.load(MODEL_PATH)
    pipeline = model_artifact["pipeline"]

    input_frame = pd.DataFrame(
        [
            {
                "rainfall": float(payload["rainfall"]),
                "temperature": float(payload["temperature"]),
                "soil": str(payload["soil"]),
                "crop": str(payload["crop"]),
            }
        ]
    )

    prediction = float(pipeline.predict(input_frame)[0])
    return {
        "yield": round(prediction, 2),
        "unit": model_artifact.get("target_unit", "tons/hectare"),
        "modelUsed": model_artifact.get("model_name", "Unknown"),
    }


if __name__ == "__main__":
    try:
        result = predict(parse_payload())
        print(json.dumps({"success": True, "prediction": result}))
    except Exception as exc:
        print(json.dumps({"success": False, "error": str(exc)}))
        sys.exit(1)
