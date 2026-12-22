import React, { useEffect } from "react";
import { ToastContainer } from "react-toastify";
import {
  BrowserRouter,
  Routes,
  Route,
  Navigate,
  Outlet,
  Link,
  useLocation,
} from "react-router-dom";
import "bootstrap/dist/css/bootstrap.min.css";
import "./original.css";
import "./styles.css";
import { useAuth } from "./hooks/useAuth";
import { AuthProvider } from "./context/Auth";
import { Welcome, Account } from "./pages/Account";
import { Menu, Setup } from "./pages/Menu";
import Game from "./pages/Game";
import { History, Ranking } from "./pages/Records";
import Admin from "./pages/Admin";
import { Page, Message, Loading } from "./components/UI";
function Protected({ admin = false }) {
  const { user, loading, error, restore } = useAuth();
  if (loading) return <Loading />;
  if (error)
    return (
      <Page title="Conexión al servidor">
        <Message>{error}</Message>
        <button className="btn btn-primary" onClick={restore}>
          Reintentar
        </button>
      </Page>
    );
  if (!user) return <Navigate to="/login" replace />;
  if (admin && user.role !== "admin") return <Navigate to="/menu" replace />;
  return <Outlet />;
}
function ScrollToTop() {
  const { pathname } = useLocation();
  useEffect(() => {
    window.scrollTo(0, 0);
  }, [pathname]);
  return null;
}
export default function App() {
  return (
    <BrowserRouter>
      <ToastContainer position="top-right" autoClose={3200} limit={3} />
      <ScrollToTop />
      <AuthProvider>
        <Routes>
          <Route path="/" element={<Welcome />} />
          <Route path="/login" element={<Account key="login" />} />
          <Route
            path="/registro"
            element={<Account register key="registro" />}
          />
          <Route element={<Protected />}>
            <Route path="/menu" element={<Menu />} />
            <Route path="/jugar" element={<Setup />} />
            <Route path="/partida/:id" element={<Game />} />
            <Route path="/historial" element={<History />} />
            <Route path="/ranking" element={<Ranking />} />
          </Route>
          <Route element={<Protected admin />}>
            <Route path="/administracion" element={<Admin />} />
          </Route>
          <Route
            path="*"
            element={
              <Page title="Página no encontrada">
                <Link to="/">Volver al inicio</Link>
              </Page>
            }
          />
        </Routes>
      </AuthProvider>
    </BrowserRouter>
  );
}
