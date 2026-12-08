// Validare pe server: datele de la client nu sunt niciodata de incredere.
// Valorile fixe trebuie sa fie identice cu cele din frontend/src/constants.js.
export const GRUPE = ["Legs", "Push", "Pull", "Arms", "Cardio", "Core"];
export const TIPURI = ["Compus", "Izolare", "Cardio"];
export const NIVELURI = ["Incepator", "Intermediar", "Avansat"];

const NUME_MAX = 100;
const TEXT_MAX = 2000;
const DATA_RE = /^\d{4}-\d{2}-\d{2}$/; // 2026-12-08
const VIDEO_RE = /^[\w-]{6,20}$/; // id YouTube

// Campurile optionale de detaliu: text simplu, liste de text sau valori fixe.
// null inseamna "camp gol" si este acceptat peste tot.
const CAMPURI_TEXT = { img: 200, descriere: TEXT_MAX, respiratie: TEXT_MAX, sfat: TEXT_MAX, videoCautare: 200, defectNota: 300 };
const CAMPURI_LISTA = ["muschiPrincipali", "muschiSecundari", "pasi", "greseli"];
const CAMPURI_FIXE = { tip: TIPURI, nivel: NIVELURI };

function esteText(v, max) {
  return typeof v === "string" && v.length <= max;
}

// partial = true pentru PATCH (se verifica doar campurile trimise)
export function valideazaAparat(body, { partial = false } = {}) {
  const erori = [];
  const date = {};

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

  // grupa: una din valorile fixe, implicit Legs
  if (!partial || body.grupa !== undefined) {
    const g = body.grupa ?? "Legs";
    if (!GRUPE.includes(g)) {
      erori.push(`grupa trebuie sa fie una din: ${GRUPE.join(", ")}`);
    } else {
      date.grupa = g;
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

  // Campurile optionale: se verifica doar daca au fost trimise
  for (const [camp, max] of Object.entries(CAMPURI_TEXT)) {
    if (body[camp] === undefined) continue;
    if (body[camp] === null || esteText(body[camp], max)) date[camp] = body[camp];
    else erori.push(`${camp} trebuie sa fie text de maximum ${max} de caractere`);
  }

  for (const camp of CAMPURI_LISTA) {
    if (body[camp] === undefined) continue;
    const v = body[camp];
    if (v === null || (Array.isArray(v) && v.length <= 20 && v.every((x) => esteText(x, 500)))) {
      date[camp] = v;
    } else {
      erori.push(`${camp} trebuie sa fie o lista de texte`);
    }
  }

  for (const [camp, valori] of Object.entries(CAMPURI_FIXE)) {
    if (body[camp] === undefined) continue;
    if (body[camp] === null || valori.includes(body[camp])) date[camp] = body[camp];
    else erori.push(`${camp} trebuie sa fie una din: ${valori.join(", ")}`);
  }

  if (body.defectData !== undefined) {
    if (body.defectData === null || (typeof body.defectData === "string" && DATA_RE.test(body.defectData))) {
      date.defectData = body.defectData;
    } else {
      erori.push("defectData trebuie sa fie o data de forma AAAA-LL-ZZ");
    }
  }

  if (body.video !== undefined) {
    if (body.video === null || (typeof body.video === "string" && VIDEO_RE.test(body.video))) {
      date.video = body.video;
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
      date.program = p;
    } else {
      erori.push("program trebuie sa fie o lista de randuri cu nivel, volum, intensitate si pauza");
    }
  }

  return { erori, date };
}

// Id-urile din adresa vin ca text; se accepta doar numere intregi pozitive
export function parseId(value) {
  const id = Number(value);
  return Number.isInteger(id) && id > 0 ? id : null;
}