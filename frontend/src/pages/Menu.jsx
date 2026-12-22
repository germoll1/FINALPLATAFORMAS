import { toast } from "react-toastify";
import { useFetch } from "../hooks/useFetch";
import React, { useState } from "react";
import { Link, useNavigate } from "react-router-dom";
import { api, labels } from "../services/api";
import { useAuth } from "../hooks/useAuth";
import { Page, Message, Stats, Back } from "../components/UI";
export function Menu() {
  const { user, setUser } = useAuth();
  const navigate = useNavigate();
  const { data: stats, error: statsError } = useFetch("/stats");
  const { data: active, error: activeError } = useFetch("/games/active");
  const [error, setError] = useState("");
  async function logout() {
    try {
      await api("/auth/logout", "POST");
      setUser(null);
      navigate("/login");
    } catch (e) {
      setError(e.message);
    }
  }
  return (
    <Page title={"Bienvenido, " + user.name}>
      <Message>{error || statsError || activeError}</Message>
      <Link
        to={active ? "/partida/" + active.id : "/jugar"}
        className="btn boton-jugar w-100 mb-4"
      >
        {active ? "RETOMAR PARTIDA" : "JUGAR"}
      </Link>
      <h2>Mis estadísticas</h2>
      {stats ? <Stats stats={stats} /> : <p>Cargando estadísticas…</p>}
      <h2 className="mt-5">Menú de funcionalidades</h2>
      <div className="d-grid gap-3 mt-3">
        <Link className="btn btn-outline-primary" to="/historial">
          Ver historial de partidas
        </Link>
        <Link className="btn btn-outline-primary" to="/ranking">
          Ver ranking general
        </Link>
        {user.role === "admin" && (
          <Link className="btn btn-outline-primary" to="/administracion">
            Administrar preguntas
          </Link>
        )}
        <button onClick={logout} className="btn btn-secondary">
          Cerrar sesión
        </button>
      </div>
    </Page>
  );
}
export function Setup() {
  const bank = useFetch("/categories");
  const categories = bank.data || [];
  const [category, setCategory] = useState(""),
    [mode, setMode] = useState("contrarreloj"),
    [count, setCount] = useState(5),
    [error, setError] = useState(""),
    [busy, setBusy] = useState(false),
    navigate = useNavigate();
  const available = categories.find((c) => c.id === category)?.count || 0;
  async function start() {
    if (
      mode === "clasico" &&
      (!Number.isInteger(+count) || +count < 1 || +count > available)
    ) {
      toast.warning("Elegí entre 1 y " + available + " preguntas disponibles.");
      return;
    }
    setBusy(true);
    setError("");
    try {
      const game = await api("/games", "POST", {
        category,
        mode,
        count: Number(count),
      });
      navigate("/partida/" + game.id);
    } catch (e) {
      setError(e.message);
    } finally {
      setBusy(false);
    }
  }
  return (
    <Page title="Elegí una temática">
      <Message>{bank.error}</Message>
      {bank.loading && <p>Cargando categorías…</p>}
      <div className="category-grid">
        {categories.map((c) => (
          <button
            key={c.id}
            aria-pressed={c.id === category}
            disabled={busy}
            className={
              "btn btn-categoria " +
              (category === c.id ? "btn-primary" : "btn-outline-primary")
            }
            onClick={() => {
              if (!c.count) {
                toast.warning("La categoría no tiene preguntas suficientes.");
                return;
              }
              setCategory(c.id);
              setCount(Math.min(5, c.count));
            }}
          >
            {labels[c.id]}
            <small>{c.count} preguntas disponibles</small>
          </button>
        ))}
      </div>
      <label className="mt-4">
        Modo de juego
        <select
          className="form-select"
          value={mode}
          onChange={(e) => setMode(e.target.value)}
        >
          <option value="contrarreloj">
            Contrarreloj · 60 segundos en total
          </option>
          <option value="clasico">Clásico · 15 segundos por pregunta</option>
        </select>
      </label>
      {mode === "clasico" ? (
        <label>
          Cantidad de preguntas
          <input
            className="form-control"
            type="number"
            min={1}
            max={available}
            value={count}
            onChange={(e) => setCount(e.target.value)}
          />
        </label>
      ) : (
        <p className="mt-3">
          Tenés un minuto para sumar la mayor cantidad de aciertos. El reloj
          sigue corriendo entre preguntas. No se repiten dentro de la ronda.
        </p>
      )}
      <Message>{error}</Message>
      <button
        className="btn btn-primary w-100 mt-3"
        disabled={busy || !category || !available}
        onClick={start}
      >
        {busy ? "Preparando…" : "Comenzar partida"}
      </button>
      <Back />
    </Page>
  );
}
