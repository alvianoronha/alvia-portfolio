/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import { Message } from "../types";

export const INITIAL_FAQS: string[] = [
  "Tell me about Alvia.",
  "List her technical skills and experience.",
  "What are her major projects?",
  "Tell me about ChurnRadar.",
  "Tell me about her internship experience.",
  "What certifications does she have?",
];

function normalizeQuestion(text: string): string {
  return text
    .toLowerCase()
    .replace(/[?.!,:'"-]+/g, " ")
    .replace(/\s+/g, " ")
    .trim();
}

function selectTopicCandidates(query: string): string[] {
  const q = query.toLowerCase();

  // Specific projects first
  if (
    q.includes("churnradar") ||
    q.includes("churn") ||
    q.includes("histgradientboosting") ||
    q.includes("roc auc") ||
    q.includes("pr auc") ||
    q.includes("calibration") ||
    q.includes("revenue rescue") ||
    q.includes("business problem") ||
    q.includes("validation metric")
  ) {
    return [
      "What business problem does ChurnRadar solve?",
      "Which technologies were used in ChurnRadar?",
      "How does its churn prediction model work?",
      "What validation metrics did it achieve?",
      "How does it visualize customer risk and revenue rescue?",
    ];
  }

  if (
    q.includes("research companion") ||
    q.includes("faiss") ||
    q.includes("bm25") ||
    q.includes("offline") ||
    q.includes("local llm") ||
    q.includes("youtube")
  ) {
    return [
      "Which technologies power AI Research Companion?",
      "How does its offline semantic search work?",
      "Tell me about ChurnRadar.",
      "Tell me about Digital Queue Management System.",
    ];
  }

  if (q.includes("queue") || q.includes("token") || q.includes("supabase")) {
    return [
      "What features does Digital Queue Management System have?",
      "Which technologies were used in the Queue System?",
      "What are her major projects?",
      "Tell me about her internship experience.",
    ];
  }

  // Specific internship / leadership entries
  if (q.includes("arhitha") || q.includes("agrobot") || q.includes("agricultural")) {
    return [
      "Which technologies did she use at Arhitha Agrobot?",
      "Tell me about her internship at Ekathva Innovations.",
      "Tell me about her role at JNNACM Student Chapter.",
      "What are her major projects?",
    ];
  }

  if (q.includes("ekathva")) {
    return [
      "What did she work on at Arhitha Agrobot?",
      "Which technologies did she use at Arhitha Agrobot?",
      "Tell me about her role at JNNACM Student Chapter.",
      "List her technical skills.",
    ];
  }

  if (q.includes("jnnacm") || q.includes("treasurer") || q.includes("acm")) {
    return [
      "Tell me about her internship experience.",
      "What soft skills does Alvia have?",
      "What are her major projects?",
      "What certifications does she have?",
    ];
  }

  // Certifications
  if (
    q.includes("certif") ||
    q.includes("nptel") ||
    q.includes("iit") ||
    q.includes("great learning") ||
    q.includes("linkedin learning") ||
    q.includes("cloud computing") ||
    q.includes("cyber")
  ) {
    return [
      "Which NPTEL certifications does she have?",
      "Does she have Python or Data Analytics certifications?",
      "What are her strongest technical skills?",
      "What is her educational background?",
    ];
  }

  // Skills before generic "internship/experience" so "skills and experience" hits Skills branch
  if (
    q.includes("skill") ||
    q.includes("programming") ||
    q.includes("python") ||
    q.includes("sql") ||
    q.includes("power bi") ||
    q.includes("database") ||
    q.includes("technolog") ||
    q.includes("tech stack") ||
    q.includes("languages") ||
    q.includes("tools")
  ) {
    return [
      "Which programming languages does she know?",
      "What did she work on at Arhitha Agrobot?",
      "Which AI/ML projects has she completed?",
      "What web and database technologies has she used?",
      "What certifications does she have?",
    ];
  }

  // Internships & work experience
  if (q.includes("intern") || q.includes("experience") || q.includes("work")) {
    return [
      "What did she work on at Arhitha Agrobot?",
      "Which technologies did she use at Arhitha Agrobot?",
      "Tell me about her internship at Ekathva Innovations.",
      "Tell me about her role at JNNACM Student Chapter.",
    ];
  }

  // Projects overview
  if (q.includes("project") || q.includes("built") || q.includes("developed")) {
    return [
      "Explain ChurnRadar.",
      "Tell me about AI Research Companion.",
      "Tell me about Digital Queue Management System.",
      "What technologies were used in her projects?",
    ];
  }

  // Education
  if (
    q.includes("education") ||
    q.includes("degree") ||
    q.includes("college") ||
    q.includes("jnnce") ||
    q.includes("cgpa") ||
    q.includes("school") ||
    q.includes("puc")
  ) {
    return [
      "What is her engineering degree and CGPA?",
      "What are her major projects?",
      "List her technical skills and experience.",
      "What certifications does she have?",
    ];
  }

  // Profile, roles, contact
  if (
    q.includes("alvia") ||
    q.includes("about") ||
    q.includes("role") ||
    q.includes("interested") ||
    q.includes("contact") ||
    q.includes("email") ||
    q.includes("who")
  ) {
    return [
      "List her technical skills.",
      "Tell me about her internship experience.",
      "What projects has she developed?",
      "What is ChurnRadar?",
      "What roles is she interested in?",
    ];
  }

  // Fallback for general/off-topic manual questions
  return [
    "What are her major projects?",
    "List her technical skills and experience.",
    "Tell me about her internship experience.",
    "What certifications does she have?",
  ];
}

export function getContextualFaqs(messages: Message[]): string[] {
  const userMessages = messages.filter((m) => m.role === "user");
  if (userMessages.length === 0) {
    return INITIAL_FAQS;
  }

  const latestUserText = userMessages[userMessages.length - 1].content;
  const recentNormalized = new Set(
    userMessages.slice(-2).map((m) => normalizeQuestion(m.content))
  );

  const candidates = selectTopicCandidates(latestUserText);
  const filtered = candidates.filter(
    (item) => !recentNormalized.has(normalizeQuestion(item))
  );

  if (filtered.length >= 3) {
    return filtered.slice(0, 5);
  }

  // Backfill up to 4 suggestions without repeating recent user prompts
  const result = [...filtered];
  for (const fallback of INITIAL_FAQS) {
    if (result.length >= 4) break;
    const norm = normalizeQuestion(fallback);
    if (
      !recentNormalized.has(norm) &&
      !result.some((existing) => normalizeQuestion(existing) === norm)
    ) {
      result.push(fallback);
    }
  }

  return result;
}
