import json
from pathlib import Path

import pandas as pd

from app.core.config import settings
from app.schemas.prediction import PredictionRequest

_locations_cache: set[str] | None = None


def get_known_locations() -> set[str]:
    """Load (and cache) the list of locations seen during training."""
    global _locations_cache
    if _locations_cache is None:
        path = Path(settings.locations_path)
        with open(path, "r") as f:
            _locations_cache = set(json.load(f))
    return _locations_cache


def request_to_dataframe(payload: PredictionRequest) -> pd.DataFrame:
    """Turn a validated request into the exact one-row DataFrame the trained
    Pipeline expects. Unknown locations are mapped to 'other', exactly like
    in the training notebook (section 2.3, step 5)."""
    known_locations = get_known_locations()
    location_grouped = payload.location if payload.location in known_locations else "other"

    row = {
        "carpet_area_sqft": payload.carpet_area_sqft,
        "floor_num": payload.floor_num,
        "bathroom": payload.bathroom,
        "balcony": payload.balcony,
        "location_grouped": location_grouped,
        "Furnishing": payload.furnishing,
        "Transaction": payload.transaction,
        "Ownership": payload.ownership,
        "facing": payload.facing,
    }
    return pd.DataFrame([row])
