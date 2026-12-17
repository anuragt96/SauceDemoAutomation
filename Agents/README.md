# Agents

Automation helpers for SauceDemo Playwright. Each agent is a **folder** with:

| File | Purpose |
|------|---------|
| `prompt.md` | Instructions for Cursor when interpreting the agent’s output |
| `run.mjs` | Local script that gathers data / runs checks |
| `README.md` | Short how-to for that agent |

Shared code lives in `Agents/_shared/`. Generated reports go to `Agents/out/` (gitignored).

## Layout

```text
Agents/
  Debugger/
  Flakiness handler/
  AssertionAuditor/
  LocatorHealer/
  ReportSummarizer/
  _shared/
  out/                 # generated briefs (gitignored)
  README.md
```

## npm scripts

| Command | Agent |
|---------|--------|
| `npm run agent:debugger` | Debugger |
| `npm run agent:flake` | Flakiness handler |
| `npm run agent:assertions` | AssertionAuditor |
| `npm run agent:locators` | LocatorHealer |
| `npm run agent:report` | ReportSummarizer |
| `npm run agent:all-static` | assertions + locators + report (no test re-run) |

## Typical workflow

1. `npm test`
2. If anything fails: `npm run agent:debugger` and/or `npm run agent:report`
3. Open `Agents/out/*.md` in Cursor → ask the matching agent (attach `@Agents/.../prompt.md`)
4. Optional: `npm run agent:flake -- 5 tests/Cart/cart.spec.js` for intermittent fails
5. Hygiene: `npm run agent:assertions` and `npm run agent:locators` before PRs

## How each agent works

See the root chat answer / each folder README. In short:

- **Debugger** — reads `test-results/` failure folders → `debugger-brief.md`
- **Flakiness handler** — `--repeat-each` on a target spec → pass-rate report
- **AssertionAuditor** — static scan of specs → assertion findings
- **LocatorHealer** — static scan of page objects → brittle locator findings
- **ReportSummarizer** — groups failure artifacts for PR/standup summary