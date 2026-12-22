import RankingTable from "../components/organisms/RankingTable";
import HistoryTable from "../components/organisms/HistoryTable";
import { useHistory } from "../hooks/useHistory";
import { useRanking } from "../hooks/useRanking";
import React, { useState } from "react";

import { labels } from "../services/api";
import { Page, Message, Back } from "../components/UI";
export function History() {
  const [filters, setFilters] = useState({
    category: "",
    mode: "",
    status: "",
    from: "",
    to: "",
  });
  const { data, loading, error } = useHistory(filters);
  const games = data || [];
  const select = (key, title, values) => (
    <label>
      {title}
      <select
        className="form-select"
        value={filters[key]}
        onChange={(e) => setFilters({ ...filters, [key]: e.target.value })}
      >
        <option value="">Todos</option>
        {values.map((v) => (
          <option key={v} value={v}>
            {labels[v]}
          </option>
        ))}
      </select>
    </label>
  );
  return (
    <Page title="Historial de partidas">
      <div className="filters">
        {select("category", "Categoría", [
          "geografia",
          "musica",
          "cine",
          "filosofia",
        ])}
        {select("mode", "Modo", ["clasico", "contrarreloj"])}
        {select("status", "Estado", ["completada", "abandonada", "activa"])}
        {["from", "to"].map((k) => (
          <label key={k}>
            {k === "from" ? "Desde" : "Hasta"}
            <input
              type="date"
              className="form-control"
              value={filters[k]}
              onChange={(e) => setFilters({ ...filters, [k]: e.target.value })}
            />
          </label>
        ))}
      </div>
      <button
        className="btn btn-outline-primary mb-3"
        onClick={() =>
          setFilters({ category: "", mode: "", status: "", from: "", to: "" })
        }
      >
        Limpiar filtros
      </button>
      <Message>{error}</Message>
      {loading ? (
        <p>Cargando historial…</p>
      ) : (
        <>
          <HistoryTable games={games} />
          {!games.length && (
            <p>No hay partidas que coincidan con estos filtros.</p>
          )}
        </>
      )}
      <Back />
    </Page>
  );
}
export function Ranking() {
  const [mode, setMode] = useState("contrarreloj");
  const { data, loading, error } = useRanking(mode);
  const rows = data || [];
  return (
    <Page title="Ranking general">
      <label>
        Modo
        <select
          className="form-select"
          value={mode}
          onChange={(e) => setMode(e.target.value)}
        >
          <option value="contrarreloj">Contrarreloj</option>
          <option value="clasico">Clásico</option>
        </select>
      </label>
      <p>
        Ordenado por récord de puntos y, en caso de empate, porcentaje de
        aciertos. Solo partidas completadas.
      </p>
      <Message>{error}</Message>
      {loading ? (
        <p>Cargando ranking…</p>
      ) : (
        <>
          <RankingTable rows={rows} />
          {!rows.length && (
            <p>Todavía no hay partidas completadas en este modo.</p>
          )}
        </>
      )}
      <Back />
    </Page>
  );
}
