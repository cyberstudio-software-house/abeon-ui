import { describe, expect, it, vi } from "vitest";
import { act, fireEvent, render, screen } from "@testing-library/react";

import { OneTimeSecret } from "./one-time-secret";
import { Toaster } from "./toaster";
import { toastError } from "./use-toast";

describe("OneTimeSecret", () => {
  it("copies the value and says so", async () => {
    const writeText = vi.fn().mockResolvedValue(undefined);
    Object.assign(navigator, { clipboard: { writeText } });
    render(<OneTimeSecret value="sk_live_123" hint="Wklej go do konfiguracji." />);

    expect(screen.getByText("Skopiuj teraz, później go nie zobaczysz")).toBeTruthy();
    await act(async () => fireEvent.click(screen.getByRole("button", { name: "Kopiuj" })));

    expect(writeText).toHaveBeenCalledWith("sk_live_123");
    expect(screen.getByRole("button", { name: "Skopiowano" })).toBeTruthy();
  });

  it("selects the value when the clipboard is refused", async () => {
    Object.assign(navigator, { clipboard: { writeText: vi.fn().mockRejectedValue(new Error("denied")) } });
    render(<OneTimeSecret value="whsec_456" />);

    await act(async () => fireEvent.click(screen.getByRole("button", { name: "Kopiuj" })));

    expect(window.getSelection()?.toString()).toBe("whsec_456");
  });
});

describe("toastError", () => {
  it("renders an error toast apart from a neutral one", () => {
    render(<Toaster />);
    act(() => {
      toastError("Nie zapisano strony", "Spróbuj ponownie.");
    });

    const title = screen.getByText("Nie zapisano strony");
    expect(title.closest("li")?.className).toContain("bg-danger-muted");
  });
});
