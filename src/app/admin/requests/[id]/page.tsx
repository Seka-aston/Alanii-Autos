import Link from "next/link";
import { notFound } from "next/navigation";
import { saveLeadNotes, setLeadStatus } from "@/actions/admin";
import { LeadStatus } from "@/generated/prisma/enums";
import { requireAdmin } from "@/lib/auth";
import { db } from "@/lib/db";

export default async function LeadDetail({ params }: PageProps<"/admin/requests/[id]">) {
  await requireAdmin();
  const { id } = await params;
  const lead = await db.lead.findUnique({ where: { id }, include: { vehicle: true } });
  if (!lead) notFound();
  const data = (lead.data ?? {}) as Record<string, unknown>;
  const photos = Array.isArray(data.photos) ? (data.photos as string[]) : [];
  const waNumber = lead.phone.replace(/\D/g, "");

  return (
    <div className="max-w-3xl space-y-6">
      <Link href="/admin" className="text-sm underline">← All requests</Link>
      <div className="card space-y-4 p-6">
        <div className="flex flex-wrap items-center gap-3">
          <h1 className="text-2xl">{lead.type} · {lead.name}</h1>
          <span className="rounded-md bg-amber px-2 py-1 text-xs font-bold">{lead.status}</span>
        </div>
        <div className="flex flex-wrap gap-2">
          {lead.phone && <a href={`tel:${lead.phone}`} className="btn-dark">Call {lead.phone}</a>}
          {waNumber && <a href={`https://wa.me/${waNumber}`} target="_blank" rel="noopener" className="btn bg-[#25D366] text-white">WhatsApp</a>}
          {lead.email && <a href={`mailto:${lead.email}`} className="btn-ghost">{lead.email}</a>}
        </div>
        <dl className="grid gap-3 sm:grid-cols-2">
          {Object.entries(data).filter(([k]) => k !== "photos").map(([k, v]) => (
            <div key={k}>
              <dt className="text-xs text-muted-foreground">{k}</dt>
              <dd className="font-semibold break-words">
                {typeof v === "string" && v.startsWith("http") ? <a href={v} target="_blank" rel="noopener" className="underline">{v}</a> : Array.isArray(v) ? v.join(", ") : String(v)}
              </dd>
            </div>
          ))}
        </dl>
        {lead.vehicle && <p>Vehicle: <Link className="underline" href={`/en/cars/${lead.vehicle.slug}`}>{lead.vehicle.make} {lead.vehicle.model} {lead.vehicle.year}</Link></p>}
        {photos.length > 0 && (
          <div className="grid grid-cols-2 gap-2 sm:grid-cols-4">
            {/* eslint-disable-next-line @next/next/no-img-element */}
            {photos.map((p) => <a key={p} href={p} target="_blank"><img src={p} alt="" className="aspect-square rounded-lg object-cover" /></a>)}
          </div>
        )}
        <form action={setLeadStatus} className="flex gap-2">
          <input type="hidden" name="id" value={lead.id} />
          {Object.values(LeadStatus).map((s) => (
            <button key={s} name="status" value={s} disabled={s === lead.status} className="btn-ghost">{s}</button>
          ))}
        </form>
        <form action={saveLeadNotes} className="space-y-2">
          <input type="hidden" name="id" value={lead.id} />
          <label className="field-label" htmlFor="notes">Internal notes</label>
          <textarea id="notes" name="notes" defaultValue={lead.notes ?? ""} rows={3} className="field" />
          <button className="btn-amber">Save notes</button>
        </form>
      </div>
    </div>
  );
}
