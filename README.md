# ClassSpinner

**ClassSpinner** is an open-source, self-contained, client-side Progressive Web Application (PWA) designed to support equitable, gamified random student selection during face-to-face classroom instruction.

- **Live Web Application:** https://ikuswardayan.github.io/ClassSpinner/
- **Release Corresponding to Manuscript:** `v1.1.0` (SoftwareX Manuscript `SOFTX-D-26-01024`)
- **License:** MIT License

---

## 1. Overview & Software Scope (v1.1.0)

ClassSpinner operates entirely in a modern web browser without requiring a backend server, cloud database, external CDN requests, user authentication, or student mobile devices. It bundles local copies of Bootstrap 5.3 and jQuery 3.x for zero-build, offline-ready execution. Core features implemented in `v1.1.0` include:

- **Randomized Selection with Temporal Exclusion:** Uses unbiased cryptographic pseudo-random selection (`window.crypto.getRandomValues` with rejection sampling, falling back to `Math.random()`) without replacement within each cycle (`isPresent = true` and `isIncluded = true`) so every present student is called once before eligibility is reset.
- **Gamified Projected Interface:** Cubic ease-out decelerating three-reel slot-machine animation (`2200 ms`, shortened to `120 ms` under `prefers-reduced-motion`) paired with procedural ticking and fanfare audio cues generated via the Web Audio API, plus keyboard shortcuts (`Spacebar` to spin, `Esc` to close modals).
- **Cumulative Participation Counters:** Automatically increments `timesSelected` upon draw completion, while allowing instructors to manually record `timesAnswered` and `timesCorrect` as formative cues.
- **Validated RFC 4180 CSV Import/Export:** Enforces 8-column header and quotation validation on import, flags duplicate IDs or blank names in real time, persists session state locally via browser `localStorage` (with in-memory fallback), and exports RFC 4180 CSV backups.

> **Scope Clarification (Implemented vs. Planned):** Release `v1.1.0` maintains **aggregate cumulative counters** (`timesSelected`, `timesAnswered`, `timesCorrect`) within the active roster state. It does **not** record timestamped, multi-session longitudinal event logs. Multi-class profiles, weighted selection modes, configurable audio/theme presets, and timestamped longitudinal event logging are planned for future releases.

---

## 2. Roles & Complete Instructor Workflow

ClassSpinner uses a **single-operator, indirect-projected interaction model**:

- **Instructor Role:** Operates ClassSpinner on the podium computer (importing/managing the roster, triggering spins, moderating verbal discussion, logging formative `timesAnswered`/`timesCorrect` counters, and exporting CSV backups).
- **Student Role:** Views the projected slot-machine selection on the shared classroom screen and responds verbally when selected. Students do not install software, create accounts, or connect personal devices.

### Step-by-Step Classroom Workflow
1. **Launch:** Open https://ikuswardayan.github.io/ClassSpinner/ (or open `index.html` locally).
2. **Load Roster:** Click **Import CSV** to load a class roster, or click **Load Sample Roster** (in the empty state; or **Reset** in the toolbar) to load the built-in synthetic demonstration roster. Mark absent students by unchecking `Present`.
3. **Pose Prompt & Spin:** Present a discussion question to the class, then click **Spin The Wheel** (or press `Spacebar`).
4. **Selection & Verbal Response:** The reels decelerate cubically onto a randomly selected eligible student. Press `Esc` or click **Close** to dismiss the modal; the selected student responds verbally while peers listen.
5. **Automatic & Formative Updates:** ClassSpinner automatically increments `timesSelected`, sets `isIncluded` to `false` (temporary exclusion for the current cycle), scrolls to and highlights the winner's row, and saves state to `localStorage`. Optionally increment `Answered` and `Correct`.
6. **Cycle Reset:** When all present students have been selected (`eligiblePool = 0`), the spin button disables and a non-blocking toast prompts the instructor to click **Reset Inclusion** to begin a fresh cycle.
7. **Backup & Export:** At the end of class, click **Export CSV** to save the updated roster and cumulative counters locally.

---

## 3. Running Locally & Project Structure

No build step, compiler, or package manager is required.

```bash
git clone https://github.com/ikuswardayan/ClassSpinner.git
cd ClassSpinner
# Open index.html directly in any modern browser, or serve statically:
python -m http.server 8000
```

### Project & File Structure
```text
ClassSpinner/
├── index.html          # Main application entry point and UI layout
├── manifest.json       # Progressive Web Application (PWA) manifest
├── sw.js               # Service Worker for offline shell & sample caching (v1.1.0)
├── sample.json         # Built-in synthetic demonstration roster (20 fictional students)
├── assets/
│   ├── css/style.css   # Custom styles (responsive layout, high-contrast table, animations)
│   ├── js/app.js       # Client-side selection logic, strict RFC 4180 CSV parser, validation, Web Audio
│   ├── img/            # PWA application icons (icon-192.png, icon-512.png)
│   └── vendor/         # Bundled local Bootstrap 5.3 & jQuery 3.x assets (offline-ready)
├── sample_csv/         # Ready-to-test synthetic CSV rosters (30data.csv to 100data.csv)
├── LICENSE             # MIT License
└── README.md           # Documentation, workflow, error handling, and versioning
```

---

## 4. Tested Operating Systems & Browsers

| Platform / OS | Google Chrome | Mozilla Firefox | Microsoft Edge | Apple Safari | Mobile / PWA |
| :--- | :--- | :--- | :--- | :--- | :--- |
| Windows 10 / 11 | Chrome 80+ (Pass) | Firefox 75+ (Pass) | Edge 80+ (Pass) | N/A | N/A |
| macOS (Intel / M-Series) | Chrome 80+ (Pass) | Firefox 75+ (Pass) | Edge 80+ (Pass) | Safari 13.1+ (Pass) | N/A |
| Linux (Ubuntu / Fedora) | Chromium 80+ (Pass) | Firefox 75+ (Pass) | Edge 80+ (Pass) | N/A | N/A |
| Android (v9.0+) | Chrome Mobile (Pass) | Firefox Mobile (Pass) | Edge Mobile (Pass) | N/A | Chrome / PWA (Pass) |
| iOS / iPadOS (v14.0+) | WebKit (Pass) | WebKit (Pass) | WebKit (Pass) | Safari (Pass) | Safari / PWA (Pass) |

---

## 5. CSV Schema, Backup, and Recovery Procedures

ClassSpinner uses an 8-column RFC 4180 CSV schema:

```csv
id,idNumber,name,isPresent,isIncluded,timesSelected,timesAnswered,timesCorrect
1,"5025211001","Student Alpha",1,1,3,3,2
2,"5025211002","Student Beta",1,0,4,4,3
3,"5025211003","Student Gamma",0,0,0,0,0
```

### Practical Backup & Recovery
- **Routine Backup:** Click **Export CSV** after each lecture and store the `.csv` file in an instructor-controlled local or institutional folder.
- **Device Migration / Browser Reset:** Because `localStorage` is tied to a specific browser profile and origin, clearing browser data or switching podium computers removes local state. Restore your session at any time by clicking **Import CSV** and selecting the latest exported `.csv` file.

---

## 6. Privacy & Security Limitations

- **Reduced External Data Exposure:** All roster processing and state updates occur locally in the instructor's browser. ClassSpinner does not transmit student rosters or participation counters to external servers or cloud databases, and requires no user accounts.
- **Important Limitations:** Client-side execution does **not** guarantee complete confidentiality or protection against unauthorized physical/local access. Data saved in `localStorage` is stored unencrypted within the browser profile. On shared podium computers, instructors should export their CSV backup and click **Clear** (or use a dedicated browser profile/private window) after class.

---

## 7. Error Handling, Boundary Cases, & Troubleshooting

| Condition / Error Case | Expected Application Behavior | Recommended Recovery Action |
| :--- | :--- | :--- |
| **Empty Eligible Pool** | **Spin The Wheel** automatically disables (`disabled` / `aria-disabled`), the status badge turns amber (`Eligible: 0 / N`), and a non-blocking toast displays `"Eligible pool exhausted. Please reset inclusion."` (also triggered if `Spacebar` is pressed). | Click **Reset Inclusion** to re-enable all present students, or verify at least one student has `Present` checked. |
| **Malformed CSV Input** | Strict RFC 4180 parser validates the 8 required column headers, balanced quotes, and column counts; non-compliant files are rejected with an explicit error toast while leaving existing roster state intact. | Verify the file uses UTF-8 encoding, balanced quotes, and the exact 8-column header (`id,idNumber,name,isPresent,isIncluded,timesSelected,timesAnswered,timesCorrect`) before re-importing. |
| **Dataset Replacement** | Importing a new CSV over an active roster prompts an explicit confirmation modal to prevent accidental overwrite. | Export the current session via **Export CSV** first if you wish to preserve existing counters. |
| **Duplicate Identifiers / Blank Names** | Real-time inline validation and CSV import checks highlight duplicate `idNumber` cells and blank `name` cells in red (`is-invalid`) and display a non-blocking warning toast. | Correct the highlighted duplicate ID or blank name inline before continuing or exporting. |
| **Storage Quota / Private Browsing Failures** | All `localStorage` reads/writes are wrapped in `try...catch`; if local persistence fails or is restricted, the app transparently falls back to an in-memory runtime cache. | Export the session via **Export CSV** before closing the browser tab so runtime state is not lost. |
| **Audio Not Audible** | Browser autoplay policies, muted tab/podium audio, or the in-app **Muted** toggle may suppress Web Audio synthesis. | Confirm the toolbar button displays **Sound ON**, interact with the page once (e.g., click Spin), and verify system/projector speaker output. |

---

## 8. Empirical Evaluation Summary (Manuscript Reference)

In an exploratory single-group observational field deployment in an undergraduate Computer Science course (*Game Development*, $N = 53$, 180 questioning events across 18 prompts):
- **Observed Participation:** All 53 enrolled students were selected within cycles (100% participation reach; 180/180 observed verbal response compliance; within-cycle selection variance $\sigma^2 = 0.24$, representing a 92.8% variance reduction relative to a 10,000-run Monte Carlo unconstrained random baseline with $\sigma^2 = 3.33$).
- **TAM-Informed Student Perceptions (5-point Likert scale, $N = 53$, pooled item-level $n = 159$ responses per 3-item dimension):** Selection Fairness ($M = 4.21, SD = 0.71$), Student Engagement ($M = 4.38, SD = 0.71$), Anxiety Reduction ($M = 4.19, SD = 0.78$), Educational Value ($M = 4.40, SD = 0.88$), and Technical Performance ($M = 3.74, SD = 1.11$). *(Respondent-level composite SDs across $N = 53$ are SF = 0.61, SE = 0.64, AR = 0.67, EV = 0.80, and TP = 0.94.)*

*Note: These results reflect descriptive observations and self-reported student perceptions from a single cohort rather than a controlled causal comparison.*

---

## 9. Versioning & Contribution Guidelines

- **Versioning:** ClassSpinner follows Semantic Versioning (`MAJOR.MINOR.PATCH`) with strictly incremental, non-rewritten public Git history:
  - `v1.0.0`: Initial public release with procedural Web Audio and temporal exclusion.
  - `v1.0.1`: Documentation alignment covering all eleven SoftwareX README criteria.
  - `v1.1.0` *(current — corresponds to SoftwareX manuscript `SOFTX-D-26-01024`)*: Strict RFC 4180 CSV header/quote validation, real-time duplicate ID and blank name highlighting, automatic spin-button disabling on pool exhaustion, cubic ease-out decelerating reels with double-spin guard, `Esc` modal dismissal, anonymized synthetic sample roster, and updated Service Worker cache (`classspinner-v1.1.0`).
- **Contributing:** Bug reports, feature suggestions, and pull requests are welcome via GitHub Issues and Pull Requests at https://github.com/ikuswardayan/ClassSpinner. Please describe steps to reproduce for bugs and test changes across at least two modern browsers before submitting a PR.
- **Support Contact:** `yuhana@if.its.ac.id`, `kuswardayan@if.its.ac.id`
