# House Price Prediction — End-to-End ML Web App

Predicts residential property prices in India from a Random Forest model, served
through a FastAPI backend and a React (TypeScript + Vite) frontend.

Trained on the [House Price dataset by Juhi Bhojani](https://www.kaggle.com/datasets/juhibhojani/house-price)
(~187k real property listings scraped from Indian real-estate portals).

## Overview

1. **`notebooks/`** — a Jupyter notebook that cleans the raw Kaggle CSV, explores it,
   trains and compares two regression models, and exports the winning model as a
   self-contained scikit-learn `Pipeline` (`house_price.pkl`).
2. **`backend/`** — a FastAPI service that loads that pipeline once at startup and
   exposes `/predict`, `/locations`, and `/health`.
3. **`frontend/`** — a React + TypeScript form where a user enters property details
   and sees a predicted price.

## Architecture

```
┌─────────────────┐        ┌──────────────────┐        ┌───────────────────────┐
│   React (Vite)   │  HTTP  │  FastAPI backend  │  load  │  house_price.pkl      │
│  PredictionForm  │ ─────► │  /predict          │ ─────► │  (sklearn Pipeline:   │
│  ResultPage      │ ◄───── │  /locations        │ ◄───── │   preprocessing + RF) │
└─────────────────┘  JSON   │  /health           │        └───────────────────────┘
     :5173                  └──────────────────┘
                                    :8000
                                       ▲
                                       │ trained & exported by
                                       │
                          ┌────────────────────────────┐
                          │ notebooks/house_price_      │
                          │ model.ipynb  (Kaggle CSV →   │
                          │ clean → train → evaluate)    │
                          └────────────────────────────┘
```

## Tech stack

| Layer | Tech |
|---|---|
| Modeling | Python, pandas, scikit-learn (`Pipeline` + `ColumnTransformer`), joblib |
| Backend | FastAPI, Pydantic v2, Uvicorn |
| Frontend | React 18, TypeScript, Vite, React Router |
| Testing | pytest + FastAPI `TestClient` |

## Project structure

```
house-price-project/
├── notebooks/
│   ├── house_price_model.ipynb   # full data-science workflow (see below)
│   └── data/house_prices.csv     # raw Kaggle dataset (download separately, see Phase 1)
├── backend/
│   ├── app/
│   │   ├── main.py                    # FastAPI app, CORS, model loaded at startup
│   │   ├── api/routes/prediction.py   # POST /predict, GET /health
│   │   ├── api/routes/locations.py    # GET /locations
│   │   ├── core/config.py             # settings from .env (pydantic-settings)
│   │   ├── schemas/prediction.py      # PredictionRequest / PredictionResponse
│   │   ├── services/preprocessing.py  # request -> one-row DataFrame
│   │   ├── services/inference.py      # load .pkl, run predict
│   │   └── locations.json             # locations seen during training
│   ├── models/house_price.pkl         # trained pipeline (copied from the notebook)
│   ├── tests/test_prediction.py
│   ├── requirements.txt
│   ├── .env.example
│   └── Dockerfile
└── frontend/
    ├── src/
    │   ├── api/predictionClient.ts    # fetch wrapper, base URL from VITE_API_BASE_URL
    │   ├── components/PredictionForm.tsx
    │   ├── pages/HomePage.tsx | ResultPage.tsx | NotFoundPage.tsx
    │   ├── types/prediction.ts        # TS types mirroring the backend schema
    │   └── App.tsx                    # routes: / , /result , * (404)
    ├── .env.example
    └── package.json
```

## Dataset

**House Price** by Juhi Bhojani — <https://www.kaggle.com/datasets/juhibhojani/house-price>

Download it before running the notebook:

**Option A — manual:** click *Download* on the dataset page, unzip, and place the CSV
at `notebooks/data/house_prices.csv`.

**Option B — Kaggle CLI:**
```bash
pip install kaggle
# Get your API token: Kaggle → Settings → API → "Create New Token"
# Place kaggle.json in ~/.kaggle/ (macOS/Linux) or C:\Users\<you>\.kaggle\ (Windows)
kaggle datasets download -d juhibhojani/house-price -p notebooks/data --unzip
mv notebooks/data/*.csv notebooks/data/house_prices.csv  # rename if needed
```

The raw CSV is **not committed to this repo** (it's ~100 MB) — download it yourself
using one of the options above.

## Running the notebook

```bash
cd notebooks
python -m venv .venv && source .venv/bin/activate   # .venv\Scripts\activate on Windows
pip install jupyter pandas numpy scikit-learn matplotlib seaborn joblib
jupyter notebook house_price_model.ipynb
# Kernel → Restart & Run All
```

This produces `house_price.pkl` and `locations.json` in `notebooks/`. Copy them into
`backend/models/` and `backend/app/` respectively if you retrain (they're already
copied in this repo).

> **Note:** training the Random Forest on ~170k rows takes a few minutes on a single
> CPU core — this is expected, not a hang.

## Running the backend

```bash
cd backend
python -m venv .venv && source .venv/bin/activate
pip install -r requirements.txt
cp .env.example .env
uvicorn app.main:app --reload
```

Open <http://localhost:8000/docs> to try `/predict` from the interactive Swagger UI.

### Backend environment variables (`backend/.env`)

| Variable | Default | Description |
|---|---|---|
| `MODEL_PATH` | `models/house_price.pkl` | Path to the trained pipeline |
| `LOCATIONS_PATH` | `app/locations.json` | Path to the list of known locations |
| `CORS_ORIGINS` | `["http://localhost:5173"]` | Allowed frontend origins |
| `LOG_LEVEL` | `INFO` | Logging verbosity |

### Running the tests

```bash
cd backend
pytest -v
```

## Running the frontend

```bash
cd frontend
npm install
cp .env.example .env
npm run dev
```

Open <http://localhost:5173>. With the backend running on port 8000, submit the form
to get a real prediction.

### Frontend environment variables (`frontend/.env`)

| Variable | Default | Description |
|---|---|---|
| `VITE_API_BASE_URL` | `http://localhost:8000` | Base URL of the FastAPI backend |

## API reference

### `GET /health`
```bash
curl http://localhost:8000/health
# {"status":"ok"}
```

### `GET /locations`
Returns the list of locations seen during training (for the frontend dropdown).
```bash
curl http://localhost:8000/locations
# ["agra","ahmedabad","bangalore", ... ,"thane", ...]
```

### `POST /predict`
```bash
curl -X POST http://localhost:8000/predict \
  -H "Content-Type: application/json" \
  -d '{
    "location": "thane",
    "carpet_area_sqft": 750,
    "floor_num": 3,
    "bathroom": 2,
    "balcony": 1,
    "furnishing": "Semi-Furnished",
    "transaction": "Resale",
    "ownership": "Freehold",
    "facing": "East"
  }'
# {"predicted_price": 12885445.47}
```

| Field | Type | Notes |
|---|---|---|
| `location` | string | Falls back to `"other"` if unrecognized |
| `carpet_area_sqft` | float | Must be > 0 |
| `floor_num` | int | 0 = ground floor |
| `bathroom` | int | ≥ 0 |
| `balcony` | int | ≥ 0 |
| `furnishing` | `"Furnished" \| "Semi-Furnished" \| "Unfurnished" \| "Unknown"` | |
| `transaction` | `"New Property" \| "Resale" \| "Other" \| "Rent/Lease" \| "Unknown"` | |
| `ownership` | `"Freehold" \| "Co-operative Society" \| "Power Of Attorney" \| "Leasehold" \| "Unknown"` | |
| `facing` | `"East" \| "West" \| "North" \| "South" \| "North - East" \| "North - West" \| "South -West" \| "South - East" \| "Unknown"` | |

## Model metrics

Evaluated on a held-out 20% test split (~34,400 rows), trained on `log1p(price)` and
inverted at prediction time.

| Model | MAE (₹) | RMSE (₹) | R² |
|---|---|---|---|
| Linear Regression (baseline) | 3,483,227 | 6,494,641 | 0.638 |
| **Random Forest (deployed)** | **1,047,307** | **3,166,167** | **0.914** |

Random Forest was chosen: it captures non-linear interactions between location, area,
and amenities far better than a linear model, and is also far more robust to the
extreme outlier listings present in this dataset (see the notebook's cleaning section
for a concrete example of a 25,000 sqft listing that destabilized the linear baseline).

5-fold cross-validation on a sample gives a consistent **R² ≈ 0.88** for Random Forest,
confirming the test-set result isn't a lucky split.

## Screenshots

_Add screenshots of the running app here (home form + result page) before submitting._

## Common pitfalls (and how this repo avoids them)

- **scikit-learn version mismatch** — `backend/requirements.txt` pins the exact
  version used to train the model (`scikit-learn==1.8.0`).
- **Training metrics on the training set** — all metrics above are computed on the
  held-out test split.
- **Hard-coded backend URL** — the frontend always reads `VITE_API_BASE_URL` from
  its `.env`, never a hard-coded `http://localhost:8000`.
- **Committing the raw dataset / secrets** — see `.gitignore`; the CSV and `.env`
  files are excluded.
