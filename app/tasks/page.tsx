import { PageHeader } from "@/components/ui/page-header";
import { Ready } from "@/components/ui/ready";
import { TasksView } from "@/components/tasks/tasks-view";

export const metadata = { title: "Tasks · Command Centre" };

export default function TasksPage() {
  return (
    <>
      <PageHeader title="Tasks" description="Everything you need to get done, sorted by when it's due." />
      <Ready>
        <TasksView />
      </Ready>
    </>
  );
}
