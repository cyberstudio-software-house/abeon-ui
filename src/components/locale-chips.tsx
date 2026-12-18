import * as React from "react";

import { cn } from "../lib/utils";
import { LocaleStatus } from "./publish-status";

export interface LocaleChipsProps extends React.HTMLAttributes<HTMLSpanElement> {
  locales: string[];
  missing?: string[];
}

function LocaleChips({ locales, missing = [], className, ...props }: LocaleChipsProps) {
  return (
    <span className={cn("inline-flex flex-wrap gap-1", className)} {...props}>
      {locales.map((locale) => (
        <LocaleStatus
          key={locale}
          locale={locale}
          state={missing.includes(locale) ? "missing" : "published"}
          descriptions={{ published: "przetłumaczone" }}
        />
      ))}
    </span>
  );
}

export { LocaleChips };
