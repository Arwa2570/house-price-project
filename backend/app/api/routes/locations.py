from fastapi import APIRouter

from app.services.preprocessing import get_known_locations

router = APIRouter()


@router.get("/locations", tags=["prediction"])
def list_locations() -> list[str]:
    return sorted(get_known_locations())
