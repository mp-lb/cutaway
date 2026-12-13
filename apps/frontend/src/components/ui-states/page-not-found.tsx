import type { ReactNode } from "react";

import { buttonVariants } from "@/components/ui/button";
import { cn } from "@/lib/utils";
import { Dotm404 } from "./dotm-404";

type PageNotFoundProps = {
  title?: ReactNode;
  description?: ReactNode;
  action?: ReactNode;
  homeHref?: string;
  homeLabel?: string;
  className?: string;
};

export const PageNotFound = ({
  title = "Page not found",
  description = "There's nothing at this address.",
  action,
  homeHref = "/",
  homeLabel = "Go home",
  className,
}: PageNotFoundProps) => (
  <main
    className={cn(
      "grid min-h-dvh w-full place-items-center bg-background p-6 text-foreground",
      className,
    )}
  >
    <div className="flex max-w-md flex-col items-center gap-3 text-center">
      <Dotm404 className="mb-5" />
      <h1 className="text-xl font-semibold tracking-tight">{title}</h1>
      <p className="text-sm text-muted-foreground">{description}</p>
      <div className="mt-3">
        {action ?? (
          <a className={buttonVariants()} href={homeHref}>
            {homeLabel}
          </a>
        )}
      </div>
    </div>
  </main>
);
