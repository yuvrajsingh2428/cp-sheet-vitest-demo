import React, { useState } from "react";

export default function ProblemRow({ 
  title, 
  number,
  initialSolved = false, 
  initialBookmarked = false,
  onSolutionClick,
  onNotesClick,
  onDiscussClick,
  onConceptClick
}) {
  const [solved, setSolved] = useState(initialSolved);
  const [bookmarked, setBookmarked] = useState(initialBookmarked);

  const handleStatusClick = () => {
    if (!solved) {
      setSolved(true);
    }
  };

  const handleBookmarkClick = () => {
    setBookmarked(prev => !prev);
  };

  return (
    <div style={{ 
      display: "flex", 
      alignItems: "center", 
      gap: "1rem", 
      padding: "12px 0", 
      borderBottom: "1px solid #eee",
      minHeight: "50px"
    }}>
      {/* Problem Title */}
      <div style={{ flex: 1, cursor: "pointer" }}>
        <span style={{ fontWeight: "500" }}>
          {number}. {title}
        </span>
      </div>

      {/* Solution Button */}
      <button 
        aria-label="solution"
        onClick={onSolutionClick}
        style={{ 
          background: "none", 
          border: "none", 
          cursor: "pointer",
          padding: "8px"
        }}
      >
        📄 Solution
      </button>

      {/* Notes Button */}
      <button 
        aria-label="notes"
        onClick={onNotesClick}
        style={{ 
          background: "none", 
          border: "none", 
          cursor: "pointer",
          padding: "8px"
        }}
      >
        ✏️ Notes
      </button>

      {/* Status Button (Solved/Unsolved) */}
      <button 
        aria-label={solved ? "solved" : "mark-as-solved"}
        onClick={handleStatusClick}
        disabled={solved}
        style={{ 
          background: solved ? "#4CAF50" : "#f0f0f0",
          color: solved ? "white" : "#666",
          border: "1px solid #ddd",
          borderRadius: "4px",
          cursor: solved ? "not-allowed" : "pointer",
          padding: "6px 12px"
        }}
      >
        {solved ? "✓ Solved" : "Mark Solved"}
      </button>

      {/* Bookmark Button */}
      <button 
        aria-label="bookmark"
        onClick={handleBookmarkClick}
        style={{ 
          background: "none", 
          border: "none", 
          cursor: "pointer",
          fontSize: "18px",
          padding: "8px"
        }}
      >
        {bookmarked ? "⭐" : "☆"}
      </button>

      {/* Discuss Button */}
      <button 
        aria-label="discuss"
        onClick={onDiscussClick}
        style={{ 
          background: "none", 
          border: "none", 
          cursor: "pointer",
          padding: "8px"
        }}
      >
        💬 Discuss
      </button>

      {/* Concept Button */}
      <button 
        aria-label="concept"
        onClick={onConceptClick}
        style={{ 
          background: "none", 
          border: "none", 
          cursor: "pointer",
          padding: "8px"
        }}
      >
        🧠 Concept
      </button>
    </div>
  );
}
