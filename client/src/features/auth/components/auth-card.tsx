import Link from "next/link";
import { routes } from "@/constants/routes";
import { cn } from "@/lib/utils";

type AuthCardProps = {
  title: string;
  description?: string;
  children: React.ReactNode;
  footer?: React.ReactNode;
  className?: string;
};

export function AuthCard({
  title,
  description,
  children,
  footer,
  className,
}: AuthCardProps) {
  return (
    <div className="flex flex-1 items-center justify-center px-6 py-16">
      <div
        className={cn(
          "w-full max-w-md space-y-6 rounded-xl border bg-card p-8 shadow-sm",
          className,
        )}
      >
        <div className="space-y-2 text-center">
          <Link
            href={routes.home}
            className="text-xs font-medium uppercase tracking-wide text-muted-foreground hover:text-foreground"
          >
            AppCommerce Automation
          </Link>
          <h1 className="text-2xl font-semibold tracking-tight">{title}</h1>
          {description ? (
            <p className="text-sm text-muted-foreground">{description}</p>
          ) : null}
        </div>
        {children}
        {footer ? (
          <div className="text-center text-sm text-muted-foreground">
            {footer}
          </div>
        ) : null}
      </div>
    </div>
  );
}
