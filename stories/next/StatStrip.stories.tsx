import * as React from "react";
import type { Meta, StoryObj } from "@storybook/react";
import { Eye, FileText, Inbox, Accessibility } from "lucide-react";
import { StatItem, StatStrip } from "../../src/components/stat-strip";
import { BothThemes } from "./Themes";

const meta: Meta<typeof StatStrip> = {
  title: "Next/StatStrip",
  component: StatStrip,
  parameters: { layout: "padded", ui: "next" },
};
export default meta;
type Story = StoryObj<typeof StatStrip>;

const trend = [12, 14, 13, 17, 16, 19, 21, 20, 24, 23, 27, 29];

function Strip() {
  const [selected, setSelected] = React.useState("views");
  const select = (key: string) => () => setSelected(key);
  return (
    <StatStrip>
      <StatItem label="Wyświetlenia" icon={<Eye />} value="142 380" delta={{ value: 18.4 }} caption="vs poprzednie 30 dni" trend={trend} selected={selected === "views"} onSelect={select("views")} />
      <StatItem label="Zgłoszenia" icon={<Inbox />} value={86} delta={{ value: 12 }} caption="23 konsultacje" trend={trend.slice().reverse()} selected={selected === "forms"} onSelect={select("forms")} />
      <StatItem label="Opublikowane" icon={<FileText />} value={9} delta={{ value: 3, suffix: "" }} caption="w tym 2 z asystentem" selected={selected === "pages"} onSelect={select("pages")} />
      <StatItem label="Dostępność" icon={<Accessibility />} value="96%" delta={{ value: 11, suffix: " alt", tone: "negative" }} caption="obrazów bez opisu" trend={[3, 4, 4, 5, 7, 9, 11]} selected={selected === "a11y"} onSelect={select("a11y")} />
    </StatStrip>
  );
}

export const Default: Story = {
  render: () => (
    <BothThemes>
      <Strip />
    </BothThemes>
  ),
};

export const Static: Story = {
  render: () => (
    <BothThemes>
      <StatStrip>
        <StatItem label="Strony" value={42} />
        <StatItem label="Wpisy" value={18} delta={{ value: 0 }} />
        <StatItem label="Pliki" value="1 204" delta={{ value: -4.5 }} caption="vs poprzedni miesiąc" />
      </StatStrip>
    </BothThemes>
  ),
};
