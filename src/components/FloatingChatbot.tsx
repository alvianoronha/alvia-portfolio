import React, { useState } from "react";
import { MessageSquare, X } from "lucide-react";
import { Chatbot } from "./Chatbot";

export function FloatingChatbot() {
  const [isOpen, setIsOpen] = useState(false);

  return (
    <>
      <button
        onClick={() => setIsOpen(!isOpen)}
        aria-label={isOpen ? "Close AlviaGPT assistant" : "Open AlviaGPT assistant"}
        className="fixed bottom-5 right-5 md:bottom-8 md:right-8 z-50 w-13 h-13 md:w-[55px] md:h-[55px] rounded-full bg-[var(--accent)] text-[var(--accent-fg)] flex items-center justify-center shadow-lg hover:opacity-95 hover:scale-105 transition cursor-pointer border border-[var(--border)]"
      >
        {isOpen ? <X size={26} /> : <MessageSquare size={26} />}
      </button>

      <div
        aria-hidden={!isOpen}
        className={
          isOpen
            ? "fixed bottom-22 right-4 md:bottom-28 md:right-8 z-50 w-[calc(100vw-2rem)] sm:w-80 h-[400px] shadow-2xl rounded-2xl overflow-hidden border border-[var(--border)]"
            : "hidden"
        }
      >
        <Chatbot />
      </div>
    </>
  );
}
