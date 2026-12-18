import { describe, expect, it, vi } from "vitest";
import { fireEvent, render, screen } from "@testing-library/react";
import { AppSwitcher } from "./app-switcher";

describe("AppSwitcher", () => {
  it("says so when there is no other application", () => {
    render(<AppSwitcher apps={[]} currentAppId="" />);
    fireEvent.click(screen.getByRole("button", { name: "Przełącz aplikację" }));

    expect(screen.getByText("Nie masz dostępu do żadnej innej aplikacji.")).toBeInTheDocument();
  });

  it("shows the load error with a retry", () => {
    const onRetry = vi.fn();
    render(<AppSwitcher apps={[]} currentAppId="" error="Nie udało się pobrać listy aplikacji." onRetry={onRetry} />);
    fireEvent.click(screen.getByRole("button", { name: "Przełącz aplikację" }));
    fireEvent.click(screen.getByRole("button", { name: "Spróbuj ponownie" }));

    expect(screen.getByText("Nie udało się pobrać listy aplikacji.")).toBeInTheDocument();
    expect(onRetry).toHaveBeenCalledOnce();
  });
});
