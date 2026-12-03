/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import express from "express";
import path from "path";
import dotenv from "dotenv";
import { GoogleGenAI, Content, ThinkingLevel } from "@google/genai";

if (process.env.NODE_ENV !== "production") {
  dotenv.config();
}

const PORTFOLIO_SYSTEM_PROMPT =
  "You are AlviaGPT, the portfolio assistant for Alvia Noronha. " +
  "Answer concisely in 2-4 clear sentences (under 150 words) in plain flowing prose without emojis, bullet points, asterisks, or markdown symbols. " +
  "Use only the facts below, note that ChurnRadar's 0.937 ROC AUC and 0.678 PR AUC come from synthetic-data validation, and redirect off-topic questions to alvianoronha7@gmail.com.\n\n" +
  "PROFILE: Alvia Noronha is an AI & ML Engineering graduate in Shivamogga, Karnataka, India (email: alvianoronha7@gmail.com, phone: 8762468068, GitHub: github.com/alvianoronha, LinkedIn: linkedin.com/in/alvia-noronha-1b52502ab), targeting Data Science, Machine Learning, Data Analytics, and AI Engineering roles.\n" +
  "EDUCATION: B.E. in AI & ML at Jawaharlal Nehru New College of Engineering, Shimoga (2022-2026, CGPA 8.9); Pre-University at St. Joseph's Aksharadhama PU College (2020-2022, 85.6%); 10th Standard KSEEB at Mary Immaculate Girls High School (2020, 82.56%).\n" +
  "EXPERIENCE: Full-Stack and App Development Intern at Arhitha Agrobot Pvt Ltd., Bangalore (Jan 2026-Present) building an agricultural operations platform (labour hiring, trading, production calculator, analytics dashboard) with Node.js, Express.js, React.js, PostgreSQL, and Prisma ORM; Full Stack Development Intern at Ekathva Innovations Pvt Ltd., Shimoga (Sep 2024-Jul 2025) building web apps with HTML, CSS, and JavaScript; Joint-Treasurer at JNNACM Student Chapter, JNNCE Shimoga (Dec 2024-Dec 2025).\n" +
  "PROJECTS: 1) ChurnRadar (featured): B2B SaaS customer churn prediction and revenue rescue platform built with Python, SQL, PostgreSQL, Pandas, NumPy, Scikit-learn, FastAPI, React.js, Power BI, and DAX using HistGradientBoosting, point-in-time features, and isotonic calibration (0.937 ROC AUC, 0.678 PR AUC on synthetic-data validation). 2) AI Research Companion: offline NLP research paper and YouTube analyzer using Python, FAISS, BM25, Local LLMs, Django, and React.js. 3) Digital Queue Management System: responsive queue and token app using React.js, TypeScript, Tailwind CSS, and Supabase.\n" +
  "SKILLS: Programming (Python, C, JavaScript, SQL); Data Analytics (Data Analysis, Data Visualization, Power BI, Excel, A/B Testing); ML & AI (Machine Learning, Deep Learning, NLP, Semantic Search, Scikit-learn, FAISS, BM25, Pandas, NumPy); Web & DB (HTML, CSS, React.js, Node.js, Express.js, TypeScript, Tailwind CSS, FastAPI, PostgreSQL, MySQL, Supabase, Prisma ORM); Tools (Git, GitHub, Jupyter, Google Colab, VS Code); Soft skills (Leadership, Team Collaboration, Problem Solving, Communication, Time Management); Languages (English, Hindi, Kannada, Konkani).\n" +
  "CERTIFICATIONS: Cloud Computing (NPTEL, IIT Kharagpur); Cyber Security and Privacy (NPTEL, IIT Madras); Data Structures in C and Python for Data Analysis (Great Learning Academy); Networking Foundations (LinkedIn Learning).";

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
const GEMINI_MAX_RETRIES = 1;
const GEMINI_TIMEOUT_MS = 15000;
const GEMINI_ATTEMPT_TIMEOUT_MS = 10000;
const GEMINI_BASE_BACKOFF_MS = 350;
const MAX_CHAT_HISTORY_MESSAGES = 6;

let cachedGeminiClient: { apiKey: string; client: GoogleGenAI } | null = null;

function getGeminiClient(apiKey: string): GoogleGenAI {
  if (cachedGeminiClient && cachedGeminiClient.apiKey === apiKey) {
    return cachedGeminiClient.client;
  }
  const client = new GoogleGenAI({
    apiKey,
    httpOptions: {
      headers: {
        "User-Agent": "aistudio-build",
      },
    },
  });
  cachedGeminiClient = { apiKey, client };
  return client;
}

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

function runWithAbortRace<T>(
  signal: AbortSignal,
  fn: (signal: AbortSignal) => Promise<T>
): Promise<T> {
  return new Promise<T>((resolve, reject) => {
    if (signal.aborted) {
      reject(signal.reason || new DOMException("Aborted", "AbortError"));
      return;
    }
    const onAbort = () => {
      reject(signal.reason || new DOMException("Aborted", "AbortError"));
    };
    signal.addEventListener("abort", onAbort, { once: true });
    Promise.resolve()
      .then(() => fn(signal))
      .then(
        (val) => {
          signal.removeEventListener("abort", onAbort);
          resolve(val);
        },
        (err) => {
          signal.removeEventListener("abort", onAbort);
          reject(err);
        }
      );
  });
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
    () => overallController.abort(Object.assign(new Error("AlviaGPT request timed out."), { status: 504, name: "TimeoutError" })),
    timeoutMs
  );

  try {
    const totalAttempts = maxRetries + 1;
    for (let attempt = 1; attempt <= totalAttempts; attempt++) {
      if (overallController.signal.aborted || Date.now() >= deadline) {
        throw Object.assign(new Error("AlviaGPT request timed out."), {
          status: 504,
          name: "TimeoutError",
        });
      }

      const remainingBeforeAttempt = Math.max(1, deadline - Date.now());
      const perAttemptMs = Math.min(attemptTimeoutMs, remainingBeforeAttempt);
      const attemptController = new AbortController();
      let timedOutThisAttempt = false;

      const onOverallAbort = () => attemptController.abort(overallController.signal.reason);
      overallController.signal.addEventListener("abort", onOverallAbort, { once: true });
      const attemptTimer = setTimeout(() => {
        timedOutThisAttempt = true;
        attemptController.abort(
          Object.assign(new Error("AlviaGPT attempt timed out."), {
            status: 504,
            name: "AttemptTimeoutError",
          })
        );
      }, perAttemptMs);

      const attemptStart = Date.now();
      try {
        const result = await runWithAbortRace(attemptController.signal, runAttempt);
        console.info(
          `[AlviaGPT] model=${GEMINI_CHAT_MODEL} attempt=${attempt} status=200 durationMs=${Date.now() - attemptStart}`
        );
        return { result, attempts: attempt };
      } catch (callErr: any) {
        const attemptMs = Date.now() - attemptStart;
        if (overallController.signal.aborted) {
          console.warn(
            `[AlviaGPT] model=${GEMINI_CHAT_MODEL} attempt=${attempt} overallTimeoutMs=${attemptMs}`
          );
          throw Object.assign(new Error("AlviaGPT request timed out."), {
            status: 504,
            name: "TimeoutError",
          });
        }

        const effectiveErr: any = timedOutThisAttempt
          ? Object.assign(new Error("AlviaGPT attempt timed out."), {
              status: 504,
              name: "AttemptTimeoutError",
            })
          : callErr;

        console.warn(
          `[AlviaGPT] model=${GEMINI_CHAT_MODEL} attempt=${attempt} status=${getHttpStatusFromError(effectiveErr) || effectiveErr?.name || "error"} durationMs=${attemptMs}`
        );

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
        const jitterMs = Math.floor(Math.random() * 150);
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
  const reqStart = Date.now();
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
      .slice(-MAX_CHAT_HISTORY_MESSAGES)
      .map((m: any) => ({
        role: m.role as "user" | "assistant",
        content: m.content.trim().slice(0, 1500),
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

    const question = lastMessage.content;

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

    const ai = getGeminiClient(apiKey as string);
    const prepMs = Date.now() - reqStart;

    const { result: response, attempts } = await generateWithRetry((signal) =>
      ai.models.generateContent({
        model: GEMINI_CHAT_MODEL,
        contents,
        config: {
          systemInstruction: PORTFOLIO_SYSTEM_PROMPT,
          thinkingConfig: { thinkingLevel: ThinkingLevel.MINIMAL },
          abortSignal: signal,
        },
      })
    );

    const reply = response?.text?.trim();
    console.info(
      `[AlviaGPT] completed model=${GEMINI_CHAT_MODEL} historyCount=${sanitized.length} prepMs=${prepMs} attempts=${attempts} totalMs=${Date.now() - reqStart}`
    );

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
    console.error(
      `Express /api/chat error (model=${GEMINI_CHAT_MODEL}, totalMs=${Date.now() - reqStart}):`,
      err
    );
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
