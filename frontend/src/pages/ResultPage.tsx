import { Link, useLocation } from "react-router-dom";
import type { PredictionRequest, PredictionResponse } from "../types/prediction";

interface LocationState {
  prediction: PredictionResponse;
  form: PredictionRequest;
}

function formatInr(amount: number): string {
  if (amount >= 1e7) return `₹ ${(amount / 1e7).toFixed(2)} Cr`;
  if (amount >= 1e5) return `₹ ${(amount / 1e5).toFixed(2)} Lac`;
  return `₹ ${amount.toLocaleString("en-IN")}`;
}

export default function ResultPage() {
  const location = useLocation();
  const state = location.state as LocationState | null;

  if (!state) {
    return (
      <div className="not-found">
        <p className="eyebrow">No estimate yet</p>
        <h1 className="title">Start with your property details</h1>
        <p className="lede" style={{ margin: "0 auto 24px" }}>
          We don't have a result to show — head back and fill in the form first.
        </p>
        <Link to="/" className="link-ghost">← Back to the form</Link>
      </div>
    );
  }

  const { prediction, form } = state;

  return (
    <div className="result-wrap">
      <div className="seal">
        <div>
          <p className="seal-label">Estimated value</p>
          <p className="seal-value">{formatInr(prediction.predicted_price)}</p>
        </div>
      </div>

      <p className="result-summary">
        Based on a {form.carpet_area_sqft.toLocaleString("en-IN")} sqft property in{" "}
        <strong>{form.location}</strong>, floor {form.floor_num}, {form.bathroom} bathroom(s).
      </p>

      <table className="summary-table">
        <tbody>
          <tr><td>Location</td><td>{form.location}</td></tr>
          <tr><td>Carpet area</td><td>{form.carpet_area_sqft.toLocaleString("en-IN")} sqft</td></tr>
          <tr><td>Floor</td><td>{form.floor_num}</td></tr>
          <tr><td>Bathrooms / Balconies</td><td>{form.bathroom} / {form.balcony}</td></tr>
          <tr><td>Furnishing</td><td>{form.furnishing}</td></tr>
          <tr><td>Transaction</td><td>{form.transaction}</td></tr>
          <tr><td>Ownership</td><td>{form.ownership}</td></tr>
          <tr><td>Facing</td><td>{form.facing}</td></tr>
        </tbody>
      </table>

      <Link to="/" className="link-ghost">← Estimate another property</Link>
    </div>
  );
}
