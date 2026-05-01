import { useEffect, useState } from "react";
import { supabase } from "@/integrations/supabase/client";
import { toast } from "sonner";
import { Loader2 } from "lucide-react";

const AdminSettings = () => {
  const [settings, setSettings] = useState<any>(null);
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);

  useEffect(() => {
    (async () => {
      const { data } = await supabase.from("admin_settings").select("*").limit(1).maybeSingle();
      setSettings(data);
      setLoading(false);
    })();
  }, []);

  const save = async () => {
    setSaving(true);
    const { error } = await (supabase.from("admin_settings") as any).update(settings).eq("id", settings.id);
    setSaving(false);
    if (error) toast.error(error.message);
    else toast.success("Settings saved");
  };

  if (loading || !settings) return <div className="flex justify-center py-20"><Loader2 className="w-6 h-6 text-primary animate-spin" /></div>;

  const fields = [
    { key: "tagline", label: "Shop Tagline" },
    { key: "whatsapp_number", label: "WhatsApp Number" },
    { key: "contact_email", label: "Contact Email" },
    { key: "instagram_url", label: "Instagram URL" },
    { key: "tiktok_url", label: "TikTok URL" },
    { key: "facebook_url", label: "Facebook URL" },
  ];

  return (
    <div className="space-y-6 max-w-2xl">
      <div>
        <h1 className="font-display text-3xl md:text-4xl gold-gradient-text">Settings</h1>
        <div className="h-px gold-gradient w-16 mt-2" />
      </div>

      <div className="bg-card border border-border p-6 rounded-sm space-y-4">
        {fields.map((f) => (
          <div key={f.key}>
            <label className="text-xs uppercase tracking-widest text-muted-foreground">{f.label}</label>
            <input
              value={settings[f.key] ?? ""}
              onChange={(e) => setSettings({ ...settings, [f.key]: e.target.value })}
              className="w-full mt-1 bg-secondary/50 border border-border px-3 py-2 rounded-sm focus:outline-none focus:border-primary"
            />
          </div>
        ))}
        <div>
          <label className="text-xs uppercase tracking-widest text-muted-foreground">Delivery Fee (KSh)</label>
          <input
            type="number"
            value={settings.delivery_fee}
            onChange={(e) => setSettings({ ...settings, delivery_fee: Number(e.target.value) })}
            className="w-full mt-1 bg-secondary/50 border border-border px-3 py-2 rounded-sm focus:outline-none focus:border-primary"
          />
        </div>
        <button
          onClick={save}
          disabled={saving}
          className="bg-primary text-primary-foreground px-6 py-2.5 text-xs uppercase tracking-widest rounded-sm hover:bg-primary/90 disabled:opacity-50 flex items-center gap-2"
        >
          {saving && <Loader2 className="w-3 h-3 animate-spin" />}
          Save settings
        </button>
      </div>
    </div>
  );
};

export default AdminSettings;