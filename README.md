# ClassSpinner

**ClassSpinner** is an open-source, zero-dependency, client-side Progressive Web Application (PWA) designed to support equitable, gamified random student selection during face-to-face classroom instruction.

- **Live Web Application:** https://ikuswardayan.github.io/ClassSpinner/
- **Release Corresponding to Manuscript:** `v1.0.1` (SoftwareX Manuscript `SOFTX-D-26-01024`)
- **License:** MIT License

---

## 1. Overview & Software Scope (v1.0.1)

ClassSpinner operates entirely in a modern web browser without requiring a backend server, cloud database, user authentication, or student mobile devices. Its core features implemented in `v1.0.1` include:

- **Randomized Selection with Temporal Exclusion:** Uses pseudo-random selection without replacement within each cycle (`isPresent = true` and `isIncluded = true`) so every present student is called once before eligibility is reset.
- **Gamified Projected Interface:** Decelerating three-reel slot-machine animation with procedural ticking and fanfare audio cues generated via the Web Audio API, plus `prefers-reduced-motion` support and keyboard shortcuts (`Spacebar` to spin, `Esc` to close modals).
- **Cumulative Participation Counters:** Automatically increments `timesSelected` upon draw completion, while allowing instructors to manually record `timesAnswered` and `timesCorrect` as formative cues.
- **RFC 4180 CSV Import/Export:** Enables roster import, local persistence via browser `localStorage`, and CSV export for instructor backups.

> **Scope Clarification (Implemented vs. Planned):** Release `v1.0.1` maintains **aggregate cumulative counters** (`timesSelected`, `timesAnswered`, `timesCorrect`) within the active roster state. It does **not** record timestamped, multi-session longitudinal event logs. Multi-class profiles, weighted selection modes, configurable audio/theme presets, and timestamped longitudinal event logging are planned for future releases.

---

## 2. Roles & Complete Instructor Workflow

ClassSpinner uses a **single-operator, indirect-projected interaction model**:

- **Instructor Role:** Operates ClassSpinner on the podium computer (importing/managing the roster, triggering spins, moderating verbal discussion, logging formative `timesAnswered`/`timesCorrect` counters, and exporting CSV backups).
- **Student Role:** Views the projected slot-machine selection on the shared classroom screen and responds verbally when selected. Students do not install software, create accounts, or connect personal devices.

### Step-by-Step Classroom Workflow
1. **Launch:** Open https://ikuswardayan.github.io/ClassSpinner/ (or open `index.html` locally).
2. **Load Roster:** Click **Import CSV** to load a class roster, or click **Load Sample Data** to test the interface. Mark absent students by unchecking `isPresent`.
3. **Pose Prompt & Spin:** Present a discussion question to the class, then click **Spin The Wheel** (or press `Spacebar`).
4. **Selection & Verbal Response:** The reels decelerate onto a randomly selected eligible student. The student responds verbally while peers listen.
5. **Automatic & Formative Updates:** ClassSpinner automatically increments `timesSelected`, sets `isIncluded` to `false` (temporary exclusion for the current cycle), highlights the winner's row, and saves state to `localStorage`. Optionally increment `timesAnswered` and `timesCorrect`.
6. **Cycle Reset:** When all present students have been selected (`eligiblePool = 0`), click **Reset Inclusion** to begin a new selection cycle.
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
├── sw.js               # Service Worker for offline shell caching
├── sample.json         # Built-in sample roster dataset for quick demonstration
├── assets/
│   ├── css/style.css   # Custom styles (responsive layout, high-contrast table, animations)
│   ├── js/app.js       # Client-side selection logic, CSV parser/exporter, Web Audio synthesis
│   ├── img/            # PWA application icons (icon-192.png, icon-512.png)
│   └── vendor/         # Bundled local Bootstrap & jQuery assets (offline-ready)
├── sample_csv/         # Ready-to-test sample CSV rosters (30data.csv to 100data.csv)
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

- **Reduced External Data Exposure:** All roster processing and state updates occur locally in the instructor's browser. ClassSpinner does not transmit student rosters or participation counters to external servers or cloud databases.
- **Important Limitations:** Client-side execution does **not** guarantee complete confidentiality or protection against unauthorized physical/local access. Data saved in `localStorage` is stored unencrypted within the browser profile. On shared podium computers, instructors should export their CSV backup and clear the roster (or use a dedicated browser profile/private window) after class.

---

## 7. Error Handling, Boundary Cases, & Troubleshooting

| Condition / Error Case | Expected Application Behavior | Recommended Recovery Action |
| :--- | :--- | :--- |
| **Empty Eligible Pool** | Spin action halts and displays a non-blocking alert (`"Eligible pool exhausted. Please reset inclusion."`). | Click **Reset Inclusion** to re-enable all present students, or verify at least one student has `isPresent` checked. |
| **Malformed CSV Input** | RFC 4180 parser validates column headers and quoting; non-compliant files trigger an explicit warning and leave existing roster state intact. | Verify the file uses UTF-8 encoding and the exact 8-column header (`id,idNumber,name,...`) before re-importing. |
| **Dataset Replacement** | Importing a new CSV over an active roster prompts an explicit confirmation modal to prevent accidental overwrite. | Export the current session via **Export CSV** first if you wish to preserve existing counters. |
| **Duplicate Identifiers / Blank Names** | Real-time validation flags duplicated `idNumber` values or empty `name` entries during editing or import. | Correct the duplicate ID or blank name before saving/re-importing. |
| **Storage Quota / Private Browsing Failures** | `localStorage` calls are wrapped in `try...catch`; if storage is unavailable or full, the app falls back to an in-memory runtime cache. | Export the session via **Export CSV** before closing the browser tab so runtime state is not lost. |
| **Audio Not Audible** | Browser autoplay policies or muted podium audio may suppress Web Audio synthesis. | Interact with the page once (e.g., click Spin), check system/projector audio output, and verify browser tab is not muted. |

---

## 8. Empirical Evaluation Summary (Manuscript Reference)

In an exploratory single-group observational field deployment in an undergraduate Computer Science course (*Game Development*, $N = 53$, 180 questioning events across 18 prompts):
- **Observed Participation:** All 53 enrolled students were selected within cycles (100% participation reach; 180/180 observed verbal response compliance; within-cycle selection variance $\sigma^2 = 0.24$).
- **TAM-Informed Student Perceptions (5-point Likert scale, $N = 53$):** Selection Fairness ($M = 4.21, SD = 0.71$), Student Engagement ($M = 4.38, SD = 0.71$), Anxiety Reduction ($M = 4.19, SD = 0.78$), Educational Value ($M = 4.40, SD = 0.88$), and Technical Performance ($M = 3.74, SD = 1.11$).

*Note: These results reflect descriptive observations and self-reported student perceptions from a single cohort rather than a controlled causal comparison.*

---

## 9. Versioning & Contribution Guidelines

- **Versioning:** ClassSpinner follows Semantic Versioning (`MAJOR.MINOR.PATCH`). Release `v1.0.1` corresponds to the finalized SoftwareX manuscript (`SOFTX-D-26-01024`), updating documentation and aligning repository descriptions with the manuscript while preserving incremental commit history after `v1.0.0`.
- **Contributing:** Bug reports, feature suggestions, and pull requests are welcome via GitHub Issues and Pull Requests at https://github.com/ikuswardayan/ClassSpinner. Please describe steps to reproduce for bugs and test changes across at least two modern browsers before submitting a PR.
- **Support Contact:** `yuhana@if.its.ac.id`, `kuswardayan@if.its.ac.id`

