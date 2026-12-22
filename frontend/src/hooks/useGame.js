import { useEffect, useCallback, useState, useRef } from "react";
import { useNavigate } from "react-router-dom";
import { toast } from "react-toastify";
import { api } from "../services/api";
import { useTimer } from "./useTimer";
export function useGame(id) {
  const [game, setGame] = useState(null);
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState("");
  const navigate = useNavigate();
  const pending = useRef(false);
  const previous = useRef(null);
  const retryAt = useRef(0);
  const request = useCallback(
    async (path = "", body) => {
      if (pending.current || (!path && Date.now() < retryAt.current)) return;
      pending.current = true;
      setBusy(true);
      try {
        const updated = await api(
          "/games/" + id + path,
          path ? "POST" : "GET",
          body,
        );
        if (
          previous.current?.id === updated.id &&
          previous.current.status === "activa" &&
          updated.status === "completada"
        )
          toast.success("Partida finalizada. Resultado guardado.");
        previous.current = updated;
        setGame(updated);
        setError("");
      } catch (e) {
        setError(e.message);
        retryAt.current = Date.now() + 3000;
      } finally {
        pending.current = false;
        setBusy(false);
      }
    },
    [id],
  );
  useEffect(() => {
    request();
    function visible() {
      if (document.visibilityState === "visible") request();
    }
    document.addEventListener("visibilitychange", visible);
    return () => document.removeEventListener("visibilitychange", visible);
  }, [request]);
  const remaining = useTimer(game, request);
  async function restart() {
    setBusy(true);
    try {
      const next = await api("/games", "POST", {
        category: game.category,
        mode: game.mode,
        count: game.total,
      });
      navigate("/partida/" + next.id);
    } catch (e) {
      setError(e.message);
    } finally {
      setBusy(false);
    }
  }
  return {
    game,
    busy,
    remaining,
    error,
    reload: () => {
      retryAt.current = 0;
      request();
    },
    restart,
    answer: (option) => request("/answer", { index: game.index, option }),
    next: () => request("/next", { index: game.index }),
    abandon: () => request("/abandon", {}),
  };
}
