import * as React from "react";
import type { Meta, StoryObj } from "@storybook/react";
import { Slider } from "../../src/components/slider";
import { Label } from "../../src/components/label";

const meta: Meta<typeof Slider> = {
  title: "Primitives/Slider",
  component: Slider,
  parameters: { layout: "centered" },
};
export default meta;
type Story = StoryObj<typeof Slider>;

export const Default: Story = {
  parameters: { a11y: { test: "todo" } },
  render: () => (
    <div className="w-80">
      <Slider defaultValue={[50]} max={100} step={1} aria-label="Wartość" />
    </div>
  ),
};

export const WithStep: Story = {
  parameters: { a11y: { test: "todo" } },
  render: () => {
    const [value, setValue] = React.useState([15]);
    return (
      <div className="w-80 space-y-2">
        <div className="flex justify-between text-body">
          <Label>Czas trwania</Label>
          <span className="text-muted-foreground">{value[0]} min</span>
        </div>
        <Slider value={value} onValueChange={setValue} min={5} max={60} step={5} aria-label="Czas trwania" />
      </div>
    );
  },
};

export const Range: Story = {
  render: () => {
    const [value, setValue] = React.useState([20, 80]);
    return (
      <div className="w-80 space-y-2">
        <div className="flex justify-between text-body">
          <Label>Zakres ceny</Label>
          <span className="text-muted-foreground">{value[0]} – {value[1]} PLN</span>
        </div>
        <Slider value={value} onValueChange={setValue} min={0} max={100} step={1} thumbLabels={["Cena od", "Cena do"]} />
      </div>
    );
  },
};

export const Disabled: Story = {
  parameters: { a11y: { test: "todo" } },
  render: () => (
    <div className="w-80">
      <Slider defaultValue={[33]} max={100} disabled aria-label="Wartość" />
    </div>
  ),
};
