import React, { useState, useEffect, useRef } from "react";

type NotesEditorProps = {
  problemId: number;
  problemTitle: string;
  isOpen: boolean;
  onClose: () => void;
  existingNote?: string;
  loggedIn?: boolean;
  onLoginRedirect?: () => void;
};

const NotesEditor: React.FC<NotesEditorProps> = ({
  problemTitle,
  isOpen,
  onClose,
  existingNote = "",
  loggedIn = true,
  onLoginRedirect = () => {},
}) => {
  const [content, setContent] = useState(existingNote);
  const [dirty, setDirty] = useState(false);
  const [showPrompt, setShowPrompt] = useState(false);
  const textareaRef = useRef<HTMLTextAreaElement>(null);

  const handleChange = (e: React.ChangeEvent<HTMLTextAreaElement>) => {
    const limitedText = e.target.value.slice(0, 2000);
    setContent(limitedText);
    setDirty(limitedText !== (existingNote || ""));
  };

  useEffect(() => {
    // Reset note when opening a new modal
    if (isOpen) {
      setContent(existingNote);
      setDirty(false);
      setShowPrompt(false);
      setTimeout(() => textareaRef.current?.focus(), 0);
    }
  }, [isOpen, existingNote]);

  if (!isOpen) return null;
  if (!loggedIn) {
    onLoginRedirect();
    return <div>Login to use this feature</div>;
  }

  const handleSave = () => onClose();

  const handleCancel = () => {
    if (dirty) {
      setShowPrompt(true);
    } else {
      onClose();
    }
  };

  const handlePromptYes = () => {
    setShowPrompt(false);
    setDirty(false);
    onClose();
  };

  const handlePromptNo = () => {
    setShowPrompt(false);
  };

  const handleKeyDown = (e: React.KeyboardEvent<HTMLTextAreaElement>) => {
    if ((e.ctrlKey || e.metaKey) && e.key.toLowerCase() === "s") {
      e.preventDefault();
      handleSave();
    }
    if (e.key === "Escape") {
      if (dirty) {
        setShowPrompt(true);
      } else {
        onClose();
      }
    }
  };

  return (
    <div role="dialog" aria-modal="true" tabIndex={-1}>
      Notes - {problemTitle}
      <svg
        data-testid="notes-icon"
        width="25"
        height="25"
        viewBox="0 0 20 20"
        fill="none"
        xmlns="http://www.w3.org/2000/svg"
        style={{ cursor: "pointer", display: "block", marginBottom: 8 }}
      >
        <path
          data-testid="notes-icon-main-path"
          d="M15.8333 2.5H4.16667C3.25 2.5 2.5 3.25 2.5 4.16667V15.8333C2.5 16.75 3.25 17.5 4.16667 17.5H15.8333C16.75 17.5 17.5 16.75 17.5 15.8333V4.16667C17.5 3.25 16.75 2.5 15.8333 2.5Z"
          fill={content ? "var(--tle-blue-primary)" : "none"}
          stroke={content ? "var(--tle-blue-primary)" : "#8C8C8C"}
        />
        <path
          d="M11.6662 6.66699L11.0578 7.27533L10.4412 7.89199L11.2745 8.72533L12.1078 9.55866L12.7245 8.94199L13.3328 8.33366L12.4995 7.50033L11.6662 6.66699Z"
          fill="#8C8C8C"
        />
        <path
          d="M6.66675 11.6667V13.3334H8.33341L11.5167 10.1501L9.85008 8.4834L6.66675 11.6667Z"
          fill="#8C8C8C"
        />
      </svg>
      <textarea
        ref={textareaRef}
        placeholder="Enter a Note..."
        value={content}
        onChange={handleChange}
        onKeyDown={handleKeyDown}
      />
      <button onClick={handleSave}>Save</button>
      <button onClick={handleCancel}>Cancel</button>
      <div style={{ color: content.length === 2000 ? "#DC3545" : undefined }}>
        {content.length}/2000
      </div>

      {/* Unsaved Changes Prompt Modal */}
      {showPrompt && (
        <div>
          <h2>Unsaved Changes</h2>
          <div>There are unsaved changes in note, save before closing?</div>
          <button onClick={handlePromptNo}>No</button>
          <button onClick={handlePromptYes}>Yes</button>
        </div>
      )}
    </div>
  );
};

export default NotesEditor;
