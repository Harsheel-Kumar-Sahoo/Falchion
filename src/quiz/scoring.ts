export type DimensionId =
  | "D1" | "D2" | "D3" | "D4" | "D5" | "D6" | "D7"
  | "D8" | "D9" | "D10" | "D11" | "D12" | "C1" | "C2" | "T1";

export const CORE_DIMS: DimensionId[] = [
  "D1", "D2", "D3", "D4", "D5", "D6", "D7", "D8", "D9", "D10", "D11", "D12", "C1", "C2",
];

export const DIM_LABELS: Record<DimensionId, string> = {
  D1: "Abstract math and proofs",
  D2: "Physical laws and modeling",
  D3: "Molecules, chemistry and materials",
  D4: "Living systems and healthcare",
  D5: "Software, logic and algorithms",
  D6: "Data, evidence and prediction",
  D7: "Circuits, chips and signals",
  D8: "Machines, structures and moving things",
  D9: "Visual design and spatial creativity",
  D10: "Systems, business and organizing",
  D11: "Civic, climate and societal impact",
  D12: "Hands-on lab and workshop making",
  C1: "Field and site work preference",
  C2: "Longer study or research depth",
  T1: "Tolerance for trade-offs",
};

export interface EitherOrOption {
  label: string;
  weights: Partial<Record<DimensionId, number>>;
}

export interface QuizQuestion {
  questionId: string;
  set: "quick" | "detailed";
  order: number;
  text: string;
  type: "likert_5" | "either_or";
  options: string[] | EitherOrOption[];
  weights: Partial<Record<DimensionId, number>>;
}

export interface BranchProfile {
  branch_family: string;
  scores: Record<DimensionId, number>; // 0..5 normalized from branches.json
  must_tolerate: string[];
  work_setting: string[];
}

export type AnswerValue = number | string | null | undefined;
export type AnswerMap = Record<string, AnswerValue>;

export interface BranchRecommendation {
  branch_family: string;
  fitLabel: "Strong match" | "Good fit" | "Worth exploring";
  similarity: number; // internal ranking value only — never display as a %
  reasons: string[];
  drawback: string;
}

export interface ScoringResult {
  status: "ok" | "incomplete" | "uniform" | "too_close";
  message?: string;
  dimensionScores: Partial<Record<DimensionId, number>>;
  top5: BranchRecommendation[];
}

function meanCenter(vec: number[]): number[] {
  const mean = vec.reduce((a, b) => a + b, 0) / (vec.length || 1);
  return vec.map((v) => v - mean);
}

function cosineSimilarity(a: number[], b: number[]): number {
  let dot = 0;
  let normA = 0;
  let normB = 0;
  for (let i = 0; i < a.length; i++) {
    dot += a[i] * b[i];
    normA += a[i] * a[i];
    normB += b[i] * b[i];
  }
  if (normA === 0 || normB === 0) return 0;
  return dot / (Math.sqrt(normA) * Math.sqrt(normB));
}

function variance(nums: number[]): number {
  if (nums.length < 2) return 0;
  const mean = nums.reduce((a, b) => a + b, 0) / nums.length;
  return nums.reduce((sum, x) => sum + (x - mean) ** 2, 0) / nums.length;
}

export function scoreQuiz(
  questions: QuizQuestion[],
  answers: AnswerMap,
  branches: BranchProfile[],
  activeSet: "quick" | "detailed" = "detailed"
): ScoringResult {
  const activeQuestions =
    activeSet === "quick"
      ? questions.filter((q) => q.set === "quick")
      : questions;

  const numSums: Partial<Record<DimensionId, number>> = {};
  const denSums: Partial<Record<DimensionId, number>> = {};
  const likertValues: number[] = [];
  let answeredCount = 0;

  for (const q of activeQuestions) {
    const raw = answers[q.questionId];
    if (raw === null || raw === undefined || raw === "Not sure" || raw === "") {
      continue;
    }

    if (q.type === "likert_5") {
      const n = typeof raw === "number" ? raw : Number(raw);
      if (!Number.isFinite(n) || n < 1 || n > 5) continue;
      answeredCount++;
      likertValues.push(n);
      const norm = (n - 1) / 4; // 1..5 -> 0..1
      for (const [dim, w] of Object.entries(q.weights) as [DimensionId, number][]) {
        numSums[dim] = (numSums[dim] ?? 0) + norm * w;
        denSums[dim] = (denSums[dim] ?? 0) + w;
      }
    } else if (q.type === "either_or") {
      const opts = q.options as EitherOrOption[];
      const chosen = opts.find((o) => o.label === raw);
      if (!chosen || chosen.label === "Not sure") continue;
      answeredCount++;
      for (const [dim, w] of Object.entries(chosen.weights) as [DimensionId, number][]) {
        numSums[dim] = (numSums[dim] ?? 0) + w;
        denSums[dim] = (denSums[dim] ?? 0) + w;
      }
    }
  }

  const dimensionScores: Partial<Record<DimensionId, number>> = {};
  let missingCoreDims = 0;
  for (const d of [...CORE_DIMS, "T1"] as DimensionId[]) {
    if (denSums[d] && denSums[d]! > 0) {
      dimensionScores[d] = numSums[d]! / denSums[d]!;
    } else if (d !== "T1") {
      missingCoreDims++;
    }
  }

  const completionRatio = answeredCount / Math.max(activeQuestions.length, 1);
  if (completionRatio < 0.6 || missingCoreDims > 3) {
    return {
      status: "incomplete",
      message: "Too many questions were skipped or marked 'Not sure' for a reliable shortlist. Try answering a few more.",
      dimensionScores,
      top5: [],
    };
  }

  if (likertValues.length >= 6 && variance(likertValues) < 0.25) {
    return {
      status: "uniform",
      message: "Your answers look very similar across all topics. Try contrasting what excites you most with what drains you.",
      dimensionScores,
      top5: [],
    };
  }

  const activeDims = CORE_DIMS.filter((d) => dimensionScores[d] !== undefined);
  const userVec = meanCenter(activeDims.map((d) => dimensionScores[d] ?? 0.5));
  const toleranceScore = dimensionScores.T1 ?? 0.5;

  const ranked = branches.map((b) => {
    const branchVec = meanCenter(activeDims.map((d) => (b.scores[d] ?? 0) / 5));
    const sim = cosineSimilarity(userVec, branchVec);

    // Top 3 shared strengths
    const contributions = activeDims
      .map((d) => ({
        dim: d,
        contrib: (dimensionScores[d] ?? 0) * ((b.scores[d] ?? 0) / 5),
      }))
      .sort((x, y) => y.contrib - x.contrib)
      .slice(0, 3)
      .map((c) => `Strong match on ${DIM_LABELS[c.dim].toLowerCase()}`);

    const drawback =
      toleranceScore < 0.45 && b.must_tolerate.length > 0
        ? `Check comfort with: ${b.must_tolerate[0]}`
        : b.must_tolerate[0] ?? "Expect demanding coursework and steady effort.";

    const fitLabel: BranchRecommendation["fitLabel"] =
      sim >= 0.6 ? "Strong match" : sim >= 0.35 ? "Good fit" : "Worth exploring";

    return {
      branch_family: b.branch_family,
      fitLabel,
      similarity: sim,
      reasons: contributions,
      drawback,
    };
  });

  ranked.sort((a, b) => b.similarity - a.similarity);
  const top5 = ranked.slice(0, 5);
  const spread = top5.length >= 5 ? top5[0].similarity - top5[4].similarity : 0;

  if (spread < 0.08) {
    return {
      status: "too_close",
      message: "Your top branches are very close. Consider taking the Detailed set or comparing their daily tasks side by side.",
      dimensionScores,
      top5,
    };
  }

  return { status: "ok", dimensionScores, top5 };
}