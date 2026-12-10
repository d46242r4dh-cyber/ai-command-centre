import { PageHeader } from "@/components/ui/page-header";
import { Ready } from "@/components/ui/ready";
import { SettingsView } from "@/components/settings/settings-view";

export const metadata = { title: "Settings · Command Centre" };

export default function SettingsPage() {
  return (
    <>
      <PageHeader title="Settings" description="Your name, theme, weather city and data." />
      <Ready>
        <SettingsView />
      </Ready>
    </>
  );
}
