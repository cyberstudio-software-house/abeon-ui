import { describe, expect, it } from "vitest";
import { fireEvent, render, screen } from "@testing-library/react";

import { LengthMeter, lengthState, polishPlural } from "./length-meter";
import { Textarea } from "./textarea";

describe("polishPlural", () => {
  it("picks znak, znaki or znaków", () => {
    const form = (n: number) => polishPlural(n, "znak", "znaki", "znaków");
    expect([0, 1, 2, 4, 5, 11, 12, 14, 21, 22, 25, 102, 112].map(form)).toEqual([
      "znaków", "znak", "znaki", "znaki", "znaków", "znaków", "znaków", "znaków", "znaków", "znaki", "znaków", "znaki", "znaków",
    ]);
  });
});

describe("lengthState", () => {
  it("is near past the share and over past the limit", () => {
    expect(lengthState(0, 580)).toBe("empty");
    expect(lengthState(300, 580)).toBe("ok");
    expect(lengthState(540, 580)).toBe("near");
    expect(lengthState(600, 580)).toBe("over");
  });
});

describe("LengthMeter", () => {
  it("names the count and the verdict for screen readers", () => {
    render(<LengthMeter text="Kardiolog" limitPx={580} font="20px Arial" />);
    const meter = screen.getByRole("meter");
    expect(meter).toHaveAccessibleName("9 znaków, mieści się");
    expect(meter).toHaveAttribute("data-state", "ok");
  });

  it("warns when the text is wider than the limit and never disables anything", () => {
    render(<LengthMeter text={"a".repeat(200)} limitPx={920} font="14px Arial" />);
    const meter = screen.getByRole("meter");
    expect(meter).toHaveAttribute("data-state", "over");
    expect(meter).toHaveTextContent("200 znaków · może zostać ucięty");
  });

  it("shows only the count for an empty text and takes other labels", () => {
    const { rerender } = render(<LengthMeter text="" limitPx={580} />);
    expect(screen.getByRole("meter")).toHaveTextContent(/^0 znaków$/);
    rerender(<LengthMeter text="ab" limitPx={580} labels={{ count: (n) => `${n} chars`, ok: "fits" }} />);
    expect(screen.getByRole("meter")).toHaveAccessibleName("2 chars, fits");
  });
});

describe("Textarea inline", () => {
  it("has no border until hover or focus and grows with its content", () => {
    render(<Textarea variant="inline" aria-label="Tytuł" defaultValue="Tytuł" className="text-xl" />);
    const field = screen.getByRole("textbox", { name: "Tytuł" });
    expect(field).toHaveClass("border-transparent", "hover:border-input", "focus-visible:ring-2", "text-xl", "resize-none");
    expect(field).toHaveAttribute("rows", "1");
    Object.defineProperty(field, "scrollHeight", { configurable: true, value: 64 });
    fireEvent.input(field, { target: { value: "Dłuższy tytuł\nw dwóch wierszach" } });
    expect(field.style.height).toBe("64px");
  });

  it("keeps the bordered default", () => {
    render(<Textarea aria-label="Notatka" />);
    expect(screen.getByRole("textbox", { name: "Notatka" })).toHaveClass("border-input", "min-h-[80px]");
  });
});
