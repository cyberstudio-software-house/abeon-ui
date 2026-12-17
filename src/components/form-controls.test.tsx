import * as React from "react";
import { beforeAll, describe, expect, it, vi } from "vitest";
import { render, screen, waitFor } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { useForm } from "react-hook-form";

import { Calendar } from "./calendar";
import { Combobox } from "./combobox";
import { DatePicker } from "./date-picker";
import { DateRangePicker } from "./date-range-picker";
import { DateTimePicker } from "./date-time-picker";
import { Field } from "./field";
import { Form, FormControl, FormField, FormItem, FormLabel, FormMessage } from "./form";
import { Input } from "./input";
import { MultiSelect } from "./multi-select";
import { TimePicker } from "./time-picker";

beforeAll(() => {
  globalThis.ResizeObserver ??= class {
    observe() {}
    unobserve() {}
    disconnect() {}
  } as unknown as typeof ResizeObserver;
  Element.prototype.scrollIntoView ??= vi.fn();
  Element.prototype.hasPointerCapture ??= vi.fn();
});

const options = [
  { value: "crm", label: "CRM" },
  { value: "hr", label: "Kadry" },
  { value: "cms", label: "CMS" },
];

type Control = (field: { value: unknown; onChange: (value: unknown) => void }) => React.ReactElement;

const controls: Record<string, Control> = {
  Combobox: (field) => <Combobox options={options} value={field.value as string} onChange={field.onChange} />,
  MultiSelect: (field) => <MultiSelect options={options} value={(field.value as string[]) ?? []} onChange={field.onChange} />,
  DatePicker: (field) => <DatePicker value={field.value as Date} onChange={field.onChange} />,
  DateRangePicker: (field) => <DateRangePicker onChange={field.onChange} />,
  DateTimePicker: (field) => <DateTimePicker value={field.value as Date} onChange={field.onChange} />,
};

function FormHarness({ control, withError }: { control: Control; withError?: boolean }) {
  const form = useForm<{ field: unknown }>();
  React.useEffect(() => {
    if (withError) form.setError("field", { message: "Pole wymagane" });
  }, [form, withError]);
  return (
    <Form {...form}>
      <FormField
        control={form.control}
        name="field"
        render={({ field }) => (
          <FormItem>
            <FormLabel>Etykieta</FormLabel>
            <FormControl>{control(field)}</FormControl>
            <FormMessage />
          </FormItem>
        )}
      />
    </Form>
  );
}

describe.each(Object.entries(controls))("%s inside FormControl", (_name, control) => {
  it("is reachable through its label", () => {
    render(<FormHarness control={control} />);
    expect(screen.getByLabelText("Etykieta")).toBeInTheDocument();
  });

  it("gets aria-invalid and the message from FormControl", async () => {
    render(<FormHarness control={control} withError />);
    const message = await screen.findByRole("alert");
    expect(message).toHaveTextContent("Pole wymagane");
    const trigger = screen.getByLabelText("Etykieta");
    expect(trigger).toHaveAttribute("aria-invalid", "true");
    expect(trigger.getAttribute("aria-describedby")).toContain(message.id);
  });
});

describe("Field", () => {
  it("labels a picker, keeps the hint next to the error and marks it required", () => {
    render(
      <Field id="start" label="Początek" hint="Data rozpoczęcia" error="Za wcześnie" required>
        <DatePicker id="start" />
      </Field>,
    );
    const trigger = screen.getByLabelText(/Początek/);
    expect(trigger).toHaveAttribute("aria-invalid", "true");
    expect(trigger).toHaveAttribute("aria-required", "true");
    expect(trigger).toHaveAttribute("aria-describedby", "start-hint start-error");
    expect(screen.getByText("Data rozpoczęcia")).toHaveAttribute("id", "start-hint");
    expect(screen.getByRole("alert")).toHaveTextContent("Za wcześnie");
  });
});

describe("MultiSelect", () => {
  it("removes a chip from the keyboard with a button outside the combobox", async () => {
    const onChange = vi.fn();
    render(<MultiSelect options={options} value={["crm", "hr"]} onChange={onChange} />);
    const remove = screen.getByRole("button", { name: "Usuń CRM" });
    expect(screen.getByRole("combobox")).not.toContainElement(remove);
    await userEvent.tab();
    expect(remove).toHaveFocus();
    await userEvent.keyboard("{Enter}");
    expect(onChange).toHaveBeenCalledWith(["hr"]);
  });

  it("removes the last chip on Backspace in an empty search", async () => {
    const onChange = vi.fn();
    render(<MultiSelect options={options} value={["crm", "hr"]} onChange={onChange} />);
    await userEvent.click(screen.getByRole("combobox"));
    await userEvent.type(await screen.findByPlaceholderText("Szukaj…"), "{Backspace}");
    expect(onChange).toHaveBeenCalledWith(["crm"]);
  });

  it("announces selected options and the overflow count", async () => {
    render(<MultiSelect options={options} value={["crm", "hr", "cms"]} maxDisplay={1} onChange={() => {}} />);
    expect(screen.getByText("i 2 więcej")).toBeInTheDocument();
    await userEvent.click(screen.getByRole("combobox"));
    expect(await screen.findByRole("option", { name: /Kadry.*wybrano/ })).toBeInTheDocument();
  });
});

describe("DatePicker", () => {
  it("closes the popover after a day is picked", async () => {
    const onChange = vi.fn();
    render(<DatePicker value={new Date(2026, 6, 15)} onChange={onChange} />);
    await userEvent.click(screen.getByRole("button"));
    await userEvent.click(await screen.findByRole("button", { name: /20 lipca 2026/ }));
    expect(onChange).toHaveBeenCalled();
    await waitFor(() => expect(screen.queryByRole("grid")).not.toBeInTheDocument());
  });
});

describe("DateTimePicker", () => {
  it("labels the time field", async () => {
    render(<DateTimePicker value={new Date(2026, 6, 15, 10, 30)} />);
    await userEvent.click(screen.getByRole("button"));
    expect(await screen.findByLabelText("Godzina")).toHaveValue("10:30");
  });
});

describe("Calendar", () => {
  it("speaks Polish and starts the week on Monday", () => {
    const { container } = render(<Calendar mode="single" defaultMonth={new Date(2026, 6, 15)} />);
    expect(screen.getByText("lipiec 2026")).toBeInTheDocument();
    expect(container.querySelector("th")).toHaveAttribute("aria-label", "poniedziałek");
  });
});

describe("Input", () => {
  it("sets aria-invalid from the error prop", () => {
    render(<Input aria-label="Nazwa" error />);
    expect(screen.getByLabelText("Nazwa")).toHaveAttribute("aria-invalid", "true");
  });

  it("shows and runs the clear button on an uncontrolled input", async () => {
    const onClear = vi.fn();
    render(<Input aria-label="Nazwa" onClear={onClear} />);
    expect(screen.queryByRole("button", { name: "Wyczyść" })).not.toBeInTheDocument();
    await userEvent.type(screen.getByLabelText("Nazwa"), "abc");
    await userEvent.click(screen.getByRole("button", { name: "Wyczyść" }));
    expect(onClear).toHaveBeenCalled();
    expect(screen.getByLabelText("Nazwa")).toHaveValue("");
    expect(screen.queryByRole("button", { name: "Wyczyść" })).not.toBeInTheDocument();
  });
});

describe("TimePicker", () => {
  it("sets aria-invalid from the error prop", () => {
    render(<TimePicker aria-label="Start" error />);
    expect(screen.getByLabelText("Start")).toHaveAttribute("aria-invalid", "true");
  });
});
