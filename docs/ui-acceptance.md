# UI implementation acceptance

Implementation of the [agreed UI plan](ui-improvement-plan.md), verified
October 11, 2026. All requirements below are implemented and verified.

This record describes the October 11 layout. The Home layout follow-up in the
plan restores the globe to the top on desktop and mobile. The README screenshots
show the updated order.

## Requirement audit

| Plan area | Delivered behavior | Evidence |
| --- | --- | --- |
| Readability | `text-body` separates prose sizing from the `base` surface color. Prose uses 16px, controls use 14px, and diagram annotations and secondary metadata stay at least 12px. Light-theme accent text uses darker token inks. Learn and Review use expandable Definitions. | Production build, layout accessibility matrix, all-60 teaching checks, manual desktop/mobile inspection. |
| Home and tower | Start/Continue precedes the 12-camp mountain journey. Camp labels follow curriculum order through ordinary scrolling. World emblems and level previews describe existing activities. Towers emphasize the first eligible uncleared level. Default navigation exposes Incidents. | `home-ui`, `phase3-home`, `today`, `launch` browser specs; teaching/content review. |
| Spatial globe | The existing SVG renderer projects the original world centroids inside the sphere, with front/back lighting and occlusion. One selected label replaces the perimeter label ring. The world index reaches every world. Reduced motion stops ambient rotation. | `globe` verifies every generated centroid coordinate, accessible markers and the index; `phase3-home` checks reduced motion. No new renderer dependency. |
| Clickable trail | Activity names and counts derive from the actual sequence. Completed/current/available/upcoming states are distinct. Revisits preserve lab controls, drafts, submitted responses, feedback and completed work. Question selection stays stable. Upcoming work remains gated and submitted responses cannot be graded or rewarded again. | Red/green pure navigation tests; `step-trail`, `play-input`, `lab-replay`, `quiz-feedback` browser specs. |
| Lab workspace | At 1024px and above, setup and evidence sit beside each other. The calculation lab places answer controls beside its labeled ranking. Mobile shows required source material before dependent decisions. Full matrices and secondary provenance are expandable; blockers, origins and requirement scopes stay visible. Context-ordering passages have exact paragraph previews and expandable full text. | Six-family complete-level paths; all ten introductory activities; `lab-benchmark`, `multi-query-investigation`, `intro-labs`, layout matrix and finite checker. |
| Supporting pages | Glossary uses alphabetic short definitions, search, URL-backed topic filters and expandable entries. Anchors clear conflicting filters and open their term. The X case study has section links and an exercise shortcut, adjacent controls/results and visible fictional/simplified scope. Review distinguishes question count from review interval. | `support-ui`, `x-case-study`, `x-case-study-gated`, `review`, layout matrix. |
| Incidents | Selection is reversible until Apply. Number keys select and Enter commits once. Subsequent decisions and fresh replays reset selection. Effects are explicitly illustrative directions; the timeline uses authored incident notes. Readiness copy follows its feature flag. Keyboard completion stays static. | Pure incident-selection tests; `incident` browser specs, including a failing-then-passing one-decision replay regression. |
| Completion | Results distinguish participation, checked practice, a cleared level, an unsuccessful attempt and replay. Existing evidence and success copy lead; progress and the next eligible destination follow. Scores remain available. The brief earned transition is pointer-only and respects reduced motion. | Next-learning unit tests; complete-level, keyboard, persistence, replay and trail browser paths; manual results inspection. |
| Boundaries | Curriculum, grading, corpus artifacts, recorded answers, content and progress schemas, feature defaults, and rewards remain unchanged. Unfinished drafts stay within an attempt. Fresh replay retains the existing contract. | No diff in world JSON, generated evidence, feature configuration, persisted state, or lab evaluators. Content/corpus validation and full regression gates. |

## Verification results

- Production build: passed, including TypeScript strict checking.
- Unit suite: **150 files, 970 tests passed**.
- Lint: passed with six warnings concerning existing Fast Refresh exports and
  effect-based state synchronization. No lint errors.
- Content validation: **12 worlds, 806 items, zero errors or warnings**.
- Corpus validation: all required corpus truths passed.
- Finite checker: **60 labs across 60 taught levels**, nine real corpus
  configurations and three synthetic feed personas passed.
- Generated lightweight world catalogue: current and equal to source metadata.
- Initial JavaScript: **136.83 KB gzip** reported by Vite. Independent manifest
  traversal found one initial JavaScript file totaling **135,722 gzip bytes**;
  the agreed limit is 200,000 bytes. Route screens and full content load later.
- Browser suite: **156 distinct cases verified** across launch,
  all-features and case-study-disabled configurations. The full run passed
  155 cases; one capstone case stopped on `ECONNRESET` while fetching the local
  vector manifest. Its targeted rerun passed. The test fetcher now retries
  that transport error once; HTTP errors and grading assertions are not retried.

The deferred full-content chunk remains above Vite's 500 KB raw warning
threshold. It is outside the initial JavaScript budget; the warning remains
visible in the build log.

## Visual and accessibility coverage

The acceptance matrix covers dark/light at **1280×720 and 360×800**: Home,
tower, teaching, both guided demonstrations, eight introductory practices,
all six interaction families, the seven-query embedding lab, completion,
Glossary, X case study, Review and Incidents. It records 100 WCAG A/AA audits,
44px control checks, document overflow checks, and 104 screenshots.

All 60 levels' 120 teaching panels are also checked at 360px in both themes:
240 contrast audits, readable annotations and no document overflow.
Manual inspection covers hierarchy, mobile reading order, source disclosures,
keyboard focus, ordinary scrolling around the action area, and the finished
Home and level trail. The batched visual review's fixes addressed compact
mobile filters, diagram type, tiny links, context passage density and the
calculation workspace. Subsequent checks verify those fixes and behavior.

All six layout/teaching acceptance tests passed in the final full run, with no
reported accessibility violations. Current light-theme screenshots are stored
as `docs/ui-home.png`, `docs/ui-journey.png`, `docs/ui-tower.png`, and
`docs/ui-reranking-lab.png` and displayed in the README.

## Practical limits

This is implementation and regression acceptance, not a learner study. The
plan's **6.5/10 → 8–8.5/10** overall rating remains an editorial projection.
It does not establish learning effectiveness or transfer. Long source
passages and complex investigations still require scrolling when expanded.
No draft persistence, new reward economy, fabricated telemetry, model runs,
deployment, commits, pushes or branch changes were introduced.
