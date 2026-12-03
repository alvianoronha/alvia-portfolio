/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React, { useState, useRef, useEffect } from "react";
import { Send, Mic, Sparkles, User, Bot, CornerDownLeft } from "lucide-react";
import { Message } from "../types";
import { PROFILE } from "../data";

const STORAGE_KEY = "alviagpt_session_messages";

const WELCOME_MESSAGE: Message = {
  id: "welcome",
  role: "assistant",
  content:
    "Hi! I am AlviaGPT, an AI assistant trained on Alvia Noronha's portfolio and resume. Ask me anything about ChurnRadar, AI Research Companion, Digital Queue Management System, her internships, skills, education, or certifications!",
};

function loadInitialMessages(): Message[] {
  try {
    const raw = window.sessionStorage.getItem(STORAGE_KEY);
    if (!raw) return [WELCOME_MESSAGE];
    const parsed = JSON.parse(raw);
    if (!Array.isArray(parsed) || parsed.length === 0) {
      return [WELCOME_MESSAGE];
    }
    const valid = parsed.filter(
      (m: any) =>
        m &&
        typeof m.id === "string" &&
        (m.role === "user" || m.role === "assistant") &&
        typeof m.content === "string"
    );
    return valid.length > 0 ? valid : [WELCOME_MESSAGE];
  } catch {
    return [WELCOME_MESSAGE];
  }
}

function createMessageId(suffix: string): string {
  return `${Date.now()}-${Math.random().toString(36).slice(2, 6)}-${suffix}`;
}

export function Chatbot() {
  const [messages, setMessages] = useState<Message[]>(loadInitialMessages);
  const [input, setInput] = useState("");
  const [isTyping, setIsTyping] = useState(false);
  const [isListening, setIsListening] = useState(false);

  const chatEndRef = useRef<HTMLDivElement>(null);
  const messageContainerRef = useRef<HTMLDivElement>(null);
  const recognitionRef = useRef<any>(null);
  const isSendingRef = useRef(false);

  useEffect(() => {
    try {
      window.sessionStorage.setItem(STORAGE_KEY, JSON.stringify(messages.slice(-40)));
    } catch {
      // Ignore storage quota errors
    }
  }, [messages]);

  useEffect(() => {
    chatEndRef.current?.scrollIntoView({ behavior: "smooth" });
  }, [messages, isTyping]);

  useEffect(() => {
    return () => {
      if (recognitionRef.current) {
        try {
          recognitionRef.current.abort();
        } catch {
          // Ignore cleanup errors
        }
      }
    };
  }, []);

  const handleVoiceInput = () => {
    if (isTyping) return;

    if (isListening && recognitionRef.current) {
      recognitionRef.current.stop();
      return;
    }

    const SpeechRecognition =
      (window as any).SpeechRecognition || (window as any).webkitSpeechRecognition;

    if (!SpeechRecognition) {
      setMessages((prev) => [
        ...prev,
        {
          id: createMessageId("voice"),
          role: "assistant",
          content:
            "Voice input is not supported in this browser. Please type your question below.",
          isError: true,
        },
      ]);
      return;
    }

    const recognition = new SpeechRecognition();
    recognition.lang = "en-US";
    recognition.interimResults = false;

    recognition.onstart = () => {
      setIsListening(true);
    };

    recognition.onend = () => {
      setIsListening(false);
      recognitionRef.current = null;
    };

    recognition.onresult = (event: any) => {
      const speechToText = event.results?.[0]?.[0]?.transcript;
      if (typeof speechToText === "string") {
        setInput(speechToText);
      }
    };

    recognition.onerror = (err: any) => {
      console.error("Speech Recognition Error:", err);
      setIsListening(false);
      recognitionRef.current = null;
    };

    recognitionRef.current = recognition;
    recognition.start();
  };

  const handleSendMessage = async (textToSend?: string) => {
    if (isSendingRef.current || isTyping) return;

    const query = (textToSend ?? input).trim();
    if (!query) return;

    if (!textToSend) {
      setInput("");
    }

    const newUserMsg: Message = {
      id: createMessageId("user"),
      role: "user",
      content: query,
    };

    const conversationToSend = [...messages, newUserMsg]
      .filter((m) => m.id !== "welcome" && !m.isError)
      .slice(-6)
      .map((m) => ({
        role: m.role,
        content: m.content,
      }));

    isSendingRef.current = true;
    setMessages((prev) => [...prev, newUserMsg]);
    setIsTyping(true);

    const controller = new AbortController();
    const timeoutId = window.setTimeout(() => controller.abort(), 18000);

    try {
      const res = await fetch("/api/chat", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          messages: conversationToSend,
        }),
        signal: controller.signal,
      });

      const data = await res.json().catch(() => null);

      if (!res.ok) {
        throw new Error(
          data?.error ||
            `AI service is currently unavailable (HTTP ${res.status}).`
        );
      }

      const replyText = data?.choices?.[0]?.message?.content?.trim();
      if (!replyText) {
        throw new Error(
          "Received an empty response from AlviaGPT. Please try again."
        );
      }

      setMessages((prev) => [
        ...prev,
        {
          id: createMessageId("assistant"),
          role: "assistant",
          content: replyText,
        },
      ]);
    } catch (err: unknown) {
      const isTimeout = err instanceof DOMException && err.name === "AbortError";
      const errorMessage = isTimeout
        ? "AlviaGPT took too long to respond. Please try again in a moment."
        : err instanceof Error
        ? err.message
        : "Unable to reach AlviaGPT right now.";
      console.error("AlviaGPT error:", err);
      setMessages((prev) => [
        ...prev,
        {
          id: createMessageId("error"),
          role: "assistant",
          content: `${errorMessage} You can also contact Alvia Noronha directly at ${PROFILE.email}.`,
          isError: true,
        },
      ]);
    } finally {
      window.clearTimeout(timeoutId);
      isSendingRef.current = false;
      setIsTyping(false);
    }
  };

  const PRESETS = [
    "Tell me about Alvia",
    "What is ChurnRadar?",
    "Tell me about AI Research Companion",
    "List her skills and experience",
  ];

  return (
    <div className="flex flex-col h-full bg-[var(--bg-inner)] rounded-2xl border border-[var(--border)] overflow-hidden">
      {/* Top Header Row for Chatbot */}
      <div className="flex items-center justify-between px-4 py-3 border-b border-[var(--border)] bg-[var(--bg-section)]">
        <div className="flex items-center gap-2">
          <div className="relative flex items-center justify-center w-8 h-8 rounded-full bg-[var(--hover-bg)] text-[var(--accent-ink)] border border-[var(--border)] text-sm">
            <Bot className="w-5 h-5" />
            <span className="absolute bottom-0 right-0 w-2.5 h-2.5 rounded-full bg-[var(--accent-secondary)] border-2 border-[var(--bg-section)]" />
          </div>
          <div>
            <h4 className="font-display font-semibold text-xs tracking-tight text-[var(--text)]">
              AlviaGPT
            </h4>
            <span className="text-[10px] text-[var(--text-secondary)] tracking-tight flex items-center gap-1">
              <Sparkles className="w-3 h-3 text-[var(--accent-secondary)]" />
              Gemini Powered
            </span>
          </div>
        </div>
        <div className="text-[10px] px-2 py-0.5 rounded bg-[var(--hover-bg)] text-[var(--accent-ink)] border border-[var(--border)] font-mono">
          Resume KB
        </div>
      </div>

      {/* Messages View Area */}
      <div
        ref={messageContainerRef}
        className="flex-1 overflow-y-auto px-4 py-4 space-y-3.5 min-h-[180px]"
      >
        {messages.map((m) => (
          <div
            key={m.id}
            className={`flex gap-2.5 max-w-[85%] ${
              m.role === "user" ? "ml-auto flex-row-reverse" : "mr-auto"
            }`}
          >
            <div
              className={`flex items-center justify-center w-7 h-7 rounded-full shrink-0 border ${
                m.isError
                  ? "bg-rose-500/10 text-rose-500 border-rose-500/40"
                  : m.role === "user"
                  ? "bg-[var(--accent)] text-[var(--accent-fg)] border-[var(--border)]"
                  : "bg-[var(--hover-bg)] text-[var(--accent-ink)] border-[var(--border)]"
              }`}
            >
              {m.role === "user" ? (
                <User className="w-4 h-4" />
              ) : (
                <Bot className="w-4 h-4" />
              )}
            </div>
            <div
              className={`px-3 py-2.5 rounded-2xl text-xs leading-relaxed ${
                m.isError
                  ? "bg-rose-500/10 text-rose-600 dark:text-rose-400 rounded-tl-none border border-rose-500/30"
                  : m.role === "user"
                  ? "bg-[var(--accent)] text-[var(--accent-fg)] rounded-tr-none"
                  : "bg-[var(--bg)] text-[var(--text)] rounded-tl-none border border-[var(--border)]"
              }`}
            >
              {m.content}
            </div>
          </div>
        ))}
        {isTyping && (
          <div className="flex gap-2.5 max-w-[85%] mr-auto">
            <div className="flex items-center justify-center w-7 h-7 rounded-full bg-[var(--hover-bg)] text-[var(--accent-ink)] border border-[var(--border)]">
              <Bot className="w-4 h-4" />
            </div>
            <div className="px-3 py-2 bg-[var(--bg)] border border-[var(--border)] rounded-2xl rounded-tl-none text-[var(--accent-ink)]">
              <div className="typing-row">
                <span className="tr-dot"></span>
                <span className="tr-dot"></span>
                <span className="tr-dot"></span>
              </div>
            </div>
          </div>
        )}
        <div ref={chatEndRef} />
      </div>

      {/* Preset Action Suggestions */}
      {messages.length === 1 && (
        <div className="px-4 pb-3 flex flex-wrap gap-1.5">
          {PRESETS.map((preset) => (
            <button
              key={preset}
              disabled={isTyping}
              onClick={() => handleSendMessage(preset)}
              className="text-[10px] px-2.5 py-1.5 rounded-lg border border-[var(--border)] bg-[var(--bg)] hover:border-[var(--accent-secondary)] hover:bg-[var(--hover-bg)] text-[var(--text-secondary)] hover:text-[var(--accent-ink)] transition duration-200 cursor-pointer text-left disabled:opacity-50"
            >
              {preset}
            </button>
          ))}
        </div>
      )}

      {/* Box Input Handler */}
      <div className="p-3 border-t border-[var(--border)] bg-[var(--bg-section)]">
        <div className="relative flex items-center bg-[var(--bg)] rounded-xl border border-[var(--border)] focus-within:border-[var(--accent)] transition duration-200">
          <input
            id="ci"
            type="text"
            className="flex-1 bg-transparent px-3.5 py-2.5 pb-2.5 text-xs text-[var(--text)] placeholder:text-[var(--text-secondary)]/70 focus:outline-none pr-16 disabled:opacity-60"
            placeholder={isTyping ? "AlviaGPT is thinking..." : "Ask AlviaGPT..."}
            value={input}
            disabled={isTyping}
            onChange={(e) => setInput(e.target.value)}
            onKeyDown={(e) => {
              if (e.key === "Enter") {
                e.preventDefault();
                handleSendMessage();
              }
            }}
          />
          <div className="absolute right-2 flex items-center gap-1">
            <button
              onClick={handleVoiceInput}
              aria-label="Use Microphone"
              type="button"
              disabled={isTyping}
              className={`p-1.5 rounded-lg cursor-pointer transition disabled:opacity-40 ${
                isListening
                  ? "text-rose-500 bg-rose-500/10"
                  : "text-[var(--text-secondary)] hover:text-[var(--accent-ink)] hover:bg-[var(--hover-bg)]"
              }`}
            >
              <Mic className="w-4 h-4" />
            </button>
            <button
              onClick={() => handleSendMessage()}
              aria-label="Send query"
              type="button"
              disabled={isTyping || !input.trim()}
              className="p-1.5 rounded-lg bg-[var(--accent)] text-[var(--accent-fg)] hover:opacity-90 cursor-pointer transition disabled:opacity-40 disabled:cursor-not-allowed"
            >
              <Send className="w-3.5 h-3.5" />
            </button>
          </div>
        </div>
        <div className="mt-1.5 text-[9px] text-[var(--text-secondary)] text-center flex items-center justify-center gap-1.5">
          <span>Type &amp; Enter or click the send button</span>
          <span className="flex items-center gap-0.5">
            <CornerDownLeft className="w-2.5 h-2.5" />
          </span>
        </div>
      </div>
    </div>
  );
}
