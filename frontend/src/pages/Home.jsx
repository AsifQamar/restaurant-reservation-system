import { Link } from "react-router-dom";
import "../styles/home.css";

export default function Home() {
  return (
    <div className="home">
      <section
        className="hero"
        style={{
          backgroundImage:
            "linear-gradient(180deg, rgba(27,24,21,0.35), rgba(27,24,21,0.75)), url('https://images.unsplash.com/photo-1414235077428-338989a2e8c0?auto=format&fit=crop&w=1600&q=80')",
        }}
      >
        <div className="container hero-inner">
          <span className="eyebrow">Est. reservations, done properly</span>
          <h1>
            A table, held <br />
            <span>exactly when you need it.</span>
          </h1>
          <p className="hero-sub">
            Reserve your table at Maison Doré in a few clicks. No double bookings, no back and
            forth &mdash; just a confirmed seat for the date, time and party size you choose.
          </p>
          <div className="hero-actions">
            <Link to="/register" className="btn btn-primary">
              Reserve a Table
            </Link>
            <Link to="/login" className="btn btn-outline btn-outline-light">
              Sign In
            </Link>
          </div>
        </div>
      </section>

      <section className="container how-it-works">
        <div className="section-heading">
          <span className="eyebrow">How it works</span>
          <h2>Three steps to your table</h2>
        </div>

        <div className="steps-grid">
          <div className="step">
            <span className="step-number">01</span>
            <h3>Choose date &amp; party size</h3>
            <p>Tell us when you're coming and how many are joining you.</p>
          </div>
          <div className="step">
            <span className="step-number">02</span>
            <h3>Pick an available table</h3>
            <p>We only show tables that are actually free for that slot &mdash; no conflicts.</p>
          </div>
          <div className="step">
            <span className="step-number">03</span>
            <h3>Confirm instantly</h3>
            <p>Your reservation is confirmed immediately and saved to your account.</p>
          </div>
        </div>
      </section>

      <section className="gallery container">
        <img
          src="https://images.unsplash.com/photo-1517248135467-4c7edcad34c4?auto=format&fit=crop&w=900&q=80"
          alt="Plated dish at Maison Doré"
        />
        <img
          src="https://images.unsplash.com/photo-1466978913421-dad2ebd01d17?auto=format&fit=crop&w=900&q=80"
          alt="Dining room interior"
        />
      </section>
    </div>
  );
}
