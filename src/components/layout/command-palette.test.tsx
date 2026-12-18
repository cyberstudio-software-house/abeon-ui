import { beforeAll, describe, expect, it, vi } from "vitest";
import { act, fireEvent, render, screen, waitFor } from "@testing-library/react";
import React from "react";
import { Check } from "lucide-react";

import { CommandPalette, openCommandPalette, useCommandPaletteShortcut, type PaletteCommand } from "./command-palette";

beforeAll(() => {
  globalThis.ResizeObserver ??= class {
    observe() {}
    unobserve() {}
    disconnect() {}
  };
  Element.prototype.scrollIntoView ??= () => {};
});

function renderPalette(commands: PaletteCommand[]) {
  return render(<CommandPalette open onOpenChange={() => {}} commands={commands} />);
}

function iconOf(title: string): Element | null {
  return screen.getByRole("option", { name: title }).querySelector("svg");
}

describe("CommandPalette icons", () => {
  it("renders a forwardRef icon component, which is how every Lucide icon is built", () => {
    expect(typeof Check).toBe("object");

    renderPalette([{ id: "pin.home", title: "Home", icon: Check, run: () => {} }]);

    expect(iconOf("Home")).not.toBeNull();
  });

  it("renders a plain function component", () => {
    const Dot = ({ className }: { className?: string }) => <svg className={className} />;

    renderPalette([{ id: "nav.dot", title: "Dot", icon: Dot, run: () => {} }]);

    expect(iconOf("Dot")).not.toBeNull();
  });

  it("renders no icon for a name or for none at all", () => {
    renderPalette([
      { id: "a", title: "Named", icon: "Check", run: () => {} },
      { id: "b", title: "Bare", icon: null, run: () => {} },
    ]);

    expect(iconOf("Named")).toBeNull();
    expect(iconOf("Bare")).toBeNull();
  });
});

describe("CommandPalette states", () => {
  it("says it is searching, not that nothing was found, while a provider fetches", async () => {
    let resolve: (value: PaletteCommand[]) => void = () => {};
    const provider = vi.fn(() => new Promise<PaletteCommand[]>((r) => (resolve = r)));
    render(
      <CommandPalette open onOpenChange={() => {}} commands={[{ id: "p", title: "Treści", provider }]} defaultQuery="kon" />,
    );

    expect(await screen.findByText("Szukam…")).toBeInTheDocument();
    expect(screen.queryByText("Brak wyników")).toBeNull();
    expect(screen.queryByRole("listbox")).toBeNull();

    await waitFor(() => expect(provider).toHaveBeenCalled());
    await act(async () => resolve([]));
    expect(await screen.findByText("Brak wyników")).toBeInTheDocument();
  });

  it("hides the empty listbox, so it never lacks options", () => {
    render(<CommandPalette open onOpenChange={() => {}} commands={[]} />);

    expect(screen.queryByRole("listbox")).toBeNull();
    expect(screen.getByRole("status")).toHaveTextContent("Brak wyników");
  });

  it("keeps commands with the same title apart", () => {
    renderPalette([
      { id: "crm.settings", title: "Ustawienia", run: () => {} },
      { id: "cms.settings", title: "Ustawienia", run: () => {} },
    ]);

    const values = screen.getAllByRole("option").map((option) => option.getAttribute("data-value"));
    expect(new Set(values).size).toBe(2);
  });
});

describe("CommandPalette next variant", () => {
  const commands: PaletteCommand[] = [
    { id: "nav.home", title: "Pulpit", group: "Nawigacja", run: () => {} },
    { id: "new.page", title: "Nowa strona", group: "Akcje", shortcut: "N", run: () => {} },
    { id: "page.1", title: "Flebologia", subtitle: "/uslugi/flebologia", group: "Strony", meta: "Szkic", run: () => {} },
  ];

  it("orders groups, bolds the match, shows meta, keys and the count", () => {
    render(
      <CommandPalette
        open
        onOpenChange={() => {}}
        commands={commands}
        variant="next"
        groupOrder={["Strony", "Akcje"]}
        defaultQuery="fleb"
        footer={(count) => `${count} wyników`}
      />,
    );

    const [option] = screen.getAllByRole("option");
    expect(option.querySelector("mark")).toHaveTextContent("Fleb");
    expect(option).toHaveTextContent("/uslugi/flebologia");
    expect(option).toHaveTextContent("Szkic");
    expect(screen.getByText("1 wyników")).toBeInTheDocument();
  });

  it("puts listed groups first and keeps the rest in order", () => {
    render(<CommandPalette open onOpenChange={() => {}} commands={commands} variant="next" groupOrder={["Strony", "Akcje"]} />);

    const headings = Array.from(document.querySelectorAll("[cmdk-group-heading]")).map((h) => h.textContent);
    expect(headings).toEqual(["Strony", "Akcje", "Nawigacja"]);
    expect(screen.getByRole("option", { name: /Nowa strona/ }).querySelector("kbd")).toHaveTextContent("N");
  });

  it("shows the scope hint and hands Tab to the scope switch", () => {
    const cycle = vi.fn();
    render(<CommandPalette open onOpenChange={() => {}} commands={commands} scope="Wszędzie" onScopeCycle={cycle} />);

    expect(screen.getByText("Wszędzie")).toBeInTheDocument();
    fireEvent.keyDown(screen.getByRole("combobox"), { key: "Tab" });
    expect(cycle).toHaveBeenCalledTimes(1);
  });
});

describe("useCommandPaletteShortcut", () => {
  function Probe({ toggle }: { toggle: () => void }) {
    useCommandPaletteShortcut(toggle);
    return <input aria-label="Pole" />;
  }

  it("toggles on Ctrl+K and on the open event, but not inside a text field", () => {
    const toggle = vi.fn();
    render(<Probe toggle={toggle} />);

    fireEvent.keyDown(window, { key: "k", ctrlKey: true });
    expect(toggle).toHaveBeenCalledTimes(1);

    fireEvent.keyDown(screen.getByLabelText("Pole"), { key: "k", ctrlKey: true });
    expect(toggle).toHaveBeenCalledTimes(1);

    act(() => openCommandPalette());
    expect(toggle).toHaveBeenCalledTimes(2);
  });
});
