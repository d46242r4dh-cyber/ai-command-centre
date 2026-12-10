import { PageHeader } from "@/components/ui/page-header";
import { Panel } from "@/components/ui/panel";

export default function Home() {
  return (
    <>
      <PageHeader title="Home" description="Your dashboard will live here." />
      <div className="grid gap-4 md:grid-cols-3">
        <Panel className="h-40" />
        <Panel className="h-40" />
        <Panel className="h-40" />
      </div>
    </>
  );
}
