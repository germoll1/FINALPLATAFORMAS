import React from "react";
export default function FormField({ label, ...input }) {
  return (
    <label>
      {label}
      <input className="form-control" required {...input} />
    </label>
  );
}
