import { FormEvent, useEffect, useState } from "react";
import { useNavigate } from "react-router-dom";
import { predictPrice, fetchLocations, ApiError } from "../api/predictionClient";
import type { PredictionRequest } from "../types/prediction";

const FALLBACK_LOCATIONS = [
  "thane", "mumbai", "pune", "bangalore", "hyderabad", "chennai",
  "delhi", "noida", "gurgaon", "kolkata", "other",
];

const FURNISHING_OPTIONS = ["Unfurnished", "Semi-Furnished", "Furnished"] as const;
const TRANSACTION_OPTIONS = ["Resale", "New Property", "Rent/Lease", "Other"] as const;
const OWNERSHIP_OPTIONS = ["Freehold", "Co-operative Society", "Power Of Attorney", "Leasehold"] as const;
const FACING_OPTIONS = [
  "East", "West", "North", "South",
  "North - East", "North - West", "South -West", "South - East",
] as const;

type FormState = {
  location: string;
  carpet_area_sqft: string;
  floor_num: string;
  bathroom: string;
  balcony: string;
  furnishing: string;
  transaction: string;
  ownership: string;
  facing: string;
};

const initialState: FormState = {
  location: "",
  carpet_area_sqft: "",
  floor_num: "",
  bathroom: "",
  balcony: "0",
  furnishing: "Unfurnished",
  transaction: "Resale",
  ownership: "Freehold",
  facing: "East",
};

export default function PredictionForm() {
  const navigate = useNavigate();
  const [locations, setLocations] = useState<string[]>(FALLBACK_LOCATIONS);
  const [form, setForm] = useState<FormState>(initialState);
  const [errors, setErrors] = useState<Partial<Record<keyof FormState, string>>>({});
  const [submitting, setSubmitting] = useState(false);
  const [apiError, setApiError] = useState<string | null>(null);

  useEffect(() => {
    fetchLocations().then((locs) => {
      if (locs.length > 0) setLocations(locs);
    });
  }, []);

  function update<K extends keyof FormState>(key: K, value: string) {
    setForm((f) => ({ ...f, [key]: value }));
  }

  function validate(): boolean {
    const next: Partial<Record<keyof FormState, string>> = {};

    if (!form.location) next.location = "Choose a location.";
    if (!form.carpet_area_sqft || Number(form.carpet_area_sqft) <= 0) {
      next.carpet_area_sqft = "Enter an area greater than 0.";
    }
    if (form.floor_num === "" || Number.isNaN(Number(form.floor_num))) {
      next.floor_num = "Enter the floor number (0 for ground).";
    }
    if (!form.bathroom || Number(form.bathroom) < 0) {
      next.bathroom = "Enter the number of bathrooms.";
    }
    if (form.balcony === "" || Number(form.balcony) < 0) {
      next.balcony = "Enter the number of balconies (0 if none).";
    }

    setErrors(next);
    return Object.keys(next).length === 0;
  }

  async function handleSubmit(e: FormEvent) {
    e.preventDefault();
    setApiError(null);
    if (!validate()) return;

    const payload: PredictionRequest = {
      location: form.location,
      carpet_area_sqft: Number(form.carpet_area_sqft),
      floor_num: Number(form.floor_num),
      bathroom: Number(form.bathroom),
      balcony: Number(form.balcony),
      furnishing: form.furnishing as PredictionRequest["furnishing"],
      transaction: form.transaction as PredictionRequest["transaction"],
      ownership: form.ownership as PredictionRequest["ownership"],
      facing: form.facing as PredictionRequest["facing"],
    };

    setSubmitting(true);
    try {
      const result = await predictPrice(payload);
      navigate("/result", { state: { prediction: result, form: payload } });
    } catch (err) {
      setApiError(err instanceof ApiError ? err.message : "Something went wrong. Please try again.");
    } finally {
      setSubmitting(false);
    }
  }

  return (
    <form className="panel" onSubmit={handleSubmit} noValidate>
      {apiError && <div className="banner-error">{apiError}</div>}

      <div className="form-grid">
        <div className="field span-2">
          <label htmlFor="location">Location</label>
          <select
            id="location"
            value={form.location}
            onChange={(e) => update("location", e.target.value)}
          >
            <option value="" disabled>Select a location…</option>
            {locations.map((loc) => (
              <option key={loc} value={loc}>{loc}</option>
            ))}
          </select>
          <span className="field-error">{errors.location}</span>
        </div>

        <div className="field">
          <label htmlFor="area">Carpet area (sqft)</label>
          <input
            id="area"
            type="number"
            min="1"
            placeholder="e.g. 750"
            value={form.carpet_area_sqft}
            onChange={(e) => update("carpet_area_sqft", e.target.value)}
          />
          <span className="field-error">{errors.carpet_area_sqft}</span>
        </div>

        <div className="field">
          <label htmlFor="floor">Floor number</label>
          <input
            id="floor"
            type="number"
            placeholder="0 = ground"
            value={form.floor_num}
            onChange={(e) => update("floor_num", e.target.value)}
          />
          <span className="field-error">{errors.floor_num}</span>
        </div>

        <div className="field">
          <label htmlFor="bathroom">Bathrooms</label>
          <input
            id="bathroom"
            type="number"
            min="0"
            placeholder="e.g. 2"
            value={form.bathroom}
            onChange={(e) => update("bathroom", e.target.value)}
          />
          <span className="field-error">{errors.bathroom}</span>
        </div>

        <div className="field">
          <label htmlFor="balcony">Balconies</label>
          <input
            id="balcony"
            type="number"
            min="0"
            value={form.balcony}
            onChange={(e) => update("balcony", e.target.value)}
          />
          <span className="field-error">{errors.balcony}</span>
        </div>

        <div className="field">
          <label htmlFor="furnishing">Furnishing</label>
          <select
            id="furnishing"
            value={form.furnishing}
            onChange={(e) => update("furnishing", e.target.value)}
          >
            {FURNISHING_OPTIONS.map((o) => <option key={o} value={o}>{o}</option>)}
          </select>
        </div>

        <div className="field">
          <label htmlFor="transaction">Transaction type</label>
          <select
            id="transaction"
            value={form.transaction}
            onChange={(e) => update("transaction", e.target.value)}
          >
            {TRANSACTION_OPTIONS.map((o) => <option key={o} value={o}>{o}</option>)}
          </select>
        </div>

        <div className="field">
          <label htmlFor="ownership">Ownership</label>
          <select
            id="ownership"
            value={form.ownership}
            onChange={(e) => update("ownership", e.target.value)}
          >
            {OWNERSHIP_OPTIONS.map((o) => <option key={o} value={o}>{o}</option>)}
          </select>
        </div>

        <div className="field">
          <label htmlFor="facing">Facing</label>
          <select
            id="facing"
            value={form.facing}
            onChange={(e) => update("facing", e.target.value)}
          >
            {FACING_OPTIONS.map((o) => <option key={o} value={o}>{o}</option>)}
          </select>
        </div>
      </div>

      <div className="form-actions">
        <button className="primary" type="submit" disabled={submitting}>
          {submitting ? "Appraising…" : "Estimate price"}
        </button>
        {submitting && (
          <span className="loading-row">
            <span className="spinner" aria-hidden="true" />
            Running the model…
          </span>
        )}
      </div>
    </form>
  );
}
