import * as React from "react";

export function BothThemes({ children }: { children: React.ReactNode }) {
  return (
    <div className="grid gap-4">
      <div className="rounded-xl bg-background p-6 text-foreground">{children}</div>
      <div className="dark rounded-xl bg-background p-6 text-foreground">{children}</div>
    </div>
  );
}
