"use client";

import { useActionState } from "react";
import { Loader2, Send } from "lucide-react";
import { sendTestAlert, type TestAlertState } from "@/actions/admin";

const tone = { sent: "text-emerald-700", skipped: "text-muted-foreground", failed: "text-destructive" } as const;

export function TestAlertButton() {
  const [state, action, pending] = useActionState(sendTestAlert, {} as TestAlertState);
  return (
    <form action={action} className="card space-y-4 p-5">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <p className="text-sm">Send a fake tow request to the team to check everything works.</p>
        <button className="btn-amber" disabled={pending}>
          {pending ? <Loader2 className="size-4 animate-spin" /> : <Send className="size-4" />} Send test alert
        </button>
      </div>
      {state.results && (
        <ul className="space-y-1 text-sm">
          {state.results.map((r) => (
            <li key={r.channel}>
              <span className="font-semibold capitalize">{r.channel}:</span>{" "}
              <span className={tone[r.status]}>{r.status}</span>
              {r.detail && <span className="text-muted-foreground"> · {r.detail}</span>}
            </li>
          ))}
        </ul>
      )}
    </form>
  );
}
