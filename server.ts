/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import express from "express";
import path from "path";
import dotenv from "dotenv";
import { GoogleGenAI, Content } from "@google/genai";

if (process.env.NODE_ENV !== "production") {
  dotenv.config();
}

const KB = [
  {
    tags: [
      "who",
      "alvia",
      "noronha",
      "about",
      "herself",
      "introduce",
      "person",
      "graduate",
      "background",
      "she",
      "location",
      "shivamogga",
      "shimoga",
    ],
    content:
      "Alvia Noronha is an Artificial Intelligence and Machine Learning Engineering graduate based in Shivamogga, Karnataka, India. Her experience spans Machine Learning, Data Analytics, Python, SQL, and Full-Stack Development, and she is focused on Data Science, Machine Learning, Data Analytics, and AI Engineering roles.",
  },
  {
    tags: [
      "education",
      "cgpa",
      "grade",
      "marks",
      "score",
      "jnnce",
      "college",
      "school",
      "puc",
      "degree",
    ],
    content:
      "Alvia Noronha holds a Bachelor of Engineering in Artificial Intelligence and Machine Learning from Jawaharlal Nehru New College of Engineering, Shimoga, India (2022–2026) with a CGPA of 8.9. Earlier, she completed her Pre-University Course at St. Joseph's Aksharadhama PU College (2020–2022) with 85.6%, and 10th Standard (KSEEB) at Mary Immaculate Girls High School (2020) with 82.56%.",
  },
  {
    tags: [
      "project",
      "churnradar",
      "churn",
      "saas",
      "revenue",
      "prediction",
      "power bi",
      "fastapi",
      "histgradientboosting",
    ],
    content:
      "ChurnRadar – Customer Churn Prediction and Revenue Rescue is Alvia Noronha's featured Data Science, Machine Learning, and Business Intelligence project. It is an end-to-end B2B SaaS churn prediction system built with Python, SQL, PostgreSQL, Pandas, NumPy, Scikit-learn, FastAPI, React.js, Power BI, and DAX, using HistGradientBoosting, point-in-time feature engineering, and isotonic calibration, achieving 0.937 ROC AUC and 0.678 PR AUC on synthetic-data validation.",
  },
  {
    tags: [
      "project",
      "research",
      "companion",
      "nlp",
      "faiss",
      "bm25",
      "llm",
      "offline",
      "django",
      "youtube",
    ],
    content:
      "AI Research Companion is an offline AI-powered research assistant built with Python, FAISS, BM25, NLP, Local LLMs, Django, and React.js. It analyzes research papers and YouTube video content using semantic and keyword-based search, text summarization, and question generation while preserving data privacy through offline processing.",
  },
  {
    tags: [
      "project",
      "queue",
      "digital",
      "token",
      "supabase",
      "typescript",
      "tailwind",
      "react",
    ],
    content:
      "Digital Queue Management System is a responsive full-stack web application built with React.js, TypeScript, Tailwind CSS, and Supabase. It provides secure authentication, dynamic token generation, real-time queue updates, queue tracking, and wait-time estimation.",
  },
  {
    tags: [
      "experience",
      "internship",
      "work",
      "arhitha",
      "agrobot",
      "ekathva",
      "jnnacm",
      "treasurer",
      "acm",
    ],
    content:
      "Alvia Noronha's experience includes Full-Stack and App Development Intern at Arhitha Agrobot Pvt Ltd. in Bangalore (January 2026 – Present) building an agricultural operations platform with Node.js, Express.js, React.js, PostgreSQL, and Prisma ORM; Full Stack Development Intern at Ekathva Innovations Pvt Ltd. in Shimoga (September 2024 – July 2025); and Joint-Treasurer at JNNACM Student Chapter at JNNCE, Shimoga (December 2024 – December 2025).",
  },
  {
    tags: [
      "skills",
      "tech",
      "stack",
      "programming",
      "python",
      "sql",
      "react",
      "power bi",
      "languages",
      "soft",
      "tools",
      "databases",
    ],
    content:
      "Alvia's technical skills include Programming (Python, C, JavaScript, SQL), Data Analytics (Data Analysis, Data Visualization, Power BI, Microsoft Excel, A/B Testing), Machine Learning and AI (Machine Learning, Deep Learning, NLP, Semantic Search, Scikit-learn, FAISS, BM25), Libraries (Pandas, NumPy, Scikit-learn), Web Development (HTML, CSS, React.js, Node.js, Express.js, TypeScript, Tailwind CSS, FastAPI), Databases (PostgreSQL, MySQL, Supabase, Prisma ORM), and Tools (Git, GitHub, Jupyter Notebook, Google Colab, VS Code). Her soft skills are Leadership, Team Collaboration, Problem Solving, Communication, and Time Management, and she speaks English, Hindi, Kannada, and Konkani.",
  },
  {
    tags: [
      "certifications",
      "certificate",
      "nptel",
      "iit",
      "great learning",
      "linkedin learning",
      "cloud",
      "cyber",
    ],
    content:
      "Alvia's certifications include Cloud Computing from NPTEL (IIT Kharagpur), Cyber Security and Privacy from NPTEL (IIT Madras), Data Structures in C and Python for Data Analysis from Great Learning Academy, and Networking Foundations from LinkedIn Learning.",
  },
  {
    tags: ["contact", "email", "phone", "linkedin", "github", "reach", "hire"],
    content:
      "You can contact Alvia Noronha via email at alvianoronha7@gmail.com or phone at 8762468068. She is based in Shivamogga, Karnataka, India, with profiles at linkedin.com/in/alvia-noronha-1b52502ab and github.com/alvianoronha.",
  },
];

function retrieve(query: string, topK: number = 3): string[] {
  const q = query.toLowerCase();
  const words = q.split(/\s+/).filter((w) => w.length > 2);
  const scored = KB.map((chunk) => {
    let score = 0;
    chunk.tags.forEach((tag) => {
      if (q.includes(tag)) score += 3;
    });
    words.forEach((w) => {
      chunk.tags.forEach((tag) => {
        if (tag.includes(w) || w.includes(tag)) score += 1;
      });
      if (w.length > 3 && chunk.content.toLowerCase().includes(w)) {
        score += 2;
      }
    });
    return { chunk, score };
  });

  const results = scored
    .sort((a, b) => b.score - a.score)
    .slice(0, topK)
    .filter((x) => x.score > 0);

  if (results.length === 0) {
    return [KB[0].content, KB[6].content];
  }
  return results.map((x) => x.chunk.content);
}

function buildPrompt(query: string): string {
  const topChunks = retrieve(query, 4);
  const remainingChunks = KB.map((entry) => entry.content).filter(
    (content) => !topChunks.includes(content)
  );
  const context =
    "\n=== MOST RELEVANT INFO ===\n" +
    topChunks.join("\n\n") +
    (remainingChunks.length > 0
      ? "\n\n=== ADDITIONAL PORTFOLIO FACTS ===\n" + remainingChunks.join("\n\n")
      : "");
  return (
    "You are AlviaGPT, an assistant on Alvia Noronha's portfolio website.\n" +
    "Rules:\n" +
    "- Answer in 2-4 clear, natural sentences. Be friendly and informative.\n" +
    "- Do NOT use emojis, bullet points, asterisks, or any special symbols.\n" +
    '- Write in plain flowing prose. If listing things, use "and" or commas naturally.\n' +
    "- Only answer about Alvia Noronha. For anything else redirect to alvianoronha7@gmail.com.\n" +
    "- When mentioning ChurnRadar metrics (0.937 ROC AUC, 0.678 PR AUC), note that they are from synthetic-data validation.\n" +
    "- Use ONLY the provided context below. Never invent information.\n" +
    context
  );
}

function isValidSecret(key: string | undefined): boolean {
  if (!key) return false;
  const k = key.trim().toLowerCase();
  if (
    k === "" ||
    k.includes("placeholder") ||
    k.includes("paste your") ||
    k.includes("your_api_key") ||
    k.includes("your-api-key") ||
    k.includes("key_here") ||
    k.includes("my_gemini_api_key") ||
    k.includes("my_resend_api_key")
  ) {
    return false;
  }
  return true;
}

function stripHeaderNewlines(value: string): string {
  return value.replace(/[\r\n]+/g, " ").trim();
}

const app = express();
app.use(express.json({ limit: "64kb" }));

// Handle malformed JSON request bodies cleanly
app.use(
  (
    err: any,
    _req: express.Request,
    res: express.Response,
    next: express.NextFunction
  ) => {
    if (err instanceof SyntaxError && "body" in err) {
      return res.status(400).json({ error: "Invalid JSON request body." });
    }
    return next(err);
  }
);

const GEMINI_CHAT_MODEL = "gemini-3.1-flash-lite";
const GEMINI_MAX_RETRIES = 2;
const GEMINI_TIMEOUT_MS = 20000;
const GEMINI_ATTEMPT_TIMEOUT_MS = 10000;
const GEMINI_BASE_BACKOFF_MS = 500;

export function parseRetryAfterMs(err: any): number | null {
  const headerValue =
    err?.response?.headers?.get?.("retry-after") ??
    err?.headers?.["retry-after"] ??
    err?.retryAfter;

  if (typeof headerValue === "number" && Number.isFinite(headerValue) && headerValue >= 0) {
    return headerValue * 1000;
  }
  if (typeof headerValue === "string" && headerValue.trim()) {
    const trimmed = headerValue.trim();
    const seconds = Number(trimmed);
    if (Number.isFinite(seconds) && seconds >= 0) {
      return seconds * 1000;
    }
    const targetMs = Date.parse(trimmed);
    if (!Number.isNaN(targetMs)) {
      return Math.max(0, targetMs - Date.now());
    }
  }

  const rawMsg = String(err?.message || "");
  const match = rawMsg.match(/retry(?:\s+in|\s+after)?\s+(\d+(?:\.\d+)?)\s*s/i);
  if (match) {
    const parsedSec = Number(match[1]);
    if (Number.isFinite(parsedSec) && parsedSec >= 0) {
      return Math.ceil(parsedSec * 1000);
    }
  }
  return null;
}

function getHttpStatusFromError(err: any): number {
  if (typeof err?.status === "number") return err.status;
  if (typeof err?.code === "number") return err.code;
  const rawMsg = String(err?.message || "");
  try {
    const parsed = JSON.parse(rawMsg);
    if (typeof parsed?.error?.code === "number") {
      return parsed.error.code;
    }
  } catch {
    // Ignore non-JSON error messages
  }
  return 0;
}

function isRetryableGeminiError(err: any): boolean {
  if (err?.name === "AttemptTimeoutError") {
    return true;
  }
  const status = getHttpStatusFromError(err);
  if (status === 429 || status === 500 || status === 503) {
    return true;
  }
  if (status >= 400 && status < 500) {
    return false;
  }
  const msg = String(err?.message || "").toLowerCase();
  return (
    msg.includes("unavailable") ||
    msg.includes("high demand") ||
    msg.includes("resource_exhausted") ||
    msg.includes("rate limit")
  );
}

export async function generateWithRetry<T>(
  runAttempt: (signal: AbortSignal) => Promise<T>,
  options?: {
    maxRetries?: number;
    timeoutMs?: number;
    attemptTimeoutMs?: number;
    baseBackoffMs?: number;
    sleep?: (ms: number) => Promise<void>;
  }
): Promise<{ result: T; attempts: number }> {
  const maxRetries = options?.maxRetries ?? GEMINI_MAX_RETRIES;
  const timeoutMs = options?.timeoutMs ?? GEMINI_TIMEOUT_MS;
  const attemptTimeoutMs = options?.attemptTimeoutMs ?? GEMINI_ATTEMPT_TIMEOUT_MS;
  const baseBackoffMs = options?.baseBackoffMs ?? GEMINI_BASE_BACKOFF_MS;
  const sleep =
    options?.sleep ??
    ((ms: number) => new Promise<void>((resolve) => setTimeout(resolve, ms)));

  const deadline = Date.now() + timeoutMs;
  const overallController = new AbortController();
  const overallTimer = setTimeout(
    () => overallController.abort(new Error("Request timed out")),
    timeoutMs
  );

  try {
    const totalAttempts = maxRetries + 1;
    for (let attempt = 1; attempt <= totalAttempts; attempt++) {
      if (overallController.signal.aborted || Date.now() >= deadline) {
        const timeoutErr: any = new Error("AlviaGPT request timed out.");
        timeoutErr.status = 504;
        timeoutErr.name = "TimeoutError";
        throw timeoutErr;
      }

      const remainingBeforeAttempt = Math.max(1, deadline - Date.now());
      const perAttemptMs = Math.min(attemptTimeoutMs, remainingBeforeAttempt);
      const attemptController = new AbortController();
      let timedOutThisAttempt = false;

      const onOverallAbort = () => attemptController.abort(overallController.signal.reason);
      overallController.signal.addEventListener("abort", onOverallAbort, { once: true });
      const attemptTimer = setTimeout(() => {
        timedOutThisAttempt = true;
        attemptController.abort(new Error("Attempt timed out"));
      }, perAttemptMs);

      try {
        const result = await runAttempt(attemptController.signal);
        return { result, attempts: attempt };
      } catch (callErr: any) {
        if (overallController.signal.aborted) {
          const timeoutErr: any = new Error("AlviaGPT request timed out.");
          timeoutErr.status = 504;
          timeoutErr.name = "TimeoutError";
          throw timeoutErr;
        }

        const effectiveErr: any = timedOutThisAttempt
          ? Object.assign(new Error("AlviaGPT attempt timed out."), {
              status: 504,
              name: "AttemptTimeoutError",
            })
          : callErr;

        const canRetry = isRetryableGeminiError(effectiveErr) && attempt < totalAttempts;
        if (!canRetry) {
          if (effectiveErr?.name === "AttemptTimeoutError") {
            effectiveErr.name = "TimeoutError";
          }
          throw effectiveErr;
        }

        const remainingMs = deadline - Date.now();
        if (remainingMs <= 150) {
          throw effectiveErr;
        }

        const retryAfterMs = parseRetryAfterMs(effectiveErr);
        const exponentialMs = baseBackoffMs * 2 ** (attempt - 1);
        const jitterMs = Math.floor(Math.random() * 250);
        const rawDelayMs =
          retryAfterMs !== null ? Math.max(retryAfterMs, exponentialMs) : exponentialMs + jitterMs;
        const delayMs = Math.min(rawDelayMs, Math.max(0, remainingMs - 100));

        if (delayMs <= 0) {
          throw effectiveErr;
        }
        await sleep(delayMs);
      } finally {
        clearTimeout(attemptTimer);
        overallController.signal.removeEventListener("abort", onOverallAbort);
      }
    }
    throw new Error("Exhausted Gemini retry attempts.");
  } finally {
    clearTimeout(overallTimer);
  }
}

// API router for Portfolio Chatbot (AlviaGPT)
app.post("/api/chat", async (req, res) => {
  try {
    const { messages } = req.body ?? {};
    if (!Array.isArray(messages) || messages.length === 0) {
      return res.status(400).json({ error: "Messages array is required." });
    }

    const sanitized = messages
      .filter(
        (m: any) =>
          m &&
          (m.role === "user" || m.role === "assistant") &&
          typeof m.content === "string" &&
          m.content.trim().length > 0
      )
      .slice(-20)
      .map((m: any) => ({
        role: m.role as "user" | "assistant",
        content: m.content.trim().slice(0, 2000),
      }));

    if (sanitized.length === 0) {
      return res.status(400).json({ error: "Please enter a valid message." });
    }

    const lastMessage = sanitized[sanitized.length - 1];
    if (lastMessage.role !== "user") {
      return res
        .status(400)
        .json({ error: "The latest message must be from the user." });
    }

    const apiKey = process.env.GEMINI_API_KEY?.trim();
    if (!isValidSecret(apiKey)) {
      return res.status(503).json({
        error:
          "AlviaGPT is unavailable because GEMINI_API_KEY is not configured on the server. Add GEMINI_API_KEY in Settings > Secrets or .env.",
      });
    }

    const combinedQuery = sanitized
      .filter((m) => m.role === "user")
      .slice(-3)
      .map((m) => m.content)
      .join(" ");
    const question = lastMessage.content;
    const sysInstruction = buildPrompt(combinedQuery || question);

    // Build alternating Gemini chat history starting with a user turn
    const priorMessages = sanitized.slice(0, -1);
    const history: Content[] = [];
    for (const msg of priorMessages) {
      const geminiRole = msg.role === "assistant" ? "model" : "user";
      if (history.length === 0 && geminiRole !== "user") {
        continue;
      }
      const prev = history[history.length - 1];
      if (prev && prev.role === geminiRole) {
        prev.parts = [{ text: `${prev.parts?.[0]?.text ?? ""}\n${msg.content}` }];
      } else {
        history.push({ role: geminiRole, parts: [{ text: msg.content }] });
      }
    }

    let finalQuestion = question;
    if (history.length > 0 && history[history.length - 1].role === "user") {
      const trailingUser = history.pop();
      const trailingText = trailingUser?.parts?.[0]?.text;
      if (trailingText) {
        finalQuestion = `${trailingText}\n${question}`;
      }
    }

    const contents: Content[] = [
      ...history,
      { role: "user", parts: [{ text: finalQuestion }] },
    ];

    const ai = new GoogleGenAI({
      apiKey,
      httpOptions: {
        headers: {
          "User-Agent": "aistudio-build",
        },
      },
    });

    const { result: response } = await generateWithRetry((signal) =>
      ai.models.generateContent({
        model: GEMINI_CHAT_MODEL,
        contents,
        config: {
          systemInstruction: sysInstruction,
          abortSignal: signal,
        },
      })
    );

    const reply = response?.text?.trim();

    if (!reply) {
      return res.status(502).json({
        error: "AlviaGPT received an empty response from the AI service.",
      });
    }

    return res.json({
      choices: [
        {
          message: {
            role: "assistant",
            content: reply,
          },
        },
      ],
    });
  } catch (err: any) {
    console.error("Express /api/chat error:", err);
    const status = getHttpStatusFromError(err) || 500;
    const rawMsg = String(err?.message || "");
    const lowerMsg = rawMsg.toLowerCase();

    let cleanUpstreamMsg = rawMsg;
    try {
      const parsed = JSON.parse(rawMsg);
      if (parsed?.error?.message) {
        cleanUpstreamMsg = String(parsed.error.message);
      }
    } catch {
      // Keep rawMsg if not JSON
    }

    if (status === 504 || err?.name === "TimeoutError" || err?.name === "AbortError") {
      return res.status(504).json({
        error:
          "AlviaGPT timed out waiting for the AI service. Please try again in a moment.",
      });
    }
    if (
      (status === 400 && lowerMsg.includes("api key")) ||
      lowerMsg.includes("api_key_invalid")
    ) {
      return res.status(400).json({
        error:
          "The configured GEMINI_API_KEY is invalid. Please update GEMINI_API_KEY in Settings > Secrets.",
      });
    }
    if (status === 401 || status === 403 || lowerMsg.includes("permission_denied")) {
      return res.status(status === 401 ? 401 : 403).json({
        error:
          "Gemini API authentication failed. Please check GEMINI_API_KEY in Settings > Secrets.",
      });
    }
    if (status === 429 || lowerMsg.includes("resource_exhausted")) {
      return res.status(429).json({
        error:
          "AlviaGPT rate limit reached. Please wait a moment and try again.",
      });
    }
    if (status === 503 || lowerMsg.includes("unavailable")) {
      return res.status(503).json({
        error:
          "AlviaGPT's AI model is temporarily experiencing high demand. Please try again in a few seconds.",
      });
    }
    if (status === 404 || lowerMsg.includes("not_found")) {
      return res.status(502).json({
        error:
          "Configured Gemini model was not found or is unsupported for this API key.",
      });
    }
    return res.status(502).json({
      error: `AlviaGPT could not reach the AI service right now: ${cleanUpstreamMsg.slice(0, 160) || "Upstream error"}`,
    });
  }
});

// API route for Contact form submissions via Resend
app.post("/api/email", async (req, res) => {
  try {
    const { from_name, from_email, subject, message } = req.body ?? {};

    if (
      typeof from_name !== "string" ||
      typeof from_email !== "string" ||
      typeof subject !== "string" ||
      typeof message !== "string"
    ) {
      return res.status(400).json({
        success: false,
        error: "Name, email, subject, and message are all required.",
      });
    }

    const cleanName = stripHeaderNewlines(from_name);
    const cleanEmail = stripHeaderNewlines(from_email);
    const cleanSubject = stripHeaderNewlines(subject);
    const cleanMessage = message.trim();

    if (!cleanName || cleanName.length > 120) {
      return res.status(400).json({
        success: false,
        error: "Please provide a valid name (1–120 characters).",
      });
    }
    if (
      !cleanEmail ||
      cleanEmail.length > 254 ||
      !/^[a-zA-Z0-9._%+-]+@[a-zA-Z0-9.-]+\.[a-zA-Z]{2,}$/.test(cleanEmail)
    ) {
      return res.status(400).json({
        success: false,
        error: "Please provide a valid email address.",
      });
    }
    if (!cleanSubject || cleanSubject.length > 200) {
      return res.status(400).json({
        success: false,
        error: "Please provide a valid subject (1–200 characters).",
      });
    }
    if (!cleanMessage || cleanMessage.length > 5000) {
      return res.status(400).json({
        success: false,
        error: "Please provide a message (1–5000 characters).",
      });
    }

    const resendApiKey = process.env.RESEND_API_KEY?.trim();
    if (!isValidSecret(resendApiKey)) {
      return res.status(503).json({
        success: false,
        error:
          "Email delivery service is not configured on the server (missing RESEND_API_KEY). Please email alvianoronha7@gmail.com directly.",
      });
    }

    const rawFrom = process.env.CONTACT_FROM_EMAIL
      ? stripHeaderNewlines(process.env.CONTACT_FROM_EMAIL)
      : "";
    const fromAddress =
      rawFrom && isValidSecret(rawFrom)
        ? rawFrom
        : "Alvia Portfolio <onboarding@resend.dev>";

    const rawTo = process.env.CONTACT_TO_EMAIL
      ? stripHeaderNewlines(process.env.CONTACT_TO_EMAIL)
      : "";
    const toAddress =
      rawTo && isValidSecret(rawTo) ? rawTo : "alvianoronha7@gmail.com";

    if (!/^[a-zA-Z0-9._%+-]+@[a-zA-Z0-9.-]+\.[a-zA-Z]{2,}$/.test(toAddress)) {
      return res.status(500).json({
        success: false,
        error:
          "Server recipient email (CONTACT_TO_EMAIL) is invalid. Please email alvianoronha7@gmail.com directly.",
      });
    }

    const emailBodyText = [
      "New Portfolio Contact Message",
      "-----------------------------",
      `Name: ${cleanName}`,
      `Email: ${cleanEmail}`,
      `Subject: ${cleanSubject}`,
      "",
      "Message:",
      cleanMessage,
    ].join("\n");

    const resendRes = await fetch("https://api.resend.com/emails", {
      method: "POST",
      headers: {
        Authorization: `Bearer ${resendApiKey}`,
        "Content-Type": "application/json",
      },
      body: JSON.stringify({
        from: fromAddress,
        to: [toAddress],
        reply_to: cleanEmail,
        subject: `[Portfolio] ${cleanSubject}`,
        text: emailBodyText,
      }),
      signal: AbortSignal.timeout(10000),
    });

    const resendData = await resendRes.json().catch(() => null);

    if (!resendRes.ok) {
      console.error("Resend API error:", resendRes.status, resendData);
      if (resendRes.status === 401) {
        return res.status(401).json({
          success: false,
          error:
            "Email service authentication failed (invalid RESEND_API_KEY). Please email alvianoronha7@gmail.com directly.",
        });
      }
      if (resendRes.status === 403) {
        return res.status(403).json({
          success: false,
          error:
            resendData?.message ||
            "Sender or domain is not verified in Resend. Verify your domain or set CONTACT_FROM_EMAIL to a verified Resend sender.",
        });
      }
      return res.status(502).json({
        success: false,
        error:
          resendData?.message ||
          "Email provider could not deliver the message. Please email alvianoronha7@gmail.com directly.",
      });
    }

    return res.json({
      success: true,
      id: resendData?.id,
      message: "Message delivered successfully!",
    });
  } catch (err: any) {
    console.error("Express /api/email error:", err);
    return res.status(502).json({
      success: false,
      error:
        "Unable to reach the email service right now. Please email alvianoronha7@gmail.com directly.",
    });
  }
});

// Ensure unmatched /api/* requests always return JSON rather than SPA HTML
app.use("/api", (_req, res) => {
  return res.status(404).json({ error: "API route not found." });
});

const isServerless = Boolean(
  process.env.VERCEL ||
    process.env.VERCEL_ENV ||
    process.env.AWS_LAMBDA_FUNCTION_NAME ||
    process.env.NOW_REGION
);
const isProd = process.env.NODE_ENV === "production" || isServerless;

if (!isServerless) {
  if (!isProd) {
    const setupVite = async () => {
      const { createServer: createViteServer } = await import("vite");
      const vite = await createViteServer({
        server: { middlewareMode: true },
        appType: "spa",
      });
      app.use(vite.middlewares);
    };
    setupVite().catch((err) => {
      console.error("Vite server initialization failed:", err);
    });
  } else {
    const distPath = path.join(process.cwd(), "dist");
    app.use(express.static(distPath));
    app.get("*", (req, res, next) => {
      res.sendFile(path.join(distPath, "index.html"), (err) => {
        if (err) next();
      });
    });
  }

  const PORT = 3000;
  app.listen(PORT, "0.0.0.0", () => {
    console.log(`Server starting on port ${PORT}`);
    console.log(`Environment: ${process.env.NODE_ENV || "development"}`);
  });
}

export default app;
