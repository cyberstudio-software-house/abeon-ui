import { describe, expect, it } from "vitest";
import { render, screen } from "@testing-library/react";
import React from "react";
import { Checkbox } from "./checkbox";

describe("Checkbox", () => {
  it("shows a dash, not a check, when indeterminate", () => {
    render(<Checkbox checked="indeterminate" aria-label="Wszystkie" />);

    const box = screen.getByRole("checkbox", { name: "Wszystkie" });
    expect(box).toHaveAttribute("aria-checked", "mixed");
    expect(box.querySelector(".lucide-minus")?.getAttribute("class")).toContain("group-data-[state=indeterminate]:block");
    expect(box.querySelector(".lucide-check")?.getAttribute("class")).toContain("group-data-[state=indeterminate]:hidden");
  });
});
