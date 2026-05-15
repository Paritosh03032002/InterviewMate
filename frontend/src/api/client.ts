const TOKEN_KEY = "interviewmate.token";

export function getToken(): string | null {
  return localStorage.getItem(TOKEN_KEY);
}

export function setToken(token: string | null) {
  if (token) localStorage.setItem(TOKEN_KEY, token);
  else localStorage.removeItem(TOKEN_KEY);
}

export class ApiError extends Error {
  status: number;
  constructor(status: number, message: string) {
    super(message);
    this.status = status;
  }
}

export async function api<T>(path: string, init: RequestInit = {}): Promise<T> {
  const headers: Record<string, string> = {
    "Content-Type": "application/json",
    ...(init.headers as Record<string, string>),
  };
  const token = getToken();
  if (token) headers["Authorization"] = `Bearer ${token}`;

  const res = await fetch(path, { ...init, headers });
  if (!res.ok) {
    let msg = res.statusText;
    try {
      const body = await res.json();
      msg = body.message || body.error || msg;
    } catch {}
    throw new ApiError(res.status, msg);
  }
  if (res.status === 204) return undefined as T;
  return (await res.json()) as T;
}

export type AuthResponse = {
  token: string;
  userId: string;
  email: string;
  name: string;
};

export type QuestionView = {
  id: string;
  position: number;
  prompt: string;
  userAnswer: string | null;
  score: number | null;
  feedback: string | null;
};

export type InterviewView = {
  id: string;
  role: string;
  difficulty: string;
  totalQuestions: number;
  status: "IN_PROGRESS" | "COMPLETED";
  overallScore: number | null;
  summary: string | null;
  createdAt: string;
  completedAt: string | null;
  questions: QuestionView[];
};
