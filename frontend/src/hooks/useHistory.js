import { useFetch } from "./useFetch";
export function useHistory(filters) {
  const params = new URLSearchParams();
  for (const [key, value] of Object.entries(filters)) {
    if (!value) continue;
    if (key === "from")
      params.set(key, new Date(value + "T00:00:00").toISOString());
    else if (key === "to")
      params.set(key, new Date(value + "T23:59:59.999").toISOString());
    else params.set(key, value);
  }
  return useFetch("/games?" + params);
}
