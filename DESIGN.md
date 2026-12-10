# RAG Quest visual system

The agreed UI improvement plan defines the illustrated learning path and the
globe-first Home layout. Authority: docs/ui-improvement-plan.md,
src/index.css, src/design/primitives.tsx, and
src/design/widgets/RealParamLab.tsx. Product truth: PRODUCT.md.

Use --rq-* surface, text, cluster, motion tokens. Existing typography is
Bricolage Grotesque for headings, Instrument Sans for controls/prose, JetBrains
Mono for code, numeric data, and measurements. Use `text-body` for 16px prose;
`base` remains a surface color. Controls use 14px UI text and supporting
metadata stays at least 12px. No new palettes or component hex literals.

On desktop and mobile, Home leads with the concept globe, then Start/Continue
and the illustrated learning path through 12 worlds. The globe uses existing
projected embedding coordinates and world centroids, front/back depth cues,
a selected world label, and an expandable world index. Touch users can drag
horizontally to rotate and swipe vertically to scroll. The learning path uses
ordinary scrolling and keyboard navigation. All worlds remain open by default.

Tower levels use concise adult activity previews and one recommended eligible
uncleared level. A level's connected step trail derives its count from actual
activities. World/level context and the current name, step count, and remaining
count stay visible. Completed activities can be revisited; forward navigation
respects existing checks and explicit Skip permissions. In-attempt settings,
drafts, responses, feedback, and question IDs remain stable. Revisits cannot
grade a submitted answer or post an award again. Fresh attempts retain the
existing replay contract; unfinished drafts are not persisted.

Lab mode is Operate/Read: inspect evidence, make an intervention, understand
its result. The hierarchy is objective, setup/action, benchmark requirements,
selected-query evidence, investigation, and Ship. On desktop, setup and compact
requirements sit beside evidence and its investigation. Mobile presents each
source artifact before the question that depends on it. Causal diagrams depict
actual operations; they are not decorative pictures. Context positions do not
imply model attention. Every-query and aggregate requirements remain visibly
distinct. Full query results and secondary provenance use disclosures below
the active workspace; origins, blockers, and material limitations stay visible.

Use existing restrained borders and compact controls. New information should
not multiply ornamental cards. Tables may scroll inside their region on a
narrow display; the document must not overflow. Short selectable options
remain visible. System defaults and unselected learner responses are distinct.

Keyboard actions do not animate. Optional movement conveys a state change,
uses transform/opacity, and respects reduced motion. Static before/after
states remain understandable without animation.

Glossary is a search-first dictionary with expandable entries and URL-backed
filters. The X case study exposes section navigation and a direct exercise
entry while retaining its fictional/simplified scope. Review separates question
progress from review intervals. Incidents use reversible selection followed by
Apply, with explicitly illustrative effects and authored logs.

Success is an accessible, evidence-honest manipulation loop with readable
mobile results and no automatic answer disclosure. Completion describes the
actual exercise outcome, earned progress, and next eligible action; it does
not infer mastery or transfer. Learn and Review share a sticky action area in
normal flow with safe-area space. Check desktop and 360px in both themes.
