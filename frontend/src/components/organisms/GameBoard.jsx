import React from "react";
import Timer from "../molecules/Timer";
import AnswerOption from "../molecules/AnswerOption";
import Button from "../atoms/Button";
import ConfirmModal from "./ConfirmModal";
import { useModal } from "../../hooks/useModal";
export default function GameBoard({
  game,
  remaining,
  busy,
  answer,
  next,
  abandon,
}) {
  const modal = useModal();
  const { question, feedback, index, total, mode, streak } = game;
  return (
    <>
      <p className="mt-4">
        Pregunta {index + 1} de {total} · Racha: {streak} · Valor:{" "}
        {question.points} {question.points === 1 ? "punto" : "puntos"}
      </p>
      <Timer remaining={remaining} mode={mode} />
      <h2 className="question">{question.text}</h2>
      {question.options.map((text, i) => (
        <AnswerOption
          key={i}
          text={text}
          index={i}
          feedback={feedback}
          onSelect={answer}
          disabled={busy || remaining === 0}
        />
      ))}
      <p role="status" className="feedback">
        {feedback &&
          (feedback.timeout
            ? "Se terminó el tiempo."
            : feedback.correct
              ? "¡Respuesta correcta!"
              : "Respuesta incorrecta.")}{" "}
        {feedback &&
          !feedback.correct &&
          "La correcta era: " + question.options[feedback.correctIndex]}
      </p>
      {question.source !== "local" && <p>Fuente: {question.source}</p>}
      {feedback && (
        <Button className="w-100 btnSiguiente" disabled={busy} onClick={next}>
          {index === total - 1 ? "Mostrar Resultado" : "Siguiente pregunta"}
        </Button>
      )}
      <Button
        variant="outline-light"
        className="w-100 mt-3"
        disabled={busy}
        onClick={() => modal.open()}
      >
        Abandonar partida
      </Button>
      <ConfirmModal
        {...modal}
        title="¿Abandonar partida?"
        busy={busy}
        label="Sí, abandonar"
        confirm={abandon}
      >
        La partida se registrará como abandonada y no sumará al ranking ni a las
        estadísticas. El reloj sigue corriendo.
      </ConfirmModal>
    </>
  );
}
