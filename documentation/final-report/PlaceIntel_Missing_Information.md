# PlaceIntel Final Project Report — Missing Information

The final report has been rendered and visually checked in Word, but it is **not institution-ready** until the remaining evidence and administrative items are supplied. Do not replace placeholders with simulated screenshots, guessed values or invented results.

## Administrative information to complete manually

- Candidate signatures for Om Ghori (24DCE043), Harsh Korat (24DCE060) and Het Mangukiya (24DCE067).
- Internal Guide Mrs. Pooja Singh Chaudhary’s signature and any institute-required guide approval details.
- HOD name, designation, signature and seal, if required by the department.
- Submission date, certificate/approval dates and institutional stamps.
- A separate project ID if DEPSTAR requires one in addition to the three roll numbers.
- Any other institutional declarations or approval fields required for final submission.

These fields are blank in the report. The report title, team/roll numbers, internal guide/designation, course and academic year are confirmed and already present.

## Screenshots and execution evidence

Chapter 7 contains seven explicit, monochrome placeholders on page 37 of the current render. Replace them only with genuine captures from the running application:

1. Login page (omit credentials).
2. Student dashboard (use non-sensitive test data).
3. Placement listing with a real filter state and returned records.
4. Placement detail with the actual Fit Score and explanation.
5. Placement analytics from a populated dataset; identify the period if known.
6. Administrator panel, captured under authorized access with secrets/personal data excluded.
7. Chat screen only after the active Compose service is integrated and end-to-end verified.

The current boxes are compact. If an actual screenshot needs more room for legibility, expand or move the placeholder and rerender/review the entire report before delivery.

Additional evidence needed to support broader implementation claims:

- Durable command output or a test log for the executed API/unit/placeholder-contract checks. The final report records the observed results; no separate retained console transcript was added.
- Database-backed authentication, authorization, CRUD, relation-update, filtering, Fit Score endpoint and analytics results using a controlled PostgreSQL instance.
- Docker Compose startup/health evidence from a running Docker engine, plus any web-client startup evidence (the frontend is not in Compose).
- `chatbot/app` pytest execution after installing its missing `pytest`, `httpx` and PyMuPDF dependencies; include actual expected/actual outputs.
- End-to-end PDF ingestion, retrieval, answer grounding, source/page citation and no-evidence behavior after resolving the integration boundary.
- Browser screenshots, workflow/acceptance feedback and any approved user results, if the project guide requires them.
- Performance, latency, reliability, retrieval-quality or usability measurements only if the team runs a documented experiment and supplies the actual data.

## Technical integration gaps that remain explicit

- Docker Compose launches the placeholder in `apps/chatbot`; the substantial RAG implementation is a separate code tree in `chatbot/app`.
- The placeholder now accepts forwarded identity and returns the API’s `{answer, sources}` shape, but it returns no sources and performs no retrieval, persistence or ingestion. This contract test does not prove end-to-end chatbot operation.
- The separate RAG structured retriever queries `Placement.ctc`, while the Prisma schema exposes `minPackage`/`maxPackage`; resolve and test this schema mismatch before reporting integrated query behavior.
- The API notice endpoint forwards uploaded PDFs, but the Compose chatbot has no ingestion route. No ingestion execution was verified.
- No live PostgreSQL instance was available during this report revision, so schema validation/client generation do not establish live database behavior.
- No Docker daemon was available, so Compose configuration validation does not establish container startup or health.
- A controlled administrator provisioning procedure is not documented, despite the implemented role guards and the removal of public ADMIN self-registration.
- `docker-compose.yml` contains fixed local PostgreSQL credentials. Replace them with externally managed secrets before any non-local deployment and verify the resulting configuration; this report audit did not test production secret management.

## Rendering and formatting follow-up

- Current audit render: Microsoft Word refreshed the entire automatic TOC, exported a 44-page PDF, and all 44 page images were surveyed in contact sheets after the final pagination change, with selected pages enlarged. A strict full-size, page-by-page inspection of all 44 pages remains NOT VERIFIED. Table 5.3 starts intact on page 25; Table 5.4 continues on page 26 with a repeated header and intact rows. Structural checks and contact-sheet review found consistent A4 dimensions, portrait/landscape transitions, headers/footers, page numbers and monochrome appearance. Full-size review of every page remains outstanding. The corrected report is still pending screenshots and administrative completion.
- Audit PDF is `documentation/final-report/.render/PlaceIntel_Final_Project_Report.pdf`; final page images are under `documentation/final-report/.render/pages-final/` (44 PNGs). These are review artifacts; the editable report is `documentation/final-report/PlaceIntel_Final_Project_Report.docx`.
- After adding screenshots or changing administrative content, open the DOCX in Microsoft Word Desktop, press **Ctrl+A**, then **F9**, choose **Update entire table** for the TOC, save, export to PDF, and inspect every page at normal viewing size. For the current export, complete that full-size page-by-page pass before relying on a final visual-QA sign-off. Re-export and repeat the page inspection after any layout correction.
- Keep the cover and certificate styling monochrome, preserve the cover’s single border and certificate borders, preserve A4 body margins, and avoid color fills or accent colors.

## Confirmed details already included

- **Project title:** PlaceIntel — Online Placement Intelligence Platform
- **Candidates:** Om Ghori — 24DCE043; Harsh Korat — 24DCE060; Het Mangukiya — 24DCE067
- **Internal Guide:** Mrs. Pooja Singh Chaudhary
- **Designation:** Assistant Professor
- **Course:** CE363: Project-III
- **Academic Year:** 2026–2027


