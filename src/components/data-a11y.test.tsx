import { describe, expect, it, vi } from "vitest";
import { fireEvent, render, screen } from "@testing-library/react";
import { Button } from "./button";
import { IconButton } from "./icon-button";
import { TooltipProvider } from "./tooltip";
import { Progress } from "./progress";
import { Slider } from "./slider";
import { DataList, DataListRow } from "./data-list";
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "./table";
import { PaginationBar } from "./pagination-bar";
import { ScrollArea } from "./scroll-area";

describe("Button loading", () => {
  it("stays focusable and busy, and ignores clicks", () => {
    const click = vi.fn();
    const { rerender } = render(<Button onClick={click}>Zapisz</Button>);
    const button = screen.getByRole("button", { name: "Zapisz" });
    button.focus();

    rerender(<Button onClick={click} loading>Zapisz</Button>);
    expect(button).not.toBeDisabled();
    expect(button).toHaveAttribute("aria-disabled", "true");
    expect(button).toHaveAttribute("aria-busy", "true");
    expect(document.activeElement).toBe(button);
    fireEvent.click(button);
    expect(click).not.toHaveBeenCalled();
  });
});

describe("IconButton", () => {
  it("takes its name from the tooltip and keeps it while loading", () => {
    const { rerender } = render(
      <TooltipProvider>
        <IconButton tooltip="Usuń">x</IconButton>
      </TooltipProvider>,
    );
    expect(screen.getByRole("button", { name: "Usuń" })).toBeInTheDocument();

    rerender(
      <TooltipProvider>
        <IconButton tooltip="Usuń" aria-label="Usuń wiersz" loading>
          x
        </IconButton>
      </TooltipProvider>,
    );
    const button = screen.getByRole("button", { name: "Usuń wiersz" });
    expect(button).toHaveAttribute("aria-busy", "true");
    expect(button).not.toBeDisabled();
  });
});

describe("Progress and Slider", () => {
  it("carry accessible names", () => {
    vi.stubGlobal("ResizeObserver", class { observe() {} unobserve() {} disconnect() {} });
    render(
      <>
        <Progress value={40} aria-label="Postęp wysyłki" />
        <Slider defaultValue={[10, 90]} thumbLabels={["Od", "Do"]} />
        <Slider defaultValue={[5]} aria-label="Głośność" />
      </>,
    );
    expect(screen.getByRole("progressbar", { name: "Postęp wysyłki" })).toBeInTheDocument();
    expect(screen.getAllByRole("slider").map((thumb) => thumb.getAttribute("aria-label"))).toEqual(["Od", "Do", "Głośność"]);
    vi.unstubAllGlobals();
  });
});

describe("DataList", () => {
  it("keeps dt and dd as direct children of a div inside dl", () => {
    const { container } = render(
      <DataList>
        <DataListRow label="E-mail">bardzo.dlugi.adres@example.com</DataListRow>
        <DataListRow label="Rola" orientation="horizontal">Administrator</DataListRow>
      </DataList>,
    );
    const groups = container.querySelectorAll("dl > div");
    expect(groups).toHaveLength(2);
    groups.forEach((group) => {
      expect(Array.from(group.children).map((child) => child.tagName)).toEqual(["DT", "DD"]);
      expect(group.querySelector("dd")).toHaveClass("min-w-0", "break-words");
    });
  });
});

describe("Table", () => {
  it("scopes headers to columns and labels a scroll region on request", () => {
    render(
      <Table containerLabel="Faktury">
        <TableHeader>
          <TableRow>
            <TableHead>Numer</TableHead>
          </TableRow>
        </TableHeader>
        <TableBody>
          <TableRow>
            <TableCell>1</TableCell>
          </TableRow>
        </TableBody>
      </Table>,
    );
    expect(screen.getByRole("region", { name: "Faktury" })).toHaveAttribute("tabindex", "0");
    expect(screen.getByRole("columnheader", { name: "Numer" })).toHaveAttribute("scope", "col");
  });
});

describe("PaginationBar", () => {
  it("announces the page and keeps edge buttons focusable", () => {
    const change = vi.fn();
    render(<PaginationBar page={1} pageSize={10} total={30} onPageChange={change} onPageSizeChange={vi.fn()} />);
    expect(screen.getByRole("status")).toHaveTextContent("Strona 1 z 3");
    const prev = screen.getByRole("button", { name: "Poprzednia strona" });
    expect(prev).toHaveAttribute("aria-disabled", "true");
    expect(prev).not.toBeDisabled();
    fireEvent.click(prev);
    expect(change).not.toHaveBeenCalled();
    fireEvent.click(screen.getByRole("button", { name: "Następna strona" }));
    expect(change).toHaveBeenCalledWith(2);
  });
});

describe("ScrollArea", () => {
  it("becomes a focusable labelled region once its content overflows", () => {
    const height = vi.spyOn(HTMLElement.prototype, "scrollHeight", "get").mockReturnValue(200);
    const client = vi.spyOn(HTMLElement.prototype, "clientHeight", "get").mockReturnValue(100);
    render(<ScrollArea label="Lista zdarzeń">treść</ScrollArea>);
    expect(screen.getByRole("region", { name: "Lista zdarzeń" })).toHaveAttribute("tabindex", "0");
    height.mockRestore();
    client.mockRestore();
  });

  it("stays out of the tab order when nothing overflows", () => {
    const { container } = render(<ScrollArea label="Lista zdarzeń">treść</ScrollArea>);
    expect(container.querySelector("[tabindex]")).toBeNull();
  });
});
