# PlaceIntel Final Project Report — Planning Document

**Purpose:** Planning document for the Semester 5 B.Tech Computer Engineering final project report (CE363: Project-III) at DEPSTAR, CHARUSAT. This is not the final report.

**Status update (2026-10-22):** Candidate, project, guide, course, and academic-year details below were confirmed by the project team for report planning. This update does not create or approve the final report.

### Confirmed project and candidate details

- **Project title:** PlaceIntel — Online Placement Intelligence Platform
- **Course:** CE363: Project-III
- **Academic year:** 2026–2027
- **Candidates:** Om Ghori — 24DCE043; Harsh Korat — 24DCE060; Het Mangukiya — 24DCE067
- **Internal Guide:** Mrs. Pooja Singh Chaudhary
- **Guide designation:** Assistant Professor
- **Signatures, approval dates, and all other unconfirmed administrative fields:** leave blank in the report templates for manual completion. Do not infer these fields.

## 1. Official report structure

The institutional sequence in `General Guidelines.docx` is the controlling order. The Table of Contents template supplies the chapter numbering and titles; its sample page numbers and sample subsection labels are placeholders, not final pagination.

1. Cover Page (`1_CoverPage.doc`)
2. Candidate Certificate (`2_Certi_CE.docx`; one page for each student in a group)
3. Candidate's Declaration (`3_Candidate declaration.docx`)
4. Table of Contents
5. Abstract
6. Chapter 1: Introduction
7. Chapter 2: Literature Review
8. Chapter 3: System Analysis
9. Chapter 4: Technology Stack
10. Chapter 5: System Design
11. Chapter 6: Testing
12. Chapter 7: Results
13. Chapter 8: Challenges Faced
14. Chapter 9: Conclusion and Future Scope
15. References
16. Appendices (if any)

The sample report-format document gives an abstract limit of 250 words and guidance for the Introduction (problem, context, aims, approach, outcomes). It does not prescribe content for all chapters beyond saying to add remaining chapters per project. Use the institutional sequence above; do not import the SRS's separate chapter sequence (Planning, Detail Description, Diagrams, Data Dictionary, Screenshots) as the final report structure. SRS material should be reorganized into the required chapters.

### Formatting and page furniture

- A4 paper; body-page margins: left 1.25 in, right 1.0 in, top 1.0 in, bottom 1.0 in.
- Chapter headings: Times New Roman, 16 pt, bold, uppercase. Section headings: Times New Roman, 14 pt, bold, uppercase. Subsection headings: Times New Roman, 12 pt, bold, leading capitals. Body: Times New Roman, 12 pt, normal, fully justified. Special text: Times New Roman, 12 pt italic.
- Body line spacing 1.5. Double spacing between paragraphs, chapter title/section, section/body, table title/table, and figure title/figure. Bullets, listings, and quotations are single-spaced and indented. Paragraphs are fully justified, start at the left without indentation/hyphenation.
- Page header: student project ID at top-left; the supplied sample header instead shows DEPSTAR / CE / year / roll number. Use the confirmed academic year and the candidate roll number(s) in the corresponding template fields; leave any separate project-ID field blank if it is not supplied. Footer: DEPSTAR bottom-left, page number bottom-center, Department of Computer Science & Engineering bottom-right.
- Strict monochrome throughout: black text, white page/backgrounds, black borders/rules, and grayscale or black-and-white figures/graphs. Do not use color accents, colored fills, or colored backgrounds.
- Number sections per the supplied format. Equation numbers, if needed, use `(chapter.section.equation serial)`.
- Refer to each figure/table in text and place it immediately after the reference or on the next page. Figures are centered and captioned below as `Fig. <chapter>.<serial>   <Leading-Caps Title>`; tables are centered and captioned above as `Table <chapter>.<serial>   <Leading-Caps Title>`. Number diagrams as figures; avoid larger-than-A4 diagrams or fold them to A4. For landscape pages, rotate content with its top toward the left and keep numbering at the bottom of the report page.
- References use IEEE style, with an informative paragraph for every cited source. The guideline says to alphabetize references and number them in that order; apply this explicit local rule consistently and cite them by number in text. Verify publication metadata and access dates during final drafting.
- Spiral binding is specified.

**Template nuance:** The certificate template has its own ornamental page border and different margins (approximately left 1.2 in, other sides 0.8 in); the general body-margin rule is for report pages. Keep the supplied certificate's intended layout when placing it. Do not treat header/footer examples embedded in the ToC/sample documents as replacements for the general-guideline page furniture. The guideline text says “3rd Semester Report,” while the matching certificate template and this project identify Project-III / CE363, 5th Semester. Use the confirmed CE363 / 5th Semester details and leave any unconfirmed certificate approval/date/signature fields blank.

**Legacy cover verification update (2026-10-22):** During the report audit, `1_CoverPage.doc` was opened read-only in Microsoft Word and compared with the report cover. Its one-page sequence, border, candidate/guide areas, University/department text and logo were inspected. The report retains the required cover layout while using the confirmed PlaceIntel project details and a monochrome logo; submission and approval fields remain blank. This supersedes the earlier planning note that the legacy cover could not be inspected.

## 2. Mapping from SRS to final report chapters

| Required report chapter | SRS material to adapt | Notes for report |
|---|---|---|
| Abstract | SRS Abstract | Rewrite as a self-contained, evidence-based summary under 250 words; distinguish implementation from aspirations. |
| 1. Introduction | 1.1 Problem Summary; 1.2 What’s Different; 1.3 Purpose; 1.4 Scope and Boundaries; 1.5 Stakeholders; 1.6 Assumptions and Dependencies; 1.7 Document Overview | Reframe SRS purpose as project problem, objectives, motivation, users, scope, and approach. |
| 2. Literature Review | Relevant concepts and references currently scattered across the SRS | The SRS does not contain a substantive literature review. Add cited background/related work from credible sources; do not present product documentation as research literature without context. |
| 3. System Analysis | 3.1 System Overview; 3.2 Functional Areas; 3.3 API Endpoint Summary; 3.4 Validation and Error Handling; 3.5 Non-Functional Targets; 3.6 Practical Acceptance Checks; 2.3 Risk Management | Describe requirements, actors, current workflows/problem, functional/non-functional analysis, constraints and risks. Use actual code for implemented behavior and label unverified targets as requirements. |
| 4. Technology Stack | SRS technology-responsibility table; SRS sections 2.1/2.2 where relevant | Verify versions/configuration from manifests and repository. Include only tools actually used in this implementation; distinguish the plan from current stack. |
| 5. System Design | SRS chapter 4 Diagrams; chapter 5 Data Dictionary; system overview and functional areas | Rebuild diagrams and schema description from current implementation, not the SRS's legacy proposed schema. Include architecture, routes/components, data model, security, retrieval and Fit Score design. |
| 6. Testing | SRS practical acceptance checks; repository tests and test guidance | Use `[TEST EVIDENCE: add executed command, environment, date, outcome, and relevant output]` until evidence is supplied. Report only executed tests/results with date, command/environment and outcome. Existing test files or a test plan are not proof of passing behavior. |
| 7. Results | Implemented UI/API/database/AI outputs; captured run evidence to be supplied | Add real application screenshots and representative outputs at `[SCREENSHOT: add verified application capture]`. Screenshots will be supplied or added later. Include measured results only when backed by evidence; do not infer success from code presence. |
| 8. Challenges Faced | SRS risks/containment; actual development records | Convert to actual challenges and resolutions only after team confirmation; risk register entries are not historical facts. |
| 9. Conclusion and Future Scope | SRS Conclusion; Future Enhancement (email ingestion, AWS deployment, stretch goals) | Summarize demonstrated outcomes and limitations; keep proposed future work clearly separate. |
| References | SRS References plus new literature sources | Validate and format in the institutional IEEE/alphabetical-numbered convention. |
| Appendices | Relevant API/schema/test materials | Include only useful, permission-safe supplemental material; avoid dumping source code. |

The SRS's Planning (iterative-waterfall model and schedule) can inform the Introduction/System Analysis or an appendix if the team verifies it reflects actual work. It is not a separate required final-report chapter.

## 3. Verified technologies and modules found in the repository

Repository inspected at `D:\PlaceIntel` on 2026-10-22. The working tree was clean at inspection; no source files were modified. Confirmed project/candidate/guide details are listed above; repository findings below are preserved from the initial inspection.

- **Structure:** pnpm workspace monorepo. `apps/web` is React 19 + TypeScript + Vite, React Router, Axios, Tailwind CSS, and React Markdown. Route/page source includes student and administrator views, placement/company/profile/settings, analytics, and assistant screens. API service modules exist for auth/profile/placement/company/branch/skills/analytics/chat.
- **Main API:** `apps/api` uses Node.js, Express 5, TypeScript, Prisma 7, PostgreSQL driver `pg`, Zod validation, bcrypt, JWT, CORS, and Supertest/Vitest dependencies. Routes/controllers exist for auth, companies, placements, branches, skills, stats, profile, and chat. Authentication middleware and admin guards are present in route usage; validators and error middleware are present. Placement controller implements filtering and CRUD, and delegates Fit Score calculation to `utils/fitScore.ts`.
- **Fit Score code:** returns zero/ineligible for missing CGPA or branch; returns zero for branch mismatch when eligible-branch records exist; otherwise computes CGPA contribution as up to 40 points (`CGPA/10*40`) and skill overlap contribution up to 60 points, rounds the sum, and separately reports `isEligible` when below cutoff. With no required skills it awards all 60 skill points. Treat these exact current rules as implementation facts; explain the uncapped assumptions/limitations if relevant.
- **Analytics:** `/api/stats` aggregates company/placement counts, package bands, skill and branch demand, deadline-year average package trends/counts, company participation, and upcoming drives. `apps/web/src/views/Analytics.tsx` and `components/Charts.tsx` provide frontend views (chart library should be verified from source/config before naming it; current web manifest does not declare Chart.js or Recharts).
- **Database:** PostgreSQL via Docker image `pgvector/pgvector:pg15`; Prisma schema and five SQL migration directories are present. Current schema includes User/Role/Institute, Company, Placement, Branch, Skill, student/placement skill and branch mappings, Attachment, PlacementChunk with nullable unsupported `vector`, ChatSession, and ChatMessage. Initial migration enables `vector`; later migrations add chunk source metadata, attachment hash, and drive date. This is materially different from the SRS's proposed separate Admin/Student and Placement_Chunk model; report the actual schema.
- **AI service (integration status caveat):** There are two distinct code trees. `chatbot/app` contains a substantially implemented FastAPI RAG/ingestion pipeline: PDF extraction, cleaning, semantic chunking, SHA-256 duplicate detection, Gemini embeddings (configured 1536 dimensions), PostgreSQL/pgvector search with an embedding cache, hybrid structured-placement + vector retrieval, question resolution, context selection/building, grounded Gemini generation with model fallback routing, source construction, and chat persistence. Tests exist under this tree. However, Docker Compose builds **`apps/chatbot`**, whose README and FastAPI `app/main.py` explicitly describe a placeholder `/chat` implementation. It does not expose the full root `chatbot/app` retrieval pipeline. The Express chat controller calls the Compose service and expects `{answer, sources}`, while the placeholder returns `{answer, source_notice}`. Therefore RAG capabilities are present in repository code but end-to-end integrated/working status is **not verified and appears disconnected in the Compose path**. Do not claim the grounded chatbot is operational without a deployment/integration correction and evidence.
- **Operations:** root Compose defines PostgreSQL 15/pgvector, API, and `apps/chatbot`; repository also has API and chatbot Dockerfiles, database initialization SQL, env examples/configuration, Prisma seed and migrations. The Compose file has no frontend service. README's startup commands are instructions, not run evidence.

## 4. Features confirmed by code vs. working status

“Confirmed by code” below means relevant implementation is present; it does not mean the system was run or accepted by users. No build, test suite, database migration, container, or manual UI session was run during this inspection.

| Feature | Code evidence | Working status for report |
|---|---|---|
| Student/admin login and JWT authentication | Auth controller, bcrypt, JWT middleware, role guards, auth routes | Present in source; runtime and security behavior not independently verified. Registration accepts a role from the request body; document and assess admin-provisioning behavior accurately. |
| Company/placement/branch/skill CRUD and search filters | Express routes/controllers, Zod validators, Prisma models, React views/services | Source implementation present; database-backed flows not run. |
| Student profile, profile skills and placement Fit Score | Profile and placement controllers, Fit Score utility, UI detail components | Calculation logic confirmed by source; actual UI/result behavior not run. |
| Analytics dashboard | `/api/stats` aggregation plus frontend analytics/charts components | Aggregation and screens present; results against a populated database not verified. |
| PDF attachment ingestion and RAG | Root `chatbot/app` ingestion/chat routes and supporting modules | Pipeline code exists, but active Compose target is placeholder app. End-to-end ingestion/chat not verified. |
| Source-grounded chatbot answers | Root RAG prompt/retriever/source code | Intended behavior implemented in disconnected tree; not claimable as working integrated feature yet. |
| Screenshots/results | UI source and presentation preview assets | No authenticated live-app captures or run evidence found during source inspection. Presentation slides are not a substitute for application screenshots or test results. |

## 5. Diagrams, screenshots, and test evidence available

- **Potential report diagrams:** SRS lists architecture, use case, student activity, sequence, DFD levels 0/1, and ER diagram. The SRS text labels these sections but the supplied source did not establish them as verified diagrams. Recreate/update from the current routes/schema and check that each image is actually embedded before reuse. No repo-native `.drawio`, Mermaid, PlantUML, or diagram source file was found in the inspected file listing.
- **Screenshots:** The repository has `apps/web/src/assets/hero.png` and slide preview images under `PlaceIntel_Review1/` and `presentation_build/preview/`. These are not verified live application screenshots. Capture current application screens later; user specifically plans to add unavailable screenshots manually.
- **Tests:** `apps/api/tests/api.test.ts` contains three Supertest/Vitest API foundation tests (health endpoint, protected-route rejection, invalid login body); the API package test script currently exits with “no test specified,” so these tests are not wired through that package script. Numerous chatbot unit/integration-style test modules exist under `chatbot/app/**/test_*.py` (chunking, embeddings, retrieval, prompt/generation, PDF loading, database/ingestion, and API chat). Test design/guide docs exist at `docs/testing.md` and `chatbot/evaluation/`. No test execution logs, coverage report, CI result, signed acceptance evidence, or demonstrated pass status was found in this inspection. Do not state tests passed until executed and recorded.
- **Other documentation:** README, SRS PDF, architecture/API/security/operations/testing docs, implementation notes and project plans exist. These can guide drafting but must be reconciled against current code.

## 6. Missing information for the student to provide manually

- **Leave blank for manual completion:** candidate and guide signatures, approval/submission dates, stamps, and any other unconfirmed administrative or certificate fields. Do not generate or imply approvals.
- A separate group project ID, if the institute requires one in addition to the supplied candidate roll numbers; otherwise leave the project-ID field blank or use the roll number(s) per the template.
- The precise department wording for any certificate/cover field where the supplied templates differ (Computer Engineering vs. Computer Science & Engineering); follow the required institutional template and do not alter official certificate wording without confirmation.
- Live application screenshots and executed test evidence are expected later. Until then, use the explicit placeholders above and make no claims about test outcomes, screenshots, UAT, demos, or acceptance.
- Team-confirmed actual challenges, implementation chronology/schedule, individual contributions if required, and any performance measurements. SRS risks, proposed schedule, and targets must not be presented as observed facts without confirmation.
- Approved sources/literature for Chapter 2 and complete metadata/access dates for all references; the SRS's generic documentation links alone are not a substantive literature review.
- Any institution-required project/report ID, submission date, certificate wording, or page-numbering convention not explicit in the provided files.

## 7. Proposed document generation and quality assurance

1. Preserve all original source documents and SRS unchanged. Draft into a dedicated final-report working folder; retain the confirmed title, team, guide, course, and academic-year details above. Leave unconfirmed signatures and approval dates blank.
2. Reconcile the current implementation against repository code and separate implemented, planned, and unverified statements. Document the chatbot/Compose mismatch as an integration limitation; do not describe the full RAG service as integrated without integration and test evidence.
3. Draft chapter-by-chapter in the institutional order, mapping requirements and design from the SRS while updating architecture/schema/technology from the repository. Use placeholders for missing personal/guide data, signatures, and screenshots; do not fabricate them.
4. Generate an editable DOCX using the supplied cover, certificate, and declaration layouts as front-matter references; the legacy cover has since been inspected read-only in Word and the report cover was compared against it. Use A4 and the specified body margins, strict monochrome (black text, white backgrounds, black borders, grayscale/black-and-white figures), Times New Roman hierarchy, spacing, justified paragraphs, page furniture, and numbered captions. Generate an automatic table of contents and figure/table lists only after pagination stabilizes.
5. Build a source/evidence register mapping each implementation claim to code, each result claim to executed evidence, and every cited source to an IEEE entry. Apply the unusual institutional alphabetical-then-numbered reference order consistently.
6. Quality assurance: render every DOCX page to images/PDF; visually inspect page breaks, margins, fonts, monochrome compliance, black borders, headers/footers, page numbering, blank signature/approval fields, explicit screenshot/test placeholders, table/figure placement and captions, and TOC fields. Check the abstract word count, heading/chapter order, cross-references, spelling, citation completeness/order, and that no placeholder is presented as fact. Re-render after fixes. Screenshots and executed test evidence are pending and must remain explicit placeholders until supplied.

## Source files inspected

Institutional inputs (left in place):

- `C:\Users\Harsh Korat\Downloads\General Guidelines.docx`
- `C:\Users\Harsh Korat\Downloads\SAMPLE Project report Format.docx`
- `C:\Users\Harsh Korat\Downloads\Table of Contents.docx`
- `C:\Users\Harsh Korat\Downloads\1_CoverPage.doc`
- `C:\Users\Harsh Korat\Downloads\2_Certi_CE.docx`
- `C:\Users\Harsh Korat\Downloads\3_Candidate declaration.docx`
- `C:\Users\Harsh Korat\OneDrive\Desktop\SRS\PlaceIntel_SRS.docx`

Repository source inspected includes root and app READMEs/manifests, web routes/views/services, API routes/controllers/validators/middleware/tests, Prisma schema/migrations, Compose/Docker configuration, chatbot service implementations and tests, and the project/testing/architecture documentation.



## 8. Drafting readiness and blockers

**No critical blocker prevents drafting the report structure and evidence-bounded chapters.** The project title, all candidate names and roll numbers, guide name/designation, course, and academic year are confirmed above. The chatbot discrepancy must remain prominent in any description: the substantial RAG implementation is in `chatbot/app`, while Docker Compose launches the placeholder under `apps/chatbot`. These are distinct implementations; do not claim end-to-end chatbot operation without integration and test evidence.

The following items block only the corresponding final evidence or administrative claims, not preparation of the report draft: screenshots and executed test results (use explicit placeholders until supplied); research sources for a substantive Literature Review and complete verified reference metadata; actual challenges, measurements, and acceptance outcomes (include only after evidence/team confirmation); separate project ID if required; and completion of blank signature/approval fields. The legacy cover has been inspected read-only during QA. Do not invent any of these.

