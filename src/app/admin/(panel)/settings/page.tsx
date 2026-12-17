import SettingsForm from "@/components/admin/settings-form";
import { getSettings } from "@/lib/queries";

export default async function AdminSettingsPage() {
  const settings = await getSettings();
  return (
    <div>
      <h1 className="text-4xl font-semibold text-aubergine-700">Store settings</h1>
      <p className="mt-1 text-sm text-aubergine-800/60">These details are saved in the database and used across the store and WhatsApp orders.</p>
      <SettingsForm initial={settings} />
    </div>
  );
}
