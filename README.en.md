<div align="center">

![STG Learning Workbench — Native StepsToGreat Study Workspace Inside DeepSeek Harness](.github/assets/hero-en.png)

<h1>STG Learning Workbench</h1>

<p><strong>Native DeepSeek Harness (DSH) plugin for StepsToGreat: read lessons, highlight-to-ask your tutor, build interactive mental models, save original answers per round, and evaluate right inside the study page.</strong></p>

<p>
  <a href="https://github.com/wildcat430524/dsh-stg/releases/latest"><img src="https://img.shields.io/github/v/release/wildcat430524/dsh-stg?style=flat-square&label=release&color=148A80" alt="GitHub Release"></a>
  <a href="https://github.com/wildcat430524/dsh-stg/actions/workflows/ci.yml"><img src="https://img.shields.io/github/actions/workflow/status/wildcat430524/dsh-stg/ci.yml?branch=main&style=flat-square&label=CI%20verify" alt="CI verify"></a>
  <a href="https://github.com/wildcat430524/dsh-stg/releases"><img src="https://img.shields.io/github/downloads/wildcat430524/dsh-stg/total?style=flat-square&color=2563EB" alt="Downloads"></a>
  <img src="https://img.shields.io/badge/DSH-0.2.1%20%7C%200.2.2--rc.5-0F766E?style=flat-square" alt="DSH Compatibility">
  <a href="LICENSE"><img src="https://img.shields.io/badge/license-MIT-4B5563?style=flat-square" alt="MIT License"></a>
</p>

<p>
  <strong><a href="https://github.com/wildcat430524/dsh-stg/releases/latest">Download Plugin (.tgz, v0.5.24)</a></strong> ·
  <a href="#native-study-flow">Study Flow</a> ·
  <a href="#feature-gallery">Screenshots</a> ·
  <a href="#install-and-start-learning">Install</a> ·
  <a href="#stepstogreat-ecosystem">Ecosystem</a> ·
  <a href="#documentation">Docs</a>
</p>

<p><a href="README.md">简体中文</a> | <strong>English</strong></p>

</div>

---

**Study StepsToGreat courses natively inside DeepSeek Harness (DSH).** Pick your learning space in the sidebar, read and answer round-by-round in the center workbench, and talk to your tutor in DSH's native session pane—all lessons, original answers, assessments, and bookmarked mental models stay inside your local study folder.

> **[v0.5.24](https://github.com/wildcat430524/dsh-stg/releases/tag/v0.5.24)** bundles **Steps2Great Skill 1.3.1** (mental-model-first tutoring & visual diagram guidelines), adds safe local `.svg` asset rendering and forgiving `<!--stg-visual-->` diagram parsing, and passes **273 unit tests**, **40 isolated browser checks**, and **40 native host checks** (compatible with DSH `0.2.1-rc.1–rc.5` and `0.2.2-rc.1–rc.5`). See [v0.5.24 release notes](docs/releases/v0.5.24.md) and [VERIFICATION.md](VERIFICATION.md).

---

## Native Study Flow

<p align="center">
  <picture>
    <source media="(prefers-color-scheme: dark)" srcset=".github/assets/workflow-en-dark.png">
    <source media="(prefers-color-scheme: light)" srcset=".github/assets/workflow-en-light.png">
    <img src=".github/assets/workflow-en-light.png" alt="DSH Native Study Workflow">
  </picture>
</p>

- **In-page evaluation & zero hidden messages**: kickoff prompts, highlighted quotes, and evaluation requests are staged as readable plain-text locators in the DSH composer for you to review and send. Requesting evaluation keeps you on the active round and opens the docked tutor pane beside your answers, replacing untouched unsent requests instead of stacking them.
- **Interactive diagrams, safe local SVG, Inquiry Map & Blind Retell**: ships a deterministic declarative diagram compiler (5 layouts, step-by-step walkthroughs, zoom lightbox, forgiving `<!--stg-visual-->` shorthand/JSON repair, and streaming placeholder masking), automatic Mermaid `flowchart`/`sequenceDiagram` rendering, and sandboxed local `.svg` image rendering alongside a shared Mental Models library (`.stg-desk/mental-models.json`), branching deep-dive Inquiry Map, and side-by-side Blind Retell diagnostics.
- **Continuity across reading & answering**: remembers scroll positions per document and round start without skipping lesson explanations; pre-fills saved answers for direct revision with one-click undo (new saves append while preserving original attempts); enters a guided dual-pane empty workbench right after your first kickoff message.
- **On-demand context**: the bundled tutoring Skill routes ordinary Q&A, deep-dive branches, hints, formal grading, and resuming separately while preserving every raw answer and revision.

---

## Feature Gallery

<table>
  <tr>
    <td width="50%" valign="top">
      <img src="docs/screenshots/learning-workbench-v0.5.17.png" alt="Native DSH learning workbench"><br>
      <sub><strong>Native Learning Workbench.</strong> Switch rounds, Teaching Guide, Student Answers, Chapter/Overall Progress, and Mental Models from the top bar while chatting and evaluating with your tutor beside the lesson.</sub>
    </td>
    <td width="50%" valign="top">
      <img src="docs/screenshots/learning-start-v0.5.17.png" alt="Guided study kickoff screen"><br>
      <sub><strong>Two Guided Kickoff Modes.</strong> Choose <em>Direct Start</em> when you already have a topic or question, or <em>Help Clarify Goal</em> to pin down your starting point one question at a time.</sub>
    </td>
  </tr>
  <tr>
    <td width="50%" valign="top">
      <img src="docs/screenshots/teacher-question.png" alt="Highlight text to quote into the tutor composer"><br>
      <sub><strong>Highlight-to-Quote & Branching.</strong> Select any sentence or code block in the lesson to ask your tutor or spin off a deep-dive branch—the exact excerpt, file path, and round context are drafted into the DSH input box.</sub>
    </td>
    <td width="50%" valign="top">
      <img src="docs/screenshots/reader-dark.png" alt="Dark theme reader with syntax highlighting"><br>
      <sub><strong>Light & Dark Reader + WYSIWYG Editing.</strong> Supports KaTeX formulas, tables, local images (PNG/JPEG/GIF/WebP/AVIF & safe SVG), inline interactive diagrams, and syntax-highlighted code blocks with copy buttons.</sub>
    </td>
  </tr>
  <tr>
    <td width="50%" valign="top">
      <img src="docs/screenshots/history-answer.png" alt="Reviewing past round answers and feedback"><br>
      <sub><strong>Round Switching & History Review.</strong> Switch rounds from the upper-left selector to inspect past prompts, saved answers, and tutor feedback; return to the active round to continue refining your saved answer.</sub>
    </td>
    <td width="50%" valign="top">
      <img src="docs/screenshots/teacher-archive-restore.png" alt="Recoverable tutor session archive and restore"><br>
      <sub><strong>Recoverable Session Archive.</strong> Continue existing threads, start fresh on a new topic, or archive and restore tutor conversations anytime without losing current input drafts.</sub>
    </td>
  </tr>
  <tr>
    <td width="50%" valign="top">
      <img src="docs/screenshots/learning-light-filter.png" alt="Learning sessions management page"><br>
      <sub><strong>Learning Sessions Organizer.</strong> Filter threads across workspaces by status (Studying / Pending Review / Completed), pin key sessions, or jump straight to STG Desk.</sub>
    </td>
    <td width="50%" valign="top">
      <img src="docs/screenshots/learning-narrow.png" alt="Responsive narrow pane layout"><br>
      <sub><strong>Responsive Narrow Layout.</strong> Adapts cleanly to narrow sidebars and compact windows without hiding primary study actions.</sub>
    </td>
  </tr>
</table>

> All screenshots come from isolated test environments with sample lessons—no real learner data or live model logs are included.

---

## Install and Start Learning

1. **Install the plugin**: download the plugin package (`dsh-stg-*.tgz`) from [GitHub Releases](https://github.com/wildcat430524/dsh-stg/releases/latest), open DSH's Plugins page, install from local file, and enable it (restart DSH if prompted).
2. **Open a learning space**: click Learning in the left sidebar—choose **New Study** to initialize a fresh folder, or **Import Existing StepsToGreat Folder** and pick your project root.
3. **Start chatting**: enter what you want to learn or where you are stuck, pick Direct Start or Help Clarify Goal, click to open the tutor chat, review the draft, and send; after your first message, you enter the dual-pane workbench directly.

<details>
<summary><strong>Install via DSH CLI</strong></summary>

```sh
dsh plugin --profile desktop add /absolute/path/dsh-stg-<version>.tgz
```

</details>

---

## Where Your Files Live

| Data | Storage & Recovery |
| :--- | :--- |
| Teaching, raw answers & profile | Local Markdown files in your chosen folder, version-checked before writes |
| Session links, mental models & doc backups | `.stg-desk/` inside your folder (including `mental-models.json`); preview and restore older versions in Document History |
| Unsaved edits, answer drafts & reading positions | Local browser storage used by DSH (external edits alert you and preserve your draft) |
| Tutor threads, models & accounts | Managed natively by DeepSeek Harness |

> Supports UTF-8 Markdown & TXT up to 8 MiB per file, including KaTeX math, code, tables, declarative interactive diagrams/Mermaid, and local PNG/JPEG/GIF/WebP/AVIF & safe SVG images. Convert PDF/Word files to Markdown first.

---

## StepsToGreat Ecosystem

This plugin shares the exact same local Markdown folder and mental models library with the portable framework, Agent Skill, and Windows desktop workbench—switch freely between DSH and STG Desk on the same files:

<p align="center">
  <picture>
    <source media="(prefers-color-scheme: dark)" srcset=".github/assets/ecosystem-en-dark.png">
    <source media="(prefers-color-scheme: light)" srcset=".github/assets/ecosystem-en-light.png">
    <img src=".github/assets/ecosystem-en-light.png" alt="StepsToGreat Ecosystem Overview">
  </picture>
</p>

| Repository | Role | How It Connects |
| :--- | :--- | :--- |
| [StepsToGreat](https://github.com/wildcat430524/StepsToGreat/blob/main/README.en.md) | Open protocol & folder format | Defines lessons, rounds, and profile structure ([Download ZIP](https://github.com/wildcat430524/StepsToGreat/archive/refs/heads/main.zip)) |
| [Steps2Great-skill](https://github.com/wildcat430524/Steps2Great-skill/blob/main/README.en.md) | Agent Skill (`npx skills add`) | Supplies the bundled tutoring rules, diagram guidelines, and state checks used here |
| [STG-Desk](https://github.com/wildcat430524/STG-Desk/blob/main/README.en.md) | Windows desktop workbench | Opens the exact same local study folder and mental models library for offline WYSIWYG reading & answering |
| **dsh-stg** (this repo) | DeepSeek Harness plugin | Embeds the workbench, interactive diagrams, quote-to-ask & session organizer natively inside DSH |

---

## FAQ

<details>
<summary><strong>What is the difference between "Save Answer" and "Save & Request Tutor Evaluation"?</strong></summary>

**Save Answer** writes your work only to the local student Markdown file. Saved answers remain in the editor so you can revise them directly (subsequent saves append a new attempt while preserving your original answer). **Save & Request Tutor Evaluation** (shown as **Request Tutor Evaluation** once saved) stages the evaluation request right in the docked tutor composer beside your answers without leaving the current round.

</details>

<details>
<summary><strong>Why does a newly created space show "No lessons yet"?</strong></summary>

New spaces start with an empty profile and protocol scaffold. Start chatting with your tutor about what you want to learn—after your first message you enter the guided dual-pane workbench, and once the tutor publishes Lesson 1 it loads automatically.

</details>

<details>
<summary><strong>Which folder should I pick when importing?</strong></summary>

Choose the **StepsToGreat root directory** that contains `我的学习/00-学习档案.md` along with the tutor protocol or `.steps2great.json` marker. In browser hosts without a native OS folder picker, add the folder via the sidebar's "Add workspace" button and click Refresh.

</details>

---

## Documentation

| Guide | Contents |
| :--- | :--- |
| [LEARNING-SPACES.md](docs/LEARNING-SPACES.md) | Creating, importing, legacy directory detection & folder anatomy |
| [NATIVE.md](docs/NATIVE.md) | Native DSH tutor session wiring, draft prefill & navigation |
| [HOST.md](docs/HOST.md) | Host file read/write, version checks & document recovery contract |
| [VERIFICATION.md](VERIFICATION.md) | Verified DSH versions, test commands & coverage |

---

## Development & Contributing

Requires **Node.js 24+**. From the repository root:

```sh
npm ci
npm run build
npm test
```

- Run `npm pack` to build the `.tgz` plugin archive. Browser and native host suites require setting `STG_ELECTRON_PATH` before running `npm run test:browser` or `npm run test:native`.
- Please include plugin version, DSH version, and sanitized reproduction steps when reporting issues. [New Issue](https://github.com/wildcat430524/dsh-stg/issues/new) · If this plugin helps your studies, consider leaving a ⭐ Star!

## License

Plugin code is licensed under [MIT](LICENSE). Reused STG Desk components and bundled dependencies retain their respective licenses; see [THIRD-PARTY-NOTICES.md](THIRD-PARTY-NOTICES.md).
