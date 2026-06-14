# CLAUDE.md

This file provides guidance to Claude Code (claude.ai/code) when working with code in this repository.

## Project

A Next.js web app that converts a free-form product idea into a structured specification document (Spec First / SDD approach). Target users: Product Managers, developers, founders.

## Tech Stack

- **Framework**: Next.js (App Router) with Tailwind CSS
- **AI model**: Gemini 2.5 Pro (`gemini-2.5-pro` via `@google/generative-ai`)
- **Language**: TypeScript

## Build & Dev Commands

```bash
npm run dev       # Start dev server
npm run build     # Production build
npm run lint      # ESLint
```

## Architecture

### Route Handler — `POST /api/generate`

Single endpoint for both full generation and single-section regeneration.

**Request body:**

```ts
// Full generation
{
  idea: string        // user's product idea
  language: "es" | "en" | "qu"
}

// Section regeneration (same endpoint)
{
  idea: string        // original idea, kept as context
  language: "es" | "en" | "qu"
  sectionId: SectionId  // only this section will be regenerated
  existingSpec?: SpecSections  // rest of the spec as context for coherence
}
```

**Success response — HTTP 200:**

```ts
type SectionId =
  | "vision"
  | "usuarios"
  | "funcionalidades"
  | "flujos"
  | "arquitectura"
  | "no_funcionales"

type SpecSections = Record<SectionId, string>  // content is Markdown

{
  sections: SpecSections
}
```

Keys are always the six fixed Spanish identifiers. Content (values) is always in the requested language. On section regeneration, the response still returns all six keys — the client replaces only the regenerated one.

**Error responses:**

```ts
// HTTP 422 — idea too vague or empty
{ error: "INSUFFICIENT_IDEA", message: string }

// HTTP 502 — Gemini API failure
{ error: "UPSTREAM_ERROR", message: string }

// HTTP 500 — partial response after retries
{ error: "INCOMPLETE_SPEC", message: string }
```

The `message` field is always written in the selected language, so the client can surface it directly to the user without translation.

### Guaranteed six-section output

The Route Handler owns this invariant. Flow:

1. Send prompt to Gemini requesting all six sections as structured JSON.
2. Parse response and check all six `SectionId` keys are present and non-empty.
3. If any are missing, retry once with an explicit repair prompt.
4. If still incomplete after retry, return `INCOMPLETE_SPEC` — never return a partial spec to the client.

### Language scope

The `language` parameter controls **everything** in the generated output: section content, validation messages (`message` field in errors), and any instructional text produced by the model. The UI labels (buttons, placeholders) are hardcoded per language on the frontend separately.

Default language: `"es"`.

### Frontend state machine

Three states, no persistence (all state lives in React):

1. **Input** — idea textarea + language selector (default `es`) + generate button
2. **Loading** — skeleton/spinner; button disabled; no cancel
3. **Result** — six `SectionCard` components rendered in `SectionId` order, each with inline edit (textarea) and a per-section regenerate button; global export-to-Markdown button

Export produces a `.md` file with the current content of all six sections (including manual edits), using H2 headers matching the section titles in the selected language.

### Key constraints

- `GEMINI_API_KEY` env var is server-side only — never referenced in any `'use client'` file.
- All Gemini calls happen inside the Route Handler; no direct client-to-Gemini requests.
- The client never receives a partial spec; `INCOMPLETE_SPEC` is an error, not a degraded success.
- Section regeneration passes `existingSpec` as context so the new section stays coherent with the rest.
