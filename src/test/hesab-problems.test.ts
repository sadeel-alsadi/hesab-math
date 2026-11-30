import { describe, expect, it } from "vitest";
import { getLesson, lessons } from "@/hesab/data";
import { problemsFor, quizFor, sameAnswer } from "@/hesab/problems";

describe("lesson problems", () => {
  it("every grade has 2 semesters of 8 lessons", () => {
    for (let g = 1; g <= 10; g++) for (const s of lessons[g]!) expect(s).toHaveLength(8);
  });
  it("Grade 1 and Grade 4 Semester 1 use the Collins titles", () => {
    expect(getLesson(1, 1, 3)?.ar).toBe("العدد 0");
    expect(getLesson(4, 1, 8)?.en).toBe("Divisibility Rules");
  });
  it("every lesson makes answerable problems and quizzes", () => {
    for (let g = 1; g <= 10; g++) lessons[g]!.forEach((sem, si) => sem.forEach((l, i) => {
      for (const p of problemsFor(l, g, g * 100 + si * 10 + i, 20)) {
        expect(p.answer).not.toBe("");
        expect(p.answer).not.toBe("NaN");
        if (p.choices) expect(p.choices).toContain(p.answer);
      }
      for (const q of quizFor(l, g, i)) expect(q.options).toContain(q.answer);
    }));
  });
  it("addition shows matching hands", () => {
    const p = problemsFor(getLesson(1, 2, 2)!, 1, 5, 1)[0]!;
    expect(p.v?.t).toBe("hands");
    if (p.v?.t === "hands") expect(sameAnswer(String(p.v.a + p.v.b), p.answer)).toBe(true);
  });
});

import { engineFor } from "@/hesab/problems";
describe("play & practice engines", () => {
  it("maps each topic to its click game", () => {
    expect(engineFor("count")).toBe("count");
    expect(engineFor("add")).toBe("addsub");
    expect(engineFor("sub")).toBe("addsub");
    expect(engineFor("mul")).toBe("muldiv");
    expect(engineFor("div")).toBe("muldiv");
    expect(engineFor("frac")).toBe("shade");
    expect(engineFor("area")).toBe("shade");
    expect(engineFor("compare")).toBe("arena");
    expect(engineFor("alg")).toBe("balance");
  });
});
