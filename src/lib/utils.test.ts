import { describe, expect, it } from "vitest";
import { cn } from "./utils";

describe("cn", () => {
  it("keeps a semantic text size next to a text colour", () => {
    expect(cn("text-body font-medium", "text-foreground-secondary")).toBe("text-body font-medium text-foreground-secondary");
    expect(cn("text-caption text-warning-muted-foreground")).toBe("text-caption text-warning-muted-foreground");
    expect(cn("text-2xs", "text-sidebar-muted")).toBe("text-2xs text-sidebar-muted");
  });

  it("still lets a later size win over an earlier one", () => {
    expect(cn("text-body", "text-label")).toBe("text-label");
    expect(cn("text-lead", "text-lg")).toBe("text-lg");
  });
});
