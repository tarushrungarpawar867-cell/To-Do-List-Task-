import React from "react";
import { Link } from "react-router-dom";

export default function NotFoundPage() {
  return (
    <main className="container">
      <section className="card page">
        <h1>Page not found</h1>
        <p>There is nothing at this address.</p>
        <Link to="/">Go back home</Link>
      </section>
    </main>
  );
}
