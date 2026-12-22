import StatCard from "./molecules/StatCard";
import React from "react";
import { Link } from "react-router-dom";
export function Message({ children, success = false }) {
  return children ? (
    <p
      role={success ? "status" : "alert"}
      className={"alert " + (success ? "alert-success" : "alert-danger")}
    >
      {children}
    </p>
  ) : null;
}
export function Page({ title, children, purple = false }) {
  return (
    <main className={purple ? "page purple" : "page"}>
      <div className="container content">
        <h1 className="titulo mb-4">{title}</h1>
        {children}
      </div>
    </main>
  );
}
export function Back() {
  return (
    <Link className="btn btn-secondary mt-4" to="/menu">
      Volver al menú
    </Link>
  );
}
export function Loading() {
  return (
    <p role="status" className="p-4">
      Cargando…
    </p>
  );
}
export function Stats({ stats }) {
  return (
    <div className="stats-grid">
      {[
        ["Partidas completadas", stats.completed],
        ["Preguntas respondidas", stats.answered],
        ["Porcentaje de aciertos", stats.percentage.toFixed(1) + "%"],
        ["Puntaje máximo", stats.maxScore],
        ["Mejor racha", stats.bestStreak],
      ].map(([label, value]) => (
        <StatCard key={label} label={label} value={value} />
      ))}
    </div>
  );
}
