import { PageHeader } from "@/components/ui/page-header";
import { Ready } from "@/components/ui/ready";
import { CalendarView } from "@/components/calendar/calendar-view";

export const metadata = { title: "Calendar · Command Centre" };

export default function CalendarPage() {
  return (
    <>
      <PageHeader title="Calendar" description="Events and task due dates in one place. Double-click a day to add an event." />
      <Ready>
        <CalendarView />
      </Ready>
    </>
  );
}
