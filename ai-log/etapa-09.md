# Stage 9: AI log

## Tools
- Claude

## Conversations
[https://claude.ai/chat/d57addef-b220-4c7d-8b0c-76d865635a12] (backend propriu cu Node.js si Express)

## Key requests
### 1. Serverul Express
- Asked: Inlocuirea json-server cu un API propriu, dupa ghidul Etapei 9, adaptat la resursa `aparate`.
- Got: Folderul `backend/` cu `package.json` (`"type": "module"`, comenzile `start` si `dev`), `app.js` (CORS, `express.json()`, `/health`, ruta de 404, tratarea centralizata a erorilor), `server.js` si routerul `routes/aparate.js` cu cele cinci rute.
- Changed or rejected: Datele initiale nu sunt scrise de mana in fisierul cu rute: am mutat fostul `frontend/db.json` in `backend/src/date-initiale.json`, iar serverul il citeste la pornire, ca sa pastrez cele 8 aparate cu toate detaliile. Am adaugat si un raspuns 400 pentru un corp JSON stricat, in loc de 500.

### 2. Validarea pe server
- Asked: Validarea datelor primite, cu mesaje clare si coduri HTTP corecte.
- Got: `validation.js` cu lista alba de campuri: `nume` obligatoriu (maximum 100 de caractere), `grupa` dintre cele sase valori, `functional` boolean, plus verificarea campurilor optionale de detaliu (texte, liste, valori fixe pentru `tip` si `nivel`, data defectului, programul pe niveluri).
- Changed or rejected: Validarea campurilor de detaliu a fost necesara pentru ca butonul "Anuleaza" de dupa stergere trimite aparatul intreg inapoi la server. Un `id` trimis de client este ignorat, deci aparatul readus primeste un id nou.

### 3. Frontendul si eliminarea json-server
- Asked: Legarea aplicatiei React la noul server.
- Got: In `api.js`, functia `request` citeste mesajul `{ error }` trimis de server. Din `frontend/package.json` au disparut scriptul `api` si pachetul `json-server`.
- Changed or rejected: Componentele nu s-au schimbat, pentru ca toate cererile erau deja in `api.js`. Am testat rutele cu curl (200, 201, 400, 404, 204) si aplicatia in browser inainte de commit.