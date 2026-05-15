import { Link } from "react-router-dom";

export default function LandingPage() {
  return (
    <div className="mx-auto max-w-5xl px-6 py-20 text-center">
      <div className="pill bg-accent/15 text-accent mb-6">AI-powered interview practice</div>
      <h1 className="text-5xl sm:text-6xl font-semibold tracking-tight leading-[1.05]">
        Practice interviews.
        <br />
        Get <span className="bg-gradient-to-r from-accent to-accent2 bg-clip-text text-transparent">instant feedback.</span>
      </h1>
      <p className="text-lg text-muted mt-6 max-w-2xl mx-auto">
        InterviewMate generates role-specific mock interview questions, scores your answers, and tells you exactly what
        to improve — built with Spring Boot, React, and Spring AI.
      </p>
      <div className="flex items-center justify-center gap-3 mt-8">
        <Link to="/register" className="btn-primary text-base px-6 py-3">
          Get started — free
        </Link>
        <Link to="/login" className="btn-ghost text-base px-6 py-3">
          I have an account
        </Link>
      </div>
      <div className="grid grid-cols-1 sm:grid-cols-3 gap-4 mt-20 text-left">
        <Feature icon="🎯" title="Role-specific questions">
          Pick any role — Java Backend, React Frontend, DevOps — AI generates relevant questions on the fly.
        </Feature>
        <Feature icon="🤖" title="Instant AI scoring">
          Every answer gets a 0–10 score and 2–4 sentences of focused feedback within seconds.
        </Feature>
        <Feature icon="📈" title="Track your growth">
          See your scores trend across sessions. Spot weak topics. Practice them.
        </Feature>
      </div>
    </div>
  );
}

function Feature({ icon, title, children }: { icon: string; title: string; children: React.ReactNode }) {
  return (
    <div className="card p-6">
      <div className="text-2xl">{icon}</div>
      <h3 className="font-semibold mt-3">{title}</h3>
      <p className="text-sm text-muted mt-1.5 leading-relaxed">{children}</p>
    </div>
  );
}
