import { useState } from "react";
import { toast } from "react-toastify";
import { api } from "../services/api";
import { useFetch } from "./useFetch";
export function useQuestions() {
  const list = useFetch("/admin/questions");
  const [busy, setBusy] = useState(false);
  async function change(path, method, data) {
    if (busy) return false;
    setBusy(true);
    try {
      const result = await api("/admin/" + path, method, data);
      toast.success(result.message);
      list.refetch();
      return true;
    } catch {
      return false;
    } finally {
      setBusy(false);
    }
  }
  return {
    ...list,
    busy,
    save: (q) =>
      change(
        q.id ? "questions/" + q.id : "questions",
        q.id ? "PUT" : "POST",
        q.data,
      ),
    remove: (id) => change("questions/" + id, "DELETE"),
    importBank: (category) => change("import", "POST", { category }),
  };
}
