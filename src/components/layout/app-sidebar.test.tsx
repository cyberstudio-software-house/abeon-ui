import { describe, expect, it, vi } from "vitest";
import { fireEvent, render, screen } from "@testing-library/react";
import React from "react";
import { Home, Users } from "lucide-react";
import { readFileSync } from "node:fs";
import { resolve } from "node:path";

import { AppSidebar } from "./app-sidebar";
import { SidebarProvider } from "../sidebar";

const navGroups = [
  {
    id: "main",
    items: [
      { id: "home", label: "Pulpit", icon: Home, href: "/", badge: 0 },
      { id: "contacts", label: "Kontakty", icon: Users, href: "/contacts", badge: 3 },
    ],
  },
];

function renderSidebar(collapsed: boolean) {
  const onCollapsedChange = vi.fn();
  render(
    <AppSidebar
      navGroups={navGroups}
      collapsed={collapsed}
      onCollapsedChange={onCollapsedChange}
      mobileOpen={false}
      onMobileOpenChange={() => {}}
    />,
  );
  return onCollapsedChange;
}

describe("AppSidebar", () => {
  it("names icon-only links when collapsed", () => {
    renderSidebar(true);

    expect(screen.getByRole("link", { name: "Pulpit" })).toBeInTheDocument();
    expect(screen.getByRole("link", { name: "Kontakty (3)" })).toBeInTheDocument();
  });

  it("does not render a zero badge", () => {
    renderSidebar(false);

    expect(screen.getByRole("link", { name: "Pulpit" })).not.toHaveTextContent("0");
    expect(screen.getByRole("link", { name: /Kontakty/ })).toHaveTextContent("3");
  });

  it("labels the collapse button in Polish with its state", () => {
    const onCollapsedChange = renderSidebar(false);

    const button = screen.getByRole("button", { name: "Zwiń menu" });
    expect(button).toHaveAttribute("aria-expanded", "true");
    fireEvent.click(button);
    expect(onCollapsedChange).toHaveBeenCalledWith(true);
  });
});

describe("SidebarProvider shortcut", () => {
  it("toggles on Ctrl+B, but not while typing in a field", () => {
    const onOpenChange = vi.fn();
    render(
      <SidebarProvider open onOpenChange={onOpenChange}>
        <input aria-label="Pole" />
      </SidebarProvider>,
    );

    fireEvent.keyDown(screen.getByLabelText("Pole"), { key: "b", ctrlKey: true });
    expect(onOpenChange).not.toHaveBeenCalled();

    fireEvent.keyDown(window, { key: "b", ctrlKey: true });
    expect(onOpenChange).toHaveBeenCalledWith(false);
  });
});

describe("tokens.css", () => {
  it("tells the browser which color scheme each theme uses", () => {
    const css = readFileSync(resolve(__dirname, "../../../tokens.css"), "utf8");

    expect(css).toMatch(/:root \{\n {2}color-scheme: light;/);
    expect(css).toMatch(/\.dark \{\n {2}color-scheme: dark;/);
  });
});
