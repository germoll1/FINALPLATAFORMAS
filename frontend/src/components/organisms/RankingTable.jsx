import React from "react";
export default function RankingTable({ rows }) {
  return (
    <div className="table-responsive">
      <table className="table table-striped">
        <thead>
          <tr>
            {[
              "Posición",
              "Jugador",
              "Partidas",
              "Récord",
              "Aciertos",
              "Mejor racha",
            ].map((t) => (
              <th key={t}>{t}</th>
            ))}
          </tr>
        </thead>
        <tbody>
          {rows.map((r, i) => (
            <tr key={r.id}>
              <td>{i + 1}</td>
              <td>{r.name}</td>
              <td>{r.completed}</td>
              <td>{r.maxScore}</td>
              <td>{r.percentage.toFixed(1)}%</td>
              <td>{r.bestStreak}</td>
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  );
}
