import { useState } from "react";
import "./styles.css";
export default function App() {
  const [input, setInput] = useState("");
  const [output, setOutput] = useState("");

  async function generate() {
  const text = input.trim();
  if (!text) {
    setOutput("Please paste a few raw points first.");
    return;
  }

  // show loading message
  setOutput("Generating your improved bullets... ✨");

  try {
    const res = await fetch("/api/generate", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ text }),
    });

    if (!res.ok) {
      const errText = await res.text();
      throw new Error(errText);
    }

    const data = await res.json();
    const bullets = Array.isArray(data.bullets)
      ? data.bullets
      : [String(data.bullets || "")];

    // display bullets nicely in the result box
    setOutput(bullets.join("\n"));
  } catch (e) {
    setOutput("Error: " + e.message);
  }
}

  return (
    // This block centers everything horizontally with plain margin:auto
    <main style={{ maxWidth: 1000, width: "95vw", margin: "12vh auto 6vh" }}>
      <h1 style={{ textAlign: "center", fontSize: "2.4rem", margin: "0 0 24px", fontWeight: 600 }}>
        AI Resume Points Generator
      </h1>

      {/* Input card */}
      <div className="card" style={{ padding: 24, margin: "0 auto" }}>
        <p style={{ color: "var(--muted)", marginTop: 0, textAlign: "center", fontSize: "1.05rem" }}>
          Paste raw points (one per line).
        </p>

        <textarea
          rows={5}
          style={{
            width: "100%",
            resize: "none",
            fontSize: "1rem",
            marginBottom: 16,
            padding: "10px",
            borderRadius: "10px",
            minHeight: "110px",
          }}
          placeholder={`Example:\nBuilt sales dashboard for monthly reporting\nCleaned data issues using SQL checks\nAutomated weekly pipeline status email`}
          value={input}
          onChange={e => setInput(e.target.value)}
        />

        <div style={{ textAlign: "center" }}>
          <button
            onClick={generate}
            style={{ fontSize: "1.05rem", padding: "12px 28px", borderRadius: "10px", cursor: "pointer" }}
          >
            Generate
          </button>
        </div>
      </div>

      {/* Output card */}
      <div className="card" style={{ padding: 24, margin: "24px auto 0", textAlign: "left" }}>
        <h2 style={{ marginTop: 0 }}>Result</h2>
        <pre
          style={{
            whiteSpace: "pre-wrap",
            width: "100%",
            minHeight: "130px",
            fontSize: "1rem",
            margin: 0,
          }}
        >
          {output || "Your generated XYZ-format bullets will appear here."}
        </pre>
      </div>
    </main>
  );
}
