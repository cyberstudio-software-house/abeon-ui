import { describe, expect, it, vi } from "vitest";
import { act, fireEvent, render, screen } from "@testing-library/react";
import { LocaleStatus, PublishStatus } from "./publish-status";
import { FilterBar, resultsLabel } from "./filter-bar";
import { SaveBar, SavedIndicator } from "./save-bar";
import { SplitButton } from "./split-button";
import { LocaleSwitch } from "./locale-switch";
import { Chip } from "./chip";

describe("PublishStatus", () => {
  it("shows a dot and a label, with a wash only for changes waiting in the draft", () => {
    const { rerender } = render(<PublishStatus status="published" labels={{ published: "opublikowana" }} />);
    expect(screen.getByText("opublikowana")).not.toHaveClass("bg-warning-muted");

    rerender(<PublishStatus status="changed" />);
    expect(screen.getByText("zmiany w szkicu")).toHaveClass("bg-warning-muted");
  });
});

describe("LocaleStatus", () => {
  it("names the language and its state for assistive technology", () => {
    render(<LocaleStatus locale="en" state="missing" />);
    expect(screen.getByRole("img", { name: "EN: brak tłumaczenia" })).toHaveClass("border-dashed");
  });

  it("is a link when it leads somewhere", () => {
    render(<LocaleStatus locale="pl" state="published" href="/pages/2/edit" />);
    expect(screen.getByRole("link", { name: "PL: opublikowane" })).toHaveAttribute("href", "/pages/2/edit");
  });
});

describe("resultsLabel", () => {
  it("uses Polish plural forms", () => {
    expect([1, 2, 5, 12, 22, 25, 104].map(resultsLabel)).toEqual(["1 wynik", "2 wyniki", "5 wyników", "12 wyników", "22 wyniki", "25 wyników", "104 wyniki"]);
    expect([1014, 10_140].map((n) => resultsLabel(n).replace(/\s/g, " "))).toEqual(["1014 wyników", "10 140 wyników"]);
  });
});

describe("FilterBar", () => {
  it("passes the search text and announces the count", () => {
    const change = vi.fn();
    render(<FilterBar search={{ value: "", onChange: change, placeholder: "Szukaj stron" }} count={3} />);
    fireEvent.change(screen.getByRole("searchbox", { name: "Szukaj stron" }), { target: { value: "kontakt" } });
    expect(change).toHaveBeenCalledWith("kontakt");
    expect(screen.getByText("3 wyniki")).toBeInTheDocument();
  });
});

describe("SaveBar", () => {
  it("reserves scroll padding while it is open", () => {
    const { rerender } = render(<SaveBar dirty onSave={() => {}} />);
    expect(document.documentElement.style.getPropertyValue("--app-shell-scroll-padding-bottom")).not.toBe("");
    rerender(<SaveBar dirty={false} onSave={() => {}} />);
    expect(document.documentElement.style.getPropertyValue("--app-shell-scroll-padding-bottom")).toBe("");
  });

  it("is hidden from everyone until there is something to save", () => {
    const save = vi.fn();
    const { rerender } = render(<SaveBar dirty={false} onSave={save} />);
    expect(screen.queryByRole("button", { name: "Zapisz" })).not.toBeInTheDocument();

    rerender(<SaveBar dirty onSave={save} onDiscard={vi.fn()} />);
    expect(screen.getByRole("status")).toHaveTextContent("Niezapisane zmiany");
    fireEvent.click(screen.getByRole("button", { name: "Zapisz" }));
    expect(save).toHaveBeenCalled();
  });

  it("keeps focus on the bar's status after saving instead of dropping it", () => {
    const { rerender } = render(<SaveBar dirty onSave={vi.fn()} />);
    const button = screen.getByRole("button", { name: "Zapisz" });
    button.focus();
    fireEvent.click(button);

    rerender(<SaveBar dirty saving onSave={vi.fn()} />);
    expect(document.activeElement).toBe(button);
    expect(button).toHaveAttribute("aria-busy", "true");

    rerender(<SaveBar dirty={false} onSave={vi.fn()} />);
    const status = screen.getByRole("status");
    expect(document.activeElement).toBe(status);
    expect(status).toHaveTextContent("Zmiany zapisane");
  });
});

describe("SavedIndicator", () => {
  it("says saved for a moment after each save", () => {
    vi.useFakeTimers();
    const { rerender } = render(<SavedIndicator savedAt={null} />);
    expect(screen.queryByText("Zapisano")).not.toBeInTheDocument();

    rerender(<SavedIndicator savedAt={1000} />);
    expect(screen.getByText("Zapisano")).toBeInTheDocument();
    act(() => vi.advanceTimersByTime(1600));
    expect(screen.queryByText("Zapisano")).not.toBeInTheDocument();
    vi.useRealTimers();
  });
});

describe("SplitButton", () => {
  it("runs the main action and offers the rest in a menu", async () => {
    const publish = vi.fn();
    const unpublish = vi.fn();
    render(<SplitButton onClick={publish} menuLabel="Więcej opcji publikacji" actions={[{ label: "Wycofaj z publikacji", variant: "danger", onSelect: unpublish }]}>Opublikuj PL</SplitButton>);
    fireEvent.click(screen.getByRole("button", { name: "Opublikuj PL" }));
    expect(publish).toHaveBeenCalled();

    fireEvent.keyDown(screen.getByRole("button", { name: "Więcej opcji publikacji" }), { key: "Enter" });
    fireEvent.click(await screen.findByRole("menuitem", { name: "Wycofaj z publikacji" }));
    expect(unpublish).toHaveBeenCalled();
  });
});

describe("SplitButton when the main action is unavailable", () => {
  it("keeps the menu usable, so a rare action like unpublishing still works", async () => {
    const unpublish = vi.fn();
    render(<SplitButton disabled onClick={vi.fn()} menuLabel="Więcej opcji publikacji" actions={[{ label: "Wycofaj z publikacji", onSelect: unpublish }]}>Opublikuj PL</SplitButton>);
    expect(screen.getByRole("button", { name: "Opublikuj PL" })).toBeDisabled();

    fireEvent.keyDown(screen.getByRole("button", { name: "Więcej opcji publikacji" }), { key: "Enter" });
    fireEvent.click(await screen.findByRole("menuitem", { name: "Wycofaj z publikacji" }));
    expect(unpublish).toHaveBeenCalled();
  });
});

describe("Chip", () => {
  it("names its remove button", () => {
    const remove = vi.fn();
    render(<Chip onRemove={remove}>Bez wersji EN</Chip>);
    fireEvent.click(screen.getByRole("button", { name: "Usuń filtr: Bez wersji EN" }));
    expect(remove).toHaveBeenCalled();
  });
});

describe("LocaleSwitch", () => {
  it("renders nothing for one language and a segmented switch for a few", () => {
    const { container, rerender } = render(<LocaleSwitch locales={["pl"]} value="pl" onValueChange={vi.fn()} />);
    expect(container).toBeEmptyDOMElement();

    const change = vi.fn();
    rerender(<LocaleSwitch locales={["pl", "en"]} value="pl" onValueChange={change} />);
    fireEvent.click(screen.getByRole("radio", { name: "en" }));
    expect(change).toHaveBeenCalledWith("en");
  });
});
