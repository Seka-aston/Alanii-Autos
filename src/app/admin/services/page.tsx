import { saveMobileService, saveTowArea } from "@/actions/admin";
import { requireAdmin } from "@/lib/auth";
import { db } from "@/lib/db";

export default async function AdminServices() {
  await requireAdmin();
  const [services, areas] = await Promise.all([
    db.mobileService.findMany({ orderBy: { sort: "asc" } }),
    db.towArea.findMany({ orderBy: { sort: "asc" } }),
  ]);

  return (
    <div className="space-y-10">
      <section className="space-y-3">
        <h1 className="text-2xl">Mobile services</h1>
        {[...services, null].map((s) => (
          <form key={s?.id ?? "new"} action={saveMobileService} className="card grid items-end gap-3 p-4 sm:grid-cols-[2fr_3fr_1fr_80px_auto_auto]">
            {s && <input type="hidden" name="id" value={s.id} />}
            <label><span className="field-label">Name</span><input name="name" defaultValue={s?.name} required className="field" /></label>
            <label><span className="field-label">Description</span><input name="description" defaultValue={s?.description ?? ""} className="field" /></label>
            <label><span className="field-label">From (RWF)</span><input name="fromPriceRwf" type="number" defaultValue={s?.fromPriceRwf ?? ""} className="field" /></label>
            <label><span className="field-label">Order</span><input name="sort" type="number" defaultValue={s?.sort ?? 0} className="field" /></label>
            <label className="flex min-h-12 items-center gap-2"><input type="checkbox" name="active" defaultChecked={s?.active ?? true} /> Active</label>
            <button className="btn-amber">{s ? "Save" : "Add"}</button>
          </form>
        ))}
      </section>

      <section className="space-y-3">
        <h2 className="text-2xl">Tow pricing & areas</h2>
        {[...areas, null].map((a) => (
          <form key={a?.id ?? "new"} action={saveTowArea} className="card grid items-end gap-3 p-4 sm:grid-cols-[2fr_1fr_3fr_80px_auto]">
            {a && <input type="hidden" name="id" value={a.id} />}
            <label><span className="field-label">Area</span><input name="name" defaultValue={a?.name} required className="field" /></label>
            <label><span className="field-label">From (RWF)</span><input name="fromPriceRwf" type="number" defaultValue={a?.fromPriceRwf ?? ""} className="field" /></label>
            <label><span className="field-label">Note</span><input name="note" defaultValue={a?.note ?? ""} className="field" /></label>
            <label><span className="field-label">Order</span><input name="sort" type="number" defaultValue={a?.sort ?? 0} className="field" /></label>
            <button className="btn-amber">{a ? "Save" : "Add"}</button>
          </form>
        ))}
      </section>
    </div>
  );
}
