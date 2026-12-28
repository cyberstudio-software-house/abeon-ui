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

describe("AppSwitcher disabled apps", () => {
  it("shows an app that is not ready without a link", () => {
    const Icon = () => null;
    render(
      <AppSwitcher
        apps={[{ id: "crm", name: "CRM", icon: Icon as never, description: "W przygotowaniu", url: "#", disabled: true }]}
        currentAppId=""
        categories={[{ label: "Główne", appIds: ["crm"] }]}
      />
    );
    fireEvent.click(screen.getByRole("button", { name: "Przełącz aplikację" }));

    const tile = screen.getByText("CRM").closest("a")!;
    expect(tile).not.toHaveAttribute("href");
    expect(tile).toHaveAttribute("aria-disabled", "true");
    expect(screen.getByText("W przygotowaniu")).toBeInTheDocument();
  });
});

describe("AppSwitcher grouping and errors", () => {
  const Icon = () => null;
  const app = (id: string, name: string) => ({ id, name, icon: Icon as never, description: "", url: `/${id}` });

  it("puts apps outside every category under Pozostałe", () => {
    render(
      <AppSwitcher
        apps={[app("crm", "CRM"), app("faktury", "Faktury")]}
        currentAppId=""
        categories={[{ label: "Główne", appIds: ["crm"] }]}
      />
    );
    fireEvent.click(screen.getByRole("button", { name: "Przełącz aplikację" }));

    expect(screen.getByText("Pozostałe")).toBeInTheDocument();
    expect(screen.getByText("Faktury").closest("a")).toHaveAttribute("href", "/faktury");
  });

  it("shows apps when no categories are given at all", () => {
    render(<AppSwitcher apps={[app("faktury", "Faktury")]} currentAppId="" categories={[]} />);
    fireEvent.click(screen.getByRole("button", { name: "Przełącz aplikację" }));

    expect(screen.getByText("Faktury")).toBeInTheDocument();
  });

  it("keeps the load error visible above cached apps", () => {
    const onRetry = vi.fn();
    render(
      <AppSwitcher
        apps={[app("crm", "CRM")]}
        currentAppId=""
        error="Nie udało się odświeżyć listy aplikacji."
        onRetry={onRetry}
      />
    );
    fireEvent.click(screen.getByRole("button", { name: "Przełącz aplikację" }));
    fireEvent.click(screen.getByRole("button", { name: "Spróbuj ponownie" }));

    expect(screen.getByRole("status")).toHaveTextContent("Nie udało się odświeżyć listy aplikacji.");
    expect(screen.getByText("CRM")).toBeInTheDocument();
    expect(onRetry).toHaveBeenCalledOnce();
  });
});
