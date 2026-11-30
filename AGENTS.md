<!-- LOVABLE:BEGIN -->
> [!IMPORTANT]
> This project is connected to [Lovable](https://lovable.dev). Avoid rewriting
> published git history — force pushing, or rebasing/amending/squashing commits
> that are already pushed — as it rewrites history on Lovable's side and the
> user will likely lose their project history.
>
> Commits you push to the connected branch sync back to Lovable and show up in
> the editor, so keep the branch in a working state.

## What Lovable manages

Rules outside this block are the project's own. Change the pieces below in
Lovable, not by hand. With the [Lovable MCP](https://mcp.lovable.dev)
connected, `send_message` asks Lovable to do it; otherwise ask the user to
use the editor.

- **Database.** Do not add or edit `supabase/migrations/` or `drizzle/`.
  Ask Lovable to change the schema.
- **Generated files.** Do not edit a file whose header says it is automatically
  generated.
- **AI gateway.** Keep model calls on Lovable's gateway, and keep
  `LOVABLE_API_KEY` out of browser code.
- **Connectors.** Lovable provides native connectors. `list_connectors` shows
  which are enabled; `add_connector` only returns the dashboard link. When a
  connector is enabled, calls go through the connector gateway and need
  `LOVABLE_API_KEY`. When Lovable does not provide one, users can bring their
  own key and store it in Secrets.
- **Secrets.** Lovable manages them. Do not put secret values in the repo.
<!-- LOVABLE:END -->

## HESAB app
- App code lives in src/hesab/ (data.ts content+rules, app.tsx state context, layout.tsx, lesson.tsx). Why: keeps routes thin.
- Credits, unlocked lessons and language persist in localStorage (no accounts yet). Why: first build without backend; move to Lovable Cloud when real accounts/payments are needed.
- Voucher codes are HSB-XXXXXX-CC with a client-side checksum; not secure against determined users. Why: offline generator requested; server-side codes need Cloud.
- Worksheet "PDF" uses window.print() with print-only CSS. Why: correct Arabic shaping without PDF font embedding.
- Each lesson has a `kind` (data.ts); problems.ts generates topic-specific problems and visuals.tsx draws their SVGs, shared by game, worksheet and exam. Why: every lesson's practice must match its topic.
- Lesson keys are grade-semester-lesson; the semester tab lives in the grade page URL (?s=2). Why: two semesters per grade.
