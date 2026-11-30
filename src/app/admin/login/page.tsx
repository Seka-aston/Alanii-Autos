"use client";

import { useActionState } from "react";
import { login } from "@/actions/admin";

export default function LoginPage() {
  const [state, action, pending] = useActionState(login, {});
  return (
    <form action={action} className="card mx-auto max-w-sm space-y-4 p-6">
      <h1 className="text-2xl">Admin login</h1>
      <label className="block">
        <span className="field-label">Password</span>
        <input name="password" type="password" required autoFocus autoComplete="current-password" className="field" />
      </label>
      {state.error && <p role="alert" className="text-sm font-semibold text-red-700">{state.error}</p>}
      <button disabled={pending} className="btn-amber w-full">{pending ? "Checking…" : "Log in"}</button>
    </form>
  );
}
