"use client";

import { FormEvent, useState } from "react";
import { useRouter } from "next/navigation";
import { LockKeyhole, Loader2 } from "lucide-react";

export function AdminLoginForm() {
  const router = useRouter();
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");

  async function submit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    setLoading(true);
    setError("");

    const response = await fetch("/api/auth/login", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ email, password })
    });
    const data = await response.json();
    setLoading(false);

    if (!response.ok) {
      setError(data.error || "Login failed.");
      return;
    }

    router.push("/admin");
    router.refresh();
  }

  return (
    <form onSubmit={submit} className="mx-auto w-full max-w-md rounded-[2rem] border border-clinic-line bg-white p-7 shadow-premium">
      <div className="grid h-14 w-14 place-items-center rounded-2xl bg-clinic-mint text-clinic-teal">
        <LockKeyhole size={26} />
      </div>
      <h1 className="mt-6 text-3xl font-semibold text-clinic-ink">Admin login</h1>
      <p className="mt-2 text-sm text-clinic-slate">Secure access for appointment and clinic operations.</p>
      <div className="mt-7 grid gap-4">
        <label className="grid gap-2 text-sm font-medium text-clinic-ink">
          Email
          <input className="form-input" type="email" value={email} onChange={(event) => setEmail(event.target.value)} required />
        </label>
        <label className="grid gap-2 text-sm font-medium text-clinic-ink">
          Password
          <input className="form-input" type="password" value={password} onChange={(event) => setPassword(event.target.value)} required />
        </label>
      </div>
      {error ? <p className="mt-4 rounded-2xl bg-red-50 p-3 text-sm text-red-700">{error}</p> : null}
      <button
        type="submit"
        disabled={loading}
        className="mt-6 inline-flex w-full items-center justify-center gap-2 rounded-full bg-clinic-teal px-6 py-4 text-sm font-semibold text-white transition hover:bg-clinic-ink disabled:opacity-60"
      >
        {loading ? <Loader2 className="animate-spin" size={18} /> : <LockKeyhole size={18} />}
        Sign In
      </button>
    </form>
  );
}
