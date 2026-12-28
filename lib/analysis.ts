import { Data, Submission, stats, benchmarks } from "./model";

export function languageSample(text: string) {
  const tokens = text.toLowerCase().match(/[a-z]+(?:['’\-][a-z]+)*/gi) || [];
  const counts = new Map<string, number>(),
    phrases = new Map<string, number>();
  for (const [i, t] of tokens.entries()) {
    if (t.length >= 5) counts.set(t, (counts.get(t) || 0) + 1);
    if (i > 1) {
      const phrase = tokens.slice(i - 2, i + 1).join(" ");
      phrases.set(phrase, (phrases.get(phrase) || 0) + 1);
    }
  }
  const sentences = text
    .split(/[.?!]+/)
    .map((v) => (v.match(/[a-z]+/gi) || []).length)
    .filter(Boolean);
  const list = (m: Map<string, number>, threshold: number) =>
    Array.from(m)
      .filter(([, n]) => n >= threshold)
      .sort((a, b) => b[1] - a[1])
      .slice(0, 5)
      .map(([term, n]) => ({ term, n }));
  const eligible = tokens.length >= 50;
  return {
    length: tokens.length,
    uniquePer50: eligible ? new Set(tokens.slice(0, 50)).size : null,
    range:
      sentences.length >= 3
        ? [Math.min(...sentences), Math.max(...sentences)]
        : null,
    repeated: eligible ? list(counts, 3) : [],
    phrases: eligible ? list(phrases, 2) : [],
    fillers: eligible
      ? Math.round(
          (100 * tokens.filter((v) => ["um", "uh", "erm"].includes(v)).length) /
            tokens.length,
        )
      : null,
  };
}
export function benchmarkResults(d: Data) {
  const sessions = Object.values(d.sessions)
    .filter((s) => s.key === "assessment")
    .sort((a, b) => a.at - b.at);
  const work = Object.values(d.work);
  return benchmarks.map((day) => {
    const s = sessions.find((s) => s.day === day && s.ended);
    const submitted = (kind: string) =>
      work.some((w) => w.day === day && w.kind === kind);
    const writing = submitted("writing"),
      speaking = submitted("speaking");
    return {
      day,
      accuracy: s ? stats(s).accuracy : null,
      writing,
      speaking,
      complete: !!s && writing && speaking,
    };
  });
}
export function feedbackTrends(work: Submission[]) {
  return ["writing", "speaking"].map((kind) => {
    const relevant = work.filter(
      (w) =>
        w.kind === kind && w.feedback && languageSample(w.text).length >= 50,
    );
    const points = relevant.map((w) => {
      const scores = w.feedback!.scores;
      return {
        day: w.day,
        model: w.feedback!.model,
        rubric: w.feedback!.rubric,
        mean:
          Math.round(
            (scores.reduce((a, b) => a + b.score, 0) * 10) / scores.length,
          ) / 10,
        corrections: Math.round(
          (w.feedback!.corrections.length * 100) /
            languageSample(w.text).length,
        ),
      };
    });
    return { kind, points };
  });
}
