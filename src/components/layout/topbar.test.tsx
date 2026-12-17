import { describe, expect, it, vi } from "vitest";
import { render, fireEvent } from "@testing-library/react";
import { Files } from "lucide-react";
import { Topbar } from "./topbar";

const apps = [
    { id: "cms", name: "Treści", icon: Files, description: "", url: "/cms" },
    { id: "crm", name: "CRM", icon: Files, description: "", url: "/crm" },
];

const user = { name: "Dev Admin", email: "admin@abeon.dev", initials: "DA" };

const required = {
    user,
    notifications: [],
    unreadCount: 0,
    sidebarCollapsed: false,
    onNotificationRead: () => {},
    onNotificationReadAll: () => {},
    onSignOut: () => {},
};

describe("Topbar", () => {
    it("names the open application on the switcher, not only inside it", () => {
        const { getByLabelText } = render(
            <Topbar apps={apps} currentAppId="cms" {...required} />,
        );

        expect(getByLabelText(/Aplikacja: Treści/)).toHaveTextContent("Treści");
    });

    it("says why the list is empty when fetching it failed", () => {
        const { getByLabelText, getByText } = render(
            <Topbar
                apps={[]}
                currentAppId="cms"
                appsError="Nie udało się pobrać listy aplikacji."
                {...required}
            />,
        );

        fireEvent.click(getByLabelText("Przełącz aplikację"));

        expect(getByText("Nie udało się pobrać listy aplikacji.")).toBeInTheDocument();
    });

    it("offers a retry when notifications failed to load", () => {
        const retry = vi.fn();
        const { getByRole, getByText } = render(
            <Topbar
                apps={[]}
                currentAppId="cms"
                {...required}
                notificationsError="Nie udało się wczytać powiadomień."
                onNotificationsRetry={retry}
            />,
        );

        fireEvent.click(getByRole("button", { name: "Powiadomienia" }));
        fireEvent.click(getByText("Spróbuj ponownie"));

        expect(getByText("Nie udało się wczytać powiadomień.")).toBeInTheDocument();
        expect(retry).toHaveBeenCalled();
    });

    it("hands search to the app when onSearchOpen is given, without its own field", () => {
        const onSearchOpen = vi.fn();
        const { getAllByRole, queryByRole } = render(
            <Topbar apps={apps} currentAppId="cms" {...required} onSearchOpen={onSearchOpen} />,
        );

        fireEvent.click(getAllByRole("button", { name: /Szukaj/ })[0]!);

        expect(onSearchOpen).toHaveBeenCalledTimes(1);
        expect(queryByRole("searchbox")).toBeNull();
    });

    it("labels the built-in search field when no onSearchOpen is given", () => {
        const { getAllByRole, getByRole } = render(<Topbar apps={apps} currentAppId="cms" {...required} />);

        fireEvent.click(getAllByRole("button", { name: /Szukaj/ })[0]!);

        expect(getByRole("searchbox", { name: "Szukaj" })).toBeInTheDocument();
    });
});
