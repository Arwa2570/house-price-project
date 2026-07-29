import logging
from pathlib import Path
from typing import Any

import joblib
import numpy as np

from app.core.config import settings
from app.schemas.prediction import PredictionRequest
from app.services.preprocessing import request_to_dataframe

logger = logging.getLogger(__name__)

_model: Any = None


def load_model() -> None:
    """Load the trained scikit-learn Pipeline once (called at app startup)."""
    global _model
    path = Path(settings.model_path)
    if not path.exists():
        raise FileNotFoundError(
            f"Model file not found at '{path}'. Copy house_price.pkl from the "
            "notebook's output into backend/models/."
        )
    logger.info("Loading model from %s", path)
    _model = joblib.load(path)
    logger.info("Model loaded successfully")


def get_model() -> Any:
    if _model is None:
        raise RuntimeError("Model has not been loaded yet. Call load_model() at startup.")
    return _model


def predict_price(payload: PredictionRequest) -> float:
    """Run the full pipeline (preprocessing + model) and return a price in INR.

    The model was trained on log1p(price), so we invert with expm1.
    """
    model = get_model()
    X = request_to_dataframe(payload)
    log_pred = model.predict(X)[0]
    price = float(np.expm1(log_pred))
    return max(price, 0.0)
