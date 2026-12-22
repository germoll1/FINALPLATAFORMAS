import React from "react";
import { Link } from "react-router-dom";
import { labels } from "../../services/api";
export default function HistoryTable({ games }) {
  return (
    <div className="table-responsive">
      <table className="table table-striped">
        <thead>
          <tr>
            {[
              "Fecha",
              "Categoría",
              "Modo",
              "Estado",
              "Preguntas",
              "Correctas",
              "Puntaje",
              "Mejor racha",
              "Detalle",
            ].map((h) => (
              <th key={h}>{h}</th>
            ))}
          </tr>
        </thead>
        <tbody>
          {games.map((g) => (
            <tr key={g.id}>
              <td>{new Date(g.created).toLocaleString("es-AR")}</td>
              <td>{labels[g.category]}</td>
              <td>{labels[g.mode]}</td>
              <td>{labels[g.status]}</td>
              <td>{g.answered}</td>
              <td>{g.correct}</td>
              <td>{g.score}</td>
              <td>{g.bestStreak}</td>
              <td>
                <Link to={"/partida/" + g.id}>
                  {g.status === "activa" ? "Retomar" : "Ver resultado"}
                </Link>
              </td>
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  );
}
