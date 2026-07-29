from fastapi.testclient import TestClient

from app.main import app


def test_health():
    with TestClient(app) as client:
        resp = client.get("/health")
        assert resp.status_code == 200
        assert resp.json() == {"status": "ok"}


def test_predict_happy_path():
    with TestClient(app) as client:
        payload = {
            "location": "thane",
            "carpet_area_sqft": 750,
            "floor_num": 3,
            "bathroom": 2,
            "balcony": 1,
            "furnishing": "Semi-Furnished",
            "transaction": "Resale",
            "ownership": "Freehold",
            "facing": "East",
        }
        resp = client.post("/predict", json=payload)
        assert resp.status_code == 200
        body = resp.json()
        assert "predicted_price" in body
        assert body["predicted_price"] > 0


def test_predict_invalid_input():
    with TestClient(app) as client:
        # missing required fields + negative area -> 422 Unprocessable Entity
        payload = {
            "location": "thane",
            "carpet_area_sqft": -10,
            "floor_num": 3,
            "bathroom": 2,
        }
        resp = client.post("/predict", json=payload)
        assert resp.status_code == 422


def test_locations_endpoint():
    with TestClient(app) as client:
        resp = client.get("/locations")
        assert resp.status_code == 200
        assert isinstance(resp.json(), list)
        assert len(resp.json()) > 0
