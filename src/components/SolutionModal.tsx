import React, { useState } from "react";

type SolutionModalProps = {
  isOpen: boolean;
  onClose: () => void;
  problemName: string;
  loggedIn: boolean;
  hints: string[];
  videoUrl: string;
  codes: { cpp: string; java: string; python: string };
};

// Dummy like/dislike state management can be expanded
export const SolutionModal: React.FC<SolutionModalProps> = ({
  isOpen,
  onClose,
  problemName,
  loggedIn,
  hints = [],
  videoUrl,
  codes
}) => {
  const [tab, setTab] = useState('hints');
  // Which hint is open (accordion): 0/1/2 or null for all closed
  const [openedHint, setOpenedHint] = useState<number | null>(null);
  const [language, setLanguage] = useState<'cpp' | 'java' | 'python'>('cpp');
  const [hintRatings, setHintRatings] = useState<(null | "like" | "dislike")[]>([null, null, null]);
  const [codeRating, setCodeRating] = useState<null | 'like' | 'dislike'>(null);

  if (!isOpen) return null;

  return (
    <div
      role="dialog"
      aria-modal="true"
      className="solution-modal"
      style={{
        position: "fixed",
        top: "50%",
        left: "50%",
        transform: "translate(-50%,-50%)",
        background: "#191919",
        borderRadius: 12,
        padding: 16,
        width: 500,
        zIndex: 1000
      }}
    >
      <div className="header" style={{
        fontWeight: "bold",
        fontSize: 22,
        marginBottom: 8
      }}>
        Solution - {problemName}
        <button onClick={onClose} aria-label="Close" style={{
          float: "right",
          fontSize: 22,
          background: "transparent",
          border: "none",
          color: "#fff",
          cursor: "pointer"
        }}>✕</button>
      </div>
      <div className="tabs" style={{ display: "flex", gap: 8, marginBottom: 12 }}>
        <button onClick={() => setTab('hints')} className={tab === 'hints' ? 'active' : ''} data-testid="tab-hints">Hints</button>
        <button onClick={() => setTab('video')} className={tab === 'video' ? 'active' : ''} data-testid="tab-video">Video</button>
        <button onClick={() => setTab('codes')} className={tab === 'codes' ? 'active' : ''} data-testid="tab-codes">Codes</button>
      </div>


      <button
        onClick={onClose}
        aria-label="Close"
        data-testid="modal-close"
        style={{
          float: "right",
          fontSize: 22,
          background: "transparent",
          border: "none",
          color: "#fff",
          cursor: "pointer"
        }}
      >✕</button>


      {tab === 'hints' && hints.map((hint, i) => (
        <div key={i} style={{ border: "1px solid #333", marginBottom: 6, borderRadius: 6 }}>
          <div
            data-testid={`hint-header-${i + 1}`}
            style={{
              display: "flex", alignItems: "center", cursor: "pointer", padding: "6px 10px"
            }}
            onClick={() => setOpenedHint(openedHint === i ? null : i)}
          >
            <img src="/static/media/Hint.eaa1d92a3b953d8413d5f1e2505fb9c4.svg" alt="" style={{ marginRight: 4 }} />
            <span className="__Latex__">Hint {i + 1}</span>
            <span>
              {openedHint === i ? "▲" : "▼"}
            </span>
          </div>
          {openedHint === i && (
            <div style={{ background: "#222", padding: "10px" }}>{hint}</div>
          )}
          <div data-testid={`hint-like-dislike-${i + 1}`} style={{ display: "flex", justifyContent: "flex-end", gap: 10, padding: "4px 8px" }}>
            <button
              aria-label={`Like hint ${i + 1}`}
              onClick={() => setHintRatings(r => r.map((old, idx) => idx === i ? "like" : old))}
              style={{ color: hintRatings[i] === "like" ? "limegreen" : "#aaa" }}>👍</button>
            <button
              aria-label={`Dislike hint ${i + 1}`}
              onClick={() => setHintRatings(r => r.map((old, idx) => idx === i ? "dislike" : old))}
              style={{ color: hintRatings[i] === "dislike" ? "red" : "#aaa" }}>👎</button>
          </div>
        </div>
      ))}

      {tab === 'video' && (
  <div>
    {videoUrl ? (
      <>
        <iframe
          src={videoUrl}
          title="Solution Video"
          width="100%"
          height="220"
          frameBorder="0"
          allow="accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture"
          allowFullScreen
          style={{ borderRadius: 6, marginBottom: 8, background: "#fff" }}
        />
        <button
          onClick={() => window.open(videoUrl, '_blank')}
          style={{
            background: "#245af4",
            color: "#fff",
            borderRadius: 5,
            padding: "5px 12px",
            border: "none"
          }}
        >
          Open in Youtube
        </button>
      </>
    ) : (
      <div style={{ color: "#ffaeae", textAlign: "center", padding: 16 }}>
        No video available
      </div>
    )}
  </div>
)}
      {tab === 'codes' && (
        <div>
          {loggedIn ? (
            <div>
              <div style={{ display: "flex", gap: 8, marginBottom: 8 }}>
                <button onClick={() => setLanguage('cpp')} className={language === 'cpp' ? "active" : ""}>C++</button>
                <button onClick={() => setLanguage('java')} className={language === 'java' ? "active" : ""}>Java</button>
                <button onClick={() => setLanguage('python')} className={language === 'python' ? "active" : ""}>Python</button>
              </div>
              <div style={{ position: "relative", overflow: "auto", maxHeight: 250, background: "#212733", borderRadius: 8, marginBottom: 8 }}>
                <pre style={{
                  margin: 0,
                  padding: 10,
                  fontSize: 13,
                  color: "#8afffd",
                  whiteSpace: "pre",
                  overflowX: "auto",
                  overflowY: "auto"
                }}>
                  {codes[language]}
                </pre>
                {/* Horizontal scrollbar is native for overflowX */}
              </div>
              <button
                onClick={() => navigator.clipboard.writeText(codes[language])}
                style={{
                  marginBottom: 8,
                  background: "#245af4",
                  color: "#fff",
                  borderRadius: 3,
                  border: "none",
                  padding: "5px 12px"
                }}
              >Copy</button>
              <button
                onClick={() => setCodeRating(codeRating === "like" ? null : "like")}
                style={{ color: codeRating === "like" ? "limegreen" : "#aaa", marginRight: 4 }}
              >👍</button>
              <button
                onClick={() => setCodeRating(codeRating === "dislike" ? null : "dislike")}
                style={{ color: codeRating === "dislike" ? "red" : "#aaa" }}
              >👎</button>
            </div>
          ) : (
            <div style={{
              background: "#222",
              padding: 20,
              textAlign: "center",
              color: "#ffaeae",
              borderRadius: 6
            }}>
              Login to access the solution code
            </div>
          )}
        </div>
      )}
      <div style={{ display: "flex", justifyContent: "flex-end", marginTop: 12, gap: 16 }}>
        <button style={{ fontSize: 22, color: "#8C8C8C", background: "none", border: "none", cursor: "pointer" }}>👍</button>
        <button style={{ fontSize: 22, color: "#8C8C8C", background: "none", border: "none", cursor: "pointer" }}>👎</button>
      </div>
    </div>
  );
};

export default SolutionModal;
