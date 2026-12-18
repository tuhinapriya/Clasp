# Clasp

**Identity-bound authorization for AI-initiated payments.**

An AI agent can interpret intent and ask for a sensitive action, but understanding a request is not authorization to carry it out. Clasp puts the decision in a backend policy gateway: fresh identity evidence and payment constraints must pass before a protected tool can call Stripe.

This gives developers a concrete control point for agentic payments: the model can propose an action, while application code decides whether it is allowed, fails closed, and records the outcome.

## Evidence and prototype limits

Clasp is a **research/demo prototype**, not production identity assurance or a production payment system.

- No enrolled voice or pulse profiles, raw biometric captures, or profile-specific calibration data are committed.
- The Pulse-PPG source and checkpoint are not committed; they must be installed locally and kept outside version control.
- PPG matching has no independently calibrated production threshold, and the live worker is designed to return `UNCERTAIN` until suitable evaluation exists.
- Stripe calls are restricted to **test mode**, a fixed demo merchant, and a capped amount.
- This repository does not establish liveness, anti-spoofing, clinical capability, or deployment-grade biometric accuracy.

## Authorization flow

```mermaid
flowchart LR
    Request[Voice request] --> Agent[Gemini / Mastra agent]
    Voice[Vexo voice evidence] --> Gateway{Clasp authorization gateway}
    Pulse[Polar PPG evidence] --> Gateway
    Agent -->|tool request| Gateway
    Gateway -->|deny: missing, stale, or invalid evidence| Audit[Audit event + no tool call]
    Gateway -->|authorize: identity + policy pass| Tool[Protected payment tool]
    Tool --> Stripe[Stripe test-mode PaymentIntent]
    Stripe --> Audit
```

The language model never receives Stripe credentials or directly controls tool execution. Clasp evaluates the verifier state and payment policy, then the protected tool checks authorization again immediately before the Stripe test API call. Duplicate requests use an idempotency key.

## What the prototype demonstrates

1. **Capture identity evidence locally.** A Vexo microphone supplies the request and voice input; a Polar Verity Sense supplies PPG and accelerometer streams.
2. **Verify independently of the agent.** Local verifier processes emit explicit states rather than passing identity authority to the LLM.
3. **Apply an application policy.** Missing, stale, malformed, mismatched, uncertain, or disconnected evidence fails closed.
4. **Execute a constrained action.** An authorized protected tool may create only the configured Stripe test payment.
5. **Expose the boundary.** The local dashboard shows the request, evidence states, decision, and result.

## Built with

- **Agent:** Mastra and Google Gemini
- **Voice:** Vexo Open Kit microphone, local Whisper transcription, and SpeechBrain ECAPA-TDNN speaker embeddings
- **Pulse:** Polar Verity Sense PPG and accelerometer data, with experimental Pulse-PPG and morphology processing
- **Authorization:** TypeScript policy gateway and audit events
- **Payments:** Stripe test-mode PaymentIntents
- **Interface:** Local web dashboard with live updates

## Why PPG is secondary evidence here

Cardiac signals contain patterns that researchers have studied for biometric recognition. ECG measures electrical activity; PPG measures optical changes in blood volume. Clasp explores PPG alongside voice and does not collect ECG.

- [Biometric Recognition: A Systematic Review on Electrocardiogram Data Acquisition Methods](https://pmc.ncbi.nlm.nih.gov/articles/PMC9921530/)
- [PPG-based biometric authentication: a review on architectures, datasets, attacks and security challenges](https://pmc.ncbi.nlm.nih.gov/articles/PMC12664393/)

These papers motivate the research direction; they do not validate this implementation. Clasp's PPG matcher and its demo thresholds remain experimental.

## Run locally

Clasp is designed for macOS with a Vexo band and Polar Verity Sense. Install Node.js, Python, and Bluetooth dependencies, then from the project directory:

```sh
git clone https://github.com/VexoAI-Org/vexo-open-kit.git vexo-open-kit
npm install
npm run setup:vexo
npm run setup:voice
cp .env.example .env
```

Add `GOOGLE_API_KEY` and a Stripe **test secret key** (`sk_test_...`) to `.env`. Install the Polar module dependencies and obtain the official Pulse-PPG source and checkpoint using the instructions in [clasp-ppg/README.md](clasp-ppg/README.md). Enrollment, calibration, profiles, and raw captures are created locally and are not included in the repository.

```sh
npm run dev
```

Open the [demo](http://127.0.0.1:4173/demo.html) to connect devices and speak to the agent. Open the [Identity dashboard](http://127.0.0.1:4173/identity.html) to register or re-register voice and pulse profiles. PPG registration captures approximately 90 seconds of sensor data.

## Validation

Use isolated virtual environments and run local checks only:

```sh
python3 -m venv .venv
.venv/bin/python -m pip install -U pip numpy scipy pytest
npm ci
npm run check
node --import tsx --test test/*.test.ts
.venv/bin/python -m unittest discover -s test_py
.venv/bin/python -m pytest -q clasp-ppg/tests
```

[GitHub Actions CI](.github/workflows/ci.yml) runs TypeScript and Python checks. Passing tests verify implementation behavior covered by the test suite; they do not establish biometric performance, identity security, or readiness for real payments.

See [architecture and evaluation notes](docs/architecture-and-evaluation.md) for the authorization boundary, payment policy, and claim limits.
