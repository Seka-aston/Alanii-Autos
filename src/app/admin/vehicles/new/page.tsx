import { requireAdmin } from "@/lib/auth";
import { VehicleForm } from "../VehicleForm";

export default async function NewVehicle() {
  await requireAdmin();
  return (
    <div className="space-y-4">
      <h1 className="text-2xl">Add vehicle</h1>
      <VehicleForm />
    </div>
  );
}
