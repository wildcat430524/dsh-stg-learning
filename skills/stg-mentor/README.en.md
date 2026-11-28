<div align="center">

![Steps2Great-skill — Add a Socratic mastery tutor to any AI agent in one command](./docs/assets/hero-en.png)

<h1>Steps2Great-skill</h1>

<p><strong>Install a 1-on-1 Socratic mastery tutor into the AI client you already use—keep clean study folders, preserve every answer, or export a standalone portable project.</strong></p>

<p>
  <a href="https://github.com/wildcat430524/Steps2Great-skill/actions/workflows/check.yml"><img src="https://img.shields.io/github/actions/workflow/status/wildcat430524/Steps2Great-skill/check.yml?branch=main&style=flat-square&label=CI%20check" alt="Content check"></a>
  <img src="https://img.shields.io/badge/version-v1.3.0-148A80?style=flat-square" alt="Version v1.3.0">
  <img src="https://img.shields.io/badge/Agent%20Skill-npx%20skills%20add-F59E0B?style=flat-square" alt="npx skills add">
  <a href="./LICENSE"><img src="https://img.shields.io/badge/Code-MIT-4B5563?style=flat-square" alt="Code MIT"></a>
  <a href="./LICENSE-DOCS"><img src="https://img.shields.io/badge/Docs-CC%20BY%204.0-6B7280?style=flat-square" alt="Docs CC BY 4.0"></a>
</p>

<p>
  <a href="#one-command-install">Install</a> ·
  <a href="#start-your-first-lesson">Quick Start</a> ·
  <a href="#how-a-study-round-works">Tutoring Loop</a> ·
  <a href="#lightweight-vs-standalone-modes">Two Modes</a> ·
  <a href="#stepstogreat-ecosystem">Ecosystem</a> ·
  <a href="./docs/readme-details.en.md">Full Guide</a>
</p>

<p><a href="./README.md">简体中文</a> · <strong>English</strong></p>

</div>

---

## One-Command Install

Use any AI client that supports **Agent Skills** and local file read/write (Claude Code, Codex, Cursor, Windsurf, Trae, Cline, Gemini CLI, Qoder, etc.). Inside your study folder (with Node.js 22.20+), run:

```sh
npx skills add wildcat430524/Steps2Great-skill
```

- **Global install**: append `-g` to make the tutor available across every project.
- **Manual install**: copy this repository (containing [`SKILL.md`](./SKILL.md)) into your client's skills directory. [Install details & troubleshooting](./docs/readme-details.en.md#install-details) · [skills CLI](https://github.com/vercel-labs/skills#install-a-skill)

---

## Start Your First Lesson

Open a study folder and describe what you want to learn today (if your client doesn't auto-match, select `steps2great-skill` explicitly):

```text
Use Steps2Great as my tutor. I know Python loops and get confused by negative indices.
I want to read list slices. I have 15 minutes today.
```

> **Clear goal?** The tutor starts teaching right away. **Vague goal?** Built-in `grill-me` onboarding asks one focused question at a time to pin down the right starting point. Once practicing, reply right in chat—your original work is preserved in Markdown and re-read before grading. Say `"continue"` next time you return. [Full learning workflow](./references/en/docs/learning-workflow.en.md)

---

## How a Study Round Works

<p align="center">
  <picture>
    <source media="(prefers-color-scheme: dark)" srcset="./docs/assets/tutoring-loop-en-dark.png">
    <source media="(prefers-color-scheme: light)" srcset="./docs/assets/tutoring-loop-en-light.png">
    <img src="./docs/assets/tutoring-loop-en-light.png" alt="How Steps2Great-skill runs a study round">
  </picture>
</p>

**Example exchange:**

> **Tutor**　There are three items in `["milk", "bread", "eggs"]`. What would `items[-2:]` keep?
>
> **Learner**　Bread. −2 is the second item from the end.
>
> **Tutor**　You found the starting point. `-2` points to bread. The blank after the colon tells the slice to go all the way to the end. What comes after bread?

- **Focused Hints, Never Spoilers**: 1–3 questions per round, reviewed together. Typos are explained cleanly; conceptual gaps receive one targeted hint.
- **Three Independent Gates**: Concept, Logic, and Subject-specific Expression (Code / Language / Humanities / STEM / Exam) must all pass before advancing. [Skill entry](./SKILL.md) · [Five-minute walkthrough](./references/示例/演示学科/README.md)

---

## Lightweight vs Standalone Modes

Keep your study folder clean by leaving the protocol inside the installed Skill—or export a complete, portable `StepsToGreat` project whenever you switch tools or open it in **STG Desk**:

<p align="center">
  <picture>
    <source media="(prefers-color-scheme: dark)" srcset="./docs/assets/modes-en-dark.png">
    <source media="(prefers-color-scheme: light)" srcset="./docs/assets/modes-en-light.png">
    <img src="./docs/assets/modes-en-light.png" alt="Lightweight Workspace vs Standalone Project">
  </picture>
</p>

```sh
# Optional: export a self-contained project with AGENTS.md, 25 pointers & tools
node scripts/init-workspace.mjs --root "./my-study" --standalone

# Safe non-destructive upgrades: previews or updates framework files without touching learner records
node scripts/update.mjs --root "./my-study" --check
```

---

## Two-Layer Progress & Your Own Material

### Two Separate Layers of Progress

Module progress counts units that passed **final assessment**. The checklist tracks skills verified by **actual answer evidence** in the current block:

**Python lists · 1 of 4 units mastered (illustration)**

![One out of four Python list units mastered](./docs/assets/module-progress-compact-1-of-4.svg)

- [x] Find the starting position of a negative index
- [ ] Independently predict the result of a slice with no end index

Upon completion, the tutor summarizes what you can now do and gives a clear stopping point. [Progress rules](./references/en/协议/06_小目标进度.en.md)

### Teach From Your Own Textbooks & Notes

Drop lecture notes or textbooks into `资料/` and name the chapter. The tutor locates the exact section and edge cases before teaching, citing file and heading along the way. Run OCR on scanned PDFs first, or share a verifiable primary source. [Retrieval & citation guide](./references/docs/material-retrieval.md)

---

## StepsToGreat Ecosystem

The portable folder, Agent Skill, Windows desktop workbench, and DSH plugin share the exact same Markdown study files—switch anytime with zero lock-in:

<p align="center">
  <picture>
    <source media="(prefers-color-scheme: dark)" srcset="./docs/assets/ecosystem-en-dark.png">
    <source media="(prefers-color-scheme: light)" srcset="./docs/assets/ecosystem-en-light.png">
    <img src="./docs/assets/ecosystem-en-light.png" alt="StepsToGreat Ecosystem Overview">
  </picture>
</p>

| How You Want to Study | Repository |
| :--- | :--- |
| Call the tutor from any Agent Skills client | **Steps2Great-skill** (this repo) |
| Open a self-contained Markdown folder anywhere | [StepsToGreat](https://github.com/wildcat430524/StepsToGreat/blob/main/README.en.md) |
| Read, typeset math & answer per question on Windows | [STG Desk](https://github.com/wildcat430524/STG-Desk/blob/main/README.en.md) |
| Use the native 3-pane learning workspace inside DSH | [dsh-stg-learning](https://github.com/wildcat430524/dsh-stg-learning) |

---

## FAQ

<details>
<summary><strong>How do I verify the Skill loaded?</strong></summary>

Check that `steps2great-skill` appears in your client's skill list, send a learning request, and see it read your profile or `references/协议/`. You can also test YAML frontmatter parsing locally with `node _build/verify-skill-load.mjs`.

</details>

<details>
<summary><strong>How do I persist personal preferences (e.g., "one question at a time")?</strong></summary>

Ask the tutor to save them into `我的学习/我的规则.md`. Running `update.mjs` never overwrites your rules, profile, or saved answers.

</details>

<details>
<summary><strong>Does it cost money?</strong></summary>

The skill, protocol, and tools are 100% open source and free. Model usage is billed only by your chosen AI client or API provider. [Full FAQ](./docs/readme-details.en.md#full-faq)

</details>

---

## Verification, Docs & Contributing

- **Automated Verification**: CI verifies strict YAML frontmatter loading, non-destructive workspace updates, state machine invariants, material retrieval, behavior evals, and strict Mermaid rendering in exported standalone projects. [Evaluation method](./references/docs/behavior-evaluation.md) · [Simulations](./references/docs/simulations/) · [E2E report](./references/docs/E2E-RUN-REPORT.md)
- **Going Deeper**: [Expanded guide](./docs/readme-details.en.md) · [Client compatibility](./references/docs/AGENT-COMPAT.md) · [SKILL.md](./SKILL.md) · [Tutor protocol](./references/en/协议/00_导师协议.en.md) · [Subject packs](./references/en/学科包/README.en.md)
- **Contribute**: Try a round with your own material! Open an issue with a reproducible case if grading, citation, or resuming breaks—and if Steps2Great helps you study, please consider leaving a ⭐ Star! [Contributing](./CONTRIBUTING.md) · [Report an issue](https://github.com/wildcat430524/Steps2Great-skill/issues)

---

## License

Code is licensed under [MIT](./LICENSE). Protocols and teaching material are licensed under [CC BY 4.0](./LICENSE-DOCS). Keep attribution to StepsToGreat and Steps2Great-skill when redistributing.
