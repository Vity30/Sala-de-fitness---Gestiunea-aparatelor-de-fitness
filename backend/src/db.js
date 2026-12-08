import mysql from "mysql2/promise";

// Pool-ul refoloseste conexiuni, in loc sa deschida una la fiecare cerere
export const pool = mysql.createPool({
  host: process.env.DB_HOST || "localhost",
  port: Number(process.env.DB_PORT) || 3306,
  user: process.env.DB_USER || "sala_fitness",
  password: process.env.DB_PASSWORD || "",
  database: process.env.DB_NAME || "sala_fitness",
  charset: "utf8mb4",
  // coloanele DATE vin ca text "2026-12-08", nu ca obiect Date (fara surprize de fus orar)
  dateStrings: ["DATE"],
  waitForConnections: true,
  connectionLimit: 10,
});