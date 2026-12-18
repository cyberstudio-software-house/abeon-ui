import * as React from "react";
import { describe, expect, it, vi } from "vitest";
import { act, fireEvent, render, screen } from "@testing-library/react";
import { Eye } from "lucide-react";
import { StatItem, StatStrip, deltaLabel, sparklinePath } from "./stat-strip";
import { TrendChart } from "./trend-chart";
import { SavedViewTabs } from "./saved-view-tabs";
import { FilterChip } from "./filter-chip";
import { FloatingBulkBar, selectedLabel } from "./floating-bulk-bar";
import { LocaleChips } from "./locale-chips";
import { Kbd } from "./kbd";
import { AvatarStack, initials } from "./avatar-stack";
import { Badge } from "./badge";

describe("StatStrip", () => {
  it("describes the change in words and keeps the number tabular", () => {
    render(
      <StatStrip>
        <StatItem label="Wyświetlenia" icon={<Eye />} value="142 380" delta={{ value: 18.4 }} caption="vs poprzednie 30 dni" trend={[1, 3, 2, 5]} />
        <StatItem label="Dostępność" value="96%" delta={{ value: 11, suffix: " alt", tone: "negative" }} />
      </StatStrip>,
    );
    expect(screen.getAllByRole("listitem")).toHaveLength(2);
    expect(screen.getByText("wzrost o 18,4%")).toHaveClass("sr-only");
    expect(screen.getByText("142 380")).toHaveClass("tabular-nums");
    expect(screen.getByText("wzrost o 11 alt").parentElement).toHaveClass("bg-danger-muted");
  });

  it("is a toggle button when selectable", () => {
    const onSelect = vi.fn();
    render(
      <StatStrip>
        <StatItem label="Zgłoszenia" value={86} selected onSelect={onSelect} />
        <StatItem label="Strony" value={42} onSelect={onSelect} />
      </StatStrip>,
    );
    const [first, second] = screen.getAllByRole("button");
    expect(first).toHaveAttribute("aria-pressed", "true");
    expect(second).toHaveAttribute("aria-pressed", "false");
    fireEvent.click(second);
    expect(onSelect).toHaveBeenCalledTimes(1);
  });

  it("formats deltas and draws sparklines", () => {
    expect(deltaLabel({ value: -3.25 })).toBe("spadek o 3,3%");
    expect(deltaLabel({ value: 0 })).toBe("bez zmian");
    expect(sparklinePath([0, 10], 10, 10)).toBe("M0.0 9.0 L10.0 1.0");
    expect(sparklinePath([5], 10, 10)).toBe("");
  });
});

describe("TrendChart", () => {
  vi.stubGlobal(
    "ResizeObserver",
    class {
      observe() {}
      unobserve() {}
      disconnect() {}
    },
  );

  it("summarises the series for assistive technology and takes focus", () => {
    const rect = vi.spyOn(HTMLElement.prototype, "getBoundingClientRect").mockReturnValue({ width: 640, height: 280, top: 0, left: 0, right: 640, bottom: 280, x: 0, y: 0, toJSON: () => ({}) });
    const { container } = render(
      <TrendChart
        summary="Wyświetlenia rosną z 3 do 6 tys. dziennie"
        data={[
          { label: "1 gru", value: 3000, previous: 2800 },
          { label: "2 gru", value: 4500, previous: 3100, annotation: "Kampania" },
          { label: "3 gru", value: 6000, previous: 3500 },
        ]}
      />,
    );
    const svg = container.querySelector("svg.recharts-surface")!;
    expect(svg).toHaveAttribute("tabindex", "0");
    expect(svg.querySelector("desc")).toHaveTextContent("Wyświetlenia rosną z 3 do 6 tys. dziennie");
    expect(screen.getByText("Poprzedni")).toBeInTheDocument();
    rect.mockRestore();
  });
});

describe("SavedViewTabs", () => {
  it("is controlled, keeps one view on and offers saving", () => {
    const onValueChange = vi.fn();
    const onSave = vi.fn();
    render(
      <SavedViewTabs
        value="all"
        onValueChange={onValueChange}
        onSave={onSave}
        views={[
          { value: "all", label: "Wszystkie", count: 42 },
          { value: "drafts", label: "Szkice", count: 3 },
        ]}
      />,
    );
    const all = screen.getByRole("radio", { name: "Wszystkie 42" });
    expect(all).toHaveAttribute("aria-checked", "true");
    fireEvent.click(all);
    expect(onValueChange).not.toHaveBeenCalled();
    fireEvent.click(screen.getByRole("radio", { name: "Szkice 3" }));
    expect(onValueChange).toHaveBeenCalledWith("drafts");
    fireEvent.click(screen.getByRole("button", { name: "Zapisz widok" }));
    expect(onSave).toHaveBeenCalled();
  });
});

describe("FilterChip", () => {
  const options = [
    { value: "pl", label: "PL", count: 42 },
    { value: "en", label: "EN", count: 33 },
  ];

  it("adds a value from the checklist", async () => {
    const onValueChange = vi.fn();
    render(<FilterChip label="Język" options={options} value={[]} onValueChange={onValueChange} />);
    await act(async () => fireEvent.click(screen.getByRole("button", { name: "Język" })));
    fireEvent.click(screen.getByRole("checkbox", { name: "EN 33" }));
    expect(onValueChange).toHaveBeenCalledWith(["en"]);
  });

  it("shows the active value and removes it", () => {
    const onValueChange = vi.fn();
    render(<FilterChip label="Język" options={options} value={["en"]} onValueChange={onValueChange} />);
    expect(screen.getByRole("button", { name: "Język EN" })).toBeInTheDocument();
    fireEvent.click(screen.getByRole("button", { name: "Usuń filtr: Język" }));
    expect(onValueChange).toHaveBeenCalledWith([]);
  });
});

describe("FloatingBulkBar", () => {
  it("announces the count and hides with nothing selected", () => {
    const onClear = vi.fn();
    const { rerender } = render(
      <FloatingBulkBar count={2} onClear={onClear}>
        <button type="button">Opublikuj</button>
      </FloatingBulkBar>,
    );
    expect(screen.getByRole("status")).toHaveTextContent("2 zaznaczone");
    fireEvent.click(screen.getByRole("button", { name: "Wyczyść zaznaczenie" }));
    expect(onClear).toHaveBeenCalled();
    rerender(<FloatingBulkBar count={0} onClear={onClear} />);
    expect(screen.queryByRole("region")).toBeNull();
  });

  it("uses Polish plural forms", () => {
    expect([1, 2, 5, 12, 22].map(selectedLabel)).toEqual(["1 zaznaczony", "2 zaznaczone", "5 zaznaczonych", "12 zaznaczonych", "22 zaznaczone"]);
  });
});

describe("LocaleChips", () => {
  it("marks missing translations", () => {
    render(<LocaleChips locales={["pl", "en"]} missing={["en"]} />);
    expect(screen.getByRole("img", { name: "EN: brak tłumaczenia" })).toHaveClass("border-dashed");
    expect(screen.getByRole("img", { name: "PL: przetłumaczone" })).not.toHaveClass("border-dashed");
  });
});

describe("Kbd", () => {
  it("renders a keyboard hint", () => {
    render(<Kbd>⌘K</Kbd>);
    expect(screen.getByText("⌘K").tagName).toBe("KBD");
  });
});

describe("AvatarStack", () => {
  it("names everyone and collapses the rest", () => {
    render(<AvatarStack people={[{ name: "Anna Nowak" }, { name: "Marek Kowal" }, { name: "Paula" }]} max={2} />);
    expect(screen.getAllByRole("listitem")).toHaveLength(3);
    expect(screen.getByText("Anna Nowak")).toHaveClass("sr-only");
    expect(screen.getByText("i 1 więcej")).toBeInTheDocument();
    expect([initials("Anna Maria Nowak"), initials("paula")]).toEqual(["AN", "PA"]);
  });
});

describe("Badge dot", () => {
  it("adds a decorative dot only when asked", () => {
    const { container, rerender } = render(<Badge variant="success">Opublikowana</Badge>);
    expect(container.querySelector("[aria-hidden]")).toBeNull();
    rerender(
      <Badge variant="success" dot>
        Opublikowana
      </Badge>,
    );
    expect(container.querySelector("[aria-hidden]")).toHaveClass("bg-current");
  });
});
