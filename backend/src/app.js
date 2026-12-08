import express from "express";
import cors from "cors";
import aparateRouter from "./routes/aparate.js";
import grupeRouter from "./routes/grupe.js";

const app = express();

// CORS: browserul blocheaza cererile de pe :5173 catre :3001
// daca serverul nu spune explicit ca le permite
app.use(cors({ origin: process.env.CORS_ORIGIN || "http://localhost:5173" }));

// Transforma corpul JSON al cererii in req.body
app.use(express.json());

app.get("/health", (req, res) => {
  res.json({ status: "ok" });
});

app.use("/aparate", aparateRouter);
app.use("/grupe", grupeRouter);

// Ruta necunoscuta
app.use((req, res) => {
  res.status(404).json({ error: "Ruta nu exista" });
});

// Tratare centralizata a erorilor (Express 5 trimite aici si erorile async)
app.use((err, req, res, next) => {
  // Cheie straina invalida, de exemplu grupa_id inexistent
  if (err.code === "ER_NO_REFERENCED_ROW_2") {
    return res.status(400).json({ error: "Grupa nu exista" });
  }
  // JSON stricat in corpul cererii: e greseala clientului, nu a serverului
  if (err.type === "entity.parse.failed") {
    return res.status(400).json({ error: "Corpul cererii nu este JSON valid" });
  }
  console.error(err);
  const status = err.status || 500;
  res.status(status).json({ error: status === 500 ? "Eroare interna" : err.message });
});

export default app;