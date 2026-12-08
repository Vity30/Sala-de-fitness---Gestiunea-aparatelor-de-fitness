# Stage 10: AI log

## Tools
- Claude

## Conversations
[https://claude.ai/chat/d57addef-b220-4c7d-8b0c-76d865635a12] (MariaDB in Docker, CRUD complet)

## Key requests
### 1. Baza de date si schema
- Asked: Mutarea datelor din memoria serverului in MariaDB, rulata cu Docker Compose, dupa ghidul Etapei 10, adaptat la aparate.
- Got: `docker-compose.yml` (MariaDB 11.4, volum pentru date, healthcheck), `.env.example` in radacina si `database/schema.sql` cu trei tabele: `users`, `grupe` (a doua tabela, cu `cod` si `nume`) si `aparate`, cu chei straine (`ON DELETE CASCADE` pentru utilizator, `ON DELETE SET NULL` pentru grupa), `ENUM` pentru `tip` si `nivel` si `BOOLEAN` pentru `functional`.
- Changed or rejected: Detaliile exercitiului (descriere, muschi, pasi, greseli, program) nu au primit cate o tabela separata: stau intr-o coloana JSON `detalii`, pentru ca se citesc mereu impreuna cu aparatul. Cele 8 aparate din fostul `date-initiale.json` au devenit `INSERT`-uri in `schema.sql`.

### 2. Rutele pe baza de date
- Asked: Rutele `/aparate` rescrise cu SQL parametrizat si un JOIN pentru numele grupei.
- Got: `db.js` (pool de conexiuni), `server.js` care verifica baza inainte de pornire, `routes/aparate.js` cu `SELECT ... LEFT JOIN grupe`, `routes/grupe.js` si eroarea de cheie straina transformata in 400.
- Changed or rejected: Raspunsul pastreaza numele folosite de frontend (`defectData`, `defectNota`, `grupa`), iar maparea din coloanele bazei (`defect_data`, `grupa_cod`) se face intr-un singur loc, `mapAparat`. Am verificat ca un nume cu `DROP TABLE` se salveaza ca text si ca `/aparate/1 OR 1=1` raspunde 400.

### 3. Editarea si stergerea din pagina de detaliu
- Asked: Formularul refolosit pentru adaugare si editare si butoanele Editeaza / Sterge pe pagina aparatului.
- Got: `AparatForm` cu valori initiale, `onSubmit`, select pentru grupa (din `GET /grupe`), select pentru tip si bifa "Aparat functional" doar la editare; pe detaliu, modul de editare si stergerea cu confirmare, urmata de intoarcerea la lista.
- Changed or rejected: Cand bifa se schimba la editare, data si nota de mentenanta se actualizeaza la fel ca la bifa din lista. Pe fiecare card apare numele grupei, adus prin JOIN.