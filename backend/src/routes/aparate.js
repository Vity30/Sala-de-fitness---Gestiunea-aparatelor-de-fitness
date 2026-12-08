import { readFileSync } from "node:fs";
import { Router } from "express";
import { parseId, valideazaAparat } from "../validation.js";

const router = Router();

// Etapa 9: datele stau in memorie si se pierd la repornire (Etapa 10 le muta in MariaDB).
// La pornire se incarca cele 8 aparate din date-initiale.json (fostul db.json).
const fisier = new URL("../date-initiale.json", import.meta.url);
let aparate = JSON.parse(readFileSync(fisier, "utf-8")).aparate;
let nextId = Math.max(0, ...aparate.map((a) => a.id)) + 1;

// Valideaza :id si gaseste aparatul, sau raspunde cu 400 / 404
function gasesteIndex(req, res) {
  const id = parseId(req.params.id);
  if (!id) {
    res.status(400).json({ error: "Id invalid" });
    return -1;
  }
  const index = aparate.findIndex((a) => a.id === id);
  if (index === -1) {
    res.status(404).json({ error: "Aparatul nu exista" });
  }
  return index;
}

// GET /aparate
router.get("/", (req, res) => {
  res.json(aparate);
});

// GET /aparate/:id
router.get("/:id", (req, res) => {
  const index = gasesteIndex(req, res);
  if (index === -1) return;
  res.json(aparate[index]);
});

// POST /aparate
router.post("/", (req, res) => {
  const { erori, date } = valideazaAparat(req.body ?? {});
  if (erori.length > 0) {
    return res.status(400).json({ error: erori.join("; ") });
  }
  // id-ul il da serverul; un id trimis de client este ignorat de validare
  const aparat = { id: nextId++, ...date };
  aparate.push(aparat);
  res.status(201).json(aparat);
});

// PATCH /aparate/:id (modificare partiala)
router.patch("/:id", (req, res) => {
  const index = gasesteIndex(req, res);
  if (index === -1) return;
  const { erori, date } = valideazaAparat(req.body ?? {}, { partial: true });
  if (erori.length > 0) {
    return res.status(400).json({ error: erori.join("; ") });
  }
  aparate[index] = { ...aparate[index], ...date };
  res.json(aparate[index]);
});

// DELETE /aparate/:id
router.delete("/:id", (req, res) => {
  const index = gasesteIndex(req, res);
  if (index === -1) return;
  aparate.splice(index, 1);
  res.status(204).end();
});

export default router;