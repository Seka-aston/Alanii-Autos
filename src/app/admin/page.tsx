import Link from "next/link";
import { setLeadStatus } from "@/actions/admin";
import { LeadStatus, LeadType } from "@/generated/prisma/enums";
import { requireAdmin } from "@/lib/auth";
import { db } from "@/lib/db";
import { cn } from "@/lib/utils";

const statusStyle: Record<LeadStatus, string> = {
  NEW: "bg-amber text-ink",
  CALLED: "bg-blue-100 text-blue-900",
  DONE: "bg-green-100 text-green-900",
};

/** Requests dashboard: every form submission with status New / Called / Done. */
export default async function AdminRequests({ searchParams }: PageProps<"/admin">) {
  await requireAdmin();
  const sp = await searchParams;
  const status = Object.values(LeadStatus).find((s) => s === sp.status);
  const type = Object.values(LeadType).find((t) => t === sp.type);

  const [leads, counts] = await Promise.all([
    db.lead.findMany({
      where: { status, type },
      orderBy: { createdAt: "desc" },
      take: 100,
      include: { vehicle: { select: { make: true, model: true, year: true, slug: true } } },
    }),
    db.lead.groupBy({ by: ["status"], _count: true }),
  ]);
  const count = (s: LeadStatus) => counts.find((c) => c.status === s)?._count ?? 0;
  const q = (patch: Record<string, string | undefined>) => {
    const p = new URLSearchParams();
    const next = { status, type, ...patch };
    for (const [k, v] of Object.entries(next)) if (v) p.set(k, v);
    return `/admin?${p}`;
  };

  return (
    <div className="space-y-6">
      <div className="grid grid-cols-3 gap-3">
        {Object.values(LeadStatus).map((s) => (
          <Link key={s} href={q({ status: status === s ? undefined : s })} className={cn("card p-4", status === s && "ring-2 ring-ink")}>
            <p className="text-sm text-muted-foreground">{s}</p>
            <p className="text-3xl font-extrabold">{count(s)}</p>
          </Link>
        ))}
      </div>

      <div className="snap-row flex gap-2 overflow-x-auto">
        <Link href={q({ type: undefined })} className={cn("chip", !type && "bg-ink text-white")}>All types</Link>
        {Object.values(LeadType).map((t) => (
          <Link key={t} href={q({ type: t })} className={cn("chip", type === t && "bg-ink text-white")}>{t}</Link>
        ))}
      </div>

      <div className="card divide-y divide-line">
        {leads.length === 0 && <p className="p-6 text-muted-foreground">No requests.</p>}
        {leads.map((l) => (
          <div key={l.id} className="flex flex-wrap items-center gap-3 p-4">
            <span className={cn("rounded-md px-2 py-1 text-xs font-bold", statusStyle[l.status])}>{l.status}</span>
            <span className="rounded-md bg-surface px-2 py-1 text-xs font-bold">{l.type}</span>
            <Link href={`/admin/requests/${l.id}`} className="min-w-40 flex-1">
              <span className="font-bold">{l.name}</span>{" "}
              <span className="text-muted-foreground">{l.phone || l.email}</span>
              {l.vehicle && <span className="block text-sm text-muted-foreground">{l.vehicle.make} {l.vehicle.model} {l.vehicle.year}</span>}
            </Link>
            <time className="text-sm text-muted-foreground">{l.createdAt.toISOString().slice(0, 16).replace("T", " ")}</time>
            <a href={`tel:${l.phone}`} className="btn-dark min-h-9 px-3 text-xs">Call</a>
            <form action={setLeadStatus} className="flex gap-1">
              <input type="hidden" name="id" value={l.id} />
              {Object.values(LeadStatus).filter((s) => s !== l.status).map((s) => (
                <button key={s} name="status" value={s} className="btn-ghost min-h-9 px-3 text-xs">→ {s}</button>
              ))}
            </form>
          </div>
        ))}
      </div>
    </div>
  );
}
