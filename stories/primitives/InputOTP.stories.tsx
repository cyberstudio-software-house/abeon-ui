import * as React from "react";
import type { Meta, StoryObj } from "@storybook/react";
import {
  InputOTP,
  InputOTPGroup,
  InputOTPSeparator,
  InputOTPSlot,
} from "../../src/components/input-otp";
import { Label } from "../../src/components/label";

const meta: Meta<typeof InputOTP> = {
  title: "Primitives/InputOTP",
  component: InputOTP,
  parameters: { layout: "centered" },
};
export default meta;
type Story = StoryObj<typeof InputOTP>;

export const SixDigit: Story = {
  render: () => {
    const [value, setValue] = React.useState("");
    return (
      <div className="space-y-2">
        <Label htmlFor="otp-six">Kod weryfikacyjny</Label>
        <InputOTP id="otp-six" maxLength={6} value={value} onChange={setValue}>
          <InputOTPGroup>
            <InputOTPSlot index={0} />
            <InputOTPSlot index={1} />
            <InputOTPSlot index={2} />
            <InputOTPSlot index={3} />
            <InputOTPSlot index={4} />
            <InputOTPSlot index={5} />
          </InputOTPGroup>
        </InputOTP>
        <p className="text-caption text-muted-foreground">Wpisany kod: {value || "—"}</p>
      </div>
    );
  },
};

export const WithSeparator: Story = {
  render: () => {
    const [value, setValue] = React.useState("");
    return (
      <div className="space-y-2">
        <Label htmlFor="otp-separator">Kod 6-cyfrowy z separatorem</Label>
        <InputOTP id="otp-separator" maxLength={6} value={value} onChange={setValue}>
          <InputOTPGroup>
            <InputOTPSlot index={0} />
            <InputOTPSlot index={1} />
            <InputOTPSlot index={2} />
          </InputOTPGroup>
          <InputOTPSeparator />
          <InputOTPGroup>
            <InputOTPSlot index={3} />
            <InputOTPSlot index={4} />
            <InputOTPSlot index={5} />
          </InputOTPGroup>
        </InputOTP>
      </div>
    );
  },
};

export const FourDigit: Story = {
  render: () => {
    const [value, setValue] = React.useState("");
    return (
      <InputOTP maxLength={4} aria-label="Kod PIN" value={value} onChange={setValue}>
        <InputOTPGroup>
          <InputOTPSlot index={0} />
          <InputOTPSlot index={1} />
          <InputOTPSlot index={2} />
          <InputOTPSlot index={3} />
        </InputOTPGroup>
      </InputOTP>
    );
  },
};

export const Disabled: Story = {
  render: () => (
    <InputOTP maxLength={6} disabled aria-label="Kod weryfikacyjny">
      <InputOTPGroup>
        {[0, 1, 2, 3, 4, 5].map((i) => (
          <InputOTPSlot key={i} index={i} />
        ))}
      </InputOTPGroup>
    </InputOTP>
  ),
};
