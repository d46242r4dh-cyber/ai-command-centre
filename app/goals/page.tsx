import { PageHeader } from "@/components/ui/page-header";
import { Ready } from "@/components/ui/ready";
import { GoalsView } from "@/components/goals/goals-view";

export const metadata = { title: "Goals · Command Centre" };

export default function GoalsPage() {
  return (
    <>
      <PageHeader title="Goals" description="Big ambitions, broken into milestones you can tick off." />
      <Ready>
        <GoalsView />
      </Ready>
    </>
  );
}
