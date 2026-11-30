import { saveBudgetBands, saveOffer } from "@/actions/admin";
import { requireAdmin } from "@/lib/auth";
import { db } from "@/lib/db";

export default async function AdminHomepage() {
  await requireAdmin();
  const [offer, bands] = await Promise.all([
    db.offer.findFirst({ orderBy: { createdAt: "desc" } }),
    db.budgetBand.findMany({ orderBy: { sort: "asc" } }),
  ]);
  const rows = [...bands, ...Array.from({ length: 2 }, () => null)];

  return (
    <div className="space-y-10">
      <section className="space-y-4">
        <h1 className="text-2xl">Offer of the week</h1>
        <form action={saveOffer} className="card grid gap-4 p-6 sm:grid-cols-2">
          {offer && <input type="hidden" name="id" value={offer.id} />}
          <label className="block"><span className="field-label">Title</span><input name="title" defaultValue={offer?.title} required className="field" /></label>
          <label className="block"><span className="field-label">Photo URL</span><input name="photo" defaultValue={offer?.photo ?? ""} className="field" /></label>
          <label className="block sm:col-span-2"><span className="field-label">Short message</span><input name="message" defaultValue={offer?.message} required className="field" /></label>
          <label className="block"><span className="field-label">Button label</span><input name="buttonLabel" defaultValue={offer?.buttonLabel ?? "See offer"} className="field" /></label>
          <label className="block"><span className="field-label">Button link</span><input name="buttonHref" defaultValue={offer?.buttonHref ?? "/en/cars"} className="field" /></label>
          <label className="block"><span className="field-label">End date</span><input name="endsAt" type="date" defaultValue={offer?.endsAt?.toISOString().slice(0, 10)} className="field" /></label>
          <label className="flex items-center gap-2"><input type="checkbox" name="active" defaultChecked={offer?.active ?? true} /> Active</label>
          <div><button className="btn-amber">Save offer</button></div>
        </form>
      </section>

      <section className="space-y-4">
        <h2 className="text-2xl">Budget bands (RWF)</h2>
        <p className="text-muted-foreground">Leave max empty for “Open budget”. Clear a label to remove a row.</p>
        <form action={saveBudgetBands} className="card space-y-3 p-6">
          {rows.map((b, i) => (
            <div key={b?.id ?? `new-${i}`} className="grid grid-cols-2 gap-3">
              <input name="label" defaultValue={b?.label ?? ""} placeholder="Under 40M" aria-label="Label" className="field" />
              <input name="maxRwf" type="number" defaultValue={b?.maxRwf ?? ""} placeholder="40000000" aria-label="Max RWF" className="field" />
            </div>
          ))}
          <button className="btn-amber">Save budget bands</button>
        </form>
      </section>
    </div>
  );
}
