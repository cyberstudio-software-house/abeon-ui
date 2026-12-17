import { describe, expect, it, vi } from "vitest";
import { fireEvent, render, screen } from "@testing-library/react";
import { RowActions } from "./row-actions";
import { Field } from "./field";
import { Input } from "./input";

const wrap = (node: React.ReactNode) => render(<>{node}</>);

describe("RowActions", () => {
  it("renders edit as a neutral text link and keeps the rest behind the menu", async () => {
    const remove = vi.fn();
    wrap(<RowActions edit={{ label: "Edytuj", ariaLabel: "Edytuj „O nas”", link: <a href="/pages/1/edit" /> }} actions={[{ label: "W górę", onClick: vi.fn() }, { label: "Usuń", variant: "danger", onClick: remove }]} />);

    const link = screen.getByRole("link", { name: "Edytuj „O nas”" });
    expect(link).toHaveAttribute("href", "/pages/1/edit");
    expect(link).toHaveTextContent("Edytuj");
    fireEvent.keyDown(screen.getByRole("button", { name: "Więcej akcji" }), { key: "Enter" });
    const items = await screen.findAllByRole("menuitem");
    expect(items.map((item) => item.textContent)).toEqual(["W górę", "Usuń"]);
    expect(link).not.toHaveClass("text-primary");
    fireEvent.click(await screen.findByRole("menuitem", { name: "Usuń" }));

    expect(remove).toHaveBeenCalled();
  });

  it("calls onClick for an edit button without a link and hides the menu without actions", async () => {
    const edit = vi.fn();
    wrap(<RowActions edit={{ label: "Edytuj", onClick: edit }} />);

    fireEvent.click(screen.getByRole("button", { name: "Edytuj" }));
    expect(edit).toHaveBeenCalled();
    expect(screen.queryByRole("button", { name: "Więcej akcji" })).not.toBeInTheDocument();
  });
});

describe("Field", () => {
  it("labels the control and shows the error next to the hint", () => {
    const { rerender } = render(<Field id="slug" label="Adres" hint="Bez polskich znaków"><Input id="slug" compact /></Field>);
    expect(screen.getByLabelText("Adres")).toHaveClass("h-8");
    expect(screen.getByText("Bez polskich znaków")).toBeInTheDocument();

    rerender(<Field id="slug" label="Adres" hint="Bez polskich znaków" error="Zajęty"><Input id="slug" compact /></Field>);
    expect(screen.getByText("Zajęty")).toBeInTheDocument();
    expect(screen.getByText("Bez polskich znaków")).toBeInTheDocument();
    expect(screen.getByLabelText("Adres")).toHaveAttribute("aria-describedby", "slug-hint slug-error");
  });

  it("names the menu after the row and tolerates duplicate labels", async () => {
    wrap(<RowActions itemLabel="O nas" actions={[{ label: "Przenieś", onClick: vi.fn() }, { label: "Przenieś", onClick: vi.fn() }]} />);
    fireEvent.keyDown(screen.getByRole("button", { name: "Więcej akcji: O nas" }), { key: "Enter" });
    expect(await screen.findAllByRole("menuitem")).toHaveLength(2);
  });
});
