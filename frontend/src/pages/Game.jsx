import React from "react";
import { Link, useParams } from "react-router-dom";
import { labels } from "../services/api";
import { Page, Message, Loading } from "../components/UI";
import Button from "../components/atoms/Button";
import GameBoard from "../components/organisms/GameBoard";
import { useGame } from "../hooks/useGame";
export default function Game() {
  const { id } = useParams();
  return <Round key={id} id={id} />;
}
function Round({ id }) {
  const state = useGame(id);
  const { game, error, busy, reload, restart } = state;
  if (!game)
    return (
      <Page title="Partida">
        {error ? (
          <>
            <Message>{error}</Message>
            <Button onClick={reload}>Reintentar</Button>{" "}
            <Link to="/menu">Volver al menú</Link>
          </>
        ) : (
          <Loading />
        )}
      </Page>
    );
  const over = game.status !== "activa";
  const abandoned = game.status === "abandonada";
  const percent = game.answered
    ? Math.round((100 * game.correct) / game.answered)
    : 0;
  return (
    <Page title={over ? "Resultado de la partida" : "Preguntados"} purple>
      <div className="game-heading">
        <span>
          {labels[game.category]} · {labels[game.mode]}
        </span>
        <strong>Puntaje: {game.score}</strong>
      </div>
      <Message>{error}</Message>
      {!over ? (
        <GameBoard {...state} />
      ) : (
        <div className="result-card">
          <h2>{abandoned ? "Partida abandonada" : "¡Juego terminado!"}</h2>
          <p>{game.reason}</p>
          <p className="result-score">
            {game.score} <span>{game.score === 1 ? "punto" : "puntos"}</span>
          </p>
          <p>
            Respuestas enviadas: {game.answered} · Correctas: {game.correct} (
            {percent}%)
          </p>
          <p>Mejor racha: {game.bestStreak}</p>
          <p>
            {abandoned
              ? "Esta partida no suma a las estadísticas ni al ranking."
              : percent >= 80
                ? "¡Excelente resultado!"
                : percent >= 50
                  ? "¡Buen trabajo! Seguí practicando."
                  : "Cada partida es una oportunidad de aprender."}
          </p>
          <Button className="w-100 mt-3" disabled={busy} onClick={restart}>
            Reiniciar el Juego
          </Button>
          <Link className="btn btn-secondary w-100 mt-3" to="/menu">
            Volver al Menú principal
          </Link>
        </div>
      )}
    </Page>
  );
}
