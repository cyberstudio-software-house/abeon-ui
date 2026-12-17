import { beforeAll, describe, expect, it, vi } from "vitest";
import { act, fireEvent, render, screen, waitFor } from "@testing-library/react";
import userEvent from "@testing-library/user-event";

import { Dialog, DialogContent, DialogTitle } from "./dialog";
import { AlertDialog, AlertDialogContent, AlertDialogTitle } from "./alert-dialog";
import { Sheet, SheetContent, SheetTitle } from "./sheet";
import { Toast, ToastClose, ToastProvider, ToastViewport } from "./toast";
import { ChatPanel } from "./chat-panel";
import { FormDrawer } from "./form-drawer";
import { AIGenerateDialog } from "./ai-writing-tools";
import { Alert } from "./alert";
import { reducer } from "../lib/use-toast";

describe("overlay content", () => {
  it.each([
    [
      "dialog",
      <Dialog open>
        <DialogContent>
          <DialogTitle>Okno</DialogTitle>
        </DialogContent>
      </Dialog>,
    ],
    [
      "alertdialog",
      <AlertDialog open>
        <AlertDialogContent>
          <AlertDialogTitle>Okno</AlertDialogTitle>
        </AlertDialogContent>
      </AlertDialog>,
    ],
    [
      "dialog",
      <Sheet open>
        <SheetContent side="bottom">
          <SheetTitle>Okno</SheetTitle>
        </SheetContent>
      </Sheet>,
    ],
  ])("scrolls inside a %s instead of overflowing the viewport", (role, ui) => {
    render(ui);
    const content = screen.getByRole(role, { name: "Okno" });
    expect(content).toHaveClass("overflow-y-auto", "overscroll-contain");
    expect(content.className).toMatch(/max-h-/);
  });

  it("gives the dialog close button a 24px hit area and a Polish name", () => {
    render(
      <Dialog open>
        <DialogContent>
          <DialogTitle>Okno</DialogTitle>
        </DialogContent>
      </Dialog>,
    );
    expect(screen.getByRole("button", { name: "Zamknij" })).toHaveClass("h-6", "w-6");
  });
});

describe("toast", () => {
  it("names the close button and labels the viewport in Polish", () => {
    render(
      <ToastProvider>
        <Toast open>
          <ToastClose />
        </Toast>
        <ToastViewport />
      </ToastProvider>,
    );
    expect(screen.getByRole("button", { name: "Zamknij" })).toBeInTheDocument();
    expect(screen.getByRole("region", { name: /^Powiadomienia/ })).toBeInTheDocument();
  });

  it("keeps up to three toasts", () => {
    let state = { toasts: [] as never[] } as Parameters<typeof reducer>[0];
    for (const id of ["1", "2", "3", "4"]) {
      state = reducer(state, { type: "ADD_TOAST", toast: { id, open: true } });
    }
    expect(state.toasts.map((t) => t.id)).toEqual(["4", "3", "2"]);
  });
});

describe("ChatPanel", () => {
  beforeAll(() => {
    Element.prototype.scrollTo = vi.fn();
  });

  const messages = [
    { id: "1", role: "user" as const, content: "Cześć" },
    { id: "2", role: "assistant" as const, content: "Dzień dobry" },
  ];

  it("announces messages through a polite log with the sender named", () => {
    render(<ChatPanel messages={messages} onSend={() => {}} />);
    const log = screen.getByRole("log");
    expect(log).toHaveAttribute("aria-live", "polite");
    expect(log).toHaveTextContent("Ty: Cześć");
    expect(log).toHaveTextContent("Asystent: Dzień dobry");
  });

  it("keeps the textarea focusable while generating and does not send", () => {
    const onSend = vi.fn();
    render(<ChatPanel messages={messages} onSend={onSend} isGenerating />);
    const textarea = screen.getByRole("textbox", { name: "Wiadomość do asystenta" });
    expect(textarea).not.toBeDisabled();
    expect(textarea).toHaveAttribute("aria-disabled", "true");
    fireEvent.change(textarea, { target: { value: "Jeszcze" } });
    fireEvent.keyDown(textarea, { key: "Enter" });
    expect(onSend).not.toHaveBeenCalled();
  });
});

describe("FormDrawer", () => {
  it("submits on Enter", async () => {
    const onSubmit = vi.fn();
    const onOpenChange = vi.fn();
    render(
      <FormDrawer open onOpenChange={onOpenChange} title="Edycja" onSubmit={onSubmit}>
        <input aria-label="Nazwa" />
      </FormDrawer>,
    );
    await userEvent.type(screen.getByLabelText("Nazwa"), "Abc{Enter}");
    expect(onSubmit).toHaveBeenCalledTimes(1);
    expect(onOpenChange).toHaveBeenCalledWith(false);
  });

  it("shows the error and stays open when the submit rejects", async () => {
    const onOpenChange = vi.fn();
    const onError = vi.fn();
    const failure = new Error("boom");
    render(
      <FormDrawer
        open
        onOpenChange={onOpenChange}
        title="Edycja"
        onSubmit={() => Promise.reject(failure)}
        onError={onError}
      >
        <input aria-label="Nazwa" />
      </FormDrawer>,
    );
    fireEvent.click(screen.getByRole("button", { name: "Zapisz" }));
    expect(await screen.findByRole("alert")).toHaveTextContent("Nie zapisano zmian");
    expect(onError).toHaveBeenCalledWith(failure);
    expect(onOpenChange).not.toHaveBeenCalledWith(false);
    expect(screen.getByRole("button", { name: "Zapisz" })).not.toBeDisabled();
  });

  it("asks before discarding typed input", async () => {
    const onOpenChange = vi.fn();
    render(
      <FormDrawer open onOpenChange={onOpenChange} title="Edycja" onSubmit={() => {}}>
        <input aria-label="Nazwa" />
      </FormDrawer>,
    );
    await userEvent.type(screen.getByLabelText("Nazwa"), "Abc");
    fireEvent.click(screen.getByRole("button", { name: "Anuluj" }));
    expect(onOpenChange).not.toHaveBeenCalled();
    fireEvent.click(await screen.findByRole("button", { name: "Odrzuć zmiany" }));
    await waitFor(() => expect(onOpenChange).toHaveBeenCalledWith(false));
  });
});

describe("AIGenerateDialog", () => {
  const baseProps = {
    tones: { neutral: "Neutralny" },
    lengths: { short: "Krótki" },
    languages: { pl: "Polski" },
    defaultTone: "neutral" as const,
    defaultLength: "short" as const,
    defaultLanguage: "pl",
  };

  it("does not complete a generation after the dialog was closed", async () => {
    let finish: (value: { content: string }) => void = () => {};
    let signal: AbortSignal | undefined;
    const onComplete = vi.fn();
    const onOpenChange = vi.fn();
    const { rerender } = render(
      <AIGenerateDialog
        {...baseProps}
        open
        onOpenChange={onOpenChange}
        onProposeOutline={async () => [{ id: "a", heading: "Wstęp", bullets: [] }]}
        onGenerate={(_input, _progress, abortSignal) => {
          signal = abortSignal;
          return new Promise((resolve) => {
            finish = resolve;
          });
        }}
        onComplete={onComplete}
      />,
    );

    fireEvent.change(screen.getByLabelText("O czym ma być artykuł?"), { target: { value: "Temat" } });
    fireEvent.click(screen.getByRole("button", { name: /Zaproponuj plan/ }));
    fireEvent.click(await screen.findByRole("button", { name: /Wygeneruj artykuł/ }));
    await waitFor(() => expect(signal).toBeDefined());

    fireEvent.click(screen.getByRole("button", { name: "Zamknij" }));
    expect(onOpenChange).toHaveBeenCalledWith(false);
    expect(signal?.aborted).toBe(true);
    rerender(
      <AIGenerateDialog
        {...baseProps}
        open={false}
        onOpenChange={onOpenChange}
        onProposeOutline={async () => []}
        onGenerate={() => new Promise(() => {})}
        onComplete={onComplete}
      />,
    );

    await act(async () => finish({ content: "Treść" }));
    expect(onComplete).not.toHaveBeenCalled();
  });

  it("shows an error when proposing the outline fails", async () => {
    render(
      <AIGenerateDialog
        {...baseProps}
        open
        onOpenChange={() => {}}
        onProposeOutline={() => Promise.reject(new Error("down"))}
        onGenerate={() => new Promise(() => {})}
        onComplete={() => {}}
      />,
    );
    fireEvent.change(screen.getByLabelText("O czym ma być artykuł?"), { target: { value: "Temat" } });
    fireEvent.click(screen.getByRole("button", { name: /Zaproponuj plan/ }));
    expect(await screen.findByRole("alert")).toHaveTextContent("Nie udało się przygotować planu");
  });
});

describe("Alert", () => {
  it("interrupts only for errors", () => {
    render(
      <>
        <Alert variant="destructive">Błąd</Alert>
        <Alert variant="danger">Uwaga</Alert>
        <Alert variant="info">Informacja</Alert>
        <Alert>Zwykły</Alert>
      </>,
    );
    expect(screen.getAllByRole("alert").map((el) => el.textContent)).toEqual(["Błąd", "Uwaga"]);
    expect(screen.getAllByRole("status").map((el) => el.textContent)).toEqual(["Informacja", "Zwykły"]);
  });
});
