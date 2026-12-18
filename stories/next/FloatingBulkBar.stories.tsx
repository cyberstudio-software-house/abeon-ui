import type { Meta, StoryObj } from "@storybook/react";
import { ArrowRight, ArrowUp, Languages, Trash2 } from "lucide-react";
import { Button } from "../../src/components/button";
import { FloatingBulkBar } from "../../src/components/floating-bulk-bar";

const meta: Meta<typeof FloatingBulkBar> = {
  title: "Next/FloatingBulkBar",
  component: FloatingBulkBar,
  parameters: { layout: "fullscreen", ui: "next" },
};
export default meta;
type Story = StoryObj<typeof FloatingBulkBar>;

export const Default: Story = {
  render: () => (
    <div className="h-48 bg-background">
      <FloatingBulkBar count={2} onClear={() => undefined}>
        <Button variant="ghost" size="sm"><ArrowUp aria-hidden />Opublikuj</Button>
        <Button variant="ghost" size="sm"><ArrowRight aria-hidden />Przenieś</Button>
        <Button variant="ghost" size="sm"><Languages aria-hidden />Przetłumacz z AI</Button>
        <Button variant="ghost" size="sm" className="text-danger"><Trash2 aria-hidden />Usuń</Button>
      </FloatingBulkBar>
    </div>
  ),
};

export const Dark: Story = {
  render: Default.render,
  globals: { theme: "dark" },
};
