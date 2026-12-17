# Debugger

Collects Playwright failure artifacts and builds a Cursor-ready debug brief.

## Use

```bash
npm test
npm run agent:debugger
```

Then open `Agents/out/debugger-brief.md` in Cursor and ask the agent to debug using `Agents/Debugger/prompt.md`.

## Outputs

- `Agents/out/debugger-brief.md`