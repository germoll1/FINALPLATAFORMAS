import { useFetch } from "./useFetch";
export function useRanking(mode) {
  return useFetch("/ranking?mode=" + mode);
}
