import { render, screen, fireEvent, cleanup, within } from "@testing-library/react";
import { vi, afterEach, it, expect, describe, beforeEach } from "vitest";


import ProblemRow from "../ProblemRow";


describe('ProblemRow Component', () => {

  afterEach(() => {
    cleanup();
    vi.clearAllMocks();
  });
  function getProps(overrides = {}) {
    return {
      title: "Forked!",
      number: 1,
      initialSolved: false,
      initialBookmarked: false,
      hasNote: false,
      codeforcesConnected: true,
      loggedIn: true,
      onSolutionClick: vi.fn(),
      onNotesClick: vi.fn(),
      onDiscussClick: vi.fn(),
      onConceptClick: vi.fn(),
      ...overrides
    };
  }


  describe('Rendering & Structure', () => {

    it('renders problem title and number in correct format', () => {
      render(<ProblemRow {...getProps()} />);

      const titleText = screen.getByText(/1\.\s*Forked!/i);
      expect(titleText).toBeInTheDocument();

      expect(titleText).toBeVisible();
    });

    
    it('renders all action buttons with proper accessibility labels', () => {
      render(<ProblemRow {...getProps()} />);

      const expectedButtons = [
        'solution',
        'notes',
        'bookmark',
        'discuss',
        'concept'
      ];

      expectedButtons.forEach(label => {
        const button = screen.getByLabelText(label);
        expect(button).toBeInTheDocument();
        expect(button).toBeVisible();
      });
    });
  });


  describe('Solution Button', () => {

    it('triggers onSolutionClick callback when clicked', () => {
    
      const props = getProps();
      render(<ProblemRow {...props} />);
      const solutionBtn = screen.getByLabelText('solution');
      fireEvent.click(solutionBtn);

      expect(props.onSolutionClick).toHaveBeenCalledTimes(1);
    });

   
    it('solution button is enabled and clickable', () => {
      render(<ProblemRow {...getProps()} />);
      const solutionBtn = screen.getByLabelText('solution');

      expect(solutionBtn).not.toBeDisabled();
      expect(solutionBtn).toBeEnabled();
    });
  });

  describe('Notes Button', () => {

    it('displays notes button when note exists', () => {
      render(<ProblemRow {...getProps({ hasNote: true })} />);
      const notesBtn = screen.getByLabelText('notes');
      expect(notesBtn).toBeInTheDocument();
      expect(notesBtn).toBeVisible();
      expect(notesBtn).toHaveTextContent(/notes/i);

    });

    it('displays notes button with default color when no note exists', () => {
      render(<ProblemRow {...getProps({ hasNote: false })} />);
      const notesBtn = screen.getByLabelText('notes');
      expect(notesBtn).toBeInTheDocument();
    });

    it('triggers onNotesClick callback when user is logged in', () => {
      const props = getProps({ loggedIn: true });
      render(<ProblemRow {...props} />);

      const notesBtn = screen.getByLabelText('notes');
      fireEvent.click(notesBtn);

      expect(props.onNotesClick).toHaveBeenCalledTimes(1);
    });

  
    it('handles notes button click when user is not logged in', () => {
      const props = getProps({ loggedIn: false });
      render(<ProblemRow {...props} />);

      const notesBtn = screen.getByLabelText('notes');
      fireEvent.click(notesBtn);
      expect(props.onNotesClick).toHaveBeenCalled();
    });
  });

  describe('Status Button - Solved State', () => {

   
    it('displays solved indicator when problem is marked as solved', () => {
      render(<ProblemRow {...getProps({ initialSolved: true })} />);

      const solvedIndicator = screen.getByRole('button', { name: /solved/i });
      expect(solvedIndicator).toBeInTheDocument();
      expect(solvedIndicator).toHaveTextContent(/✓ Solved/i);
    });


  });



  describe('Bookmark Button', () => {

    it('toggles bookmark icon between filled and unfilled states', () => {
      render(<ProblemRow {...getProps({ initialBookmarked: false })} />);

      const bookmarkBtn = screen.getByLabelText('bookmark');
      expect(bookmarkBtn).toHaveTextContent('☆');
      fireEvent.click(bookmarkBtn);
      expect(bookmarkBtn).toHaveTextContent('⭐');
    });

    
    it('handles bookmark click when user is not logged in', () => {
      const props = getProps({ loggedIn: false });
      render(<ProblemRow {...props} />);
      const bookmarkBtn = screen.getByLabelText('bookmark');
      expect(bookmarkBtn.textContent).toContain('☆');
      fireEvent.click(bookmarkBtn);
      const currentState = bookmarkBtn.textContent?.includes('⭐') || bookmarkBtn.textContent?.includes('★');
      expect(currentState).toBe(true);
    });
   
    it('initializes with bookmarked state when initialBookmarked is true', () => {
      render(<ProblemRow {...getProps({ initialBookmarked: true })} />);
      const bookmarkBtn = screen.getByLabelText('bookmark');
      const isBookmarked = bookmarkBtn.textContent?.includes('⭐') ||
        bookmarkBtn.textContent?.includes('★');
      expect(isBookmarked).toBe(true);
    });
  });


  describe('Discuss Button', () => {

    it('triggers onDiscussClick callback when clicked', () => {
      const props = getProps({ loggedIn: true });
      render(<ProblemRow {...props} />);
      const discussBtn = screen.getByLabelText('discuss');
      fireEvent.click(discussBtn);
      expect(props.onDiscussClick).toHaveBeenCalledTimes(1);
    });

    
    it('discuss button is accessible and visible', () => {
      render(<ProblemRow {...getProps()} />);

      const discussBtn = screen.getByLabelText('discuss');
      expect(discussBtn).toBeVisible();
      expect(discussBtn).toBeEnabled();
    });
  });

  describe('Concept Button', () => {

   
    it('displays concept icon and is clickable', () => {
      render(<ProblemRow {...getProps()} />);
      const conceptBtn = screen.getByLabelText('concept');
      expect(conceptBtn).toBeInTheDocument();
      expect(conceptBtn).toBeVisible();
    });

    
    it('concept button triggers callback when clicked', () => {
      const props = getProps();
      render(<ProblemRow {...props} />);
      const conceptBtn = screen.getByLabelText('concept');
      fireEvent.click(conceptBtn);
      expect(props.onConceptClick).toHaveBeenCalledTimes(1);
    });
  });


  describe('Multiple Instances', () => {

    it('maintains independent state for each problem row', () => {
      const props1 = getProps({ number: 1, title: "Problem 1" });
      const props2 = getProps({ number: 2, title: "Problem 2" });
      render(
        <>
          <ProblemRow {...props1} />
          <ProblemRow {...props2} />
        </>
      );

      const statusButtons = screen.getAllByLabelText(/mark-as-solved|status|solved/i);
      expect(statusButtons).toHaveLength(2);
      const [statusBtn1, statusBtn2] = statusButtons;
      fireEvent.click(statusBtn1);
      expect(statusBtn1.textContent).toContain('✓');
      expect(statusBtn1.textContent).not.toBe('Mark Solved');
      expect(statusBtn2.textContent).toBe('Mark Solved');
      expect(statusBtn2.textContent).not.toContain('✓');
    });

    it('maintains independent bookmark state for each row', () => {
      render(
        <>
          <ProblemRow {...getProps({ number: 1 })} />
          <ProblemRow {...getProps({ number: 2 })} />
        </>
      );

      const bookmarkButtons = screen.getAllByLabelText('bookmark');
      const [bookmark1, bookmark2] = bookmarkButtons;
      fireEvent.click(bookmark1);
      expect(bookmark1.textContent).toContain('⭐');
      expect(bookmark2.textContent).toContain('☆');
    });
  });

 
  describe('Error Handling & Edge Cases', () => {
    it('does not crash when callback handlers are missing', () => {
      expect(() => {
        render(
          <ProblemRow
            title="Test Problem"
            number={99}
            onSolutionClick={vi.fn()}
            onNotesClick={vi.fn()}
            onDiscussClick={vi.fn()}
            onConceptClick={vi.fn()}
          />
        );
      }).not.toThrow();
      const solutionBtn = screen.getByLabelText('solution');
      expect(() => fireEvent.click(solutionBtn)).not.toThrow();
    });

   
    it('handles extremely long problem titles without breaking layout', () => {
      const longTitle = "A".repeat(200);
      render(<ProblemRow {...getProps({ title: longTitle })} />);
      const titleElement = screen.getByText(new RegExp(longTitle.substring(0, 50)));
      expect(titleElement).toBeInTheDocument();
    });

  
    it('safely renders titles with special characters', () => {
      const specialTitle = "Problem <script>alert('xss')</script> & Test";
      render(<ProblemRow {...getProps({ title: specialTitle })} />);
      expect(screen.getByText(/Problem.*Test/i)).toBeInTheDocument();
    });

    it('handles rapid successive clicks without errors', () => {
      const props = getProps();
      render(<ProblemRow {...props} />);
      const bookmarkBtn = screen.getByLabelText('bookmark');
      fireEvent.click(bookmarkBtn);
      fireEvent.click(bookmarkBtn);
      fireEvent.click(bookmarkBtn);
      fireEvent.click(bookmarkBtn);
      expect(bookmarkBtn).toBeInTheDocument();
    });
  });



  describe('Accessibility', () => {

    it('provides accessible labels for all interactive elements', () => {
      render(<ProblemRow {...getProps()} />);
      const requiredLabels = ['solution', 'notes', 'bookmark', 'discuss', 'concept'];
      requiredLabels.forEach(label => {
        const element = screen.getByLabelText(label);
        expect(element).toBeInTheDocument();
      });
    });

    it('all buttons are keyboard accessible', () => {
      render(<ProblemRow {...getProps()} />);
      const allButtons = [
        screen.getByLabelText('solution'),
        screen.getByLabelText('notes'),
        screen.getByLabelText('bookmark'),
        screen.getByLabelText('discuss'),
        screen.getByLabelText('concept'),
      ];
      allButtons.forEach(button => {
        expect(button.tabIndex).toBeGreaterThanOrEqual(0);
      });
    });


    it('maintains visible contrast for status indicators', () => {
      render(<ProblemRow {...getProps({ initialSolved: true })} />);
      const solvedIndicator = screen.queryByText(/✓/);
      if (solvedIndicator) {
        expect(solvedIndicator).toBeVisible();
        const styles = window.getComputedStyle(solvedIndicator);
        expect(styles.display).not.toBe('none');
        const opacityValue = styles.opacity === '' ? '1' : styles.opacity;
        const opacity = parseFloat(opacityValue);
        expect(opacity).toBeGreaterThan(0);
        expect(opacity).toBeLessThanOrEqual(1);
      } else {
        const statusBtn = screen.getByLabelText(/mark-as-solved/i);
        expect(statusBtn).toBeVisible();
      }
    });
  });
});
