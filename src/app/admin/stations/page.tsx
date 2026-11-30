import { deleteStation, setStationStatus } from "@/actions/admin";
import { requireAdmin } from "@/lib/auth";
import { db } from "@/lib/db";
import { asStringArray, cn } from "@/lib/utils";

export default async function AdminStations() {
  await requireAdmin();
  const stations = await db.evStation.findMany({ orderBy: [{ status: "asc" }, { createdAt: "desc" }] });
  return (
    <div className="space-y-4">
      <h1 className="text-2xl">EV stations</h1>
      <p className="text-muted-foreground">
        Submissions from the public form arrive as PENDING. Approve to publish on the map.
        Bulk import: <code>npm run import:stations -- path/to/stations.csv</code>
      </p>
      <div className="card divide-y divide-line">
        {stations.map((s) => (
          <div key={s.id} className="flex flex-wrap items-center gap-3 p-4">
            <span className={cn("rounded-md px-2 py-1 text-xs font-bold", s.status === "PENDING" ? "bg-amber" : s.status === "APPROVED" ? "bg-ev-soft text-ev" : "bg-surface")}>
              {s.status}
            </span>
            <div className="flex-1">
              <p className="font-bold">{s.name}</p>
              <p className="text-sm text-muted-foreground">
                {s.address} · {asStringArray(s.connectors).join(", ")} · {s.contact}
              </p>
              <a className="text-sm underline" href={`https://www.google.com/maps?q=${s.lat},${s.lng}`} target="_blank" rel="noopener">
                {s.lat.toFixed(4)}, {s.lng.toFixed(4)}
              </a>
            </div>
            <form action={setStationStatus} className="flex gap-1">
              <input type="hidden" name="id" value={s.id} />
              {s.status !== "APPROVED" && <button name="status" value="APPROVED" className="btn-ev min-h-9 px-3 text-xs">Approve</button>}
              {s.status !== "REJECTED" && <button name="status" value="REJECTED" className="btn-ghost min-h-9 px-3 text-xs">Reject</button>}
            </form>
            <form action={deleteStation}>
              <input type="hidden" name="id" value={s.id} />
              <button className="text-sm text-red-700 underline">Delete</button>
            </form>
          </div>
        ))}
      </div>
    </div>
  );
}
