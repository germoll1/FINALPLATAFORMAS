import FormField from "../components/molecules/FormField";
import { toast } from "react-toastify";
import React, { useState } from "react";
import { Link, useNavigate } from "react-router-dom";
import { api } from "../services/api";
import { useAuth } from "../hooks/useAuth";
import { Page, Message } from "../components/UI";
export function Welcome() {
  return (
    <main id="pantallaBienvenida" className="welcome">
      <div className="container text-center">
        <p className="eyebrow">PONÉ A PRUEBA LO QUE SABÉS</p>
        <h1 className="bienvenida">Desafío Mental</h1>
        <p className="lead my-4">
          Elegí una temática, respondé y superá tu mejor marca.
        </p>
        <Link to="/login" className="btn btnCrearCuenta btn-lg px-5">
          Ir al juego
        </Link>
        <div className="welcome-topics">
          Geografía · Música · Cine · Filosofía
        </div>
      </div>
    </main>
  );
}
export function Account({ register = false }) {
  const { setUser } = useAuth(),
    navigate = useNavigate();
  const [error, setError] = useState(""),
    [message, setMessage] = useState(""),
    [busy, setBusy] = useState(false);
  async function submit(e) {
    e.preventDefault();
    if (busy) return;
    setBusy(true);
    setError("");
    setMessage("");
    const data = Object.fromEntries(new FormData(e.currentTarget));
    try {
      if (register) {
        const result = await api("/auth/register", "POST", data);
        toast.success(result.message);
        setMessage(result.message);
      } else {
        setUser(await api("/auth/login", "POST", data));
        navigate("/menu");
      }
    } catch (e) {
      setError(e.message);
    } finally {
      setBusy(false);
    }
  }
  return (
    <Page title={register ? "Registro de usuario" : "Inicio de sesión"} purple>
      <div className="account-card">
        <form onSubmit={submit}>
          {register && (
            <FormField
              label="Nombre"
              name="name"
              autoComplete="name"
              maxLength={80}
            />
          )}
          <FormField
            label="Email"
            name="email"
            type="email"
            autoComplete="email"
            maxLength={254}
          />
          <FormField
            label="Contraseña"
            name="password"
            type="password"
            autoComplete={register ? "new-password" : "current-password"}
            minLength={8}
            maxLength={128}
          />
          {register && <p className="small">Usá al menos 8 caracteres.</p>}
          <button disabled={busy} className="btn boton-respuesta w-100">
            {busy ? "Procesando…" : register ? "Registrarse" : "Ingresar"}
          </button>
        </form>
        <Message>{error}</Message>
        <Message success>{message}</Message>
        <Link
          className="btn btnCrearCuenta w-100 mt-3"
          to={register ? "/login" : "/registro"}
        >
          {register ? "Ya tengo una cuenta" : "Crear una cuenta"}
        </Link>
        <Link to="/" className="btn btnVolverPrincipal w-100 mt-3">
          Volver
        </Link>
      </div>
    </Page>
  );
}
