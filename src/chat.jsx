import { useRef, useState } from "react";

export default function Chat() {
  const [history, setHistory] = useState([]);
  const inputRef = useRef();

  // temporary mock bot: echoes a short helpful reply
  function mockBot(userText) {
    if (!userText) return "Hi! Ask me about resumes, jobs, or tech.";
    if (/resume|cv/i.test(userText)) return "Tip: start bullets with a strong verb + metric. Want an example?";
    if (/job|jd|description/i.test(userText)) return "Paste a Job Description and I’ll pull keywords for you.";
    return "Got it! (mock reply) We’ll hook this to AI next.";
  }

  function send() {
    const content = (inputRef.current?.value || "").trim();
    if (!content) return;

    // show user message
    const next = [...history, { role: "user", content }];
    setHistory(next);
    inputRef.current.value = "";

    // fake “thinking”
    setHistory(prev => [...prev, { role: "assistant", content: "…thinking" }]);

    // simulate async bot reply
    setTimeout(() => {
      const reply = mockBot(content);
      setHistory(prev => [...prev.slice(0, -1), { role: "assistant", content: reply }]);
    }, 400);
  }

  return (
    <section className="card">
      <h2>🤖 Chat</h2>
      <div className="bubbles">
        {history.map((m, i) => (
          <div key={i} className={`bubble ${m.role === "user" ? "user" : "bot"}`}>{m.content}</div>
        ))}
      </div>
      <div className="row">
        <textarea ref={inputRef} rows={3} placeholder="Type your message…" />
        <button onClick={send}>Send</button>
      </div>
    </section>
  );
}
