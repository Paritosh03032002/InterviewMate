import { FormEvent, useState } from "react";
import { useNavigate } from "react-router-dom";
import { api, InterviewView } from "../api/client";

const ROLE_SUGGESTIONS = [
  "Java Backend Developer",
  "Full Stack Developer (Java + React)",
  "Spring Boot Developer",
  "Frontend Developer (React)",
  "DevOps Engineer",
  "Data Engineer",
];

export default function NewInterviewPage() {
  const navigate = useNavigate();
  const [role, setRole] = useState("Java Backend Developer");
  const [difficulty, setDifficulty] = useState("Medium");
  const [totalQuestions, setTotalQuestions] = useState(5);
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState<string | null>(null);

  async function onSubmit(e: FormEvent) {
    e.preventDefault();
    setError(null);
    setBusy(true);
    try {
      const created = await api<InterviewView>("/api/interviews", {
        method: "POST",
        body: JSON.stringify({ role, difficulty, totalQuestions }),
      });
      navigate(`/interview/${created.id}`);
    } catch (err: any) {
      setError(err.message || "Failed to start interview");
    } finally {
      setBusy(false);
    }
  }

  return (
    <div className="mx-auto max-w-2xl px-6 py-10">
      <h1 className="text-3xl font-semibold tracking-tight mb-2">Start a new mock interview</h1>
      <p className="text-muted mb-8">Pick a role and difficulty. AI will generate fresh questions tailored to it.</p>
      <form onSubmit={onSubmit} className="card p-8 space-y-6">
        <div>
          <label className="label">Role</label>
          <input className="input" required value={role} onChange={(e) => setRole(e.target.value)} />
          <div className="flex flex-wrap gap-2 mt-3">
            {ROLE_SUGGESTIONS.map((r) => (
              <button
                key={r}
                type="button"
                onClick={() => setRole(r)}
                className="pill bg-white/5 hover:bg-white/10 border border-line text-white/80"
              >
                {r}
              </button>
            ))}
          </div>
        </div>

        <div>
          <label className="label">Difficulty</label>
          <div className="grid grid-cols-3 gap-2">
            {(["Easy", "Medium", "Hard"] as const).map((d) => (
              <button
                key={d}
                type="button"
                onClick={() => setDifficulty(d)}
                className={
                  "rounded-xl border px-4 py-2.5 text-sm transition " +
                  (difficulty === d
                    ? "border-accent bg-accent/15 text-white"
                    : "border-line bg-transparent text-white/70 hover:bg-white/5")
                }
              >
                {d}
              </button>
            ))}
          </div>
        </div>

        <div>
          <label className="label">Number of questions: {totalQuestions}</label>
          <input
            type="range"
            min={3}
            max={10}
            value={totalQuestions}
            onChange={(e) => setTotalQuestions(parseInt(e.target.value))}
            className="w-full accent-accent"
          />
        </div>

        {error && <p className="text-sm text-red-400">{error}</p>}

        <button className="btn-primary w-full text-base py-3" disabled={busy}>
          {busy ? "Generating questions..." : "Start interview"}
        </button>
      </form>
    </div>
  );
}
