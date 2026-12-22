import axios from "axios";
import { toast } from "react-toastify";
const client = axios.create({
  baseURL: "/api",
  timeout: 15000,
  headers: { "X-Requested-With": "DesafioMental" },
});
export async function api(url, method = "GET", data) {
  try {
    return (await client.request({ url, method, data })).data;
  } catch (e) {
    const status = e.response?.status;
    const message =
      e.response?.data?.error || "No se pudo conectar con el servidor.";
    if (!(url === "/auth/me" && status === 401))
      toast.error(message, { toastId: message });
    throw Object.assign(new Error(message), { status });
  }
}
export const labels = {
  geografia: "Geografía",
  musica: "Música",
  cine: "Cine",
  filosofia: "Filosofía",
  clasico: "Clásico",
  contrarreloj: "Contrarreloj",
  completada: "Completada",
  abandonada: "Abandonada",
  activa: "En curso",
};
