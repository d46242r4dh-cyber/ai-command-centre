"use client";

import { useRef, useState } from "react";
import { useTheme } from "next-themes";
import { Download, Moon, RotateCcw, Sun, Trash2, Upload } from "lucide-react";
import { useStore } from "@/lib/store";
import { cn, dateKey } from "@/lib/utils";
import { Panel } from "@/components/ui/panel";
import { Button } from "@/components/ui/button";
import { Input, Label } from "@/components/ui/field";

function Section({ title, description, children }: { title: string; description: string; children: React.ReactNode }) {
  return (
    <Panel className="grid gap-4 p-5 sm:grid-cols-[240px_1fr] sm:gap-8 sm:p-6">
      <div>
        <h2 className="font-display text-[15px] font-semibold tracking-tight">{title}</h2>
        <p className="mt-1 text-sm text-muted">{description}</p>
      </div>
      <div>{children}</div>
    </Panel>
  );
}

export function SettingsView() {
  const settings = useStore((s) => s.settings);
  const updateSettings = useStore((s) => s.updateSettings);
  const replaceAll = useStore((s) => s.replaceAll);
  const resetToSample = useStore((s) => s.resetToSample);
  const eraseEverything = useStore((s) => s.eraseEverything);
  const { resolvedTheme, setTheme } = useTheme();
  const fileRef = useRef<HTMLInputElement>(null);
  const [status, setStatus] = useState("");
  const [city, setCity] = useState(settings.city);

  function exportData() {
    const { tasks, notes, events, goals, settings } = useStore.getState();
    const blob = new Blob([JSON.stringify({ app: "command-centre", version: 1, tasks, notes, events, goals, settings }, null, 2)], { type: "application/json" });
    const url = URL.createObjectURL(blob);
    const a = document.createElement("a");
    a.href = url;
    a.download = `command-centre-backup-${dateKey()}.json`;
    a.click();
    URL.revokeObjectURL(url);
    setStatus("Backup downloaded.");
  }

  async function importData(file: File) {
    try {
      const data = JSON.parse(await file.text());
      if (data.app !== "command-centre" || !Array.isArray(data.tasks)) throw new Error();
      if (!confirm("Replace everything in the app with this backup?")) return;
      replaceAll({ tasks: data.tasks, notes: data.notes ?? [], events: data.events ?? [], goals: data.goals ?? [], settings: data.settings ?? settings });
      setCity(data.settings?.city ?? city);
      setStatus("Backup restored.");
    } catch {
      setStatus("That file isn't a Command Centre backup.");
    }
  }

  return (
    <div className="space-y-4">
      <Section title="Profile" description="Used in your greeting on the home screen.">
        <label className="block max-w-sm">
          <Label>Your first name</Label>
          <Input value={settings.name} onChange={(e) => updateSettings({ name: e.target.value })} placeholder="e.g. Alex" />
        </label>
      </Section>

      <Section title="Appearance" description="Choose how the app looks. Your choice is remembered on this device.">
        <div className="grid max-w-sm grid-cols-2 gap-3" role="radiogroup" aria-label="Theme">
          {[
            { id: "dark", label: "Dark", icon: Moon },
            { id: "light", label: "Light", icon: Sun },
          ].map((t) => (
            <button
              key={t.id}
              role="radio"
              aria-checked={resolvedTheme === t.id}
              onClick={() => setTheme(t.id)}
              className={cn(
                "flex items-center gap-3 rounded-xl border p-3 text-left text-sm transition-colors",
                resolvedTheme === t.id ? "border-accent bg-accent-soft text-ink" : "border-line text-muted hover:text-ink",
              )}
            >
              <span className={cn("grid h-9 w-9 place-items-center rounded-lg border border-line", t.id === "dark" ? "bg-[#0c111d] text-[#e8ebf3]" : "bg-[#eef1f6] text-[#141927]")}>
                <t.icon size={16} />
              </span>
              {t.label}
            </button>
          ))}
        </div>
      </Section>

      <Section title="Weather" description="The city shown in the weather widget. Weather comes from Open-Meteo, free and with no account.">
        <form
          className="flex max-w-sm gap-2"
          onSubmit={(e) => {
            e.preventDefault();
            updateSettings({ city: city.trim() });
            setStatus(`Weather city set to ${city.trim()}.`);
          }}
        >
          <Input value={city} onChange={(e) => setCity(e.target.value)} placeholder="e.g. Manchester" aria-label="City" />
          <Button type="submit" variant="secondary" disabled={!city.trim() || city.trim() === settings.city}>
            Save city
          </Button>
        </form>
      </Section>

      <Section title="Your data" description="Everything is stored in this browser only. Download a backup to keep it safe or move it to another computer.">
        <div className="flex flex-wrap gap-2">
          <Button variant="secondary" onClick={exportData}>
            <Download size={15} /> Download backup
          </Button>
          <Button variant="secondary" onClick={() => fileRef.current?.click()}>
            <Upload size={15} /> Restore from backup
          </Button>
          <input
            ref={fileRef}
            type="file"
            accept="application/json"
            className="hidden"
            onChange={(e) => {
              const f = e.target.files?.[0];
              if (f) importData(f);
              e.target.value = "";
            }}
          />
        </div>
        <div className="mt-5 flex flex-wrap gap-2 border-t border-line pt-5">
          <Button
            variant="ghost"
            onClick={() => {
              if (confirm("Replace everything with the sample content?")) {
                resetToSample();
                setStatus("Sample content restored.");
              }
            }}
          >
            <RotateCcw size={15} /> Restore sample content
          </Button>
          <Button
            variant="danger"
            onClick={() => {
              if (confirm("Delete all tasks, notes, events, goals and chat history? This can't be undone.")) {
                eraseEverything();
                setStatus("Everything was deleted. You're starting fresh.");
              }
            }}
          >
            <Trash2 size={15} /> Delete everything
          </Button>
        </div>
      </Section>

      <p className="min-h-5 text-sm text-muted" role="status">
        {status}
      </p>
    </div>
  );
}
