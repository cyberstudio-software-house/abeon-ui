import { describe, expect, it } from "vitest";
import { render, screen } from "@testing-library/react";
import { Sheet, SheetContent, SheetTitle } from "./sheet";
import { Dialog, DialogContent, DialogTitle } from "./dialog";

describe("close button label", () => {
  it("names the sheet close button in Polish, or as the app asks", () => {
    const { rerender } = render(
      <Sheet open>
        <SheetContent>
          <SheetTitle>Menu</SheetTitle>
        </SheetContent>
      </Sheet>
    );
    expect(screen.getByRole("button", { name: "Zamknij" })).toBeInTheDocument();

    rerender(
      <Sheet open>
        <SheetContent closeLabel="Zamknij menu">
          <SheetTitle>Menu</SheetTitle>
        </SheetContent>
      </Sheet>
    );
    expect(screen.getByRole("button", { name: "Zamknij menu" })).toBeInTheDocument();
  });

  it("names the dialog close button in Polish", () => {
    render(
      <Dialog open>
        <DialogContent>
          <DialogTitle>Okno</DialogTitle>
        </DialogContent>
      </Dialog>
    );
    expect(screen.getByRole("button", { name: "Zamknij" })).toBeInTheDocument();
  });
});
