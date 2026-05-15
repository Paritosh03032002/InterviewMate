import { useEffect, useState } from "react";
import { Link } from "react-router-dom";
import { api, InterviewView } from "../api/client";
import { useAuth } from "../auth/AuthContext";

export default function DashboardPage() {
  const { user } = useAuth();
  const [interviews, setInterviews] = useState<InterviewView[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    api<InterviewView[]>("/api/interviews")
      .then(setInterviews)
      .catch(() => setInterviews([]))
      .finally(() => setLoading(false));
  }, []);

  const completed = interviews.filter((i) => i.status === "COMPLETED");
  const avg = completed.length
    ? Math.round((completed.reduce((s, i) => s + (i.overallScore || 0), 0) / completed.length) * 10) / 10
    : null;

  return (
    <div className="mx-auto max-w-6xl px-6 py-10">
      <div className="flex items-end justify-between mb-8">
        <div>
          <h1 className="text-3xl font-semibold tracking-tight">Welcome, {user?.name.split(" ")[0]} 👋</h1>
          <p className="text-muted mt-1">Practice mock interviews. Get instant feedback. Improve every session.</p>
        </div>
        <Link to="/new" className="btn-primary">
          + New interview
        </Link>
      </div>

      <div className="grid grid-cols-1 sm:grid-cols-3 gap-4 mb-10">
        <Stat label="Total sessions" value={interviews.length} />
        <Stat label="Completed" value={completed.length} />
        <Stat label="Average score" value={avg !== null ? `${avg}/10` : "—"} />
      </div>

      <div>
        <h2 className="text-sm font-medium uppercase tracking-wider text-muted mb-4">Recent sessions</h2>
        {loading ? (
          <div className="card p-10 text-center text-muted">Loading...</div>
        ) : interviews.length === 0 ? (
          <div className="card p-12 text-center">
            <p className="text-muted mb-4">No interviews yet. Start your first one — it takes 2 minutes.</p>
            <Link to="/new" className="btn-primary">
              Start practicing
            </Link>
          </div>
        ) : (
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            {interviews.map((i) => (
              <Link key={i.id} to={`/interview/${i.id}`} className="card p-5 hover:border-accent/40 transition">
                <div className="flex items-start justify-between">
                  <div>
                    <div className="text-base font-medium">{i.role}</div>
                    <div className="text-xs text-muted mt-0.5">
                      {i.difficulty} · {i.totalQuestions} questions
                    </div>
                  </div>
                  <span
                    className={
                      "pill " +
                      (i.status === "COMPLETED"
                        ? "bg-emerald-500/15 text-emerald-300"
                        : "bg-amber-500/15 text-amber-300")
                    }
                  >
                    {i.status === "COMPLETED" ? "Done" : "In progress"}
                  </span>
                </div>
                <div className="mt-4 flex items-center justify-between text-sm">
                  <span className="text-muted">{new Date(i.createdAt).toLocaleString()}</span>
                  {i.overallScore !== null ? (
                    <span className="font-mono text-accent2">{i.overallScore}/10</span>
                  ) : (
                    <span className="text-muted">—</span>
                  )}
                </div>
              </Link>
            ))}
          </div>
        )}
      </div>
    </div>
  );
}

function Stat({ label, value }: { label: string; value: string | number }) {
  return (
    <div className="card p-5">
      <div className="text-xs uppercase tracking-wider text-muted">{label}</div>
      <div className="text-2xl font-semibold mt-1">{value}</div>
    </div>
  );
}
