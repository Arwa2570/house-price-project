import { Link } from "react-router-dom";

export default function NotFoundPage() {
  return (
    <div className="not-found">
      <p className="eyebrow">404</p>
      <h1 className="title">This page doesn't exist</h1>
      <p className="lede" style={{ margin: "0 auto 24px" }}>
        The page you're looking for isn't part of this app.
      </p>
      <Link to="/" className="link-ghost">← Back to the estimator</Link>
    </div>
  );
}
