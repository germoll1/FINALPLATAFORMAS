import React from "react";
import ProgressBar from "../atoms/ProgressBar";
export default function Timer({ remaining, mode }) {
  return (
    <div className="timer">
      <h2 className="h5">Tiempo restante: {remaining} segundos</h2>
      <ProgressBar value={remaining} max={mode === "clasico" ? 15 : 60} />
    </div>
  );
}
