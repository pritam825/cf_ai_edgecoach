---

### `PROMPTS.md`

```markdown
# AI-Assisted Development Prompt History

This file documents the prompts used to design, scaffold, debug, and deploy **EdgeCoach** (`cf_ai_edgecoach`) on Cloudflare.

## 1. Architecture & Initial Implementation
- **Prompt:** Shared the Cloudflare assignment requirements (LLM via Llama 3.3 on Workers AI, Workflow/coordination, Chat/Voice UI, Memory/State, and prompt history requirement) and asked for help building it.
- **Outcome:** Designed **EdgeCoach**, a stateful interview-prep chat app using Workers AI (`@cf/meta/llama-3.3-70b-instruct-fp8-fast`), a `CoachSession` Durable Object for turn coordination and persistent memory (`ctx.storage`), and a single-page chat UI served via Static Assets (`public/index.html`).

## 2. Scaffolding & CLI Migration Troubleshooting
- **Prompt:** Reported that `npm create cloudflare@latest` failed with *"Create Cloudflare has been retired. To create a standalone Worker, run `cf init my-worker`."*
- **Outcome:** Switched to the new `cf` CLI (`cf init my-edgecoach`), resolved directory-nesting errors, and ran `npx wrangler login`.

## 3. Local Dev & TOML Configuration Fixes
- **Prompt:** Reported `Missing entry-point to Worker script or to assets directory` when running `npx wrangler dev` (since `cf init` generated `cloudflare.config.ts` instead of `wrangler.toml`), and later an `Invalid TOML document` error from pasting the `cat << 'EOF'` command into `wrangler.toml`.
- **Outcome:** Created a clean `wrangler.toml` configuring `src/index.ts`, `[ai]`, `[assets]`, and `[[durable_objects.bindings]]`, created `public/`, and verified local execution on `http://localhost:8787` (`GET /`, `GET/POST/DELETE /api/chat` returning `200 OK`).

## 4. End-to-End Prompt Testing
- **Prompt:** Tested the live Llama 3.3 response loop with JavaScript closures (*"What is a closure in JavaScript, and how is it created?"*) and verified conversation persistence and reset behavior.

## 5. Free-Plan Durable Object Deployment Fix
- **Prompt:** Reported Cloudflare API error `[code: 10097]` on `npx wrangler deploy`: *"In order to use Durable Objects with a free plan, you must create a namespace using a `new_sqlite_classes` migration."*
- **Outcome:** Updated `[[migrations]]` in `wrangler.toml` from `new_classes` to `new_sqlite_classes` and deployed successfully.

## 6. GitHub Repository Setup & Documentation
- **Prompt:** Reported `fatal: repository 'https://github.com/pritam825/cf_ai_edgecoach.git/' not found` on `git push` and requested `README.md` and `PROMPTS.md`.
- **Outcome:** Created the public GitHub repository, pushed the project to `main`, and added `README.md` and `PROMPTS.md`.

## 7. Voice Input Enhancement
- **Prompt:** Asked to add voice input to the chat interface.
- **Outcome:** Added a Mic toggle button in `public/index.html` using the browser Web Speech API (`SpeechRecognition` / `webkitSpeechRecognition`) with live interim transcription and graceful fallback for unsupported browsers.