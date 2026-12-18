import * as React from "react";
import type { Meta, StoryObj } from "@storybook/react";
import { SavedViewTabs } from "../../src/components/saved-view-tabs";
import { BothThemes } from "./Themes";

const meta: Meta<typeof SavedViewTabs> = {
  title: "Next/SavedViewTabs",
  component: SavedViewTabs,
  parameters: { layout: "padded", ui: "next" },
};
export default meta;
type Story = StoryObj<typeof SavedViewTabs>;

const views = [
  { value: "all", label: "Wszystkie", count: 42 },
  { value: "drafts", label: "Szkice", count: 3 },
  { value: "ai", label: "Do sprawdzenia AI", count: 1 },
  { value: "missing-en", label: "Brak EN", count: 9 },
];

function Tabs() {
  const [value, setValue] = React.useState("all");
  return <SavedViewTabs views={views} value={value} onValueChange={setValue} onSave={() => undefined} />;
}

export const Default: Story = {
  render: () => (
    <BothThemes>
      <Tabs />
    </BothThemes>
  ),
};
