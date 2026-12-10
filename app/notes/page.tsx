import { PageHeader } from "@/components/ui/page-header";
import { Ready } from "@/components/ui/ready";
import { NotesView } from "@/components/notes/notes-view";

export const metadata = { title: "Notes · Command Centre" };

export default function NotesPage() {
  return (
    <>
      <PageHeader title="Notes" description="Ideas, lists and anything worth remembering." />
      <Ready>
        <NotesView />
      </Ready>
    </>
  );
}
