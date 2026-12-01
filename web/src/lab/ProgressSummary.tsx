import { useEffect, useState, type JSX } from "react";
import { loadProgress, type ProgressMap } from "../lib/progress";

const CHAPTER_LIST = [
  { slug: "01-masalah-tas", title: "01 — Masalah Tas" },
  { slug: "02-varian", title: "02 — Varian dan Model" },
  { slug: "03-subset-sum", title: "03 — Subset Sum" },
  { slug: "04-superincreasing", title: "04 — Deret Superincreasing" },
  { slug: "05-trapdoor", title: "05 — Ide Trapdoor" },
  { slug: "06-merkle-hellman", title: "06 — Merkle–Hellman" },
  { slug: "07-mengapa-jebol", title: "07 — Mengapa Jebol" },
  { slug: "08-knapsack-ctf", title: "08 — Knapsack di CTF" },
];

export function ProgressSummary(): JSX.Element {
  const [progress, setProgress] = useState<ProgressMap>({});

  useEffect(() => {
    setProgress(loadProgress());
  }, []);

  const completedCount = CHAPTER_LIST.filter((c) => progress[c.slug]?.completed).length;

  return (
    <section className="kl-card" aria-label="Ringkasan Progres Quiz">
      <p>
        <strong>Progres tersimpan:</strong> {completedCount} / {CHAPTER_LIST.length} bab selesai.
      </p>
      <ul>
        {CHAPTER_LIST.map((c) => {
          const p = progress[c.slug];
          return (
            <li key={c.slug}>
              <a href={`/quiz/${c.slug}`}>{c.title}</a>
              {p?.completed
                ? ` — Selesai (skor ${p.quizScore ?? 0}/${p.quizTotal ?? 4})`
                : " — Belum dikerjakan"}
            </li>
          );
        })}
      </ul>
    </section>
  );
}
