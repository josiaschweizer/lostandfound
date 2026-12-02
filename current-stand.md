# Aktueller Stand – Mobile-Tauglichkeit, typisierte DB, CI und Unit-Tests

Stand: 27.11.2026  
Projekt: `/Users/josiaschweizer/dev/lostandfound`  
Branch: `feat/mobile` (Ausgangsbranch `feat/rebuild`)  
Remote-Aktionen: **kein Push, kein Pull Request**  
Ausführliches Protokoll aller Schritte: [`doc-done.md`](doc-done.md)

## 1. Zusammenfassung

Teile A bis D sind umgesetzt und lokal committet. Lokal grün sind `typecheck`, `lint`, `test` (12 Dateien, 104 Tests) und `build`.
Die Mobile-Prüfung im Browser lief bei 11 Breiten über 21 Seiten, axe in 4 Viewports.

**Offen** (in dieser Arbeitsumgebung nicht ausführbar, siehe Abschnitt 8):

- `pnpm fn:test`, `pnpm db:check` und `pnpm test:e2e`
- Die echte Generierung von `src/lib/database.types.ts` mit `supabase gen types --local`.

Diese Schritte brauchen Docker, Deno und `psql` auf dem Mac. Der neue CI-Workflow führt sie aus.

## 2. Commits

```text
a59fc07 fix(mobile): touch targets, match rows and photo input label   (Teil A, Korrekturen)
2b68cf0 test: unit tests for mappers, URL filters, saved links and form schemas   (Teil D)
6d2656f ci: GitHub Actions with check, functions, db and e2e jobs   (Teil C)
3cd4fa2 feat(db): typed Supabase client and validated RPC responses   (Teil B)
e557d46 feat: improve mobile layouts   (Teil A, bereits vorher vorhanden)
```

Uncommitted, bewusst so belassen: `current-stand.md`, `doc-done.md`.

## 3. Teil A – Mobile (Nachprüfung und Korrekturen)

Geprüft im eingebauten Browser der Claude-App gegen den laufenden Dev-Server `localhost:5173`. Als Backend diente die gehostete Demo, nur lesend: kein Demo-Reset, keine Daten geändert.

Die Messung lief per Skript in iframes, je Seite und Breite:

| Prüfung | Breiten / Viewports | Seiten | Ergebnis |
| --- | --- | --- | --- |
| horizontaler Dokument-Overflow | 320, 360, 390, 430, 600, 689, 740×360, 768, 900, 1024, 1280 | 21 (öffentlich und Verwaltung, inkl. Details) | 231 Kombinationen, 0 Overflow |
| zusammengedrückte Texte (Breite < 48 px) | dieselben | dieselben | 1 Befund → behoben |
| Touch-Ziele ≥ 44×44 px | alle unter 1024 | dieselben | 2 Befunde → behoben |
| letzter Inhalt hinter der Bottom-Navigation | dieselben | dieselben | 0 |
| Hamburger-Menü | alle | alle | keines |
| sichtbarer Login-Link | alle | öffentlich | keiner (Footer «Für Fundstellen» → `/verwaltung`) |
| Sticky-Aktionen über der Bottom-Navigation | 360×740, 740×360, 768×1024 | Verlust melden, Fund erfassen, Fundstelle | liegen direkt darüber, keine Überlappung |
| axe (wcag2a/aa, 21a/aa, nur serious/critical) | 360×740, 740×360, 768×1024, 1280×800 | 18 | 72 Läufe, 1 Befund → behoben |

Geprüfte Seiten:

- `/` und `/suche`, auch mit allen Filtern in der URL
- `/fund/BSM-2026-0006`, `/fundstellen`, `/o/berufsschule-musterstadt`
- `/verlust-melden`, `/gefunden`, `/hilfe`, `/meine-meldungen`
- ungültige Links `/verlust/…` und `/anfrage/…`, `/verwaltung/login`, 404
- `/verwaltung`, Funde (Liste, neu, Detail), Meldungen (Liste, Detail), Anfragen (Liste, Detail), Postausgang, Fundstelle

Von Hand geprüft bei 360 px:

- Das Filter-Sheet öffnet sich. Die Auswahl «Blau» ergibt «5 Ergebnisse anzeigen» und die URL `?farbe=blue`.
- Danach erscheinen der Chip «Blau» und «Filter (1)». Wird der Chip entfernt, verschwinden der URL-Parameter und der Chip.
- Fundkarten sind kompakt, das Bild links.
- «Mehr» öffnet «Weitere Bereiche», von dort sind Postausgang und Fundstelle erreichbar.

Korrekturen (Commit `a59fc07`):

- `buttonClasses.ts`: Mindestbreite für alle Knopfgrössen. Der Symbol-Knopf «Entsorgen» war 40×44 px.
- `PublicLayout.tsx`: Die Footer-Links haben eine Mindestbreite. «Hilfe» war 30×44 px.
- `ReportDetailPage.tsx`, `ItemDetailPage.tsx`: Die Trefferzeile bricht um (`basis-56`). Bei 390 px war der Trefferlink neben «Benachrichtigen» nur 13 px breit.
- `ItemForm.tsx`: Das versteckte Foto-Feld hat einen zugänglichen Namen und liegt nicht mehr in der Tab-Reihenfolge (axe «label»).

Screenshots in `docs/screenshots/mobile/` wurden nicht ersetzt. Sichtbar ändert sich nur der Knopf «Entsorgen» (+4 px) in `verwaltung-funde-360` und die Zentrierung der Footer-Links. Ganzseitige Playwright-Aufnahmen sind hier nicht möglich.

Safe Areas im Querformat lassen sich im Browser nicht simulieren. Geprüft ist nur, dass die CSS-Regeln (`env(safe-area-inset-*)`) vorhanden sind.

## 4. Teil B – typisierter Supabase-Client

| Datei | Inhalt |
| --- | --- |
| `src/lib/database.types.ts` | `Database` des Schemas `public`: 15 Tabellen, View `public_items`, 51 Funktionen, 8 Enums, `Constants`. Im Format von `supabase gen types typescript` |
| `src/lib/db.ts` | `Tables<'…'>`, `Views<'public_items'>`, `RpcReturns<'…'>`, `AppDatabase` |
| `src/lib/supabase.ts` | `createClient<AppDatabase>(…)`; der Kommentar «folgt in Etappe 2» ist entfernt |
| `src/services/mappers.ts` | typisiert mit `Tables<…>` / `Views<'public_items'>`. View-Spalten sind nullable und bekommen Standardwerte (`''`, `[]`, `'other'`, `'available'`) |
| `src/services/rpcSchemas.ts` | zod-Schemas für alle jsonb-RPCs: `match_for_draft`, `get_my_loss`, `get_my_claim`, `save_item`, `match_for_loss`, `match_for_item`, `staff_match_counts`, `ai_stats` |
| `src/services/errors.ts` | `unwrap(query)` (nimmt die Abfrage, nicht das `await`-Ergebnis), `throwIfError`, `parseResponse` |
| `src/services/{catalog,public,staff,auth,ai,photos}.ts` | alle `.from()`/`.rpc()` typisiert. Antworten der Edge Function werden mit zod geprüft |
| `package.json` | Skript `db:types:local` |
| `README.md` | Abschnitt «Datenbanktypen»: nach jeder Migration neu generieren und committen |

In `src/services` gibt es kein `any`, kein `as unknown as` und keine Casts mehr an Datenübergängen.

Architekturentscheide:

1. **`unwrap(query)` statt `unwrap(await query)`.** Mit `await` im Argument leitete TypeScript den Typ aus dem erwarteten Rückgabewert ab. Bei `maybeSingle()` wurde der Zeilentyp still zu `null`/`never`. Der frühere Code verdeckte das mit Casts. Die neue Signatur ist eine Überladung, die den Datentyp aus dem Ergebnis der Abfrage ableitet. Ohne Cast.
2. **`AppDatabase`.** Die Typgenerierung kennt bei Funktionsargumenten keine Nullbarkeit. Die App übergibt aber bewusst `null`, z. B. Fundstelle «Weiss nicht» oder kein Datum. `AppDatabase` übernimmt alle generierten Typen und macht nur die Funktionsargumente nullable. Das geschieht nur auf Typebene, `database.types.ts` bleibt unverändert.
3. **zod an allen jsonb- und Edge-Function-Grenzen.** Unbekannte Felder werden entfernt. Fehlt etwas Erwartetes, erscheint «unerwarteter Fehler» bzw. bei der KI «Die KI hat keine Antwort geliefert.». Die Enums kommen aus `Constants` der generierten Typen, damit Domain und Datenbank nicht auseinanderlaufen.
4. Die fest im Code stehenden KI-Fehlertexte sind nach `t.ai.*` verschoben.

**Wichtige Einschränkung:**

- `database.types.ts` ist hier nicht mit `supabase gen types --local` entstanden, weil es in dieser Umgebung kein Docker gibt. Die Datei ist aus den Migrationen im exakten Format der CLI abgeleitet.
- Auf dem Mac einmal `pnpm exec supabase start && pnpm db:types:local` ausführen und eine Abweichung committen. Danach `pnpm typecheck`.
- Der CI-Job `db` prüft genau das.

## 5. Teil C – CI

`.github/workflows/ci.yml`:

- Trigger `push` und `pull_request`.
- `concurrency` pro Branch bzw. PR mit `cancel-in-progress`.

| Job | Schritte |
| --- | --- |
| `check` | Node 22, `pnpm/action-setup` (pnpm 10), pnpm-Cache, `install --frozen-lockfile`, `typecheck`, `lint`, `test`, `build` |
| `functions` | `denoland/setup-deno` (v2), `pnpm fn:test` |
| `db` | `supabase/setup-cli` (2.122.1 wie die Dev-Abhängigkeit), `supabase start -x studio,imgproxy`, `pnpm db:check` gegen einen Postgres-17-Service-Container, `pnpm db:types:local`, `git diff --exit-code -- src/lib/database.types.ts` |
| `e2e` | `needs: check`; `AI_PROVIDER=mock` in `supabase/functions/.env`; lokale Supabase; URL und anon key aus `supabase status -o env` (keine Secrets); `playwright install --with-deps chromium`; `pnpm test:e2e`; bei Fehlern Upload von `playwright-report/` und `test-results/` |

Weitere Änderung: `playwright.config.ts` schreibt in der CI zusätzlich einen HTML-Report.

Entscheid: `db:check` läuft gegen ein eigenes leeres Postgres und nicht gegen die Supabase-Datenbank. Das Skript legt die Datenbank `lf_check` neu an und bildet Supabase-Rollen und -Schemas selbst nach (README: «lokales Postgres 16/17»).

Validierung:

- actionlint (WASM-Build aus dem npm-Paket `actionlint` 2.0.6): keine Befunde.
- Gegenprobe mit absichtlich fehlerhafter Kopie: 5 Befunde, das Werkzeug greift also.
- Der Workflow lief noch nie auf GitHub. Kein Push.

## 6. Teil D – Unit-Tests

| Datei | Tests | Inhalt |
| --- | --- | --- |
| `src/services/mappers.test.ts` | 21 | jeder Mapper mit vollständiger Zeile, null-Feldern, fehlenden optionalen Feldern, Defaults; `toStaffItem` mit `found_item_internal` als Objekt, Array, `[]`, `null` und fehlend |
| `src/services/rpcSchemas.test.ts` | 6 | zod-Prüfung der RPC-Antworten (gültig, ungültig, fremde Felder) |
| `src/features/public/searchParams.test.ts` | 16 | URL → Filter, Filter → URL, Roundtrip, ungültige Kategorien, Farben und Daten (auch 2026-02-30), Schalttag, Von/Bis, Mehrfachfarben, Fundstelle |
| `src/lib/savedLinks.test.ts` | 13 | speichern und lesen, Duplikate, max. 20, kaputtes JSON, ungültige Einträge, localStorage-Fehler, Ereignis (ohne jsdom, mit `vi.stubGlobal`) |
| `src/features/public/lossReportSchema.test.ts` | 9 | Pflichtfelder, Längen, E-Mail, Datum fehlt, Zukunft, Enddatum vor Startdatum |
| `src/features/public/claimSchema.test.ts` | 6 | Pflichtfelder, 10–1000 Zeichen, Längen, E-Mail, Name bei Fremdabholung |
| `src/features/admin/itemSchema.test.ts` | 7 | 6 Pflichtfelder, Längen, 1–3 Farben, Funddatum in der Zukunft, Schweizer Zeitzone |
| `src/features/admin/officeProfileSchema.test.ts` | 6 | Pflichtfelder, E-Mail, Längen, Aufbewahrungsfrist 1–3650, keine Kommazahlen/Texte |

Damit verbundene Codeänderungen:

- Die Schemas sind ausgelagert nach `lossReportSchema.ts`, `claimSchema.ts`, `itemSchema.ts` und `officeProfileSchema.ts`.
- Neue Regel «Enddatum nicht vor Startdatum» mit Text `t.loss.errors.range`.
- `parseFilters` akzeptiert nur echte Kalendertage.
- `parseSavedLinks` prüft Einträge mit einem Type Guard statt eines Casts.

Insgesamt 12 Testdateien mit 104 Tests (vorher 4 Dateien mit 20 Tests). `docs/UEBERGABE.md` ist nachgeführt.

## 7. Ausgeführte Prüfungen (Endstand)

Ausgeführt in einer Linux-Kopie des Repos mit eigenen `node_modules`:

| Befehl | Ergebnis |
| --- | --- |
| `pnpm typecheck` | grün |
| `pnpm lint` | 0 Warnungen, 0 Fehler (115 Dateien) |
| `pnpm test` | 12 Dateien, 104 Tests grün |
| `pnpm build` | grün |
| `pnpm fn:test` | **nicht ausführbar**: `deno: not found` |
| `pnpm db:check` | **nicht ausführbar**: kein `psql`/Postgres-Client |
| `pnpm test:e2e` | **nicht ausführbar**: kein Docker (lokale Supabase) und kein Chromium. `playwright test --list`: 180 Tests, je 45 in `mobile-360`, `phone-landscape-740x360`, `tablet-768`, `desktop-1280` |
| `git diff --check` | sauber |
| `git status --short --branch` | `## feat/mobile`, nur `current-stand.md` und `doc-done.md` untracked |

Zusätzlich jeweils vor einem Commit: Für den Stand nach Teil B wurde der Index exportiert und separat geprüft (typecheck, lint, 20 Tests, build).

Unter `supabase/`, `db-tests/` und `e2e/` gab es seit `e557d46` keine Änderungen. SQL-Checks und Edge-Function-Tests betreffen also unveränderten Code.

## 8. Verbleibende Einschränkungen und nächste Schritte (auf dem Mac)

```bash
cd ~/dev/lostandfound
pnpm exec supabase start                 # Docker Desktop muss laufen
pnpm db:types:local && git diff --stat   # Abweichung zur abgeleiteten Datei? Dann committen
pnpm typecheck && pnpm lint && pnpm test && pnpm build
pnpm fn:test                             # Deno
PGHOST=localhost PGUSER=$USER pnpm db:check   # lokales Postgres 16/17
E2E_SUPABASE_URL=http://127.0.0.1:54321 E2E_SUPABASE_ANON_KEY=<anon key aus «supabase status»> pnpm test:e2e
```

- Falls `supabase start` am gestoppten Container `supabase_db_lostandfound` hängt: nur diesen entfernen (`docker rm supabase_db_lostandfound`).
- Die E2E-Gesamtsuite war schon vor dieser Arbeit gegen das gehostete Backend nicht verlässlich grün. Sie muss gegen die lokale Supabase grün laufen, bevor der Stand als vollständig fertig gilt.
- Der CI-Workflow ist ungetestet, bis der Branch gepusht wird. Ein Push oder PR braucht die ausdrückliche Zustimmung des Benutzers.
- Im eingebauten Browser der Claude-App ist der Demo-Admin der Berufsschule Musterstadt noch angemeldet.
