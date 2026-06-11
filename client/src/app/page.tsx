import Link from "next/link";
import { Button } from "@/components/ui/button";
import { routes } from "@/constants/routes";

export default function HomePage() {
  return (
    <div className="flex flex-1 flex-col items-center justify-center gap-8 px-6 py-24">
      <div className="max-w-2xl space-y-4 text-center">
        <p className="text-sm font-medium uppercase tracking-wide text-muted-foreground">
          AppCommerce Automation
        </p>
        <h1 className="text-4xl font-semibold tracking-tight sm:text-5xl">
          Automate your Facebook commerce business
        </h1>
        <p className="text-lg text-muted-foreground">
          Reply to comments and Messenger, collect orders with AI, and manage
          courier bookings from one dashboard.
        </p>
      </div>
      <div className="flex flex-wrap items-center justify-center gap-3">
        <Button render={<Link href={routes.dashboard} />}>Open dashboard</Button>
        <Button variant="outline" render={<Link href={routes.login} />}>
          Sign in
        </Button>
        <Button variant="outline" render={<Link href={routes.register} />}>
          Create account
        </Button>
      </div>
    </div>
  );
}
