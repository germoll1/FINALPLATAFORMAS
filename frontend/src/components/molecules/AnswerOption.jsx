import React from "react";
export default function AnswerOption({
  text,
  index,
  feedback,
  onSelect,
  disabled,
}) {
  let color = "";
  if (feedback?.correctIndex === index) color = "respuesta-correcta";
  else if (feedback?.selected === index) color = "respuesta-incorrecta";
  return (
    <button
      className={"boton-respuestajuego " + color}
      disabled={disabled || !!feedback}
      onClick={() => onSelect(index)}
    >
      {text}
    </button>
  );
}
