import Link from "next/link";
import { deleteVehicle } from "@/actions/admin";
import { requireAdmin } from "@/lib/auth";
import { formatPrice } from "@/lib/currency";
import { db } from "@/lib/db";

export default async function AdminVehicles() {
  await requireAdmin();
  const vehicles = await db.vehicle.findMany({ orderBy: { createdAt: "desc" } });
  return (
    <div className="space-y-4">
      <div className="flex items-center justify-between">
        <h1 className="text-2xl">Cars & trucks ({vehicles.length})</h1>
        <Link href="/admin/vehicles/new" className="btn-amber">+ Add vehicle</Link>
      </div>
      <div className="card divide-y divide-line">
        {vehicles.map((v) => (
          <div key={v.id} className="flex flex-wrap items-center gap-3 p-4">
            <Link href={`/admin/vehicles/${v.id}`} className="flex-1 font-bold hover:underline">
              {v.make} {v.model} {v.year}
            </Link>
            <span className="text-sm">{formatPrice(v.priceRwf)}</span>
            <span className="rounded-md bg-surface px-2 py-1 text-xs font-bold">{v.bodyType}</span>
            <span className="rounded-md bg-surface px-2 py-1 text-xs font-bold">{v.status}</span>
            {v.featured && <span className="rounded-md bg-amber px-2 py-1 text-xs font-bold">Slider</span>}
            <form action={deleteVehicle}>
              <input type="hidden" name="id" value={v.id} />
              <button className="text-sm text-red-700 underline">Delete</button>
            </form>
          </div>
        ))}
      </div>
    </div>
  );
}
