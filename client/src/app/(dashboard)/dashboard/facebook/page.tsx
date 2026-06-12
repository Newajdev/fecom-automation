import { Suspense } from "react";
import { FacebookConnectionsView } from "@/features/facebook/components/facebook-connections-view";

export default function FacebookPage() {
  return (
    <Suspense>
      <FacebookConnectionsView />
    </Suspense>
  );
}
