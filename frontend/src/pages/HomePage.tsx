import PredictionForm from "../components/PredictionForm";

export default function HomePage() {
  return (
    <>
      <div className="hero">
        <p className="eyebrow">House Price Prediction</p>
        <h1 className="title">What's this property worth?</h1>
        <p className="lede">
          Fill in the details below — a Random Forest model trained on real Indian
          property listings will appraise the price in seconds.
        </p>
      </div>
      <PredictionForm />
    </>
  );
}
