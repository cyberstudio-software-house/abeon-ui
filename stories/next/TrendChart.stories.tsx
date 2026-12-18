import type { Meta, StoryObj } from "@storybook/react";
import { TrendChart, type TrendPoint } from "../../src/components/trend-chart";
import { BothThemes } from "./Themes";

const meta: Meta<typeof TrendChart> = {
  title: "Next/TrendChart",
  component: TrendChart,
  parameters: { layout: "padded", ui: "next" },
};
export default meta;
type Story = StoryObj<typeof TrendChart>;

const data: TrendPoint[] = Array.from({ length: 30 }, (_, index) => {
  const day = index + 17;
  const label = day <= 30 ? `${day} lis` : `${day - 30} gru`;
  const value = Math.round(2600 + index * 110 + Math.sin(index / 1.7) * 260);
  return {
    label,
    value,
    previous: Math.round(2300 + index * 75 + Math.cos(index / 2) * 180),
    annotation: label === "8 gru" ? "Kampania „Żylaki zimą”" : undefined,
  };
});

export const Default: Story = {
  render: () => (
    <BothThemes>
      <TrendChart data={data} summary="Wyświetlenia stron od 17 listopada do 16 grudnia: wzrost z 2,6 do 5,8 tys. dziennie, powyżej poprzedniego okresu." />
    </BothThemes>
  ),
};

export const WithoutPrevious: Story = {
  render: () => (
    <BothThemes>
      <TrendChart
        height={200}
        data={data.map(({ label, value }) => ({ label, value }))}
        summary="Zgłoszenia dziennie w ostatnich 30 dniach."
      />
    </BothThemes>
  ),
};
