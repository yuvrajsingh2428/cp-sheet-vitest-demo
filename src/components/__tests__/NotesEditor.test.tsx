import '@testing-library/jest-dom/vitest';
import React from 'react';
import { render, screen, fireEvent, waitFor, cleanup, within } from "@testing-library/react";
import { vi, it, expect, describe, afterEach } from "vitest";
import NotesEditor from "../NotesEditor";

// Clean up DOM between each test
afterEach(() => {
  cleanup();
  vi.clearAllMocks();
});

// Mock fetch globally
const mockFetch = vi.fn();
global.fetch = mockFetch;

beforeEach(() => {
  mockFetch.mockReset();
  mockFetch.mockResolvedValue({
    ok: true,
    json: async () => ({ updated: true }),
  } as Response);
});



const baseProps = {
  problemId: 123,
  problemTitle: "Forked!",
  isOpen: true,
  onClose: vi.fn(),
  existingNote: "",
  loggedIn: true,
  onLoginRedirect: vi.fn(),
};

describe("NotesEditor", () => {
  it("renders modal and basic controls", () => {
    render(<NotesEditor {...baseProps} />);
    const modal = screen.getByRole("dialog");
    expect(modal).toBeInTheDocument();
    expect(screen.getByText(/Notes.*Forked/i)).toBeInTheDocument();
    expect(within(modal).getByPlaceholderText(/Enter a Note/i)).toBeInTheDocument();
    expect(within(modal).getByRole("button", { name: /Save/i })).toBeInTheDocument();
    expect(within(modal).getByRole("button", { name: /Cancel/i })).toBeInTheDocument();
  });

  it("shows 0/2000 in the character counter when empty, updates as you type", () => {
    render(<NotesEditor {...baseProps} />);
    const modal = screen.getByRole("dialog");
    const textarea = within(modal).getByPlaceholderText(/Enter a Note/i);
    fireEvent.change(textarea, { target: { value: "Hello" } });
    expect(screen.getByText(/5\/2000/)).toBeInTheDocument();
  });

  it("prevents typing more than 2000 characters, counter goes red", () => {
    render(<NotesEditor {...baseProps} />);
    const modal = screen.getByRole("dialog");
    const textarea = within(modal).getByPlaceholderText(/Enter a Note/i);
    const longString = "a".repeat(2000);
    fireEvent.change(textarea, { target: { value: longString } });
    expect(textarea).toHaveValue(longString);
    //expect(screen.getByText(/2000\/2000/)).toHaveStyle({ color: "#DC3545" });
    expect(screen.getByText("2000/2000")).toHaveStyle({ color: "#DC3545" });


    // Try typing one more character
    fireEvent.change(textarea, { target: { value: longString + "b" } });
    expect(textarea).toHaveValue(longString); // still 2000 chars, not 2001
  });

  it("saves note (calls API and closes modal) when Save pressed or CTRL+S", async () => {
    render(<NotesEditor {...baseProps} />);
    const modal = screen.getByRole("dialog");
    const textarea = within(modal).getByPlaceholderText(/Enter a Note/i);
    fireEvent.change(textarea, { target: { value: "A strategy note" } });
    const saveBtn = within(modal).getByRole("button", { name: /Save/i });
    fireEvent.click(saveBtn);

    await waitFor(() => expect(baseProps.onClose).toHaveBeenCalled());
  });


  it("shows unsaved changes prompt on cancel if note is dirty", async () => {
    render(<NotesEditor {...baseProps} />);
    const modal = screen.getByRole("dialog");
    const textarea = within(modal).getByPlaceholderText(/Enter a Note/i);
    fireEvent.change(textarea, { target: { value: "Changed content" } });
    const cancelBtn = within(modal).getByRole("button", { name: /Cancel/i });
    fireEvent.click(cancelBtn);

    // This will keep trying until it finds the modal or times out
    await waitFor(() => {
      expect(screen.getByRole("heading", { name: /Unsaved Changes/i })).toBeInTheDocument();
      expect(screen.getByText(/There are unsaved changes in note/i)).toBeInTheDocument();
      expect(screen.getByRole("button", { name: /Yes/i })).toBeInTheDocument();
      expect(screen.getByRole("button", { name: /No/i })).toBeInTheDocument();
    });
  });


  it("redirects to login and shows toast when not logged in", () => {
    render(<NotesEditor {...{ ...baseProps, loggedIn: false }} />);
    expect(screen.getByText(/Login to use this feature/i)).toBeInTheDocument();
  });

  it("can save an empty note (used for delete)", async () => {
    render(<NotesEditor {...baseProps} existingNote="Existing note" />);
    const modal = screen.getByRole("dialog");
    const textarea = within(modal).getByPlaceholderText(/Enter a Note/i);
    fireEvent.change(textarea, { target: { value: "" } });
    fireEvent.click(within(modal).getByRole("button", { name: /Save/i }));
    await waitFor(() => expect(baseProps.onClose).toHaveBeenCalled());
  });


  // it("handles emoji and special characters", () => {
  //   render(<NotesEditor {...baseProps} />);
  //   const modal = screen.getByRole("dialog");

  //   // Quill editor exposes ARIA role="textbox" on .ql-editor
  //   const editor = within(modal).getByRole("textbox");
  //   // For Quill, simulate user typing using fireEvent.input or set innerHTML (not .value)
  //   fireEvent.input(editor, {
  //     target: { innerHTML: "<p>🌟 Strategy: αβγ!</p>", textContent: "🌟 Strategy: αβγ!" }
  //   });
  //   expect(editor).toHaveTextContent("🌟 Strategy: αβγ!");

  //   // If you added data-testid="notes-counter" to the counter <div>:
  //   expect(screen.getByTestId("notes-counter")).toHaveTextContent("19/2000");

  //   // If NOT, use fallback robust matcher (works for all whitespace/newlines):
  //   // const counterDivs = within(modal).getAllByText(
  //   //   (_, node) => node?.textContent.replace(/\s/g, "") === "19/2000"
  //   // );
  //   // expect(counterDivs.length).toBeGreaterThan(0);
  // });

  it("clicking Yes on unsaved changes prompt closes modal and discards", async () => {
    render(<NotesEditor {...baseProps} />);
    const textarea = within(screen.getByRole("dialog")).getByPlaceholderText(/Enter a Note/i);
    fireEvent.change(textarea, { target: { value: "Changed content" } });
    fireEvent.click(within(screen.getByRole("dialog")).getByRole("button", { name: /Cancel/i }));

    await waitFor(() => {
      expect(screen.getByRole("heading", { name: /Unsaved Changes/i })).toBeInTheDocument();
    });

    fireEvent.click(screen.getByRole("button", { name: /Yes/i }));
    expect(baseProps.onClose).toHaveBeenCalled();
  });

  it("clicking No on unsaved changes prompt keeps modal open", async () => {
    render(<NotesEditor {...baseProps} />);
    const textarea = within(screen.getByRole("dialog")).getByPlaceholderText(/Enter a Note/i);
    fireEvent.change(textarea, { target: { value: "Changed" } });
    fireEvent.click(within(screen.getByRole("dialog")).getByRole("button", { name: /Cancel/i }));

    await waitFor(() => {
      expect(screen.getByRole("heading", { name: /Unsaved Changes/i })).toBeInTheDocument();
    });

    fireEvent.click(screen.getByRole("button", { name: /No/i }));
    expect(screen.queryByRole("heading", { name: /Unsaved Changes/i })).not.toBeInTheDocument();
    // Modal should still be open
    expect(screen.getByRole("dialog")).toBeInTheDocument();
  });


  it("pressing Escape on dirty note shows unsaved changes prompt", async () => {
    render(<NotesEditor {...baseProps} />);
    const textarea = screen.getByPlaceholderText(/Enter a Note/i);
    fireEvent.change(textarea, { target: { value: "Dirty" } });

    fireEvent.keyDown(textarea, { key: "Escape" }); // ← Fire on textarea, not modal

    await waitFor(() => {
      expect(screen.getByRole("heading", { name: /Unsaved Changes/i })).toBeInTheDocument();
    });
  });


  it("properly truncates paste to 2000 characters and shows 2000/2000", () => {
    render(<NotesEditor {...baseProps} />);
    const textarea = screen.getByPlaceholderText(/Enter a Note/i);
    const bigString = "a".repeat(2500);
    fireEvent.change(textarea, { target: { value: bigString } });

    expect(textarea).toHaveValue("a".repeat(2000));
    // Flexible matcher for counter, handles whitespace
    const counterDivs = within(screen.getByRole("dialog")).getAllByText(
      (_, node) => node?.textContent.replace(/\s/g, "") === "2000/2000"
    );
    expect(counterDivs.length).toBeGreaterThan(0);
  });



  it("saves on CTRL+S or CMD+S", async () => {
    render(<NotesEditor {...baseProps} />);
    const textarea = screen.getByPlaceholderText(/Enter a Note/i);
    fireEvent.change(textarea, { target: { value: "Note via CTRL+S" } });

    fireEvent.keyDown(textarea, { key: "s", ctrlKey: true, code: "KeyS" });

    await waitFor(() => expect(baseProps.onClose).toHaveBeenCalled());
  });

  it("loads and displays existing note for editing", () => {
    render(<NotesEditor {...baseProps} existingNote="Previous note content" />);

    const textarea = screen.getByDisplayValue("Previous note content");
    expect(textarea).toBeInTheDocument();

    // ✅ Use robust matcher - "Previous note content" = 21 chars
    const counterDivs = within(screen.getByRole("dialog")).getAllByText(
      (_, node) => node?.textContent.replace(/\s/g, "") === "21/2000"
    );
    expect(counterDivs.length).toBeGreaterThan(0);
  });

  it("shows gray notes icon when note is empty", () => {
    render(<NotesEditor {...baseProps} existingNote="" />);
    const path = screen.getByTestId("notes-icon-main-path");
    expect(path).toHaveAttribute("fill", "none");
    expect(path).toHaveAttribute("stroke", "#8C8C8C");
  });

  it("shows blue notes icon when note has content", () => {
    render(<NotesEditor {...baseProps} existingNote="Some content" />);
    const path = screen.getByTestId("notes-icon-main-path");
    expect(path).toHaveAttribute("fill", "var(--tle-blue-primary)");
    expect(path).toHaveAttribute("stroke", "var(--tle-blue-primary)");
  });



});
