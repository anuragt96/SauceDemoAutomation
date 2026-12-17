# Flakiness handler

Re-runs a spec repeatedly (single worker) to measure flake rate.

## Use

```bash
# default: LoginPage, 3 repeats
npm run agent:flake

# custom: repeats then target
npm run agent:flake -- 5 tests/Cart/cart.spec.js

# or env
set FLAKE_REPEATS=5
set FLAKE_TARGET=tests/OrderPlace/orderPlace.spec.js
npm run agent:flake
```

Then ask Cursor to interpret `Agents/out/flakiness-report.md` with `prompt.md`.