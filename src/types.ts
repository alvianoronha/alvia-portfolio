/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

export interface Project {
  title: string;
  subtitle: string;
  image?: string;
  emoji?: string;
  gradient: string;
  about: string;
  features: string[];
  link?: string;
  year: string;
  tech: string[];
  featured?: boolean;
  badge?: string;
  category: "data-ml" | "ai-nlp" | "fullstack";
}

export interface WorkEntry {
  company: string;
  role: string;
  period: string;
  locationOrMode?: string;
  description?: string;
  bullets: string[];
  tagsLabel?: string;
  tags?: string[];
  category: "internship" | "leadership";
  badgeBg: string;
  badgeFg: string;
}

export interface SkillGroup {
  title: string;
  items: string[];
}

export interface EducationEntry {
  institution: string;
  degree: string;
  period: string;
  location?: string;
  score: string;
}

export interface CertificationEntry {
  title: string;
  issuer: string;
}

export interface Message {
  id: string;
  role: "user" | "assistant";
  content: string;
  isError?: boolean;
}
