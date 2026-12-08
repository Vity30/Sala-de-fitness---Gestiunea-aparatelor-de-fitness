import { Router } from "express";
import { pool } from "../db.js";
import { parseId, valideazaAparat } from "../validation.js";

const router = Router();

// Etapa 10: utilizator demo fix. In Etapa 11 este inlocuit cu id-ul din token.
const DEMO_USER_ID = 1;

// JOIN cu grupe, ca raspunsul sa contina si numele grupei
const SELECT_APARAT = `
  SELECT a.id, a.nume, a.grupa_id, g.cod AS grupa_cod, g.nume AS grupa_nume,
         a.functional, a.tip, a.nivel, a.img, a.defect_data, a.defect_nota,
         a.detalii, a.created_at
  FROM aparate a
  LEFT JOIN grupe g ON g.id = a.grupa_id
`;

// Coloana JSON poate veni ca text (MariaDB) sau deja ca obiect
function citesteDetalii(valoare) {
  if (!valoare) return {};
  return typeof valoare === "string" ? JSON.parse(valoare) : valoare;
}

// Randul din baza de date -> obiectul pe care il asteapta frontendul
function mapAparat(row) {
  const { grupa_cod, defect_data, defect_nota, detalii, ...rest } = row;
  return {
    ...rest,
    functional: Boolean(row.functional), // MariaDB intoarce BOOLEAN ca 0 sau 1
    grupa: grupa_cod, // codul (Legs, Push...), folosit de frontend pentru emoji si filtre
    defectData: defect_data,
    defectNota: defect_nota,
    ...citesteDetalii(detalii),
  };
}

async function getAparat(id, userId) {
  const [rows] = await pool.query(`${SELECT_APARAT} WHERE a.id = ? AND a.user_id = ?`, [id, userId]);
  return rows.length ? mapAparat(rows[0]) : null;
}

// Valideaza :id si incarca aparatul, sau raspunde cu 400 / 404
async function loadAparat(req, res) {
  const id = parseId(req.params.id);
  if (!id) {
    res.status(400).json({ error: "Id invalid" });
    return null;
  }
  const aparat = await getAparat(id, DEMO_USER_ID);
  if (!aparat) {
    res.status(404).json({ error: "Aparatul nu exista" });
    return null;
  }
  return aparat;
}

// GET /aparate
router.get("/", async (req, res) => {
  const [rows] = await pool.query(`${SELECT_APARAT} WHERE a.user_id = ? ORDER BY a.id`, [DEMO_USER_ID]);
  res.json(rows.map(mapAparat));
});

// GET /aparate/:id
router.get("/:id", async (req, res) => {
  const aparat = await loadAparat(req, res);
  if (aparat) res.json(aparat);
});

// POST /aparate
router.post("/", async (req, res) => {
  const { erori, date, detalii } = valideazaAparat(req.body ?? {});
  if (erori.length > 0) {
    return res.status(400).json({ error: erori.join("; ") });
  }
  // Coloanele vin din valideazaAparat, valorile merg separat ca parametri (?): fara SQL injection
  const coloane = ["user_id", ...Object.keys(date), "detalii"];
  const valori = [DEMO_USER_ID, ...Object.values(date), JSON.stringify(detalii)];
  const [result] = await pool.query(
    `INSERT INTO aparate (${coloane.join(", ")}) VALUES (${coloane.map(() => "?").join(", ")})`,
    valori
  );
  res.status(201).json(await getAparat(result.insertId, DEMO_USER_ID));
});

// PATCH /aparate/:id (modificare partiala)
router.patch("/:id", async (req, res) => {
  const aparat = await loadAparat(req, res);
  if (!aparat) return;
  const { erori, date, detalii } = valideazaAparat(req.body ?? {}, { partial: true });
  if (erori.length > 0) {
    return res.status(400).json({ error: erori.join("; ") });
  }

  // Detaliile trimise se combina cu cele existente
  if (Object.keys(detalii).length > 0) {
    const [[rand]] = await pool.query("SELECT detalii FROM aparate WHERE id = ?", [aparat.id]);
    date.detalii = JSON.stringify({ ...citesteDetalii(rand.detalii), ...detalii });
  }

  const coloane = Object.keys(date); // doar coloanele acceptate de valideazaAparat
  if (coloane.length === 0) {
    return res.status(400).json({ error: "Nimic de actualizat" });
  }
  const set = coloane.map((col) => `${col} = ?`).join(", ");
  await pool.query(`UPDATE aparate SET ${set} WHERE id = ? AND user_id = ?`, [
    ...coloane.map((col) => date[col]),
    aparat.id,
    DEMO_USER_ID,
  ]);
  res.json(await getAparat(aparat.id, DEMO_USER_ID));
});

// DELETE /aparate/:id
router.delete("/:id", async (req, res) => {
  const aparat = await loadAparat(req, res);
  if (!aparat) return;
  await pool.query("DELETE FROM aparate WHERE id = ? AND user_id = ?", [aparat.id, DEMO_USER_ID]);
  res.status(204).end();
});

export default router;