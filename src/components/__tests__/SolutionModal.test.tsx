import '@testing-library/jest-dom/vitest';
import React from "react";
import { render, screen, fireEvent, cleanup, waitFor } from "@testing-library/react";
import SolutionModal from "../SolutionModal";
import { describe, it, expect, vi, afterEach, beforeAll } from "vitest";

afterEach(() => {
  cleanup();
});

const baseProps = {
  isOpen: true,
  onClose: vi.fn(),
  problemName: "Make It Zero",
  loggedIn: true,
  hints: [
    "What happens when XOR is applied twice?",
    "Try small cases and observe the pattern.",
    "What happens if the array is odd/even?"
  ],
  videoUrl: "https://www.youtube.com/embed/example-id",
  codes: {
    cpp: "#include <iostream>\nint main() { return 0; }",
    java: "public class Solution { public static void main(String[] args) {} }",
    python: "def solve(): pass"
  }
};

beforeAll(() => {
  Object.defineProperty(global.navigator, "clipboard", {
    value: {
      writeText: vi.fn(),
    },
    writable: true,
  });
});

describe("SolutionModal", () => {

  describe("General Modal Behavior", () => {
    it("returns null when isOpen is false", () => {
      const { container } = render(<SolutionModal {...baseProps} isOpen={false} />);
      expect(container.firstChild).toBeNull();
    });

    it("shows modal header with problem name", () => {
      render(<SolutionModal {...baseProps} />);
      expect(screen.getByText(/Solution - Make It Zero/i)).toBeInTheDocument();
    });

    it("close button calls onClose handler", () => {
      render(<SolutionModal {...baseProps} />);
      // There are two close buttons (header and explicit button), getting all and clicking one
      const modalCloseButtons = screen.getAllByTestId("modal-close");
      fireEvent.click(modalCloseButtons[0]);
      expect(baseProps.onClose).toHaveBeenCalled();
    });
  });

  describe("Hints Tab", () => {
    it("shows all Hint headers by default", () => {
      render(<SolutionModal {...baseProps} />);
      // Hints tab is default, so we check immediately
      expect(screen.getByTestId('hint-header-1')).toBeInTheDocument();
      expect(screen.getByTestId('hint-header-2')).toBeInTheDocument();
      expect(screen.getByTestId('hint-header-3')).toBeInTheDocument();
    });

    it("expands and collapses a hint when clicked", async () => {
      const { container } = render(<SolutionModal {...baseProps} />);

      // Expand
      fireEvent.click(screen.getByTestId('hint-header-1'));
      await waitFor(() => {
        expect(container.textContent).toMatch(/applied twice/i);
      });

      // Collapse
      fireEvent.click(screen.getByTestId('hint-header-1'));
      await waitFor(() => {
        expect(container.textContent).not.toMatch(/applied twice/i);
      });
    });

    it("only allows one hint to be open at a time", () => {
      render(<SolutionModal {...baseProps} />);

      // Open Hint 2
      fireEvent.click(screen.getByTestId('hint-header-2'));
      expect(screen.getByText(/small cases and observe/i)).toBeInTheDocument();

      // Open Hint 3 (should close Hint 2)
      fireEvent.click(screen.getByTestId('hint-header-3'));
      expect(screen.queryByText(/small cases and observe/i)).not.toBeInTheDocument();
      expect(screen.getByText(/even/)).toBeInTheDocument();
    });
  });

  describe("Video Tab", () => {
    it("renders YouTube iframe when videoUrl is provided", () => {
      render(<SolutionModal {...baseProps} />);
      fireEvent.click(screen.getByTestId("tab-video"));

      const iframe = screen.getByTitle("Solution Video");
      expect(iframe).toBeInTheDocument();
      expect(iframe).toHaveAttribute("src", baseProps.videoUrl);
    });

    it("shows fallback UI when videoUrl is empty", () => {
      render(<SolutionModal {...baseProps} videoUrl="" />);
      fireEvent.click(screen.getByTestId("tab-video"));
      expect(screen.getByText(/no video available/i)).toBeInTheDocument();
    });

    it("opens video in new tab when 'Open in Youtube' button is clicked", () => {
      render(<SolutionModal {...baseProps} />);
      fireEvent.click(screen.getByTestId("tab-video"));

      const openSpy = vi.spyOn(window, "open").mockImplementation(() => null);
      fireEvent.click(screen.getByText(/Open in Youtube/));

      expect(openSpy).toHaveBeenCalledWith(baseProps.videoUrl, "_blank");
      openSpy.mockRestore();
    });
  });

  describe("Codes Tab", () => {
    it("renders code block and allows switching languages", async () => {
      render(<SolutionModal {...baseProps} />);
      fireEvent.click(screen.getByText("Codes"));

      // Default C++
      expect(await screen.findByText(/#include/)).toBeInTheDocument();

      // Switch to Java
      fireEvent.click(screen.getByRole('button', { name: /java/i }));
      expect(await screen.findByText(/public class Solution/)).toBeInTheDocument();

      // Switch to Python
      fireEvent.click(screen.getByRole('button', { name: /python/i }));
      expect(await screen.findByText(/def solve/)).toBeInTheDocument();
    });

    it("copies code to clipboard when Copy button is clicked", async () => {
      render(<SolutionModal {...baseProps} />);
      fireEvent.click(screen.getByText("Codes"));

      const copyBtn = await screen.findByRole('button', { name: /copy/i });
      fireEvent.click(copyBtn);

      expect(navigator.clipboard.writeText).toHaveBeenCalled();
    });

    it("toggles like and dislike buttons for code", async () => {
      render(<SolutionModal {...baseProps} />);
      fireEvent.click(screen.getByText("Codes"));

      // Wait for content to load
      await screen.findByRole('button', { name: /copy/i });

      const likeBtn = screen.getAllByRole('button', { name: /👍/i })[0];
      const dislikeBtn = screen.getAllByRole('button', { name: /👎/i })[0];

      // Like
      fireEvent.click(likeBtn);
      expect(likeBtn).toHaveStyle({ color: "rgb(50, 205, 50)" });

      // Dislike (should unset Like)
      fireEvent.click(dislikeBtn);
      expect(dislikeBtn).toHaveStyle({ color: "rgb(255, 0, 0)" });
      expect(likeBtn).toHaveStyle({ color: "rgb(170, 170, 170)" });
    });

    it("shows login prompt when user is not logged in", async () => {
      render(<SolutionModal {...baseProps} loggedIn={false} />);
      fireEvent.click(screen.getByText("Codes"));

      await expect(
        screen.findByText(/Login to access the solution code/i)
      ).resolves.toBeInTheDocument();

      // Ensure code is NOT shown
      expect(screen.queryByText(/#include/)).not.toBeInTheDocument();
    });
  });

});
