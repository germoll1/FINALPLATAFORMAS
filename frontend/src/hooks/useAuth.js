import { useContext } from "react";
import { Context } from "../context/Auth";
export const useAuth = () => useContext(Context);
