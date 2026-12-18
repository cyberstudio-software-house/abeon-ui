import type { Meta, StoryObj } from "@storybook/react";
import { useState } from "react";
import { Users, FileText, Settings, Plus, BarChart3 } from "lucide-react";
import {
  CommandPalette,
  type PaletteCommand,
  useCommandPaletteShortcut,
} from "../../src/components/layout/command-palette";
import { Button } from "../../src/components/button";
import { Kbd } from "../../src/components/kbd";
import { PublishStatus } from "../../src/components/publish-status";

const navCommands: PaletteCommand[] = [
  {
    id: "nav.dashboard",
    title: "Otwórz dashboard",
    group: "Nawigacja",
    icon: BarChart3,
    shortcut: "g d",
    run: () => console.log("dashboard"),
    score: 10,
  },
  {
    id: "nav.contacts",
    title: "Kontakty",
    group: "Nawigacja",
    icon: Users,
    keywords: ["clients", "people"],
    run: () => console.log("contacts"),
  },
  {
    id: "nav.pages",
    title: "Strony CMS",
    group: "Nawigacja",
    icon: FileText,
    run: () => console.log("pages"),
  },
  {
    id: "action.new-contact",
    title: "Dodaj kontakt",
    subtitle: "Nowy rekord CRM",
    group: "Akcje",
    icon: Plus,
    run: () => console.log("new contact"),
  },
  {
    id: "nav.settings",
    title: "Ustawienia",
    group: "Konto",
    icon: Settings,
    run: () => console.log("settings"),
  },
];

const meta: Meta<typeof CommandPalette> = {
  title: "Layout/CommandPalette",
  component: CommandPalette,
  parameters: { layout: "centered" },
};
export default meta;
type Story = StoryObj<typeof CommandPalette>;

export const Default: Story = {
  render: () => {
    const [open, setOpen] = useState(false);
    useCommandPaletteShortcut(() => setOpen((p) => !p));

    return (
      <div className="space-y-4 text-foreground">
        <p className="text-body">
          Press <kbd className="rounded border bg-muted px-1.5 py-0.5">Cmd</kbd>{" "}
          + <kbd className="rounded border bg-muted px-1.5 py-0.5">K</kbd> or
          click the button.
        </p>
        <Button onClick={() => setOpen(true)}>Otwórz paletę</Button>
        <CommandPalette
          open={open}
          onOpenChange={setOpen}
          commands={navCommands}
        />
      </div>
    );
  },
};

export const WithAsyncProvider: Story = {
  render: () => {
    const [open, setOpen] = useState(false);
    useCommandPaletteShortcut(() => setOpen((p) => !p));

    const commands: PaletteCommand[] = [
      ...navCommands,
      {
        id: "crm.search",
        title: "Search CRM contacts",
        group: "Search",
        async provider(query) {
          if (query.trim().length < 2) return [];
          await new Promise((r) => setTimeout(r, 100));
          return [
            { id: `crm.contact.1`, title: `Match: ${query} 1`, group: "Search results", run: () => {} },
            { id: `crm.contact.2`, title: `Match: ${query} 2`, group: "Search results", run: () => {} },
          ];
        },
      },
    ];

    return (
      <div className="text-foreground">
        <Button onClick={() => setOpen(true)}>Otwórz paletę</Button>
        <CommandPalette
          open={open}
          onOpenChange={setOpen}
          commands={commands}
          placeholder="Type 2+ chars to trigger provider..."
        />
      </div>
    );
  },
};

export const Empty: Story = {

  render: () => {
    const [open, setOpen] = useState(true);
    return (
      <CommandPalette
        open={open}
        onOpenChange={setOpen}
        commands={[]}
        empty="Brak zarejestrowanych poleceń"
      />
    );
  },
};

export const Next: Story = {
  parameters: { ui: "next" },
  render: () => {
    const [open, setOpen] = useState(true);
    const [scope, setScope] = useState(0);
    const scopes = ["Wszędzie", "Strony", "Akcje"];
    const commands: PaletteCommand[] = [
      ...navCommands,
      {
        id: "cms.search",
        title: "Strony",
        async provider(query) {
          return [
            { id: "page.1", title: "Flebologia", subtitle: "/uslugi/flebologia", group: "Strony", icon: FileText, meta: <PublishStatus status="draft" />, run: () => {} },
            { id: "ask", title: `Zapytaj asystenta o „${query}”`, group: "Akcje", icon: Plus, shortcut: "⌘ J", run: () => {} },
          ];
        },
      },
    ];

    return (
      <div className="text-foreground">
        <Button onClick={() => setOpen(true)}>Otwórz paletę</Button>
        <CommandPalette
          open={open}
          onOpenChange={setOpen}
          commands={commands}
          variant="next"
          defaultQuery="fleb"
          groupOrder={["Strony", "Akcje"]}
          scope={<Kbd>{scopes[scope]}</Kbd>}
          onScopeCycle={() => setScope((s) => (s + 1) % scopes.length)}
          footer={(count) => (
            <>
              <span>
                <Kbd>↑</Kbd> <Kbd>↓</Kbd> wybierz
              </span>
              <span>
                <Kbd>↵</Kbd> otwórz
              </span>
              <span>
                <Kbd>Tab</Kbd> zakres
              </span>
              <span className="ml-auto">{count} wyników</span>
            </>
          )}
        />
      </div>
    );
  },
};
