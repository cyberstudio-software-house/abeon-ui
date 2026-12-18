import * as React from "react";
import type { Meta, StoryObj } from "@storybook/react";
import { FilterChip } from "../../src/components/filter-chip";
import { BothThemes } from "./Themes";

const meta: Meta<typeof FilterChip> = {
  title: "Next/FilterChip",
  component: FilterChip,
  parameters: { layout: "padded", ui: "next" },
};
export default meta;
type Story = StoryObj<typeof FilterChip>;

const languages = [
  { value: "pl", label: "PL", count: 42 },
  { value: "en", label: "EN", count: 33 },
  { value: "missing", label: "Brak tłumaczenia", count: 9 },
];

function Chips() {
  const [language, setLanguage] = React.useState<string[]>([]);
  const [status, setStatus] = React.useState<string[]>(["published", "changed"]);
  return (
    <div className="flex flex-wrap gap-2">
      <FilterChip
        label="Status"
        valueLabel={status.length ? "nie Szkic" : undefined}
        options={[
          { value: "published", label: "Opublikowana", count: 30 },
          { value: "changed", label: "Zmiany w szkicu", count: 9 },
          { value: "draft", label: "Szkic", count: 3 },
        ]}
        value={status}
        onValueChange={setStatus}
      />
      <FilterChip label="Język" options={languages} value={language} onValueChange={setLanguage} />
      <FilterChip label="Autor" options={[{ value: "an", label: "Anna Nowak" }]} value={[]} onValueChange={() => undefined} />
    </div>
  );
}

export const Default: Story = {
  render: () => (
    <BothThemes>
      <Chips />
    </BothThemes>
  ),
};
