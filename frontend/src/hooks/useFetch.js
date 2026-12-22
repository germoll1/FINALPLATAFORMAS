import { useState, useEffect, useCallback } from "react";
import { api } from "../services/api";
// Cada URL tiene su propio estado. Una consulta vieja no puede pisar la nueva.
export function useFetch(path) {
  const [data, setData] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [version, setVersion] = useState(0);
  const refetch = useCallback(() => setVersion((v) => v + 1), []);
  useEffect(() => {
    let current = true;
    setLoading(true);
    setError("");
    api(path)
      .then((result) => {
        if (current) setData(result);
      })
      .catch((e) => {
        if (current) setError(e.message);
      })
      .finally(() => {
        if (current) setLoading(false);
      });
    return () => {
      current = false;
    };
  }, [path, version]);
  return { data, loading, error, refetch };
}
