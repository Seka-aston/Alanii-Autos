import { notFound } from "next/navigation";
import { requireAdmin } from "@/lib/auth";
import { db } from "@/lib/db";
import { VehicleForm } from "../VehicleForm";

export default async function EditVehicle({ params }: PageProps<"/admin/vehicles/[id]">) {
  await requireAdmin();
  const { id } = await params;
  const v = await db.vehicle.findUnique({ where: { id } });
  if (!v) notFound();
  return (
    <div className="space-y-4">
      <h1 className="text-2xl">Edit {v.make} {v.model} {v.year}</h1>
      <VehicleForm v={v} />
    </div>
  );
}
