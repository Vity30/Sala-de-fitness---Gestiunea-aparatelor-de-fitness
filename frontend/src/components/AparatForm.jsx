import { useState } from "react";
import { TIPURI } from "../constants.js";
import styles from "./AparatForm.module.css";

const NUME_MAX = 100;
const GOL = { nume: "", grupa_id: null, tip: null, functional: false };

// Formular controlat, folosit si la adaugare (pagina cu lista), si la editare (pagina de detaliu).
// grupe vin de la server (GET /grupe); initial = valorile de pornire; onSubmit = functia de salvare.
export default function AparatForm({
  grupe = [],
  initial = GOL,
  onSubmit,
  submitLabel = "Adauga aparatul",
  resetDupaSalvare = true,
  arataStatus = false,
}) {
  const [nume, setNume] = useState(initial.nume);
  const [grupaId, setGrupaId] = useState(initial.grupa_id ?? null);
  const [tip, setTip] = useState(initial.tip ?? null);
  const [functional, setFunctional] = useState(initial.functional);
  const [eroare, setEroare] = useState("");
  const [trimite, setTrimite] = useState(false);

  // Intoarce mesajul de eroare sau sirul gol daca datele sunt valide
  function valideaza() {
    const n = nume.trim();
    if (n === "") return "Numele aparatului este obligatoriu.";
    if (n.length > NUME_MAX) return `Numele are maximum ${NUME_MAX} de caractere.`;
    return "";
  }

  async function handleSubmit(e) {
    e.preventDefault(); // opreste reincarcarea paginii
    const mesaj = valideaza();
    if (mesaj) {
      setEroare(mesaj);
      return; // nu se trimite nimic la server
    }
    setEroare("");
    setTrimite(true);
    try {
      await onSubmit({ nume: nume.trim(), grupa_id: grupaId, tip, functional });
      if (resetDupaSalvare) {
        // campurile se golesc doar daca salvarea a reusit
        setNume(GOL.nume);
        setGrupaId(GOL.grupa_id);
        setTip(GOL.tip);
        setFunctional(GOL.functional);
      }
    } catch (err) {
      setEroare(err.message); // textul scris ramane in camp
    } finally {
      setTrimite(false);
    }
  }

  return (
    <form className={styles.form} onSubmit={handleSubmit} noValidate data-testid="form">
      <label className={styles.field}>
        Nume aparat
        <input
          type="text"
          value={nume}
          onChange={(e) => setNume(e.target.value)}
          placeholder="Ex: Aparat pentru umeri"
          maxLength={NUME_MAX}
          aria-invalid={Boolean(eroare)}
          data-testid="form-title"
        />
        <span className={styles.charCount}>
          {nume.length}/{NUME_MAX}
        </span>
      </label>

      <label className={styles.field}>
        Grupa musculara
        {/* valorile din select sunt text; se convertesc inapoi in numar sau null */}
        <select
          value={grupaId ?? ""}
          onChange={(e) => setGrupaId(e.target.value === "" ? null : Number(e.target.value))}
          data-testid="form-grupa_id"
        >
          <option value="">Fara grupa</option>
          {grupe.map((g) => (
            <option key={g.id} value={g.id}>
              {g.nume}
            </option>
          ))}
        </select>
      </label>

      <label className={styles.field}>
        Tip exercitiu
        <select
          value={tip ?? ""}
          onChange={(e) => setTip(e.target.value === "" ? null : e.target.value)}
          data-testid="form-tip"
        >
          <option value="">Nespecificat</option>
          {TIPURI.map((t) => (
            <option key={t.value} value={t.value}>
              {t.label}
            </option>
          ))}
        </select>
      </label>

      {/* Bifa apare doar la editare */}
      {arataStatus && (
        <label className={styles.checkbox}>
          <input
            type="checkbox"
            checked={functional}
            onChange={(e) => setFunctional(e.target.checked)}
            data-testid="form-functional"
          />
          Aparat functional
        </label>
      )}

      {eroare && (
        <p className="error" data-testid="form-error">
          {eroare}
        </p>
      )}

      <button
        type="submit"
        className={styles.submit}
        disabled={trimite}
        data-testid="form-submit"
      >
        {trimite ? "Se salveaza..." : submitLabel}
      </button>

      {!arataStatus && (
        <p className={styles.hint}>
          Aparatele noi apar ca <strong>defecte</strong> pana sunt verificate.
          Bifeaza-le din lista cand sunt functionale.
        </p>
      )}
    </form>
  );
}