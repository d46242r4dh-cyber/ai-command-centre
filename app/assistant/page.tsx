import { Ready } from "@/components/ui/ready";
import { AssistantView } from "@/components/assistant/assistant-view";

export const metadata = { title: "Assistant · Command Centre" };

export default function AssistantPage() {
  return (
    <Ready>
      <AssistantView />
    </Ready>
  );
}
