# RAG Quest UI improvement plan

Agreed October 10, 2026. Implemented and verified October 11, 2026.
[Implementation acceptance](ui-acceptance.md) records the requirement audit,
actual verification results, screenshots, and practical limits.
Updated to include the agreed mountain journey, spatial globe, and clickable
level step trail.

**Home layout follow-up:** The spatial globe now leads on desktop and mobile,
followed by Start/Continue and the Learning path. The world index expands on
demand. This order supersedes the October 11 Home ordering below.

## Direction and outcome

Build a credible adult learning lab with the momentum of a learning game.
Keep the existing fonts, dark/light themes, semantic colors, real evidence,
and short teaching panels. Restructure key layouts where needed.

The core sequence is **understand → act → see what changed → continue**.
Success means a learner can find the next action, inspect the evidence needed
for a decision, understand the result, and continue without searching through
repeated boxes or technical metadata.

The review found strong teaching and real interactions, but weaker hierarchy,
repeated surface treatment, dense advanced labs, and quiet completion moments.
Fix readability and task layout first. Add identity and feedback after those
foundations work.

Home's main learning journey becomes an illustrated mountain ascent with
12 world camps. The globe becomes a secondary concept explorer. Within each
level, a labeled clickable step trail explains the sequence and supports
revisiting completed work.

## Boundaries

- Preserve curriculum order, five altitudes, teaching before challenges,
  scoring, answer reveals, grading thresholds, earned progress, and replay.
- For Home composition and level navigation, this agreed plan supersedes
  older big-globe/alternating-path directions in the launch spec. Other
  launch requirements and the remaining epic order stay in force.
- Preserve the corpus, recorded answers, evaluation rules, content schemas,
  localStorage schema, and the static SPA architecture. Add navigation logic
  as pure functions where appropriate, without changing grading.
- Keep feature switches as they are. Completion polish does not turn on XP,
  medals, mascot, combo, bosses, or a new unlock system.
- Keep adult language and real terms with a gloss at first use. Previews and
  emblems must not introduce advanced mechanics before their teaching level.
- Keep measured, recorded, estimated, and illustrative evidence visibly
  distinguished. Collapse secondary provenance details, not evidence scope or
  limitations that change how a learner should interpret a result.
- Use existing design tokens and accessible labels; color never carries state
  alone. Require 44px targets, visible focus, 360px layouts, and keyboard play.
- Use CSS/WAAPI transform and opacity for UI transitions. Globe rotation
  remains a visualization of projected data through its renderer. Keyboard
  actions do not trigger animation; reduced motion gets a complete static
  presentation.
- Coherent mountain scenery is part of the agreed Home direction. Keep the
  adult visual tone and existing fonts, themes, and semantic colors. Avoid
  unrelated scenery, an enlarged globe halo, an invented incident clock,
  fabricated live telemetry, or a new reward economy.
- Preserve the launch performance budget, including initial JavaScript at
  200 KB gzip or less. Any heavier globe renderer must load on demand.

## 1. Readability and surface hierarchy

- [x] Resolve the `text-base` typography/color utility collision. Introduce an
      unambiguous body-size token and replace intended font-size uses across
      the app, including responsive variants. Confirm the currently invisible
      Home and X case-study prose has contrast in both themes. Preserve the
      background color token.
- [x] Use Instrument Sans for prose and controls, Bricolage Grotesque for
      headings, and JetBrains Mono for code, numeric data, and identifiers.
      Target 16px prose with comfortable leading, 14px labels, and at least
      12px secondary metadata. Keep reading columns around 65–75 characters.
- [x] Give surfaces three clear jobs: a prominent primary action, a readable
      evidence area, and quiet supporting information. Reduce nested borders
      and repeated card shells. Use spacing, typography, existing accents,
      and selection states before adding decoration.
- [x] Bring back links, glossary controls, and utility actions up to the
      interaction floor. Keep focus and selected states clearly visible.
- [x] In Learn and Review, replace repeated tiny inline glossary buttons with
      readable term emphasis and a collapsed Definitions control for terms
      actually used on that card. Preserve the first-use gloss in the lesson.

Acceptance: normal prose remains readable at mobile and desktop sizes; primary
actions stand out; evidence does not look like secondary metadata; all controls
meet the accessibility floor.

## 2. Home, world identity, and depth selection

- [x] Order Home as heading and short introduction → Start/Continue → relevant
      review/daily entry (when enabled) → mountain journey → smaller concept
      explorer → case-study entry. Keep the complete primary CTA visible at
      1280×720 and 360×800. Give the mountain the main visual focus.
- [x] Replace the alternating criss-cross list with a continuous illustrated
      ascent: layered ridges, contour lines, restrained lighting, and 12
      clearly named camps in curriculum order. Make the landscape beautiful
      while keeping labels in an easy reading order, without repeated lateral
      jumps between text blocks. Spread camps across spacious stretches.
- [x] Each camp represents one world and shows its existing 0–5 level
      completion. Emphasize the current/recommended camp and clearly mark
      completed worlds. Opening a camp navigates to its existing tower.
      All worlds remain accessible under the current launch configuration;
      height represents journey position, not a new gate or proficiency score.
- [x] On mobile, adapt the ascent to a narrow scenic journey that works with
      ordinary page scrolling. Keep world names readable and controls easy
      to reach; no map panning or zooming is required to choose a world.
- [x] Make the globe a distinct Explore the concepts area with convincing
      spatial depth. Put world markers at their existing projected centroid
      positions inside the sphere, replacing the fixed perimeter arrangement.
      Keep real embedding positions and relationships; do not separate or
      rearrange clusters merely to make them look cleaner.
- [x] Strengthen front/back depth cues, lighting, and occlusion while keeping
      drag exploration. Show a readable label for the selected/focused world
      rather than twelve permanent labels around the rim. Keep a compact,
      accessible world index so every world is reachable without rotation.
      Mobile may use numbered markers with full accessible world names.
- [x] Choose the globe renderer during implementation: the existing 3D-data
      projection can be improved, or a richer renderer can load on demand if
      it materially improves the experience. Renderer choice must preserve
      embedding truth, responsiveness, accessibility, and the performance
      budget. Maintain a usable static view under reduced motion.
- [x] Add one simple, consistent emblem per world using the existing world
      hue. Pair the emblem with the world title and a short activity preview.
      Identity should survive without color. Avoid technical diagrams or
      unexplained jargon in these previews.
- [x] Use plain activity invitations such as “Compare two replies,” “Inspect
      source passages,” or “Find unsupported claims” only where the lesson
      actually includes that activity. Write level-specific copy from the
      existing lesson/lab, not from a generic promise template.
- [x] Emphasize the recommended world and first eligible uncleared level.
      Other levels remain accessible with quieter actions. Preserve
      `Level {n}` and the existing short altitude titles.
- [x] On the tower, show one concise objective or blurb, compact progress, and
      an activity preview for each level. Replace repeated “Teach, then
      scenario + quiz” chrome. A completed world shows completion and replay.
- [x] Restore default navigation discoverability for Incidents. Keep the main
      navigation to four destinations; when Problems is enabled, use the
      existing incident destination under that entry until its separate page
      is implemented. Do not build the Problems project here.

Acceptance: a new learner sees where to start immediately; a returning learner
sees where to continue; the mountain replaces the criss-cross composition;
worlds can be chosen through ordinary scrolling and keyboard navigation;
globe markers occupy their real spatial positions; each world and level gives
a truthful sense of the activity ahead without revealing solutions or untaught
mechanics.

## 3. Level navigation and lab workspace

### Clickable step trail

- [x] Replace the anonymous progress bar with connected activity dots. Derive
      the count and names from the actual level sequence: explanation panels,
      lab, scenario, and quiz questions. Do not hard-code six dots or treat
      every internal lab interaction as a separate runner step.
- [x] Keep world title, `Level {n}: {altitude}`, and Tower navigation visible.
      Show the current activity, `Step {n} of {total}`, and the number of
      steps after it. Labels and counts describe this level's activities,
      not the player's score or the world's five-level completion.
- [x] Distinguish four states through shape, text, and color: completed with
      a completion mark; current with a filled dot and outer ring; available
      next with a clear clickable treatment; upcoming visibly unavailable.
      Completion marks indicate finished activities, not necessarily correct
      answers. Correctness remains in the answer feedback.
- [x] Make completed activities clickable for review. Enable the next activity
      only when existing completion requirements allow continuation. Keep
      upcoming activities unavailable with an accessible reason such as
      “Complete the lab first.” Preserve teach-before-challenge order and
      existing explicit Skip permissions; navigation must not silently submit
      an answer or bypass a required current-attempt check.
- [x] Preserve each activity's lab settings, drafts, submitted answers, feedback,
      and completion state while moving between dots within an attempt. Keep
      the selected question IDs stable. Revisiting a submitted activity shows
      its recorded response/result and cannot award points or grade it again.
      The entire completed attempt can be reviewed; a fresh attempt retains
      existing replay behavior and starts with its answers hidden.
- [x] Separate the viewing position from completed progress. Revisiting an
      earlier activity moves the current highlight without clearing completed
      markers. Fill connectors from actual completed work; the trail reaches
      full completion only after the final activity is completed, not opened.
- [x] Show short names beneath dots on desktop, such as Explanation 1, Lab,
      Scenario, and Quiz 1. On mobile, keep the current name below the trail
      and give every control its full accessible name and at least a 44px
      target. Keep visible focus and current-step semantics; Enter/Space
      activates the focused dot without also submitting or advancing a quiz.

Illustrative six-activity layout; the actual count follows the lesson:

```text
✓ ─── ✓ ─── ● ─── ○ ─── ○ ─── ○

Lab · Step 3 of 6 · 3 steps after this
```

Navigation state can remain within the current attempt; this scope does not
add persisted unfinished drafts or a saved-progress migration. Leaving and
reloading retains the existing replay/progress contract.

### Lab workspace and evidence feedback

- [x] Refactor RealParamLab presentation around the existing evaluator, state,
      and callbacks. At desktop widths of at least 1024px, put setup, query,
      and compact requirements beside selected-query evidence and its
      investigation. Keep the intervention and its consequence close enough
      to compare in the first workspace viewport where the content permits.
- [x] On mobile, order objective → query → setup and goals → relevant evidence
      → investigation. Put each required source artifact before the question
      that depends on it. Remove duplicated prose and repeated metadata.
- [x] Lead with the meaningful difference in that family: changed chunk
      boundaries, ranking, filters, source support, retained context, executed
      trace, or cache behavior. Use comparisons only when real artifacts
      support them. A recorded answer must never appear to regenerate merely
      because a slider moved.
- [x] Move the full benchmark matrix below the workspace under All query
      results. Keep active blockers, query selectors, completion requirements,
      and selected-query/every-query/aggregate scope visible before Ship.
- [x] Keep Measured/Recorded/Estimated/Illustrative labels visible beside their
      results. Put document IDs, version strings, timestamps, and full
      provenance in optional inspectors where they are secondary.
- [x] Give selected and completed demonstration steps distinct visual states.
      Preserve both guided demonstrations and all eight introductory practices.
- [x] Make state changes explicit with concise, activity-appropriate labels:
      Requirements met, Current decision checked, or Shipped. A successful
      parameter configuration does not imply a checked answer. Do not use
      “Testing” or live-model language for precomputed evidence.
- [x] Keep short accessible status announcements separate from the full
      evidence region. Updates must not steal focus or scroll the learner.
- [x] Add a shared bottom action area for Learn and Review, with reserved
      content space and mobile safe-area handling. Keep Check decision, retry,
      Skip, Ship, and continuation semantics; explain disabled actions. A
      disclosure or unrelated Enter press must not advance the lesson.
- [x] In focused lab headers, retain world, level, step context, and Tower
      navigation so the learner can orient themselves.

Acceptance: the trail explains where the learner is and what remains; backward
navigation preserves work and completion; forward navigation respects current
gates; revisits cannot duplicate scoring or reveal an unsubmitted answer. All
six interaction families preserve their observable decisions and gates; the
largest multi-query lab remains usable on mobile; evidence and controls are
adjacent where practical.

## 4. Glossary, case study, review, and incidents

### Glossary

- [x] Use a search-first dictionary with alphabetic terms, short definitions,
      and expandable long definitions, related terms, and lesson links.
- [x] Filter by readable world/topic names, defaulting to all terms. Keep
      search and topic state in URL parameters. Term anchors open and scroll
      to the requested entry, clearing a conflicting filter if necessary.
- [x] Replace raw world/term IDs in learner-facing copy. Related terms link
      directly to entries. Keep encountered coverage secondary and explain
      it without implying mastery.

### X feed case study

- [x] Add section navigation for Overview, Scoring, Mini-feed, and Comparison,
      including a direct jump to the interactive exercise. Preserve the
      existing content order and source links.
- [x] Keep controls and results adjacent on desktop; on mobile, show controls,
      requirements, then results. Use a compact ranked post list and optional
      provenance inspection. Keep fictional-feed and simplified-model limits
      visible, along with Report links.

### Review

- [x] Distinguish question progress from the spaced-review box. Keep feedback
      next to the submitted answer and use the shared action area. Preserve
      scheduling, queue behavior, rewards, and correct-answer reveal timing.

### Incidents

- [x] Adopt the agreed **select, then apply** interaction. Number keys select;
      Enter applies. Guard against duplicate commits and reset selection for
      the next step. Preserve incident grading, replay, and recorded progress.
- [x] Frame metrics as illustrative simulation effects, using direction and
      consequences rather than unexplained precise baseline percentages or
      invented measured cost/wait. Preserve internal grading math.
- [x] Present the existing authored incident log as a clear sequence with
      relevant evidence and consequences. Label its simulated nature; add no
      invented telemetry or ticking deadline.
- [x] Remove Readiness references when its feature is off.

Acceptance: the glossary supports lookup without a wall of expanded definitions;
the case study makes its interactions easy to reach; Review has a visible next
action; incident selection is reversible until Apply.

## 5. Completion and momentum

- [x] Lead completion with a short factual account of what the learner did,
      using existing lesson evidence and lab success copy. Add presentation
      metadata only where needed; do not infer mastery or transfer from a
      single completed exercise.
- [x] Distinguish demonstration participation, checked practice, level clear,
      unsuccessful attempt, and replay. The completion treatment must match
      the actual result, not simply the presence of a score.
- [x] Show updated earned progress and a clear next eligible level/world
      action, with Tower/replay as appropriate secondary options. Reuse current
      progression rules and never imply a newly unlocked world at launch.
- [x] Add a brief pointer-triggered completion transition when progress is
      first earned. Static progress and text must convey the same outcome.
      Keyboard and reduced-motion paths remain unanimated. Reuse existing
      sound settings; do not layer new audio over current feedback.
- [x] Keep percentages and detailed answer summaries available, with the
      learning outcome and next action above them.

Acceptance: a learner understands what finished, what the evidence showed, and
what to do next. Progress feels visible without adding a reward economy.

## 6. Verification and implementation handoff

- [x] Check Home, tower, teach, demonstrations, all six lab families, the eight
      introductory practices, the largest multi-query lab, Glossary, X case
      study, Review, Incidents, and completion in both themes at desktop and
      360px. Verify the Home CTA at the specified viewport heights, mountain
      camp reading order, and access to every world without map gestures.
- [x] Verify globe markers use the existing centroid coordinates, selected
      labels remain readable, and every world is keyboard/touch accessible
      through the index. Check depth cues, rotation, reduced-motion fallback,
      renderer loading behavior, and the initial JavaScript budget.
- [x] Test step-trail back/forward navigation with a partly configured lab,
      an unsubmitted quiz draft, a submitted wrong answer, a completed lab,
      and a finished attempt. Confirm state restoration, stable question IDs,
      preserved completion, no repeated awards or progress commits, no gate
      bypass, accurate remaining counts, and no premature full progress.
- [x] Check search/filter/anchor combinations, disclosure keyboard behavior,
      incident commit guards, fresh replay, persistence, and correct next-level
      destinations. Keep solutions hidden until their existing reveal point.
- [x] Verify computed text contrast, 44px targets, focus visibility, keyboard
      operation, reduced motion, and no action-area occlusion. Use automated
      accessibility checks alongside manual inspection.
- [x] Add meaningful regressions for changed interaction behavior; use TDD for
      any changed logic. Do not add tests that simply mirror cosmetic markup.
- [x] Run build, lint, unit tests, all Playwright feature configurations,
      content/corpus validation, and the all-60 finite checker. New UI metadata
      must preserve teaching altitudes and truthful activity previews.
- [x] Perform one batched visual pass across desktop/mobile, fix its findings
      together, then at most one confirmation pass. Re-run only checks affected
      by subsequent fixes. Record actual results before checking off tasks.
- [x] Reconcile directly conflicting UI guidance in DESIGN.md and the relevant
      launch spec when implementation lands. Preserve historical completed
      work and feature boundaries. The user owns all git operations.

## Possible rating improvement

These are editorial projections, not measured usability or learning gains.

| Metric | Review baseline | Editorial target |
| --- | --- | --- |
| Visual polish | 7/10 | 8.5/10 |
| Hierarchy and scanability | 6/10 | 8.5/10 |
| Readability | 6/10 | 8.5–9/10 |
| Information density | 5.5/10 | 8–8.5/10 |
| Engagement and game feel | 6/10 | 8/10 |
| Mobile usability | 6/10 | 8.5/10 |
| Overall UI quality | 6.5/10 | **8–8.5/10** |

A higher rating depends on execution and actual learner walkthroughs. Visual
improvement alone does not establish learning effectiveness or transfer.
