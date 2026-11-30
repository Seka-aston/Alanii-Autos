"use client";

import { useActionState } from "react";
import { addVideo } from "@/actions/admin";

/** Admin: paste a YouTube URL + title, description, tags. The video page builds itself. */
export function AddVideoForm() {
  const [state, action, pending] = useActionState(addVideo, {});
  return (
    <form action={action} className="card grid gap-4 p-6 sm:grid-cols-2">
      <label className="block sm:col-span-2">
        <span className="field-label">YouTube link *</span>
        <input name="url" required placeholder="https://www.youtube.com/watch?v=…" className="field" />
      </label>
      <label className="block">
        <span className="field-label">Title *</span>
        <input name="title" required className="field" />
      </label>
      <fieldset>
        <legend className="field-label">Tags</legend>
        <div className="flex flex-wrap gap-3">
          {["Review", "Delivery", "EV", "Towing"].map((t) => (
            <label key={t} className="flex items-center gap-1"><input type="checkbox" name="tags" value={t} /> {t}</label>
          ))}
        </div>
      </fieldset>
      <label className="block sm:col-span-2">
        <span className="field-label">Description</span>
        <textarea name="description" rows={3} className="field" />
      </label>
      {state.error && <p role="alert" className="text-sm font-semibold text-red-700 sm:col-span-2">{state.error}</p>}
      <div><button disabled={pending} className="btn-amber">{pending ? "Adding…" : "Add video"}</button></div>
    </form>
  );
}
