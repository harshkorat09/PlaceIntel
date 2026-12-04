# PlaceIntel Final Project Report — QA Checklist

**Audit date:** 2026-10-22  
**Artifact:** `PlaceIntel_Final_Project_Report.docx`  
**Disposition:** **NOT INSTITUTION-READY.** The report has been rendered; all pages were surveyed in contact sheets and selected pages were inspected at full size. A strict full-size, page-by-page inspection of all 44 pages remains NOT VERIFIED. Real application screenshots, controlled database/runtime evidence and unconfirmed administrative fields are also still missing.

## Audit results

| Check | Status | Evidence |
|---|---|---|
| Required institutional order | PASS | The rendered 44-page report follows: cover; three candidate certificates; candidate declaration; Table of Contents; abstract; Chapters 1–9 in supplied order; References. No appendix is required unless added. |
| Cover compared to supplied legacy template | PASS | Opened `1_CoverPage.doc` read-only and compared its one-page sequence, border, candidate/guide areas, University/department and logo. The report uses the team-confirmed title and monochrome logo, retains the template’s cover border, and leaves submission date blank. |
| Confirmed project and candidate details | PASS | Cover and certificates show PlaceIntel — Online Placement Intelligence Platform; Om Ghori (24DCE043), Harsh Korat (24DCE060), Het Mangukiya (24DCE067); Mrs. Pooja Singh Chaudhary, Assistant Professor; CE363: Project-III; Semester 5; Academic Year 2026–2027. |
| Unconfirmed administrative fields | PASS | Candidate, guide and HOD signatures; approval/date lines; and submission date remain blank for manual completion. No signature or approval is fabricated. |
| Chapter order and TOC | PASS | Microsoft Word refreshed the automatic TOC before export. Its page references match the rendered chapter starts: Ch. 1 p. 10, Ch. 2 p. 13, Ch. 3 p. 16, Ch. 4 p. 19, Ch. 5 p. 21, Ch. 6 p. 32, Ch. 7 p. 36, Ch. 8 p. 38, Ch. 9 p. 40, References p. 41. |
| DOCX renderer and rendered output | PASS | Microsoft Word Desktop opened, refreshed and exported the DOCX to PDF. PDF contains 44 pages; Poppler confirms A4 portrait as the default size. All 44 page images were generated and surveyed in contact sheets; key tables, figures and landscape pages were also inspected at full size. |
| Full-size inspection of every page | NOT VERIFIED | All 44 pages were surveyed in contact sheets and selected pages were enlarged for inspection, including pages 24–27 and wide test/figure pages. Each of the 44 pages was not individually inspected at normal viewing size. |
| A4 dimensions and section transitions | PASS | OOXML contains nine sections. Rendered landscape pages are 27, 30, 33 and 34; all other pages are portrait. Portrait/landscape transitions are retained and page-number/footer placement remains visible through them. |
| Margins | PASS | Body portrait and landscape sections: left 1.25 in, right/top/bottom 1.0 in. Cover follows the supplied legacy cover geometry; certificate section uses the supplied certificate geometry (left 1.2 in, other margins 0.8 in). |
| Font hierarchy and body typography | PASS | Structural inspection confirms report narrative/headings use Times New Roman black; body is 12 pt, justified and 1.5 spaced; chapter/section/subsection sizes are 16/14/12 pt bold. The cover and certificate use the supplied institutional page layouts; certificate narrative/signature styling follows the readable certificate template. |
| Tables and references at 12 pt | PASS | All report table cell runs and reference entries/descriptive paragraphs are Times New Roman 12 pt. Table cells are single-spaced and the report’s institutional paragraph gaps are preserved. |
| Paragraph and caption spacing | PASS | Generator properties preserve the required double paragraph gaps and heading/body, caption/table, and figure/caption spacing. Lists, code/test tables and table contents use single spacing where the supplied format allows. Rendered pages show captions adjacent to their tables/figures. |
| Headers, footers and page numbering | PASS | Candidate rolls appear in the page header; DEPSTAR, page number and Department of Computer Science & Engineering appear in the footer. The rendered export shows continuous page numbering 1–44, including landscape pages. |
| Strict monochrome | PASS | Rendered pages show black text, white page backgrounds, black table/page borders and grayscale/B&W diagrams. The cover logo is a black-and-white derivative of the supplied institutional logo. Certificate borders appear only on certificate pages; the cover retains its template border; body pages have no unintended page border. |
| Abstract length | PASS | Abstract is 137 words by extracted DOCX text, under the 250-word maximum. |
| Figure/table numbering and placement | PASS | Four technical figures are numbered 5.1–5.4; seven screenshot placeholders are numbered 7.1–7.7; tables are chapter-numbered and captioned. Captions remain with their figures/tables. Split endpoint, entity-relationship and execution-evidence tables repeat their headers and have no split rows or clipping. |
| Blank pages, clipping and pagination | PASS | The final Word export contains no blank pages. The previously blank page before References was removed; the execution-evidence heading moved to its landscape table section; the four-row Fit Score table stays together on p. 29; Table 5.3 starts cleanly on p. 25. Table 5.4 continues onto p. 26 with a repeated header and intact rows. Enlarged inspection showed no clipping or broken rows on the selected pages; no blank page appears in the 44-page export. A per-page normal-size clipping review remains NOT VERIFIED. Some pages are intentionally sparse around section/figure transitions but contain report content. |
| Prisma/schema description | PASS | Report describes the current Prisma model rather than the SRS’s obsolete dictionary; it identifies join models, current package fields, nullable vector field and migration status. It does not imply that schema validation proves a running database. |
| Fit Score description | PASS | Formula and edge cases match source code. Five deterministic utility cases are reported passing; the authenticated endpoint and database-backed behavior remain explicitly unverified. |
| Authentication/authorization | PASS | Report now reflects the code: public registration assigns STUDENT; company, placement, branch and skill writes require ADMIN; externally configured random JWT secret (minimum 32 characters) is required. It does not claim full login or authorization integration testing. |
| Local Compose database credentials | PASS | Source inspection found fixed local PostgreSQL credentials in `docker-compose.yml`. The report identifies them as local-only and says to replace them with externally managed values before non-local deployment; production secret management was not tested. |
| Analytics description | PASS | Report describes source-level descriptive aggregates and the package fallback proxy without claiming populated-data results, predictive power or hiring outcomes. |
| Chatbot and Compose boundary | PASS | Report distinctly describes substantial RAG/ingestion code in `chatbot/app` and the placeholder service launched by Compose in `apps/chatbot`. It records the response-contract/user-ID corrections but does not claim end-to-end RAG; the placeholder has no retrieval, persistence, source attribution or ingestion endpoint, and the separate retriever still queries `Placement.ctc` while Prisma defines `minPackage`/`maxPackage`. |
| API and unit test claims | PASS | Report claims only three API request assertions, nine deterministic API unit tests and three placeholder-contract unit tests as passed. Test files are not treated as execution proof. |
| Broader test/runtime claims | PASS | RAG pytest is marked NOT VERIFIED because `pytest`, `httpx` and PyMuPDF dependencies are unavailable. Docker Compose startup is NOT VERIFIED because the Docker daemon pipe is unavailable. No DB CRUD, populated analytics, browser, acceptance, performance or end-to-end result is claimed. |
| Reference numbering and in-text citation linkage | PASS | References are now numbered in alphabetical order and citation numbers were remapped in the report. Each in-text numeric citation points to a listed entry. |
| Publication metadata | PASS | Six scholarly items were checked against publisher/index records: [Elsafty et al.](https://aclanthology.org/N18-3027/), [Dense Passage Retrieval](https://aclanthology.org/2020.emnlp-main.550/), [RAG](https://papers.neurips.cc/paper_files/paper/2020/hash/6b493230205f780e1bc26945df7481e5-Abstract.html), [HNSW](https://pubmed.ncbi.nlm.nih.gov/30602420/), [BERGEN](https://aclanthology.org/2024.findings-emnlp.449/) and [Sentence-BERT](https://aclanthology.org/D19-1410/). Titles, author lists, venue/year, pagination and available DOI metadata were checked. Official software-documentation links were opened for [Docker Compose](https://docs.docker.com/compose/), [pgvector](https://github.com/pgvector/pgvector), [PostgreSQL 15](https://www.postgresql.org/docs/15/), [Prisma ORM 7](https://www.prisma.io/docs/orm/v7), [FastAPI](https://fastapi.tiangolo.com/), [React](https://react.dev/learn), and Google Gemini [embeddings](https://ai.google.dev/gemini-api/docs/embeddings) and [generation](https://ai.google.dev/api/generate-content). |
| Genuine screenshots and operational evidence | NOT VERIFIED | Seven explicit screenshot placeholders remain. No live product screenshots, populated database outputs or acceptance records were supplied. |
| Runtime and integration readiness | NOT VERIFIED | Docker startup, live PostgreSQL workflows, RAG retrieval/ingestion and user-facing application operation have not been established by this audit. |
| Institutional administrative completion | NOT VERIFIED | Signatures, dates, HOD identity/approval and any separate project ID remain for the candidates/institute to provide. |

## Section-by-section geometry audit

| DOCX section | Content / rendered pages | Paper and orientation | Margins (L / R / T / B) | Header/footer finding |
|---|---|---|---|---|
| 1 | Cover | A4 portrait | 0.80 / 0.80 / 0.69 / 0.80 in | Cover furniture follows supplied legacy cover; no body roll-number header/footer layout. |
| 2 | Three candidate certificates | A4 portrait | 1.20 / 0.80 / 0.80 / 0.80 in | Certificate template geometry retained; individual approval/signature fields blank. |
| 3 | Declaration, TOC, abstract and portrait body | A4 portrait | 1.25 / 1.00 / 1.00 / 1.00 in | Candidate roll header and required three-part footer visible in render. |
| 4 | Wide schema figure | A4 landscape (p. 27) | 1.25 / 1.00 / 1.00 / 1.00 in | Header/footer and bottom page number remain visible. |
| 5 | Portrait body and Fit Score table | A4 portrait (pp. 28–29) | 1.25 / 1.00 / 1.00 / 1.00 in | Header/footer remain consistent. |
| 6 | Wide Fit Score material | A4 landscape (p. 30) | 1.25 / 1.00 / 1.00 / 1.00 in | Header/footer and bottom page number remain visible. |
| 7 | Portrait body | A4 portrait (pp. 31–32) | 1.25 / 1.00 / 1.00 / 1.00 in | Header/footer remain consistent. |
| 8 | Executed-checks table | A4 landscape (pp. 33–34) | 1.25 / 1.00 / 1.00 / 1.00 in | Header/footer and bottom page number remain visible. |
| 9 | Remaining portrait body and references | A4 portrait (pp. 35–44) | 1.25 / 1.00 / 1.00 / 1.00 in | Header/footer remain consistent; pagination is continuous. |

Geometry is from the DOCX section properties and page orientation is confirmed against the Word-rendered PDF. The cover and certificate margin exceptions match their supplied template layouts. Landscape pages are limited to wide schema/test material. No unintended section geometry or border leakage was observed.

## Feature verification matrix

| Feature | Repository finding | Evidence/status |
|---|---|---|
| Authentication and authorization | Registration is STUDENT-only; JWT secret guard is enforced; admin-only write guards exist. | **Implemented, partially verified.** Deterministic role/secret tests and three narrow API assertions passed; database-backed login and comprehensive HTTP route tests not run. |
| Student profile | Read/update routes exist; profile name validation and persistence are implemented. | **Implemented, partially verified.** Unit validation passed; live request/database persistence not verified. |
| Company management | CRUD route/controller/validation implementation exists; writes are admin-gated. | **Implemented, not database-verified.** No live CRUD evidence. |
| Placement management and relations | CRUD implementation exists; placement branch/skill replacements are updated transactionally. | **Implemented, not database-verified.** No live CRUD/transaction evidence. |
| Placement search and filtering | Source includes company/position, skill, branch, package, year and status filters. | **Implemented, not integration-verified.** No populated-data filter test. |
| Fit Score | Deterministic utility and authenticated API endpoint exist. | **Utility verified only.** Five edge/calculation unit cases passed; endpoint/database behavior remains unverified. |
| Analytics | Controller aggregates counts, bands, skill/branch demand, deadline-year summaries and upcoming drives; UI displays indicators. | **Implemented, not data-verified.** No populated database output. |
| Notice PDF upload/ingestion | API forwarding route exists; substantial ingestion code is in separate `chatbot/app`; Compose service has no ingestion route. | **Partially implemented/unintegrated.** No ingestion execution evidence. |
| Chat retrieval and answers | `chatbot/app` includes PDF extraction, chunking, embeddings, retrieval, generation and source building. Compose runs `apps/chatbot` placeholder. | **Partially implemented/not end-to-end verified.** RAG pytest did not run; active Compose service does not retrieve or generate grounded answers. |
| Chat source references | Separate RAG source builder exists; placeholder returns empty `sources`. | **Partially implemented.** No source-grounding or answer trace verified. |
| PostgreSQL persistence | Prisma schema/migrations and client generation are present; schema validation passed. | **Implemented, not runtime-verified.** No live PostgreSQL instance was available. |
| Docker/application startup | Compose resolves; API build/start scripts are present; Compose does not include the web client. | **Configuration verified only.** Docker daemon unavailable; no service startup/health evidence. |

## Test and command evidence

| Check | Command / environment | Actual outcome | Status |
|---|---|---|---|
| API request assertions | `pnpm --filter @placeintel/api test` (repository root; Vitest/Supertest) | 2 API test files; 12 tests passed total, comprising the three HTTP assertions and nine deterministic unit checks. | PASS |
| Chatbot placeholder contract | `python -m unittest discover -s tests -v` (from `apps/chatbot/`) | 3 standard-library tests passed. | PASS |
| API typecheck | `pnpm --filter @placeintel/api exec tsc --noEmit -p tsconfig.json` | Exit 0, no diagnostics. | PASS |
| API build | `pnpm --filter @placeintel/api build` | Exit 0. | PASS |
| Web build | `pnpm --filter @placeintel/web build` | Exit 0; Vite reports a 589 kB minified bundle chunk warning. | PASS |
| Prisma schema | `pnpm exec prisma validate --schema prisma/schema.prisma` | Valid under Prisma 7.9.1. | PASS |
| Prisma client | `pnpm --filter @placeintel/api prisma:generate` | Prisma Client 7.9.1 generated. | PASS |
| Compose config | `docker compose config --quiet` | Exit 0; configuration only, no containers started. | PASS |
| Python syntax | `python -m compileall -q app ..\apps\chatbot\app` (from `chatbot/`) | Exit 0; syntax compilation only. | PASS |
| RAG pytest | `python -m pytest -q app/api/tests/test_chat.py` (from `chatbot/`) | Did not run: `pytest` module unavailable; `httpx` and PyMuPDF also unavailable. | NOT VERIFIED |
| Compose startup | `docker compose up --build` | Not run; Docker daemon pipe unavailable. Web client is not in Compose. | NOT VERIFIED |
| Database-backed CRUD/filter/analytics | No live PostgreSQL test environment available. | No execution result. | NOT VERIFIED |
| RAG service integration / UI / UAT / performance | No integrated deployment, screenshots, test set or measurements supplied. | No execution result. | NOT VERIFIED |

## Defects corrected in this audit

- Removed the certificate page border that had leaked into non-certificate sections; retained the certificate border and matched the supplied cover border with a monochrome institutional mark.
- Moved the executed-checks heading onto the landscape test-evidence page and removed the blank page before References.
- Kept the complete four-case Fit Score table together; preserved repeating headers on legitimate multi-page tables.
- Moved Table 5.3 to a fresh page so its caption and full data table remain together; verified the following relationship table continues with a repeated header and intact rows.
- Corrected stale authentication text to state that the JWT fallback was removed and a configured secret is required.
- Alphabetized the reference list, remapped in-text citation numbers and checked the bibliography against official publication/documentation records.
- Updated report test-summary language to include the three placeholder-contract tests without expanding the scope of the claims.
- Refreshed the TOC in Word, regenerated the 44-page PDF and reviewed all rendered pages after these corrections.

## Remaining blockers / manual completion

1. Add genuine grayscale/black-and-white screenshots to the seven placeholders and recheck pagination after insertion.
2. Provide database-backed CRUD/filter/analytics evidence and actual Docker/service startup output.
3. Provide RAG pytest dependencies and test execution evidence; resolve the separate RAG/Compose boundary and Prisma package-field mismatch before claiming integrated chatbot behavior.
4. Complete signatures, approval/submission dates, HOD information and any separate project ID only after the institute confirms them.
5. Review the report with the project guide/institute for administrative sign-off. The current artifact is visually inspected, but it is not institution-ready while evidence and approvals are incomplete.

**Rendered review artifacts:** `documentation/final-report/.render/PlaceIntel_Final_Project_Report.pdf` and `documentation/final-report/.render/pages-final/` (44 PNG pages). The PDF is an audit export; the deliverable remains the editable DOCX.


