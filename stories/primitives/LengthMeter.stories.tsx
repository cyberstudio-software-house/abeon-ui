import { useState } from "react";
import type { Meta, StoryObj } from "@storybook/react";
import { LengthMeter } from "../../src/components/length-meter";
import { Textarea } from "../../src/components/textarea";

const meta: Meta<typeof LengthMeter> = {
  title: "Primitives/LengthMeter",
  component: LengthMeter,
  parameters: { layout: "centered" },
};
export default meta;
type Story = StoryObj<typeof LengthMeter>;

export const States: Story = {
  render: () => (
    <div className="grid w-80 gap-3">
      <LengthMeter text="" limitPx={580} font="20px Arial" />
      <LengthMeter text="O Veno-Med — centrum medyczne" limitPx={580} font="20px Arial" />
      <LengthMeter text="Kardiolog Veno-Med: EKG, holter, echo serca i próba" limitPx={580} font="20px Arial" />
      <LengthMeter text="Kardiolog Veno-Med: EKG, holter i echo serca, konsultacje bez skierowania" limitPx={580} font="20px Arial" />
    </div>
  ),
};

function SearchResult() {
  const [title, setTitle] = useState("Kardiolog Veno-Med: EKG, holter i echo serca");
  const [description, setDescription] = useState("Konsultacje kardiologiczne dla dorosłych i dzieci, badanie EKG, holter ciśnieniowy i holter EKG, echo serca oraz próba wysiłkowa. Bez skierowania i na NFZ.");
  return (
    <div className="grid w-96 gap-2 font-serp">
      <Textarea variant="inline" aria-label="Tytuł w Google" className="text-xl text-primary" value={title} onChange={(e) => setTitle(e.target.value)} />
      <LengthMeter text={title} limitPx={580} font="20px Arial" />
      <Textarea variant="inline" aria-label="Opis w Google" className="text-body text-muted-foreground" value={description} onChange={(e) => setDescription(e.target.value)} />
      <LengthMeter text={description} limitPx={920} font="14px Arial" />
    </div>
  );
}

export const WithInlineTextarea: Story = { render: () => <SearchResult /> };
