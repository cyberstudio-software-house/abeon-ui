import type { Meta, StoryObj } from "@storybook/react";
import { AvatarStack } from "../../src/components/avatar-stack";
import { Badge } from "../../src/components/badge";
import { Button } from "../../src/components/button";
import { Kbd } from "../../src/components/kbd";
import { LocaleChips } from "../../src/components/locale-chips";
import { BothThemes } from "./Themes";

const meta: Meta = {
  title: "Next/Small parts",
  parameters: { layout: "padded", ui: "next" },
};
export default meta;
type Story = StoryObj;

export const Default: Story = {
  render: () => (
    <BothThemes>
      <div className="flex flex-wrap items-center gap-6">
        <LocaleChips locales={["pl", "en", "de"]} missing={["de"]} />
        <span className="flex items-center gap-1 text-caption text-muted-foreground">
          Szukaj <Kbd>⌘K</Kbd> <Kbd>/</Kbd>
        </span>
        <AvatarStack people={[{ name: "Anna Nowak" }, { name: "Marek Kowalski" }, { name: "Paula Wiśniewska" }, { name: "Asystent AI" }, { name: "Jan Zieliński" }]} />
        <span className="flex gap-2">
          <Button>Nowa strona</Button>
          <Button variant="outline">Mapa serwisu</Button>
        </span>
        <span className="flex gap-2">
          <Badge variant="success" dot>Opublikowana</Badge>
          <Badge variant="warning" dot>Zmiany w szkicu</Badge>
          <Badge variant="secondary" dot>Szkic</Badge>
          <Badge variant="danger" dot>Błąd</Badge>
        </span>
      </div>
    </BothThemes>
  ),
};
