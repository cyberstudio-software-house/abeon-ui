import * as React from "react";
import type { Preview } from "@storybook/react";
import { withThemeByClassName } from "@storybook/addon-themes";
import { TooltipProvider } from "../src/components/tooltip";
import "@fontsource-variable/source-sans-3";
import "@fontsource-variable/outfit";
import "../tokens.css";
import "../src/storybook.css";

document.documentElement.lang = "pl";

const preview: Preview = {
  decorators: [
    withThemeByClassName({
      themes: { light: "", dark: "dark" },
      defaultTheme: "light",
    }),
    (Story) =>
      React.createElement(
        TooltipProvider,
        { delayDuration: 0 },
        React.createElement(Story),
      ),
  ],
  parameters: {
    layout: "centered",
    a11y: { test: "error" },
  },
};

export default preview;
