import { PageHeader } from "@/components/ui/page-header";
import { Panel } from "@/components/ui/panel";

export const metadata = { title: "Notes · Command Centre" };

export default function Page() {
  return (
    <>
      <PageHeader title="Notes" description="Coming in a later stage." />
      <Panel className="h-64" />
    </>
  );
}
