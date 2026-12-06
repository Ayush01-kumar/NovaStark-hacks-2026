"use client";

import { FormEvent, useEffect, useRef, useState } from "react";
import { ArrowUp, Bot, CircleHelp, LoaderCircle, MessageCircle, X } from "lucide-react";

type ChatMessage = { role: "user" | "assistant"; text: string; mode?: "ai" | "guide" };
const welcome: ChatMessage = {
  role: "assistant",
  text: "Hi! I can walk you through searching a route, finding or starting a pool, quote requests, your account, and what the perks mean. What would you like help with?",
};

export function HelpAssistant() {
  const [open, setOpen] = useState(false);
  const [draft, setDraft] = useState("");
  const [sending, setSending] = useState(false);
  const [mode, setMode] = useState<"ai" | "guide">("guide");
  const [messages, setMessages] = useState<ChatMessage[]>([welcome]);
  const bottomRef = useRef<HTMLDivElement>(null);
  const inputRef = useRef<HTMLInputElement>(null);

  useEffect(() => {
    fetch("/api/help-chat").then((response) => response.json()).then((data) => {
      if (data.mode === "ai") setMode("ai");
    }).catch(() => setMode("guide"));
  }, []);

  useEffect(() => { bottomRef.current?.scrollIntoView({ behavior: "smooth", block: "end" }); }, [messages, sending]);

  async function ask(question: string) {
    const text = question.trim();
    if (!text || sending) return;
    const priorMessages = messages.filter((message) => message !== welcome).map(({ role, text: content }) => ({ role, text: content }));
    setMessages((current) => [...current, { role: "user", text }]);
    setDraft("");
    setSending(true);
    try {
      const response = await fetch("/api/help-chat", {
        method: "POST",
        headers: { "content-type": "application/json" },
        body: JSON.stringify({ message: text, history: priorMessages }),
      });
      const data = await response.json();
      if (!response.ok) throw new Error(data.error || "The assistant could not answer just now.");
      const responseMode = data.mode === "ai" ? "ai" : "guide";
      setMode(responseMode);
      setMessages((current) => [...current, { role: "assistant", text: String(data.reply), mode: responseMode }]);
    } catch (error) {
      setMessages((current) => [...current, { role: "assistant", text: error instanceof Error ? error.message : "Please try that again." }]);
    } finally {
      setSending(false);
      inputRef.current?.focus();
    }
  }

  function submit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    void ask(draft);
  }

  return <>
    <button className="help-card help-assistant-trigger" type="button" aria-haspopup="dialog" aria-expanded={open} onClick={() => setOpen((value) => !value)}>
      <span className="help-icon"><CircleHelp size={16} /></span><span className="help-card-copy"><strong>Need a hand?</strong><small>Ask the FarePool assistant</small></span><MessageCircle size={14} className="muted-icon" />
    </button>
    {open && <section className="help-chat-window" role="dialog" aria-modal="false" aria-label="FarePool help assistant">
      <header className="help-chat-header"><span className="help-chat-bot-icon"><Bot size={17} /></span><span className="help-chat-heading"><strong>FarePool assistant</strong><small><i /> {mode === "ai" ? "Gemini AI connected" : "Instant help guide"}</small></span><button type="button" aria-label="Close help chat" onClick={() => setOpen(false)}><X size={16} /></button></header>
      <div className="help-chat-disclosure">Trip guidance only. FarePool does not make airline bookings or handle payments.</div>
      <div className="help-chat-messages" aria-live="polite">
        {messages.map((message, index) => <article key={`${index}-${message.role}`} className={`help-chat-message ${message.role}`}><span className="help-chat-message-icon">{message.role === "assistant" ? <Bot size={13} /> : "You"}</span><p>{message.text}</p></article>)}
        {sending && <div className="help-chat-thinking"><LoaderCircle size={14} /> Thinking…</div>}
        <div ref={bottomRef} />
      </div>
      {messages.length === 1 && <div className="help-chat-prompts"><button type="button" onClick={() => void ask("How do I book a flight on FarePool?")}>How do I book a flight?</button><button type="button" onClick={() => void ask("What happens if there are no matching pools?")}>No matching pool?</button><button type="button" onClick={() => void ask("Are the fares and perks confirmed?")}>Are fares confirmed?</button></div>}
      <form className="help-chat-form" onSubmit={submit}><input ref={inputRef} value={draft} onChange={(event) => setDraft(event.target.value)} placeholder="Ask about routes, pools, or your account…" maxLength={700} aria-label="Ask the FarePool assistant" /><button type="submit" disabled={!draft.trim() || sending} aria-label="Send message">{sending ? <LoaderCircle size={15} className="spin" /> : <ArrowUp size={16} />}</button></form>
      <footer className="help-chat-footer">{mode === "ai" ? "AI answers may be imperfect. Verify travel details with providers." : "Guide mode works without an external AI key."}</footer>
    </section>}
  </>;
}
