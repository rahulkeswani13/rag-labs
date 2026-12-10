import { useCallback, useEffect, useMemo, useRef, useState } from 'react'
import { Link, useLocation, useNavigate, useParams } from 'react-router-dom'
import { getWorld, worlds } from '../content'
import type { QuizItem } from '../content/schema'
import { passed, type Response } from '../game/engine/scoring'
import { resolveHints, type HintTier } from '../game/engine/hints'
import { LAB_XP_FIRST, LAB_XP_REPEAT, lessonRecapXp, shipItemXp } from '../game/engine/learn-xp'
import { conceptForItem } from '../game/engine/spellbook'
import { formatHints, paramLabHints } from '../content/format-hints'
import { useProgress } from '../game/state/progress'
import { raggyNotice, raggySays, type RaggyMechanic } from '../data/raggy-lines'
import { Raggy } from '../design/visuals/Raggy'
import { sfx } from '../design/audio'
import { burst } from '../design/confetti'
import { Button } from '../design/primitives'
import ChunkSlicer from '../design/sandboxes/ChunkSlicer'
import EmbedScatter from '../design/sandboxes/EmbedScatter'
import { ClosedOpenVisual, FewPagesVisual, LookFirstVisual } from '../design/visuals/LookFirstVisual'
import {
  CiteOrStopVisual,
  SpeedCostVisual,
  ThreeLeversVisual,
  TrimCiteVisual,
  TwoJobsVisual,
  TwoScoresVisual,
} from '../design/visuals/World1Visuals'
import {
  CleanCutVisual,
  ColdReadVisual,
  HeaderPathVisual,
  IdeaSizeVisual,
  NameChunkVisual,
  OverlapBorderVisual,
  OverlapWasteVisual,
  StartDefaultVisual,
  TableIntactVisual,
  TooBigSmallVisual,
  WhenToDeviateVisual,
  WhyCutVisual,
} from '../design/visuals/World2Visuals'
import {
  AngleNotLengthVisual,
  DimsCostVisual,
  DimsWasteVisual,
  MeaningNearbyVisual,
  MixedSpacesVisual,
  NameCosineVisual,
  NameEmbeddingVisual,
  OneSpaceVisual,
  SameEmbedderVisual,
  YourEvalsVisual,
} from '../design/visuals/World3Visuals'
import {
  FilterFirstVisual,
  FullScanVisual,
  HnswVsIvfVisual,
  LookNearbyVisual,
  NameAnnVisual,
  NameNeighborsVisual,
  PostfilterStarveVisual,
  ScaleChoiceVisual,
  SkipCanMissVisual,
  TwoIndexesVisual,
} from '../design/visuals/World4Visuals'
import {
  DualRetrieveVisual,
  FuseFailVisual,
  LeanMixVisual,
  MeasureMixVisual,
  NameHybridVisual,
  NameRrfVisual,
  NamedScoresHybridVisual,
  RankNotScoreVisual,
  TwoListsVisual,
  WeightKnobsVisual,
} from '../design/visuals/World5Visuals'
import {
  CascadeFunnelVisual,
  NameCrossVisual,
  NameRerankScoresVisual,
  NameRerankVisual,
  PairScoreVisual,
  PairWaitVisual,
  SecondPassVisual,
  SkipBudgetVisual,
  SpendFewVisual,
  WhenSkipVisual,
} from '../design/visuals/World6Visuals'
import {
  DanglingThatVisual,
  FakePassageVisual,
  FollowupBudgetVisual,
  KeepIdsVisual,
  NameHydeVisual,
  NameMultiScoresVisual,
  NameRewriteVisual,
  RestatedAskVisual,
  RewriteVsRawVisual,
  SeveralAsksVisual,
} from '../design/visuals/World7Visuals'
import {
  GateBarVisual,
  GoldCardVisual,
  LiveSignalsVisual,
  NameGoldSetVisual,
  NameOfflineScoresVisual,
  NameScoreAnswersVisual,
  OfflineRunVisual,
  OnlineBudgetVisual,
  ShipOrStopVisual,
  TwoJobsScoreVisual,
} from '../design/visuals/World8Visuals'
import {
  CiteOrStopGuardVisual,
  CiteSpanVisual,
  GuardStackVisual,
  JudgeBudgetVisual,
  JudgeRubricVisual,
  NameCiteClaimVisual,
  NameFaithScoresVisual,
  NameGroundedVisual,
  StayOnPagesVisual,
  TwoHallucinationsVisual,
} from '../design/visuals/World9Visuals'
import {
  LostMiddleVisual,
  NameBudgetScoresVisual,
  NamePackVisual,
  NameUShapeVisual,
  OrderBudgetVisual,
  OrderEdgesVisual,
  PackFewVisual,
  PolicyCardVisual,
  PolicyDropVisual,
  TokenBudgetVisual,
} from '../design/visuals/World10Visuals'
import {
  ChainOfLooksVisual,
  LookThenCheckVisual,
  NameAgentEvalVisual,
  NameMultiHopVisual,
  NamePlanActVisual,
  NameToolLoopVisual,
  NextLookFirstVisual,
  PassCapRefuseVisual,
  PathNotLastLineVisual,
  StopBudgetVisual,
} from '../design/visuals/World11Visuals'
import {
  AclAtRetrieveVisual,
  CostBudgetMetersVisual,
  CostCapVisual,
  FreshClockVisual,
  NameAclScoresVisual,
  NameFreshSlaVisual,
  NameShipSafelyVisual,
  OpsCardVisual,
  OpsNeverCutVisual,
  ShipGateVisual,
} from '../design/visuals/World12Visuals'
import { ChunksVisual, MetricsRadar, PipelineDiagram, RerankBars } from '../design/visuals/PipelineDiagram'
import { LinkifiedText } from '../design/GlossaryTip'
import { Definitions } from '../design/Definitions'
import { StepTrail } from '../design/StepTrail'
import { ActionBar } from '../design/ActionBar'
import ParamLab from '../design/widgets/ParamLab'
import RealParamLab, { type LabShipDraft } from '../design/widgets/RealParamLab'
import { QuizPrompt, useQuizKeys } from '../design/widgets/QuizPrompt'
import { ScenarioPrompt } from '../design/widgets/ScenarioPrompt'
import { ReportLink } from '../design/ReportLink'
import { HintLadder } from '../design/widgets/HintLadder'
import { InTheWildCallout } from '../design/widgets/InTheWildCallout'
import { isOn } from '../config/features'
import { choiceOrder } from '../game/engine/shuffle'
import { dayKey } from '../game/progression/streaks'
import { towerAltitudeTitle } from '../content/activity-previews'
import { nextLearningLevel } from '../game/progression/next-learning'
import { buildPlaySteps, type PlayStep } from '../game/engine/play-steps'
import { activityLabels, canNavigateToActivity, completeActivity, updateActivityDraft, EMPTY_ACTIVITY, type ActivityDraft } from '../game/engine/play-navigation'
import {
  beginOnce,
  createPlayLocks,
  hasPlayableResponse,
  isHeldKey,
  releasePlayLocks,
} from '../game/engine/play-input'

type Step = PlayStep

function VisualFor({
  visual,
  lesson,
  worldId,
  depth,
}: {
  visual?: string
  lesson?: { sandbox?: string }
  worldId?: string
  depth?: number
}) {
  if (visual === 'none') return null
  if (worldId === 'rag-basics') {
    if (visual === 'look-first') return <LookFirstVisual />
    if (visual === 'closed-open') return <ClosedOpenVisual />
    if (visual === 'few-pages') return <FewPagesVisual />
    if (visual === 'two-jobs') return <TwoJobsVisual />
    if (visual === 'two-scores') return <TwoScoresVisual />
    if (visual === 'trim-cite') return <TrimCiteVisual />
    if (visual === 'speed-cost') return <SpeedCostVisual />
    if (visual === 'cite-or-stop') return <CiteOrStopVisual />
    if (visual === 'three-levers') return <ThreeLeversVisual />
    if (depth != null && depth <= 2) return <LookFirstVisual />
    if (depth === 3) return <TwoJobsVisual />
    if (depth === 4) return <TrimCiteVisual />
    return <CiteOrStopVisual />
  }
  if (worldId === 'chunking') {
    if (visual === 'why-cut') return <WhyCutVisual />
    if (visual === 'name-chunk') return <NameChunkVisual />
    if (visual === 'clean-cut') return <CleanCutVisual />
    if (visual === 'cold-read') return <ColdReadVisual />
    if (visual === 'too-big-small') return <TooBigSmallVisual />
    if (visual === 'idea-size') return <IdeaSizeVisual />
    if (visual === 'overlap-border') return <OverlapBorderVisual />
    if (visual === 'overlap-waste') return <OverlapWasteVisual />
    if (visual === 'header-path') return <HeaderPathVisual />
    if (visual === 'table-intact') return <TableIntactVisual />
    if (visual === 'start-default') return <StartDefaultVisual />
    if (visual === 'when-to-deviate') return <WhenToDeviateVisual />
    if (depth != null && depth <= 2) return <WhyCutVisual />
    if (depth === 3) return <TooBigSmallVisual />
    if (depth === 4) return <OverlapBorderVisual />
    return <HeaderPathVisual />
  }
  if (worldId === 'embeddings') {
    if (visual === 'meaning-nearby') return <MeaningNearbyVisual />
    if (visual === 'name-embedding') return <NameEmbeddingVisual />
    if (visual === 'same-embedder') return <SameEmbedderVisual />
    if (visual === 'mixed-spaces') return <MixedSpacesVisual />
    if (visual === 'angle-not-length') return <AngleNotLengthVisual />
    if (visual === 'name-cosine') return <NameCosineVisual />
    if (visual === 'dims-cost') return <DimsCostVisual />
    if (visual === 'dims-waste') return <DimsWasteVisual />
    if (visual === 'one-space') return <OneSpaceVisual />
    if (visual === 'your-evals') return <YourEvalsVisual />
    if (depth != null && depth <= 2) return <MeaningNearbyVisual />
    if (depth === 3) return <AngleNotLengthVisual />
    if (depth === 4) return <DimsCostVisual />
    return <OneSpaceVisual />
  }
  if (worldId === 'vector-search') {
    if (visual === 'look-nearby') return <LookNearbyVisual />
    if (visual === 'name-neighbors') return <NameNeighborsVisual />
    if (visual === 'full-scan') return <FullScanVisual />
    if (visual === 'two-indexes') return <TwoIndexesVisual />
    if (visual === 'skip-can-miss') return <SkipCanMissVisual />
    if (visual === 'name-ann') return <NameAnnVisual />
    if (visual === 'filter-first') return <FilterFirstVisual />
    if (visual === 'postfilter-starve') return <PostfilterStarveVisual />
    if (visual === 'hnsw-vs-ivf') return <HnswVsIvfVisual />
    if (visual === 'scale-choice') return <ScaleChoiceVisual />
    if (depth != null && depth <= 2) return <LookNearbyVisual />
    if (depth === 3) return <SkipCanMissVisual />
    if (depth === 4) return <FilterFirstVisual />
    return <ScaleChoiceVisual />
  }
  if (worldId === 'hybrid-rrf') {
    if (visual === 'two-lists') return <TwoListsVisual />
    if (visual === 'name-hybrid') return <NameHybridVisual />
    if (visual === 'rank-not-score') return <RankNotScoreVisual />
    if (visual === 'name-rrf') return <NameRrfVisual />
    if (visual === 'weight-knobs') return <WeightKnobsVisual />
    if (visual === 'named-scores-hybrid') return <NamedScoresHybridVisual />
    if (visual === 'fuse-fail') return <FuseFailVisual />
    if (visual === 'dual-retrieve') return <DualRetrieveVisual />
    if (visual === 'measure-mix') return <MeasureMixVisual />
    if (visual === 'lean-mix') return <LeanMixVisual />
    if (depth != null && depth <= 2) return <TwoListsVisual />
    if (depth === 3) return <WeightKnobsVisual />
    if (depth === 4) return <FuseFailVisual />
    return <MeasureMixVisual />
  }
  if (worldId === 'reranking') {
    if (visual === 'second-pass') return <SecondPassVisual />
    if (visual === 'name-rerank') return <NameRerankVisual />
    if (visual === 'pair-score') return <PairScoreVisual />
    if (visual === 'name-cross') return <NameCrossVisual />
    if (visual === 'pair-wait') return <PairWaitVisual />
    if (visual === 'name-rerank-scores') return <NameRerankScoresVisual />
    if (visual === 'when-skip') return <WhenSkipVisual />
    if (visual === 'skip-budget') return <SkipBudgetVisual />
    if (visual === 'cascade-funnel') return <CascadeFunnelVisual />
    if (visual === 'spend-few') return <SpendFewVisual />
    if (depth != null && depth === 1) return <SecondPassVisual />
    if (depth === 2) return <PairScoreVisual />
    if (depth === 3) return <PairWaitVisual />
    if (depth === 4) return <WhenSkipVisual />
    return <CascadeFunnelVisual />
  }
  if (worldId === 'query-rewrite') {
    if (visual === 'restated-ask') return <RestatedAskVisual />
    if (visual === 'name-rewrite') return <NameRewriteVisual />
    if (visual === 'fake-passage') return <FakePassageVisual />
    if (visual === 'name-hyde') return <NameHydeVisual />
    if (visual === 'several-asks') return <SeveralAsksVisual />
    if (visual === 'name-multi-scores') return <NameMultiScoresVisual />
    if (visual === 'dangling-that') return <DanglingThatVisual />
    if (visual === 'followup-budget') return <FollowupBudgetVisual />
    if (visual === 'rewrite-vs-raw') return <RewriteVsRawVisual />
    if (visual === 'keep-ids') return <KeepIdsVisual />
    if (depth != null && depth === 1) return <RestatedAskVisual />
    if (depth === 2) return <FakePassageVisual />
    if (depth === 3) return <SeveralAsksVisual />
    if (depth === 4) return <DanglingThatVisual />
    return <RewriteVsRawVisual />
  }
  if (worldId === 'eval-metrics') {
    if (visual === 'two-jobs-score') return <TwoJobsScoreVisual />
    if (visual === 'name-score-answers') return <NameScoreAnswersVisual />
    if (visual === 'gold-card') return <GoldCardVisual />
    if (visual === 'name-gold-set') return <NameGoldSetVisual />
    if (visual === 'offline-run') return <OfflineRunVisual />
    if (visual === 'name-offline-scores') return <NameOfflineScoresVisual />
    if (visual === 'live-signals') return <LiveSignalsVisual />
    if (visual === 'online-budget') return <OnlineBudgetVisual />
    if (visual === 'gate-bar') return <GateBarVisual />
    if (visual === 'ship-or-stop') return <ShipOrStopVisual />
    if (depth != null && depth === 1) return <TwoJobsScoreVisual />
    if (depth === 2) return <GoldCardVisual />
    if (depth === 3) return <OfflineRunVisual />
    if (depth === 4) return <LiveSignalsVisual />
    return <GateBarVisual />
  }
  if (worldId === 'faithfulness') {
    if (visual === 'stay-on-pages') return <StayOnPagesVisual />
    if (visual === 'name-grounded') return <NameGroundedVisual />
    if (visual === 'cite-span') return <CiteSpanVisual />
    if (visual === 'name-cite-claim') return <NameCiteClaimVisual />
    if (visual === 'two-hallucinations') return <TwoHallucinationsVisual />
    if (visual === 'name-faith-scores') return <NameFaithScoresVisual />
    if (visual === 'judge-rubric') return <JudgeRubricVisual />
    if (visual === 'judge-budget') return <JudgeBudgetVisual />
    if (visual === 'cite-or-stop-guard') return <CiteOrStopGuardVisual />
    if (visual === 'guard-stack') return <GuardStackVisual />
    if (depth != null && depth === 1) return <StayOnPagesVisual />
    if (depth === 2) return <CiteSpanVisual />
    if (depth === 3) return <TwoHallucinationsVisual />
    if (depth === 4) return <JudgeRubricVisual />
    return <CiteOrStopGuardVisual />
  }
  if (worldId === 'context-eng') {
    if (visual === 'pack-few') return <PackFewVisual />
    if (visual === 'name-pack') return <NamePackVisual />
    if (visual === 'lost-middle') return <LostMiddleVisual />
    if (visual === 'name-u-shape') return <NameUShapeVisual />
    if (visual === 'token-budget') return <TokenBudgetVisual />
    if (visual === 'name-budget-scores') return <NameBudgetScoresVisual />
    if (visual === 'order-edges') return <OrderEdgesVisual />
    if (visual === 'order-budget') return <OrderBudgetVisual />
    if (visual === 'policy-card') return <PolicyCardVisual />
    if (visual === 'policy-drop') return <PolicyDropVisual />
    if (depth != null && depth === 1) return <PackFewVisual />
    if (depth === 2) return <LostMiddleVisual />
    if (depth === 3) return <TokenBudgetVisual />
    if (depth === 4) return <OrderEdgesVisual />
    return <PolicyCardVisual />
  }
  if (worldId === 'agentic-rag') {
    if (visual === 'look-then-check') return <LookThenCheckVisual />
    if (visual === 'name-tool-loop') return <NameToolLoopVisual />
    if (visual === 'next-look-first') return <NextLookFirstVisual />
    if (visual === 'name-plan-act') return <NamePlanActVisual />
    if (visual === 'chain-of-looks') return <ChainOfLooksVisual />
    if (visual === 'name-multi-hop') return <NameMultiHopVisual />
    if (visual === 'pass-cap-refuse') return <PassCapRefuseVisual />
    if (visual === 'stop-budget') return <StopBudgetVisual />
    if (visual === 'path-not-last-line') return <PathNotLastLineVisual />
    if (visual === 'name-agent-eval') return <NameAgentEvalVisual />
    if (depth != null && depth === 1) return <LookThenCheckVisual />
    if (depth === 2) return <NextLookFirstVisual />
    if (depth === 3) return <ChainOfLooksVisual />
    if (depth === 4) return <PassCapRefuseVisual />
    return <PathNotLastLineVisual />
  }
  if (worldId === 'production') {
    if (visual === 'ship-gate') return <ShipGateVisual />
    if (visual === 'name-ship-safely') return <NameShipSafelyVisual />
    if (visual === 'fresh-clock') return <FreshClockVisual />
    if (visual === 'name-fresh-sla') return <NameFreshSlaVisual />
    if (visual === 'acl-at-retrieve') return <AclAtRetrieveVisual />
    if (visual === 'name-acl-scores') return <NameAclScoresVisual />
    if (visual === 'cost-cap') return <CostCapVisual />
    if (visual === 'cost-budget-meters') return <CostBudgetMetersVisual />
    if (visual === 'ops-card') return <OpsCardVisual />
    if (visual === 'ops-never-cut') return <OpsNeverCutVisual />
    if (depth != null && depth === 1) return <ShipGateVisual />
    if (depth === 2) return <FreshClockVisual />
    if (depth === 3) return <AclAtRetrieveVisual />
    if (depth === 4) return <CostCapVisual />
    return <OpsCardVisual />
  }
  if (visual === 'look-first') return <LookFirstVisual />
  if (visual === 'closed-open') return <ClosedOpenVisual />
  if (visual === 'few-pages') return <FewPagesVisual />
  if (visual === 'two-jobs') return <TwoJobsVisual />
  if (visual === 'two-scores') return <TwoScoresVisual />
  if (visual === 'trim-cite') return <TrimCiteVisual />
  if (visual === 'speed-cost') return <SpeedCostVisual />
  if (visual === 'cite-or-stop') return <CiteOrStopVisual />
  if (visual === 'three-levers') return <ThreeLeversVisual />
  if (visual === 'pipeline') return <PipelineDiagram active={2} />
  if (visual === 'chunks') return <ChunksVisual size={lesson?.sandbox === 'chunkSlicer' ? 512 : 520} />
  if (visual === 'embed-scatter') return <EmbedScatter />
  if (visual === 'rerank-bars') return <RerankBars k={20} keep={5} />
  if (visual === 'metrics-radar') return <MetricsRadar recall={0.72} faith={0.81} />
  if (visual === 'hybrid-venn') return <PipelineDiagram active={3} />
  return null
}

function sandboxMechanic(sandbox: string | undefined): RaggyMechanic | null {
  if (sandbox === 'chunkSlicer') return 'chunkSlicer'
  if (sandbox === 'embedScatter') return 'embedScatter'
  return null
}

export default function LearnRunner() {
  const { worldId, depth } = useParams()
  const location = useLocation()
  return <LevelAttempt key={`${worldId}:${depth}:${location.key}`} />
}

function LevelAttempt() {
  const { worldId, depth: depthParam } = useParams()
  const navigate = useNavigate()
  const recordLesson = useProgress((s) => s.recordLesson)
  const recordLessonSeen = useProgress((s) => s.recordLessonSeen)
  const recordLabSolved = useProgress((s) => s.recordLabSolved)
  const recordLabIntroSeen = useProgress((s) => s.recordLabIntroSeen)
  const recordLabShip = useProgress((s) => s.recordLabShip)
  const recordRaggyQuiet = useProgress((s) => s.recordRaggyQuiet)
  const recordActivity = useProgress((s) => s.recordActivity)
  const addMiss = useProgress((s) => s.addMiss)
  const noteSpellbookMiss = useProgress((s) => s.noteSpellbookMiss)
  const sound = useProgress((s) => s.settings.sound)
  const lessonsSeenMap = useProgress((s) => s.lessonsSeen) ?? {}
  const lessonsSeen = (worldId ? lessonsSeenMap[`${worldId}-core`] : undefined) ?? []
  const labShippedMap = useProgress((s) => s.labShipped) ?? {}
  const labsSolvedMap = useProgress((s) => s.labsSolved) ?? {}
  const labIntroSeen = useProgress((s) => s.labIntroSeen)
  const nodeProgress = useProgress((s) => s.nodes[`${worldId ?? ''}-core`])
  const raggyQuiet = useProgress((s) => s.raggyQuiet) ?? {}
  const savedAttempt = useProgress((s) => s.nodes[`${worldId ?? ''}-core`]?.attempts ?? 0)
  // Recording completion advances the saved attempt; review keeps this attempt's items.
  const [attempt] = useState(savedAttempt)

  const world = getWorld(worldId)
  const depth = Number(depthParam)
  const nodeId = `${worldId ?? 'unknown'}-core`

  const [labShippedThisVisit, setLabShippedThisVisit] = useState(false)
  const labShippedPersisted = (labShippedMap[nodeId] ?? []).includes(depth)

  const steps: Step[] = useMemo(() => {
    if (!world || !Number.isInteger(depth) || depth < 1 || depth > 5) return []
    return buildPlaySteps(world, depth, attempt, { explainUnlocked: true, simParamLab: isOn('simParamLab') })
  }, [world, depth, attempt])

  const [index, setIndex] = useState(0)
  const [drafts, setDrafts] = useState<Readonly<Record<number, ActivityDraft>>>({})
  const [completed, setCompleted] = useState<readonly boolean[]>(() => steps.map(() => false))
  const [visited, setVisited] = useState<ReadonlySet<number>>(() => new Set([0]))
  const draft = drafts[index] ?? EMPTY_ACTIVITY
  const { response, checked, hintTier } = draft
  const updateDraft = useCallback((position: number, update: (previous: ActivityDraft) => ActivityDraft) => {
    setDrafts((previous) => updateActivityDraft(previous, position, update))
  }, [])
  const setResponse = useCallback((value: React.SetStateAction<Response | null>) => {
    updateDraft(index, (previous) => ({ ...previous, response: typeof value === 'function' ? value(previous.response) : value }))
  }, [index, updateDraft])
  const [results, setResults] = useState<boolean[]>([])
  const [xpEarned, setXpEarned] = useState(0)
  /** Lab XP posted via recordActivity only — never folded into recordLesson. */
  const [labXpPosted, setLabXpPosted] = useState(0)
  const [combo, setCombo] = useState({ streak: 0 })
  const [bestCombo, setBestCombo] = useState(0)
  const [finished, setFinished] = useState(false)
  const [attemptRecorded, setAttemptRecorded] = useState(false)
  const [completionAnimated, setCompletionAnimated] = useState(false)
  const [levelWasCleared] = useState(() => nodeProgress?.depthsCleared.includes(depth) ?? false)
  const [labMet, setLabMet] = useState(false)
  const [labShipDraft, setLabShipDraft] = useState<LabShipDraft | null>(null)
  const [labSolvedThisVisit, setLabSolvedThisVisit] = useState(false)
  const playLocks = useRef(createPlayLocks())
  const lessonPosted = useRef(false)

  const step = steps[index]
  const realLabStep = steps.find((candidate): candidate is Extract<Step, { kind: 'lab' }> => candidate.kind === 'lab')
  const realLabSolvedPersisted = realLabStep != null && labsSolvedMap[realLabStep.lab.id] != null
  const levelAlreadyCleared = nodeProgress?.depthsCleared.includes(depth) ?? false
  // Saved completion permits skipping; only this attempt locks the controls and reveals answers.
  const realLabLocked = labSolvedThisVisit
  const realLabIntroPending = step?.kind === 'lab' && !labIntroSeen
  const canSkipRealLab = step?.kind === 'lab' && (levelAlreadyCleared || realLabSolvedPersisted) && labIntroSeen && !realLabLocked

  useEffect(() => {
    if (!worldId || !Number.isInteger(depth) || depth < 1 || depth > 5) return
    if (steps.length === 0 || steps.every((s) => s.kind === 'labUnavailable')) return
    try { recordLessonSeen(`${worldId}-core`, depth) } catch { /* ignore */ }
  }, [worldId, depth, steps, recordLessonSeen])

  // Drafts and mounted activity controls survive navigation; only click locks reset.
  // eslint-disable-next-line react/set-state-in-effect
  useEffect(() => {
    releasePlayLocks(playLocks.current)
    setVisited((previous) => previous.has(index) ? previous : new Set([...previous, index]))
  }, [index])

  const markCompleted = (position: number) => setCompleted((previous) => completeActivity(previous, position))
  const visitActivity = (position: number) => {
    if (!canNavigateToActivity(completed, position)) return
    setVisited((previous) => new Set([...previous, position]))
    setIndex(position)
    setFinished(false)
    setCompletionAnimated(false)
  }

  const jumpAfterAha = (nextSteps: Step[]) => {
    const explainIdx = nextSteps.findIndex((s) => s.kind === 'explain')
    const scenarioIdx = nextSteps.findIndex((s) => s.kind === 'scenario')
    setIndex(explainIdx >= 0 ? explainIdx : Math.max(0, scenarioIdx))
  }

  const onLabStateChange = useCallback((draft: LabShipDraft | null) => {
    setLabShipDraft(draft)
  }, [])

  const completeLabIntro = useCallback(() => {
    if (!labIntroSeen) recordLabIntroSeen()
  }, [labIntroSeen, recordLabIntroSeen])

  const shipParamLab = (fromKeyboard = false) => {
    if (!step || step.kind !== 'paramlab' || !labMet || labShippedThisVisit) return
    if (!beginOnce(playLocks.current.ship)) return
    const firstShip = !labShippedPersisted
    const labApplied = shipItemXp(combo, true, firstShip ? LAB_XP_FIRST : LAB_XP_REPEAT, hintTier)
    setCombo(labApplied.combo)
    setBestCombo((b) => Math.max(b, labApplied.combo.streak))
    // Display only — XP already posted via recordActivity; do not fold into recordLesson.
    setLabXpPosted((x) => x + labApplied.xp)
    try {
      recordActivity({ answers: 1, correct: 1, xpEarned: labApplied.xp })
      if (worldId) recordLabShip(nodeId, depth)
      recordRaggyQuiet('paramlab')
    } catch { /* ignore */ }
    if (sound) {
      try { sfx.correct(labApplied.combo.streak >= 5) } catch { /* ignore */ }
    }
    if (!fromKeyboard && labApplied.combo.streak > 0 && labApplied.combo.streak % 5 === 0) {
      try { burst(60 + labApplied.combo.streak * 4) } catch { /* ignore */ }
    }
    setLabShippedThisVisit(true)
    markCompleted(index)
    setIndex((i) => i + 1)
  }

  const continueParamLab = () => {
    if (!step || step.kind !== 'paramlab') return
    if (!labShippedPersisted && !labShippedThisVisit) return
    if (!beginOnce(playLocks.current.next)) return
    markCompleted(index)
    setIndex((i) => i + 1)
  }

  const shipRealLab = (fromKeyboard = false) => {
    if (!step || step.kind !== 'lab' || !labShipDraft?.canShip || labSolvedThisVisit) return
    if (!beginOnce(playLocks.current.ship)) return
    const labApplied = shipItemXp(combo, true, realLabSolvedPersisted ? LAB_XP_REPEAT : LAB_XP_FIRST, hintTier)
    setCombo(labApplied.combo)
    setBestCombo((b) => Math.max(b, labApplied.combo.streak))
    setLabXpPosted((x) => x + labApplied.xp)
    setLabSolvedThisVisit(true)
    markCompleted(index)
    try {
      const assessedAnswers = step.lab.activityMode === 'guidedDemo' ? 0 : 1
      recordActivity({ answers: assessedAnswers, correct: assessedAnswers, xpEarned: labApplied.xp })
      if (!realLabSolvedPersisted) {
        recordLabSolved(step.lab.id, {
          bestConfig: labShipDraft.bestConfig,
          metrics: labShipDraft.metrics,
          solvedAt: new Date().toISOString(),
        })
      }
      recordRaggyQuiet('real-lab')
    } catch { /* keep the lesson playable if persistence fails */ }
    if (sound) {
      try { sfx.correct(labApplied.combo.streak >= 5) } catch { /* audio may fail */ }
    }
    if (!fromKeyboard && labApplied.combo.streak > 0 && labApplied.combo.streak % 5 === 0) {
      try { burst(60 + labApplied.combo.streak * 4) } catch { /* confetti may fail under reduced motion */ }
    }
  }

  const continueRealLab = () => {
    if (!step || step.kind !== 'lab' || !(realLabSolvedPersisted || labSolvedThisVisit || levelAlreadyCleared)) return
    if (!beginOnce(playLocks.current.next)) return
    markCompleted(index)
    setIndex((i) => i + 1)
  }

  const skipRealLab = () => {
    if (!step || step.kind !== 'lab' || !canSkipRealLab) return
    if (!beginOnce(playLocks.current.next)) return
    markCompleted(index)
    setIndex((i) => i + 1)
  }

  const jumpToRealLab = () => {
    if (step?.kind !== 'explain' || !levelAlreadyCleared) return
    const labIndex = steps.findIndex((candidate) => candidate.kind === 'lab')
    if (labIndex < 0 || !beginOnce(playLocks.current.next)) return
    setCompleted((previous) => previous.map((value, position) => position < labIndex || value))
    setIndex(labIndex)
  }

  const submit = (fromKeyboard = false) => {
    if (!step || checked || !hasPlayableResponse(response)) return
    if (step.kind === 'explain' || step.kind === 'sandbox' || step.kind === 'paramlab') return
    if (step.kind !== 'scenario' && step.kind !== 'quiz') return
    if (!beginOnce(playLocks.current.ship)) return
    let ok = false
    try {
      ok = step.kind === 'scenario'
        ? !!step.item.options[response as number]?.best
        : passed(step.item as QuizItem, response)
    } catch {
      ok = false
    }
    const applied = shipItemXp(combo, ok, step.item.xpBase, hintTier)
    try {
      setXpEarned((x) => x + applied.xp)
    } catch {
      // ignore xp calc errors, keep progression
    }
    if (!ok && step.kind === 'quiz') {
      const tag = (step.item as QuizItem & { tags?: string[] }).tags?.[0] ?? `w${depth}-miss`
      try { addMiss(step.item.id, tag) } catch { /* ignore */ }
      try { noteSpellbookMiss(conceptForItem(step.item)) } catch { /* ignore */ }
    }
    if (!ok && step.kind === 'scenario') {
      try { addMiss(step.item.id, 'scenario-miss') } catch { /* ignore */ }
      try { noteSpellbookMiss(conceptForItem(step.item)) } catch { /* ignore */ }
    }
    setCombo(applied.combo)
    if (ok) setBestCombo((b) => Math.max(b, applied.combo.streak))
    if (sound) {
      try { (ok ? sfx.correct : sfx.wrong)(applied.combo.streak >= 5) } catch { /* audio may fail */ }
    }
    if (!fromKeyboard && ok && applied.combo.streak > 0 && applied.combo.streak % 5 === 0) {
      try { burst(60 + applied.combo.streak * 4) } catch { /* confetti may fail under reduced motion */ }
    }
    setResults((r) => [...r, ok])
    updateDraft(index, (previous) => ({ ...previous, checked: true, correct: ok }))
    markCompleted(index)
  }

  const next = (fromKeyboard = false) => {
    if (!step) return
    if (step.kind === 'explain') {
      if (!beginOnce(playLocks.current.next)) return
      markCompleted(index)
      setIndex((i) => i + 1)
      return
    }
    if (step.kind === 'sandbox') {
      if (!beginOnce(playLocks.current.next)) return
      markCompleted(index)
      const hasParamLabAfter = steps.slice(index + 1).some((s) => s.kind === 'paramlab')
      if (!hasParamLabAfter && worldId) {
        try {
          recordLabShip(nodeId, depth)
          const mech = sandboxMechanic(step.lesson.sandbox)
          if (mech) recordRaggyQuiet(mech)
        } catch { /* ignore */ }
        setLabShippedThisVisit(true)
        if (world) {
          const nextSteps = buildPlaySteps(world, depth, attempt, { explainUnlocked: true, simParamLab: isOn('simParamLab') })
          jumpAfterAha(nextSteps)
          return
        }
      }
      setIndex((i) => i + 1)
      return
    }
    if (step.kind === 'paramlab') {
      if (labShippedThisVisit || labShippedPersisted) {
        continueParamLab()
        return
      }
      return
    }
    if (step.kind !== 'scenario' && step.kind !== 'quiz') return
    if (!checked) return
    if (!beginOnce(playLocks.current.next)) return
    if (index + 1 >= steps.length) {
      if (lessonPosted.current) { setFinished(true); return }
      lessonPosted.current = true
      setAttemptRecorded(true)
      const quizSteps = steps.filter((s) => s.kind === 'quiz' || s.kind === 'scenario')
      const total = quizSteps.length || 1
      const correctCount = results.filter(Boolean).length
      const scorePct = Math.round((correctCount / total) * 100)
      const meetsQuizThreshold = correctCount >= (total === 3 ? 2 : Math.ceil(total * 0.7))
      setCompletionAnimated(!fromKeyboard && !levelWasCleared && meetsQuizThreshold)
      try {
        if (worldId && !lessonsSeen.includes(depth)) recordLessonSeen(`${worldId}-core`, depth)
      } catch { /* ignore */ }
      try {
        recordLesson({
          nodeId: `${worldId ?? 'unknown'}-core`,
          ...(realLabStep ? { labId: realLabStep.lab.id } : {}),
          depth,
          scorePct,
          // Quiz + scenario only. Lab XP was already awarded via recordActivity.
          xpEarned,
          answers: quizSteps.length,
          correct: results.filter(Boolean).length,
          bestCombo,
        })
      } catch { /* ignore */ }
      if (sound && meetsQuizThreshold) {
        try { sfx.fanfare() } catch { /* ignore */ }
      }
      if (!fromKeyboard && (scorePct === 100 || bestCombo >= 6)) {
        try { burst(110) } catch { /* ignore */ }
      }
      setFinished(true)
      return
    }
    setIndex((i) => i + 1)
  }

  const paramLabCanShip = step?.kind === 'paramlab' && labMet && !labShippedThisVisit
  const paramLabCanContinue =
    step?.kind === 'paramlab' && (labShippedThisVisit || labShippedPersisted)

  useQuizKeys({
    item: step?.kind === 'quiz' ? step.item : undefined,
    locked: checked,
    enabled: !!step && !finished && step.kind !== 'lab',
    onChange: setResponse,
    onEnter: () => {
      if (step?.kind === 'explain' || step?.kind === 'sandbox') next(true)
      else if (step?.kind === 'paramlab') {
        if (paramLabCanShip) shipParamLab(true)
        else if (paramLabCanContinue) continueParamLab()
      } else if (checked) next(true)
      else submit(true)
    },
  })

  // Keep the keyboard handler current with the latest draft and callbacks.
  useEffect(() => {
    if (step?.kind !== 'lab' || finished) return
    const onKey = (event: KeyboardEvent) => {
      if (event.key !== 'Enter' || isHeldKey(event)) return
      const target = event.target as HTMLElement | null
      if (
        target &&
        (target.tagName === 'INPUT' || target.tagName === 'SELECT' || target.tagName === 'TEXTAREA' ||
          target.tagName === 'BUTTON' || target.tagName === 'SUMMARY' || target.tagName === 'A' || target.isContentEditable)
      ) return
      event.preventDefault()
      if (realLabIntroPending) completeLabIntro()
      else if (labShipDraft?.canShip && !realLabLocked) shipRealLab(true)
      else if (realLabLocked) continueRealLab()
    }
    window.addEventListener('keydown', onKey)
    return () => window.removeEventListener('keydown', onKey)
  })

  useEffect(() => {
    const onKey = (e: KeyboardEvent) => {
      if (isHeldKey(e)) return
      if (!step || step.kind !== 'scenario' || checked) return
      const n = Number(e.key)
      if (!Number.isInteger(n) || n < 1 || n > step.item.options.length) return
      const original = choiceOrder(step.item.id, step.item.options.length, dayKey(new Date()))[n - 1]
      if (original !== undefined) setResponse(original)
    }
    window.addEventListener('keydown', onKey)
    return () => window.removeEventListener('keydown', onKey)
  })

  if (!world || steps.length === 0) {
    return (
      <main className="grid min-h-dvh place-items-center px-4">
        <div className="rounded-sm border border-line bg-raised p-6 text-center">
          <p className="font-code text-xs text-mid">No lesson here yet.</p>
          <p className="mt-2 font-code text-xs text-mid">World or depth not found. Try another lab or start from the map.</p>
          <Link to={world ? `/world/${world.world.id}` : '/'} className="press mt-4 inline-flex min-h-11 items-center justify-center rounded-sm border border-retrieval bg-retrieval px-4 font-ui text-sm font-bold text-on-accent">
            {world ? 'Back to tower →' : 'Back to Map →'}
          </Link>
        </div>
      </main>
    )
  }

  if (!step) {
    return (
      <main className="mx-auto max-w-2xl px-4 py-10">
        <div className="rounded-sm border border-danger/40 bg-raised p-6 text-center">
          <p className="font-code text-xs font-bold text-danger">Step not found — recovering</p>
          <p className="mt-2 font-code text-xs text-mid">The lesson stepped outside its bounds. Return to the tower to continue.</p>
          <Link to={`/world/${world.world.id}`} className="press mt-4 inline-flex min-h-11 items-center justify-center rounded-sm border border-line bg-raised px-4 font-ui text-sm font-bold text-hi">
            Back to tower →
          </Link>
        </div>
      </main>
    )
  }

  if (step.kind === 'labUnavailable') {
    return (
      <main className="grid min-h-dvh place-items-center px-4">
        <div className="max-w-xl rounded-sm border border-danger/40 bg-raised p-6 text-center">
          <p className="font-code text-xs font-bold text-danger">Real-data lab unavailable</p>
          <h1 className="mt-2 font-display text-xl font-bold text-hi">This level cannot start yet</h1>
          <p className="mt-2 font-ui text-sm leading-relaxed text-mid">
            The authored real-data lab for this level is missing. No simulated result was substituted.
          </p>
          <Link to={`/world/${world.world.id}`} className="press mt-4 inline-flex min-h-11 items-center justify-center rounded-sm border border-line bg-base px-4 font-ui text-sm font-bold text-hi focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-retrieval">
            Back to tower
          </Link>
        </div>
      </main>
    )
  }

  const renderRecap = () => {
    const quizSteps = steps.filter((activity) => activity.kind === 'quiz' || activity.kind === 'scenario')
    const correctCount = results.filter(Boolean).length
    const scorePct = Math.round((correctCount / Math.max(1, quizSteps.length)) * 100)
    const meetsQuizThreshold = correctCount >= (quizSteps.length === 3 ? 2 : Math.ceil(quizSteps.length * 0.7))
    const cleared = nodeProgress?.depthsCleared ?? []
    const nextLevel = nextLearningLevel(useProgress.getState().nodes, worlds.map((entry) => entry.world), { fromWorldId: world.world.id, worldGateOn: isOn('worldGate') })
    const nextWorld = worlds.find((entry) => entry.world.id === nextLevel?.worldId)
    const nextPath = nextLevel ? `/world/${nextLevel.worldId}/play/${nextLevel.depth}` : undefined
    const labDone = labSolvedThisVisit
    return (
      <section className={`mx-auto mt-8 w-full max-w-2xl ${completionAnimated ? 'rq-earned' : ''}`} aria-label="Level results">
        <h1 className="font-display text-3xl font-extrabold tracking-tight text-hi">{levelWasCleared ? 'Replay complete' : cleared.includes(depth) ? 'Level cleared' : 'Attempt complete'}</h1>
        <p className="mt-3 font-ui text-body text-hi">{labDone && realLabStep
          ? `${realLabStep.lab.activityMode === 'guidedDemo' ? 'Demonstration completed. ' : ''}${realLabStep.lab.successCopy}`
          : 'You worked through the lesson and submitted the scenario and quiz answers.'}</p>
        <p className="mt-3 font-ui text-sm text-mid">{cleared.length}/5 levels cleared in {world.world.title}. {correctCount}/{quizSteps.length} questions correct (<span className="font-code">{scorePct}%</span>).</p>
        {isOn('xpUi') && <p className="mt-2 font-ui text-sm text-medal">+{lessonRecapXp(xpEarned, labXpPosted)} XP</p>}
        <div className="mt-6 flex flex-wrap gap-2">
          {meetsQuizThreshold && nextLevel && nextPath && <Link className="press inline-flex min-h-11 items-center justify-center rounded-sm bg-retrieval px-5 py-2 font-ui text-sm font-semibold text-on-accent" to={nextPath}>{nextLevel.worldId === world.world.id ? `Continue to Level ${nextLevel.depth}` : `Continue to ${nextWorld?.world.title} · Level ${nextLevel.depth}`}</Link>}
          {!meetsQuizThreshold && <Button onClick={() => navigate(`/world/${world.world.id}/play/${depth}`)}>Try this level again</Button>}
          <Button variant="ghost" onClick={() => navigate(`/world/${world.world.id}`)}>Back to tower</Button>
          {isOn('boss') && <Link to={`/world/${world.world.id}/boss`} className="press inline-flex min-h-11 items-center rounded-sm border border-line px-4 font-ui text-sm text-hi">Boss challenge</Link>}
        </div>
        <h2 className="mt-8 font-display text-xl font-bold text-hi">Reflect on this level</h2>
        <ul className="mt-3 divide-y divide-line">
          {quizSteps.map((activity, position) => activity.kind === 'quiz' || activity.kind === 'scenario' ? (
            <li key={activity.item.id} className="flex items-start gap-3 py-3 font-ui text-sm">
              <span className={results[position] ? 'text-evalmint' : 'text-danger'}>{results[position] ? 'Correct' : 'Review'}</span>
              <span className="min-w-0 text-hi">{activity.item.prompt}</span>
            </li>
          ) : null)}
        </ul>
        {!results.every(Boolean) && <p className="mt-4 font-ui text-sm text-mid">Missed questions are queued for spaced review. <Link to="/review" className="inline-flex min-h-11 items-center underline underline-offset-4 text-hi">Open Review</Link> to revisit them.</p>}
      </section>
    )
  }

  const labels = activityLabels(steps)
  const isExplain = step.kind === 'explain'
  const isSandbox = step.kind === 'sandbox'
  const explainCount = steps.filter((activity) => activity.kind === 'explain').length
  const isLastExplain = isExplain && step.panel >= explainCount - 1

  let footerLabel = 'Ship'
  let footerDisabled = !hasPlayableResponse(response) && !checked
  let footerAction: (fromKeyboard?: boolean) => void = checked ? next : submit

  if (isExplain) {
    footerLabel = isLastExplain ? 'To the lab →' : 'Continue →'
    footerDisabled = false
    footerAction = next
  } else if (isSandbox) {
    footerLabel = 'Continue →'
    footerDisabled = false
    footerAction = next
  } else if (step.kind === 'paramlab') {
    if (labShippedThisVisit) {
      footerLabel = 'Continue →'
      footerDisabled = false
      footerAction = continueParamLab
    } else if (labMet) {
      footerLabel = 'Ship'
      footerDisabled = false
      footerAction = shipParamLab
    } else if (labShippedPersisted) {
      footerLabel = 'Continue →'
      footerDisabled = false
      footerAction = continueParamLab
    } else {
      footerLabel = 'Ship'
      footerDisabled = true
      footerAction = shipParamLab
    }
  } else if (checked) {
    footerLabel = index + 1 >= steps.length ? 'See results' : 'Next →'
    footerDisabled = false
    footerAction = next
  }

  return (
    <main className="vignette relative mx-auto flex min-h-dvh max-w-6xl flex-col px-3 py-4 sm:px-4 sm:py-6">
      <div className="app-atmosphere" aria-hidden />
      <header className="border-b border-line pb-3">
        <div className="flex flex-wrap items-center justify-between gap-2">
          <Link to={`/world/${world.world.id}`} className="inline-flex min-h-11 items-center font-ui text-sm text-mid hover:text-hi">← Tower</Link>
          <p className="font-ui text-sm font-semibold text-hi sm:ml-auto">{world.world.title} · Level {depth}: {towerAltitudeTitle(world.world.id, depth)}</p>
          {attemptRecorded && !finished && <Button variant="ghost" onClick={() => setFinished(true)}>View results</Button>}
        </div>
        <StepTrail labels={labels} completed={completed} current={finished ? null : index} onNavigate={visitActivity} />
        <p role="status" className="mt-1 font-ui text-sm text-mid">{finished ? 'All activities completed' : `${labels[index]} · Step ${index + 1} of ${steps.length} · ${steps.length - index - 1} ${steps.length - index - 1 === 1 ? 'step' : 'steps'} after this`}</p>
      </header>
      {finished && renderRecap()}
      {steps.map((activity, position) => {
        if (!visited.has(position) && position !== index) return null
        const step = activity
        const activityDraft = drafts[position] ?? EMPTY_ACTIVITY
        const { response, checked, hintTier } = activityDraft
        const lastCorrect = activityDraft.correct
        const setResponse: React.Dispatch<React.SetStateAction<Response | null>> = (value) => updateDraft(position, (previous) => ({ ...previous, response: typeof value === 'function' ? value(previous.response) : value }))
        const setHintTier = (value: HintTier) => updateDraft(position, (previous) => ({ ...previous, hintTier: value }))
        const isExplain = step.kind === 'explain'
        const isSandbox = step.kind === 'sandbox'
        const explainPanel = isExplain ? step.lesson.panels[step.panel] : undefined
        const isLastExplain = isExplain && step.panel >= explainCount - 1
        const sandboxMech = isSandbox ? sandboxMechanic(step.lesson.sandbox) : null
        const showSandboxNotice = sandboxMech != null && (raggyQuiet[sandboxMech] ?? 0) < 3
        const showLabNotice = step.kind === 'paramlab' && (raggyQuiet.paramlab ?? 0) < 3
        return (
      <section
        key={position}
        hidden={finished || position !== index}
        aria-label={labels[position]}
        className="mt-5 flex-1"
      >
        {step.kind === 'lab' && (
          <div className="mx-auto max-w-6xl">
            {canSkipRealLab && !realLabIntroPending && (
              <p className="mb-3 rounded-sm border border-line bg-base p-3 font-ui text-sm leading-relaxed text-mid" role="status">
                {realLabSolvedPersisted
                  ? step.lab.activityMode === 'guidedDemo' ? 'You completed this demonstration before. Explore it again, or skip to the questions.' : 'You solved this lab before. Try it again from the starting setup, or skip to the questions.'
                  : 'This level was already cleared. Lab not tried yet; you can skip it and continue.'}
              </p>
            )}
            <RealParamLab
              lab={step.lab}
              active={!finished && position === index}
              introPending={!labIntroSeen}
              onIntroComplete={completeLabIntro}
              onStateChange={onLabStateChange}
              solved={realLabLocked}
              locked={realLabLocked}
              hintTier={hintTier}
              onHintTier={setHintTier}
              showHints={isOn('hints')}
            />
          </div>
        )}

        {step.kind === 'paramlab' && isOn('simParamLab') && (
          <div className="mx-auto max-w-2xl rounded-sm border border-line bg-raised p-4 sm:p-5">
            <p className="font-ui text-xs uppercase tracking-widest text-mid">lab · tune the pipeline</p>
            <h2 className="mt-2 font-display text-lg font-bold leading-snug">Hit the targets. Feel the tradeoffs.</h2>
            <p className="mt-1 font-ui text-sm leading-relaxed text-mid">
              Drag chunk, k, overlap, hybrid, and rerank. Run is free — Ship when every chip is green.
            </p>
            {isOn('mascot') && showLabNotice && (
              <div className="mt-3 flex items-start gap-2 rounded-sm border border-dashed border-line bg-base p-3">
                <Raggy mood="think" size={40} className="shrink-0" />
                <p className="font-ui text-sm leading-relaxed text-mid italic">{raggyNotice('paramlab')}</p>
              </div>
            )}
            <div className="mt-4">
              <ParamLab goals={step.goals} onGoalsMet={setLabMet} />
            </div>
            {isOn('hints') && !finished && position === index && (
              <HintLadder
                hints={paramLabHints(world.world.id, depth)}
                tier={hintTier}
                onTier={setHintTier}
                locked={labShippedThisVisit}
              />
            )}
          </div>
        )}

        {isExplain && explainPanel && (
          <div className="mx-auto max-w-2xl">
            <div className="rounded-sm border border-line bg-raised p-4 sm:p-5">
              <h2 className="mt-2 font-display text-2xl font-extrabold leading-tight tracking-tight text-hi">
                <LinkifiedText text={explainPanel.title} />
              </h2>
              <p className="mt-3 max-w-[70ch] font-ui text-body text-mid">
                <LinkifiedText text={explainPanel.body} />
              </p>
              <div className="mt-4">
                <VisualFor visual={explainPanel.visual} lesson={step.lesson} worldId={world.world.id} depth={depth} />
                {explainPanel.caption && (
                  <p className="mt-2 text-center font-ui text-xs text-mid">{explainPanel.caption}</p>
                )}
              </div>
              {explainPanel.sources?.length ? (
                <details className="mt-4 font-ui text-sm text-mid"><summary className="flex min-h-11 cursor-pointer items-center">Sources</summary><div className="flex flex-wrap gap-x-4">
                  {explainPanel.sources.map((source) => (
                    <a key={source.url} href={source.url} target="_blank" rel="noopener noreferrer" className="inline-flex min-h-11 items-center underline underline-offset-4 hover:text-hi">
                      {source.title}
                    </a>
                  ))}
                </div></details>
              ) : null}
              <Definitions texts={[explainPanel.title, explainPanel.body]} />
              <ReportLink id={`${world.world.id}.d${depth}.panel${step.panel + 1}`} worldId={world.world.id} depth={depth} />
            </div>
            {isLastExplain && <InTheWildCallout worldId={world.world.id} depth={depth} />}
          </div>
        )}

        {isSandbox && (
          <div className="mx-auto max-w-2xl grid gap-4">
            <div className="rounded-sm border border-line bg-raised p-4">
              <p className="font-ui text-xs uppercase tracking-widest text-mid">demo · play before you’re graded</p>
              <h2 className="mt-2 font-display text-xl font-bold">Try it. Break it.</h2>
              <p className="mt-1 font-ui text-sm leading-relaxed text-mid">
                Adjust controls, watch the diagram. No score here — Continue is the green.
              </p>
              {isOn('mascot') && showSandboxNotice && sandboxMech && (
                <div className="mt-3 flex items-start gap-2 rounded-sm border border-dashed border-line bg-base p-3">
                  <Raggy mood="think" size={40} className="shrink-0" />
                  <p className="font-ui text-sm leading-relaxed text-mid italic">{raggyNotice(sandboxMech)}</p>
                </div>
              )}
            </div>
            <div className="grid gap-3">
              {step.lesson.sandbox === 'chunkSlicer' && <ChunkSlicer />}
              {step.lesson.sandbox === 'embedScatter' && <EmbedScatter />}
              {!step.lesson.sandbox || step.lesson.sandbox === 'none' ? <MetricsRadar /> : null}
            </div>
          </div>
        )}

        {(() => {
          if (isExplain || isSandbox || step.kind === 'paramlab' || step.kind === 'lab') return null
          if (step.kind !== 'scenario' && step.kind !== 'quiz') return null
          return (
            <div className="mx-auto max-w-2xl">
              <div className="rounded-sm border border-line bg-raised p-4 sm:p-5">
                <p className="font-ui text-sm text-mid">
                  {step.kind === 'scenario' ? 'Scenario challenge' : `Check · quiz · ${step.item.format}`}
                </p>
                <h2 className="mt-2 font-display text-lg font-bold leading-snug"><LinkifiedText text={step.item.prompt} /></h2>

                {step.kind === 'scenario' ? (
                  <ScenarioPrompt
                    item={step.item}
                    active={!finished && position === index}
                    locked={checked}
                    value={typeof response === 'number' ? response : null}
                    onChange={(i) => setResponse(i)}
                    lastCorrect={lastCorrect}
                    moodLine={isOn('mascot') && checked ? raggySays(lastCorrect ? 'correct' : 'wrong', index) : undefined}
                  />
                ) : (
                  <>
                    <div className="mt-4 grid gap-2">
                      <QuizPrompt item={step.item} locked={checked} value={response} onChange={setResponse} />
                    </div>
                    {checked && (
                      <div className="mt-4 border-t border-line pt-3">
                        <div className="flex items-start gap-2">
                          {isOn('mascot') && <Raggy mood={lastCorrect ? 'correct' : 'wrong'} size={44} className="shrink-0" />}
                          <div className="min-w-0">
                            {isOn('mascot') && (
                              <p className={`font-code text-xs font-bold ${lastCorrect ? 'text-evalmint' : 'text-danger'}`}>{raggySays(lastCorrect ? 'correct' : 'wrong', index)}</p>
                            )}
                            <p className="mt-2 font-ui text-body text-mid"><LinkifiedText text={step.item.explanation} /></p>
                          </div>
                        </div>
                      </div>
                    )}
                  </>
                )}
                <Definitions texts={[step.item.prompt, ...(step.kind === 'scenario' ? [step.item.situation] : []), ...(checked ? [step.item.explanation] : [])]} />
                {isOn('hints') && !finished && position === index && (
                  <HintLadder
                    hints={resolveHints(step.item, formatHints(step.kind === 'quiz' ? step.item.format : 'scenario'))}
                    tier={hintTier}
                    onTier={setHintTier}
                    locked={checked}
                  />
                )}
              </div>
            </div>
          )
        })()}
      </section>
        )
      })}

      {!finished && !(step.kind === 'lab' && realLabIntroPending) && <ActionBar>
        {((step.kind === 'lab' && !realLabLocked && !labShipDraft?.canShip) || (step.kind !== 'lab' && footerDisabled)) && (
          <p className="basis-full font-ui text-sm text-mid">{step.kind === 'lab'
            ? step.lab.activityMode === 'guidedDemo' ? 'Inspect both demonstration steps to continue.' : step.lab.activityMode === 'evidencePractice' ? 'Inspect the evidence and check your decision before Ship.' : 'Meet the requirements and complete the investigation before Ship.'
            : step.kind === 'paramlab' ? 'Meet every requirement before Ship.' : 'Choose an answer before Ship.'}</p>
        )}
        {step.kind === 'paramlab' && labShippedPersisted && !labShippedThisVisit && labMet && (
          <Button className="min-w-[8rem]" onClick={continueParamLab}>
            Continue →
          </Button>
        )}
        {step.kind === 'lab' ? (
          realLabLocked ? (
            <Button className="flex-1" onClick={continueRealLab}>Continue →</Button>
          ) : (
            <>
              <Button className="flex-1" disabled={!labShipDraft?.canShip} onClick={(event) => shipRealLab(event.detail === 0)}>{step.lab.activityMode === 'guidedDemo' ? 'Continue' : 'Ship'}</Button>
              {canSkipRealLab && <Button variant="ghost" onClick={skipRealLab}>Skip for now →</Button>}
            </>
          )
        ) : (
            <Button className="flex-1" disabled={footerDisabled} onClick={(event) => footerAction(event.detail === 0)}>
            {footerLabel}
          </Button>
        )}
        {isExplain && levelAlreadyCleared && realLabStep && (
          <Button variant="ghost" onClick={jumpToRealLab}>Go to lab →</Button>
        )}
        {step.kind === 'lab' ? (
          <span className="hidden font-ui text-xs text-mid sm:inline">
            ⏎ to {realLabIntroPending ? 'start' : realLabLocked || step.lab.activityMode === 'guidedDemo' ? 'continue' : labShipDraft?.canShip ? 'ship' : step.lab.activityMode === 'evidencePractice' ? 'inspect the evidence' : 'tune'}
          </span>
        ) : (
          <span className="hidden font-ui text-xs text-mid sm:inline">
            ⏎ to{' '}
            {step.kind === 'paramlab'
              ? paramLabCanShip
                ? 'ship'
                : paramLabCanContinue
                  ? 'continue'
                  : 'ship'
              : checked || isExplain || isSandbox
                ? 'continue'
                : 'ship'}
          </span>
        )}
      </ActionBar>}
    </main>
  )
}
