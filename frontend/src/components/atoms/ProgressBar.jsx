import React from "react";
export default function ProgressBar({ value, max }) {
  const color = value <= 5 ? "danger" : value <= 10 ? "warning" : "success";
  return (
    <div
      className="progress"
      role="progressbar"
      aria-label="Tiempo restante"
      aria-valuenow={value}
      aria-valuemin={0}
      aria-valuemax={max}
    >
      <div
        className={"progress-bar bg-" + color}
        style={{ width: Math.min(100, (value / max) * 100) + "%" }}
      />
    </div>
  );
}
