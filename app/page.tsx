import { Ready } from "@/components/ui/ready";
import { HomeView } from "@/components/home/home-view";

// The home dashboard: a summary of everything in one place.
export default function Home() {
  return (
    <Ready>
      <HomeView />
    </Ready>
  );
}
