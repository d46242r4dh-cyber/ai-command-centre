import { PageHeader } from "@/components/ui/page-header";
import { Panel } from "@/components/ui/panel";

export const metadata = { title: "Assistant · Command Centre" };

export default function Page() {
  return (
    <>
      <PageHeader title="Assistant" description="Coming in a later stage." />
      <Panel className="h-64" />
    </>
  );
}
