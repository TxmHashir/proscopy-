# Scope Shield

Scope Shield is a Next.js web app for freelancers that runs two checks before they say yes to a client: a contract fairness review and a scope/price estimate with live business research.

## What it does

- Contract risk checker for SOWs, briefs, and chat messages
- Scope and price estimator with grounded business context
- Editorial, redline-inspired UI designed to feel like a review workspace

## Tech stack

- Next.js App Router
- TypeScript
- Tailwind CSS
- Gemini API via @google/genai

## How Google AI is used

- The contract checker uses structured-output Gemini calls to return a risk score, summary, and categorized flags.
- The scope/price checker uses a two-step Gemini architecture in src/lib/scope-check.ts:
  1. A grounding-enabled call with Google Search and Google Maps tools to research the business.
  2. A second structured-output call that turns the research notes into a scoping estimate, budget signal, and clarifying questions.

## Setup

1. Install dependencies
   ```bash
   npm install
   ```
2. Create a local environment file from the example and add your Gemini key
   ```bash
   copy .env.local.example .env.local
   ```
   Then edit .env.local and set:
   ```env
   GEMINI_API_KEY=your_actual_api_key_here
   ```
3. Make sure the Gemini key has Search and Maps grounding enabled in Google AI Studio.
4. Run the app
   ```bash
   npm run dev
   ```
5. Open http://localhost:3000

## Authentication note

Auth is intentionally mocked for hackathon rules. The login form stores a temporary profile in localStorage so the dashboard can be explored without a real backend.
