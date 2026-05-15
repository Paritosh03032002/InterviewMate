import { useEffect, useState } from "react";
import { Link, useParams } from "react-router-dom";
import { api, InterviewView } from "../api/client";

export default function InterviewSessionPage() {
  const { id } = useParams<{ id: string }>();
  const [interview, setInterview] = useState<InterviewView | null>(null);
  const [answer, setAnswer] = useState("");
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    if (!id) return;
    api<InterviewView>(`/api/interviews/${id}`).then(setInterview).catch((e) => setError(e.message));
  }, [id]);

  if (!interview) {
    return (
      <div className="mx-auto max-w-3xl px-6 py-16 text-center">
        {error ? <p className="text-red-400">{error}</p> : <p className="text-muted">Loading...</p>}
      </div>
    );
  }

  const isCompleted = interview.status === "COMPLETED";
  const currentIdx = interview.questions.findIndex((q) => q.score === null);
  const current = currentIdx >= 0 ? interview.questions[currentIdx] : null;
  const answered = interview.questions.filter((q) => q.score !== null).length;

  async function submit() {
    if (!current || !answer.trim() || !id) return;
    setBusy(true);
    setError(null);
    try {
      const updated = await api<InterviewView>(`/api/interviews/${id}/questions/${current.id}/answer`, {
        method: "POST",
        body: JSON.stringify({ answer }),
      });
      setInterview(updated);
      setAnswer("");
    } catch (e: any) {
      setError(e.message || "Failed to submit");
    } finally {
      setBusy(false);
    }
  }

  return (
    <div className="mx-auto max-w-3xl px-6 py-10">
      <div className="flex items-center justify-between mb-6">
        <div>
          <h1 className="text-2xl font-semibold tracking-tight">{interview.role}</h1>
          <p className="text-sm text-muted">
            {interview.difficulty} · {interview.totalQuestions} questions
          </p>
        </div>
        <Link to="/" className="btn-ghost">
          ← Dashboard
        </Link>
      </div>

      <div className="card p-2 mb-6">
        <div className="h-2 bg-line/60 rounded-full overflow-hidden">
          <div
            className="h-full bg-gradient-to-r from-accent to-accent2 transition-all"
            style={{ width: `${(answered / interview.totalQuestions) * 100}%` }}
          />
        </div>
        <div className="px-3 py-2 text-xs text-muted">
          {answered}/{interview.totalQuestions} answered
        </div>
      </div>

      {isCompleted ? (
        <CompletedView interview={interview} />
      ) : current ? (
        <div className="card p-7">
          <div className="text-xs uppercase tracking-wider text-muted mb-2">
            Question {current.position} of {interview.totalQuestions}
          </div>
          <p className="text-lg leading-relaxed mb-6">{current.prompt}</p>
          <textarea
            className="input min-h-[180px] font-mono text-sm"
            placeholder="Type your answer here..."
            value={answer}
            onChange={(e) => setAnswer(e.target.value)}
          />
          {error && <p className="text-sm text-red-400 mt-3">{error}</p>}
          <div className="flex justify-end mt-4">
            <button className="btn-primary" onClick={submit} disabled={busy || !answer.trim()}>
              {busy ? "Scoring..." : "Submit answer"}
            </button>
          </div>
        </div>
      ) : null}

      {answered > 0 && !isCompleted && (
        <div className="mt-10">
          <h2 className="text-sm font-medium uppercase tracking-wider text-muted mb-3">Previous answers</h2>
          <div className="space-y-3">
            {interview.questions
              .filter((q) => q.score !== null)
              .map((q) => (
                <QuestionCard key={q.id} q={q} />
              ))}
          </div>
        </div>
      )}
    </div>
  );
}

function CompletedView({ interview }: { interview: InterviewView }) {
  return (
    <div className="space-y-6">
      <div className="card p-7 text-center">
        <div className="text-xs uppercase tracking-wider text-muted">Overall score</div>
        <div className="font-mono text-6xl font-semibold text-accent2 mt-2">{interview.overallScore}/10</div>
        <p className="text-muted mt-6 leading-relaxed whitespace-pre-line">{interview.summary}</p>
      </div>
      <h2 className="text-sm font-medium uppercase tracking-wider text-muted">Question-by-question feedback</h2>
      <div className="space-y-3">
        {interview.questions.map((q) => (
          <QuestionCard key={q.id} q={q} />
        ))}
      </div>
    </div>
  );
}

function QuestionCard({ q }: { q: InterviewView["questions"][number] }) {
  return (
    <div className="card p-5">
      <div className="flex items-start justify-between gap-4">
        <div className="flex-1">
          <div className="text-xs uppercase tracking-wider text-muted mb-1">Question {q.position}</div>
          <p className="font-medium">{q.prompt}</p>
        </div>
        {q.score !== null && (
          <span className="pill bg-accent2/15 text-accent2 font-mono">{q.score}/10</span>
        )}
      </div>
      {q.userAnswer && (
        <div className="mt-3 pt-3 border-t border-line/60">
          <div className="text-xs uppercase tracking-wider text-muted mb-1">Your answer</div>
          <p className="text-sm text-white/80 whitespace-pre-line">{q.userAnswer}</p>
        </div>
      )}
      {q.feedback && (
        <div className="mt-3 pt-3 border-t border-line/60">
          <div className="text-xs uppercase tracking-wider text-muted mb-1">Feedback</div>
          <p className="text-sm text-white/80 whitespace-pre-line">{q.feedback}</p>
        </div>
      )}
    </div>
  );
}
