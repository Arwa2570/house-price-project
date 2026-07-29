from typing import Literal

from pydantic import BaseModel, Field


class PredictionRequest(BaseModel):
    """Input features expected by the trained model's pipeline.

    Field names mirror the engineered feature names used during training
    (see notebooks/house_price_model.ipynb, section 2.3).
    """

    location: str = Field(..., examples=["thane"], description="Property location/city")
    carpet_area_sqft: float = Field(..., gt=0, examples=[750.0])
    floor_num: int = Field(..., ge=-1, examples=[3])
    bathroom: int = Field(..., ge=0, examples=[2])
    balcony: int = Field(0, ge=0, examples=[1])
    furnishing: Literal["Furnished", "Semi-Furnished", "Unfurnished", "Unknown"] = "Unknown"
    transaction: Literal["New Property", "Resale", "Other", "Rent/Lease", "Unknown"] = "Unknown"
    ownership: Literal[
        "Freehold", "Co-operative Society", "Power Of Attorney", "Leasehold", "Unknown"
    ] = "Unknown"
    facing: Literal[
        "East", "West", "North", "South",
        "North - East", "North - West", "South -West", "South - East", "Unknown"
    ] = "Unknown"


class PredictionResponse(BaseModel):
    predicted_price: float = Field(..., description="Predicted price in INR")


class HealthResponse(BaseModel):
    status: str = "ok"
