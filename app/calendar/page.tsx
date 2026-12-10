import { PageHeader } from "@/components/ui/page-header";
import { Panel } from "@/components/ui/panel";

export const metadata = { title: "Calendar · Command Centre" };

export default function Page() {
  return (
    <>
      <PageHeader title="Calendar" description="Coming in a later stage." />
      <Panel className="h-64" />
    </>
  );
}
