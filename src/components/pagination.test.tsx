import { describe, expect, it } from "vitest";
import { render, screen } from "@testing-library/react";
import { Pagination, PaginationContent, PaginationItem, PaginationNext, PaginationPrevious } from "./pagination";

describe("Pagination", () => {
  it("speaks Polish, with the visible word inside the accessible name", () => {
    render(
      <Pagination>
        <PaginationContent>
          <PaginationItem>
            <PaginationPrevious href="?page=1" />
          </PaginationItem>
          <PaginationItem>
            <PaginationNext href="?page=3" label="Dalej" aria-label="Dalej" />
          </PaginationItem>
        </PaginationContent>
      </Pagination>
    );

    expect(screen.getByRole("navigation", { name: "Stronicowanie" })).toBeInTheDocument();
    expect(screen.getByRole("link", { name: "Poprzednia strona" })).toHaveTextContent("Poprzednia");
    expect(screen.getByRole("link", { name: "Dalej" })).toHaveTextContent("Dalej");
  });
});
