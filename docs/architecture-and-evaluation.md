# Clasp architecture and evaluation notes

## System boundary

Clasp enforces authorization in backend code at tool execution time. The LLM can interpret intent and request a tool call, but it does not grant authorization.

1. Vexo bridge captures microphone/motion telemetry and emits local JSON events.
2. Voice verification (`scripts/speaker_verifier.py`) emits `MATCH`, `MISMATCH`, or `UNCERTAIN`.
3. Polar worker (`clasp_ppg.worker`) emits experimental PPG verification events.
4. `BiometricEvidenceService` stores only fresh verifier outputs and fails closed on stale/disconnected factors.
5. `AuthorizationService` applies identity state + payment policy checks.
6. `ProtectedPaymentTool` re-checks authorization immediately before any Stripe test API call.

If evidence is missing, stale, malformed, mismatched, or disconnected, Clasp denies execution and records an audit event.

## Payment policy

- Stripe **test** keys only (`sk_test_...`).
- Merchant restricted to `CLASP_DEMO_MERCHANT_ID`.
- Currency fixed to USD in policy and tool execution (`usd` only).
- Amount capped by `MAX_TEST_PAYMENT_CENTS` (default 1000 = $10.00).
- Duplicate requests are deduplicated by request-scoped idempotency keys.

## Biometric/algorithm scope

- Voice: local ECAPA speaker embedding similarity with quality gates.
- PPG: experimental Pulse-PPG/morphology workflow in `clasp-ppg`.
- The repository intentionally preserves experimental uncertainty behavior where calibration is incomplete.
- Early local PPG feasibility captures showed overlapping genuine/impostor similarity ranges, so calibration may produce no usable threshold and must fail closed as `UNCERTAIN`.
- A `MATCH` in this codebase is a demo signal, not production identity assurance.

## Evaluation and claim boundaries

- Do **not** claim clinical, anti-spoofing, liveness, or production-ready biometric guarantees.
- Do **not** claim real-money readiness: this project is test-mode payment tooling only.
- Evidence in this repository is for engineering demonstrations and local research workflows.

## Reproducible checks

Run TypeScript and Python checks locally from repository root:

```bash
npm ci
npm run check
node --import tsx --test test/*.test.ts
python3 -m venv .venv
.venv/bin/python -m pip install -U pip numpy scipy pytest
.venv/bin/python -m unittest discover -s test_py
.venv/bin/python -m pytest -q clasp-ppg/tests
```

GitHub Actions CI executes the same validation categories on pull requests and pushes to `main`.
