// Herramienta opcional para Windows. Usa solamente la instancia privada .local.
import { spawn, execFileSync } from "node:child_process";
import { readFileSync, writeFileSync, existsSync, unlinkSync } from "node:fs";
import { randomBytes } from "node:crypto";
import { resolve } from "node:path";
import { parseEnv } from "node:util";
const config = parseEnv(readFileSync("backend/.env", "utf8"));
const url = new URL(config.DATABASE_URL);
if (
  url.host !== "127.0.0.1:3319" ||
  url.username !== "desafio" ||
  url.pathname !== "/desafio_final" ||
  !/^[a-f0-9]{48}$/.test(url.password)
)
  throw Error("Para MySQL externo, iniciar desde backend con npm start.");
const base = resolve(".local");
const server = resolve(base, "bin/mysqld.exe");
const data = resolve(base, "data");
const rootFile = resolve(base, "root.cnf");
const init = resolve(base, "setup.sql");
const args = [
  "--no-defaults",
  "--basedir=" + base,
  "--datadir=" + data,
  "--port=3319",
  "--bind-address=127.0.0.1",
  "--mysqlx=OFF",
  "--innodb-buffer-pool-size=64M",
];
function admin(action) {
  execFileSync(
    resolve(base, "bin/mysqladmin.exe"),
    [
      "--defaults-file=" + rootFile,
      "--protocol=tcp",
      "--host=127.0.0.1",
      "--port=3319",
      action,
    ],
    { stdio: "pipe", timeout: 6000 },
  );
}
if (process.argv[2] === "stop") {
  admin("shutdown");
  process.exit();
}
if (!existsSync(data)) {
  const pass = randomBytes(32).toString("hex");
  writeFileSync(rootFile, "[client]\nuser=root\npassword=" + pass + "\n", {
    flag: "wx",
  });
  writeFileSync(
    init,
    [
      "ALTER USER 'root'@'localhost' IDENTIFIED BY '" + pass + "';",
      "CREATE DATABASE desafio_final CHARACTER SET utf8mb4;",
      "CREATE USER 'desafio'@'127.0.0.1' IDENTIFIED BY '" + url.password + "';",
      "GRANT ALL ON desafio_final.* TO 'desafio'@'127.0.0.1';",
    ].join("\n"),
    { flag: "wx" },
  );
  execFileSync(
    server,
    [...args, "--initialize-insecure", "--init-file=" + init],
    { stdio: "inherit" },
  );
  unlinkSync(init);
}
try {
  admin("status");
  console.log("MySQL ya está iniciado.");
  process.exit();
} catch {}
const child = spawn(server, args, {
  detached: true,
  windowsHide: true,
  stdio: "ignore",
});
child.unref();
for (let i = 0; i < 40; i++) {
  await new Promise((r) => setTimeout(r, 500));
  try {
    admin("status");
    console.log("MySQL local disponible en el puerto 3319.");
    process.exit();
  } catch {}
  if (child.exitCode !== null) break;
}
throw Error("Revisar el registro .err en .local/data y el puerto 3319.");
