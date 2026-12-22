import fs from "node:fs";
import { randomBytes } from "node:crypto";
const random = () => randomBytes(24).toString("hex");
if (!fs.existsSync(".env")) {
  const config = fs
    .readFileSync(".env.example", "utf8")
    .replace("CAMBIAR", random())
    .replace("JWT_SECRET=", "JWT_SECRET=" + random())
    .replace("ADMIN_PASSWORD=", "ADMIN_PASSWORD=" + random().slice(0, 18));
  fs.writeFileSync(".env", config, { flag: "wx" });
  console.log("Configuración creada en backend/.env");
}
