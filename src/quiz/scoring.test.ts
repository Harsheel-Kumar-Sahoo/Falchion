import { describe, it, expect } from "vitest";
import quizData from "./quiz.json";
import { scoreQuiz, BranchProfile, QuizQuestion } from "./scoring";

const questions = quizData as QuizQuestion[];

const sampleBranches: BranchProfile[] = [
  {
    branch_family: "CSE",
    scores: { D1: 4, D2: 1, D3: 0, D4: 0, D5: 5, D6: 3, D7: 2, D8: 0, D9: 1, D10: 4, D11: 3, D12: 3, C1: 0, C2: 4, T1: 3 },
    must_tolerate: ["Long hours staring at a screen"],
    work_setting: ["desk"],
  },
  {
    branch_family: "BIOTECH_BIOENGG",
    scores: { D1: 3, D2: 2, D3: 4, D4: 5, D5: 3, D6: 4, D7: 0, D8: 1, D9: 1, D10: 4, D11: 5, D12: 5, C1: 1, C2: 5, T1: 3 },
    must_tolerate: ["Slow, repetitive biological experiments that often fail"],
    work_setting: ["lab", "desk"],
  },
  {
    branch_family: "CIVIL",
    scores: { D1: 3, D2: 4, D3: 2, D4: 0, D5: 1, D6: 2, D7: 0, D8: 3, D9: 4, D10: 5, D11: 5, D12: 4, C1: 5, C2: 3, T1: 3 },
    must_tolerate: ["Dust, heat, and outdoor conditions in site roles"],
    work_setting: ["site", "outdoors", "desk"],
  },
];

describe("Qunivo quiz scoring", () => {
  it("flags incomplete responses instead of forcing a ranking", () => {
    const res = scoreQuiz(questions, { Q01: 5, Q02: "Not sure" }, sampleBranches, "quick");
    expect(res.status).toBe("incomplete");
    expect(res.top5).toEqual([]);
  });

  it("flags uniform responses", () => {
    const answers: Record<string, number> = {};
    questions.filter((q) => q.set === "quick").forEach((q) => {
      if (q.type === "likert_5") answers[q.questionId] = 3;
    });
    const res = scoreQuiz(questions, answers, sampleBranches, "quick");
    expect(res.status).toBe("uniform");
  });

  it("ranks CSE first for a software-leaning profile", () => {
    const answers: Record<string, number | string> = {
      Q01: 4, Q02: 1, Q03: 1, Q04: 1, Q05: 5, Q06: 5, Q07: 4, Q08: 2, Q09: 2, Q10: 1,
      Q11: 1, Q12: 2, Q13: 4, Q14: 2, Q15: 1, Q16: "Indoors at a quiet desk or screen",
      Q17: 2, Q18: 4, Q19: 5, Q20: 3,
    };
    const res = scoreQuiz(questions, answers, sampleBranches, "quick");
    expect(res.status).toBe("ok");
    expect(res.top5[0].branch_family).toBe("CSE");
  });

  it("ignores 'Not sure' without penalizing the dimension", () => {
    const base: Record<string, number | string> = {
      Q01: 4, Q02: 1, Q03: 1, Q04: 1, Q05: 5, Q06: 5, Q07: 4, Q08: 2, Q09: 2, Q10: 1,
      Q11: 1, Q12: 2, Q13: 4, Q14: 2, Q15: 1, Q16: "Indoors at a quiet desk or screen",
      Q17: 2, Q18: 4, Q19: 5, Q20: 3,
    };
    const withNotSure = { ...base, Q06: "Not sure" };
    const r1 = scoreQuiz(questions, base, sampleBranches, "quick");
    const r2 = scoreQuiz(questions, withNotSure, sampleBranches, "quick");
    expect(r2.dimensionScores.D5).toBeCloseTo(r1.dimensionScores.D5 ?? 0, 5);
  });
});