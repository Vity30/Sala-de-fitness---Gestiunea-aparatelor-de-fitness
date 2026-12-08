import { Router } from "express";
import { pool } from "../db.js";

const router = Router();

// GET /grupe (lista comuna, folosita de select-ul din formular)
router.get("/", async (req, res) => {
  const [rows] = await pool.query("SELECT id, cod, nume FROM grupe ORDER BY id");
  res.json(rows);
});

export default router;