// Validare pe server: datele de la client nu sunt niciodata de incredere.
// Valorile din ENUM trebuie sa fie identice cu cele din database/schema.sql
// si din frontend/src/constants.js.
export const TIPURI = ["Compus", "Izolare", "Cardio"];
export const NIVELURI = ["Incepator", "Intermediar", "Avansat"];

const NUME_MAX = 100;
const TEXT_MAX = 2000;
const DATA_RE = /^\d{4}-\d{2}-\d{2}$/; // 2026-12-08
const VIDEO_RE = /^[\w-]{6,20}$/; // id YouTube

// Detaliile exercitiului se salveaza impreuna, in coloana JSON "detalii"
const DETALII_TEXT = { descriere: TEXT_MAX, respiratie: TEXT_MAX, sfat: TEXT_MAX, videoCautare: 200 };
const DETALII_LISTA = ["muschiPrincipali", "muschiSecundari", "pasi", "greseli"];

function esteText(v, max) {
  return typeof v === "string" && v.length <= max;
}

// Intoarce:
//   erori   - lista de mesaje
//   date    - coloanele tabelei aparate (numele coloanelor, nu ce a trimis clientul)
//   detalii - campurile care merg in coloana JSON
// partial = true pentru PATCH (se verifica doar campurile trimise)
export function valideazaAparat(body, { partial = false } = {}) {
  const erori = [];
  const date = {};
  const detalii = {};

  // nume: obligatoriu la adaugare
  if (!partial || body.nume !== undefined) {
    if (typeof body.nume !== "string" || body.nume.trim() === "") {
      erori.push("nume este obligatoriu");
    } else if (body.nume.trim().length > NUME_MAX) {
      erori.push(`nume are maximum ${NUME_MAX} de caractere`);
    } else {
      date.nume = body.nume.trim();
    }
  }

  // grupa_id: null sau lipsa inseamna fara grupa; existenta o verifica cheia straina
  if (!partial || body.grupa_id !== undefined) {
    const g = body.grupa_id ?? null;
    if (g !== null && (!Number.isInteger(g) || g <= 0)) {
      erori.push("grupa_id trebuie sa fie un id valid sau null");
    } else {
      date.grupa_id = g;
    }
  }

  // functional: true sau false, implicit false (aparat nou, neverificat)
  if (body.functional !== undefined) {
    if (typeof body.functional !== "boolean") {
      erori.push("functional trebuie sa fie true sau false");
    } else {
      date.functional = body.functional;
    }
  } else if (!partial) {
    date.functional = false;
  }

  // tip si nivel: valorile din ENUM sau null
  for (const [camp, valori] of [["tip", TIPURI], ["nivel", NIVELURI]]) {
    if (body[camp] === undefined) continue;
    if (body[camp] === null || valori.includes(body[camp])) date[camp] = body[camp];
    else erori.push(`${camp} trebuie sa fie una din: ${valori.join(", ")}`);
  }

  if (body.img !== undefined) {
    if (body.img === null || esteText(body.img, 200)) date.img = body.img;
    else erori.push("img trebuie sa fie text de maximum 200 de caractere");
  }

  // defectData / defectNota din aplicatie devin defect_data / defect_nota in baza de date
  if (body.defectData !== undefined) {
    if (body.defectData === null || (typeof body.defectData === "string" && DATA_RE.test(body.defectData))) {
      date.defect_data = body.defectData;
    } else {
      erori.push("defectData trebuie sa fie o data de forma AAAA-LL-ZZ");
    }
  }

  if (body.defectNota !== undefined) {
    if (body.defectNota === null || esteText(body.defectNota, 300)) date.defect_nota = body.defectNota;
    else erori.push("defectNota trebuie sa fie text de maximum 300 de caractere");
  }

  // Detaliile exercitiului
  for (const [camp, max] of Object.entries(DETALII_TEXT)) {
    if (body[camp] === undefined) continue;
    if (body[camp] === null || esteText(body[camp], max)) detalii[camp] = body[camp];
    else erori.push(`${camp} trebuie sa fie text de maximum ${max} de caractere`);
  }

  for (const camp of DETALII_LISTA) {
    if (body[camp] === undefined) continue;
    const v = body[camp];
    if (v === null || (Array.isArray(v) && v.length <= 20 && v.every((x) => esteText(x, 500)))) {
      detalii[camp] = v;
    } else {
      erori.push(`${camp} trebuie sa fie o lista de texte`);
    }
  }

  if (body.video !== undefined) {
    if (body.video === null || (typeof body.video === "string" && VIDEO_RE.test(body.video))) {
      detalii.video = body.video;
    } else {
      erori.push("video trebuie sa fie un id YouTube");
    }
  }

  // program: cel mult 3 randuri, fiecare cu nivel, volum, intensitate, pauza
  if (body.program !== undefined) {
    const p = body.program;
    const randValid = (r) =>
      r && typeof r === "object" && ["nivel", "volum", "intensitate", "pauza"].every((k) => esteText(r[k], 100));
    if (p === null || (Array.isArray(p) && p.length <= 3 && p.every(randValid))) {
      detalii.program = p;
    } else {
      erori.push("program trebuie sa fie o lista de randuri cu nivel, volum, intensitate si pauza");
    }
  }

  return { erori, date, detalii };
}

// Id-urile din adresa vin ca text; se accepta doar numere intregi pozitive
export function parseId(value) {
  const id = Number(value);
  return Number.isInteger(id) && id > 0 ? id : null;
}