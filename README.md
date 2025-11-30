# CP Sheet Vitest Demo

This repository demonstrates a robust, production-ready frontend architecture for a Competitive Programming (CP) practice platform component library. It showcases modern React development practices with a strong emphasis on **behavior-driven unit testing** using Vitest and React Testing Library.

The project features interactive components for solving problems, managing notes, and viewing solutions, all backed by a comprehensive test suite designed to meet high engineering standards.

---

## 🚀 Tech Stack

- **Frontend Framework**: React 19 (TypeScript/JavaScript)
- **Testing Framework**: [Vitest](https://vitest.dev/) (Fast, Jest-compatible unit runner)
- **Test Utilities**: [React Testing Library](https://testing-library.com/docs/react-testing-library/intro/) (DOM testing primitives)
- **Environment**: JSDOM (Browser environment simulation)
- **Code Quality**: ESLint, Prettier

---

## 📂 Project Structure

```bash
src/
├── components/           # Core UI components
│   ├── NotesEditor.tsx   # Markdown-like editor for problem notes
│   ├── ProblemRow.tsx    # Interactive list item for problem sets
│   └── SolutionModal.tsx # Multi-tab modal for hints, video, and code
├── components/__tests__/ # Co-located unit tests
│   ├── NotesEditor.test.tsx
│   ├── ProblemRow.test.tsx
│   └── SolutionModal.test.tsx
├── setupTests.ts         # Global test configuration (mocks, matchers)
└── App.tsx               # Main entry point
```

---

## 🛠️ Getting Started

### Prerequisites
- Node.js (v16+ recommended)
- npm or yarn

### Installation

```bash
# Install dependencies
npm install
```

### Running the Application

```bash
# Start the development server
npm run dev
```

### Running Tests

We use Vitest for instant feedback.

```bash
# Run all unit tests
npm test

# Run tests with UI interface
npm run test:ui

# Generate code coverage report
npm run test:coverage
```

**Coverage Report Location**: `coverage/index.html` (after running coverage script).

---

## 🧩 Components Overview

### 1. ProblemRow (`ProblemRow.tsx`)
A complex list item representing a single coding problem.
- **Features**: Displays problem status (solved/unsolved), bookmarking, and quick actions (Solution, Notes, Discuss, Concept).
- **Key Behaviors**: Handles multiple interactive states independently without prop drilling.

### 2. SolutionModal (`SolutionModal.tsx`)
A comprehensive modal for viewing problem solutions.
- **Tabs**:
  - **Hints**: Accordion-style hints with progressive disclosure.
  - **Video**: Embedded YouTube solution walkthroughs.
  - **Codes**: Syntax-highlighted code snippets in multiple languages (C++, Java, Python) with copy-to-clipboard functionality.
- **Access Control**: Restricts code visibility for logged-out users.

### 3. NotesEditor (`NotesEditor.tsx`)
A modal for taking personal notes on problems.
- **Features**: Character counting (limit 2000 chars), "unsaved changes" protection, and auto-save shortcuts (Ctrl+S).

---

## 💎 Code Quality & Conventions

This project adheres to strict internal engineering guidelines:

- **Naming**: Descriptive, verb-based function names (`handleSave`, `onClose`) and clear variable names.
- **Component Structure**: Functional components with typed props.
- **Testing Philosophy**: Tests focus on **user-visible behavior** (what the user sees and clicks) rather than implementation details (internal state).
- **No Magic Values**: Constants are used where appropriate; tests avoid brittle selectors.

---

## 🧪 Testing Strategy

Our testing strategy is **Behavior-Driven**. We verify that the application behaves correctly from the user's perspective.

- **Tools**: Vitest + React Testing Library.
- **Pattern**: **AAA** (Arrange, Act, Assert).
- **Isolation**: Each component has a dedicated test file in `__tests__`.
- **Mocking**: External side effects (`window.open`, `navigator.clipboard`, `fetch`) are mocked to ensure deterministic tests.

### Coverage Summary (Latest Run)

| File | % Stmts | % Branch | % Funcs | % Lines |
| :--- | :--- | :--- | :--- | :--- |
| **All files** | **85.89%** | **84.94%** | **72.72%** | **91.3%** |
| `ProblemRow.tsx` | 100% | 93.75% | 100% | 100% |
| `NotesEditor.tsx` | 92.85% | 83.33% | 90% | 94.87% |
| `SolutionModal.tsx` | 70.37% | 82.97% | 57.89% | 81.81% |

*Note: Uncovered lines in `SolutionModal` primarily relate to purely visual/animation states or redundant internal handlers that don't affect core logic.*
