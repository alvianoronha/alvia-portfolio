/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import {
  CertificationEntry,
  EducationEntry,
  Project,
  SkillGroup,
  WorkEntry,
} from "./types";

export const PROFILE = {
  name: "Alvia Noronha",
  location: "Shivamogga, Karnataka, India",
  headline: "AI & ML Engineer",
  email: "alvianoronha7@gmail.com",
  phone: "8762468068",
  phoneHref: "tel:8762468068",
  linkedinUrl: "https://www.linkedin.com/in/alvia-noronha-1b52502ab",
  linkedinDisplay: "in/alvia-noronha-1b52502ab",
  githubUrl: "https://github.com/alvianoronha",
  githubDisplay: "github.com/alvianoronha",
  about:
    "I am an Artificial Intelligence and Machine Learning Engineering graduate with a strong interest in building intelligent solutions and solving real-world problems through technology.",
  aboutParagraphs: [
    "I am an Artificial Intelligence and Machine Learning Engineering graduate with a strong interest in building intelligent solutions and solving real-world problems through technology.",
    "My experience spans Machine Learning, Data Analytics, Python, SQL, and Full-Stack Development. I enjoy working with data, developing predictive models, building AI-powered applications, and transforming complex information into meaningful insights.",
    "Through my internship experience and projects, including ChurnRadar, an end-to-end customer churn prediction and revenue analytics platform, I have explored how AI and data-driven technologies can address practical business challenges.",
    "I am continuously learning and strengthening my skills in Data Science, Machine Learning, and Artificial Intelligence, with the goal of contributing to impactful technology solutions.",
  ],
  resumeAssetPath: "/assets/aistudio/Alvia_resume__4__8d776930.pdf",
  resumeDownloadName: "Alvia_Noronha_Resume.pdf",
};

export const PROJECTS: Project[] = [
  {
    title: "ChurnRadar – Customer Churn Prediction and Revenue Rescue",
    subtitle: "Data Science | Machine Learning | Business Intelligence",
    emoji: "📊",
    gradient: "linear-gradient(140deg, #633B4B, #D58BA4)",
    about:
      "ChurnRadar is an end-to-end B2B SaaS customer churn prediction and revenue rescue system. It identifies customers likely to churn within 90 days, explains account-level churn reasons, estimates annual recurring revenue at risk, and helps businesses evaluate retention strategies.",
    features: [
      "Developed an end-to-end customer churn prediction pipeline using Python and Machine Learning.",
      "Built a predictive model using HistGradientBoosting, point-in-time feature engineering, and isotonic calibration to generate churn probabilities and account-level reason codes.",
      "Performed out-of-time validation, achieving 0.937 ROC AUC and 0.678 PR AUC on a synthetic dataset.",
      "Developed SQL-based analytics, interactive Power BI dashboards, and a React dashboard with FastAPI to visualize customer risk, revenue exposure, and simulate retention discount strategies.",
    ],
    link: "https://github.com/alvianoronha/churnradar",
    year: "Data Science & ML",
    tech: [
      "Python",
      "SQL",
      "PostgreSQL",
      "Pandas",
      "NumPy",
      "Scikit-learn",
      "FastAPI",
      "React.js",
      "Power BI",
      "DAX",
    ],
    featured: true,
    badge: "Featured Project",
    category: "data-ml",
  },
  {
    title: "AI Research Companion",
    subtitle: "Artificial Intelligence | NLP",
    emoji: "🧠",
    gradient: "linear-gradient(140deg, #493744, #E9A6BA)",
    about:
      "An offline AI-powered research assistant designed to analyze research papers and YouTube video content, helping users retrieve relevant information and generate meaningful insights.",
    features: [
      "Developed an offline research assistant for analyzing research papers and video content.",
      "Implemented semantic and keyword-based search using FAISS and BM25.",
      "Integrated NLP and local language models for text summarization, question generation, and content analysis.",
      "Focused on data privacy through offline processing.",
    ],
    year: "AI & NLP",
    tech: ["Python", "FAISS", "BM25", "NLP", "Local LLMs", "Django", "React.js"],
    featured: false,
    category: "ai-nlp",
  },
  {
    title: "Digital Queue Management System",
    subtitle: "Full-Stack Web Development",
    emoji: "🎫",
    gradient: "linear-gradient(140deg, #967985, #D58BA4)",
    about:
      "A responsive digital queue management application designed to simplify customer queue handling and improve service coordination.",
    features: [
      "Developed a responsive web application for digital token generation and queue management.",
      "Implemented secure authentication, dynamic token generation, and real-time queue updates using Supabase.",
      "Designed queue tracking and wait-time estimation features to improve service coordination and reduce manual queue management.",
    ],
    year: "Full-Stack Web",
    tech: ["React.js", "TypeScript", "Tailwind CSS", "Supabase"],
    featured: false,
    category: "fullstack",
  },
];

export const WORK_ENTRIES: WorkEntry[] = [
  {
    company: "Arhitha Agrobot Pvt Ltd.",
    role: "Full-Stack and App Development Intern",
    period: "January 2026 – Present",
    locationOrMode: "Bangalore, India",
    bullets: [
      "Developed a full-stack agricultural operations platform using Node.js, Express.js, React.js, and PostgreSQL.",
      "Designed responsive frontend interfaces and implemented backend APIs with optimized database schemas using PostgreSQL and Prisma ORM.",
      "Developed key modules including labour hiring, trading, production calculator, and analytics dashboard to streamline agricultural operations.",
    ],
    tagsLabel: "Technologies",
    tags: ["Node.js", "Express.js", "React.js", "PostgreSQL", "Prisma ORM"],
    category: "internship",
    badgeBg: "#E9A6BA",
    badgeFg: "#4A2635",
  },
  {
    company: "Ekathva Innovations Pvt Ltd.",
    role: "Full Stack Development Intern",
    period: "September 2024 – July 2025",
    locationOrMode: "Shimoga, India",
    bullets: [
      "Developed responsive full-stack web applications using HTML, CSS, JavaScript, and modern web development practices.",
      "Worked on frontend and backend development, focusing on application functionality, usability, and performance.",
      "Implemented application features and gained practical experience in real-world software development workflows.",
    ],
    tagsLabel: "Technologies",
    tags: ["HTML", "CSS", "JavaScript", "Full-Stack Development"],
    category: "internship",
    badgeBg: "#D58BA4",
    badgeFg: "#4A2635",
  },
  {
    company: "JNNACM Student Chapter",
    role: "Joint-Treasurer",
    period: "December 2024 – December 2025",
    locationOrMode: "JNNCE, Shimoga, India",
    bullets: [
      "Managed financial operations, budgeting, and fund allocation for student chapter events and activities.",
      "Maintained financial documentation and reports to ensure transparency and organized chapter operations.",
      "Collaborated with student teams to coordinate activities and encourage participation in ACM initiatives.",
    ],
    tagsLabel: "Skills",
    tags: ["Leadership", "Team Collaboration", "Budgeting", "Financial Operations"],
    category: "leadership",
    badgeBg: "#633B4B",
    badgeFg: "#FFF5F7",
  },
];

export const SKILL_GROUPS: SkillGroup[] = [
  {
    title: "Programming",
    items: ["Python", "C", "JavaScript", "SQL"],
  },
  {
    title: "Data Analytics",
    items: [
      "Data Analysis",
      "Data Visualization",
      "Power BI",
      "Microsoft Excel",
      "A/B Testing",
    ],
  },
  {
    title: "Machine Learning and AI",
    items: [
      "Machine Learning",
      "Deep Learning",
      "Natural Language Processing (NLP)",
      "Semantic Search",
      "Scikit-learn",
      "FAISS",
      "BM25",
    ],
  },
  {
    title: "Libraries",
    items: ["Pandas", "NumPy", "Scikit-learn"],
  },
  {
    title: "Web Development",
    items: [
      "HTML",
      "CSS",
      "React.js",
      "Node.js",
      "Express.js",
      "TypeScript",
      "Tailwind CSS",
      "FastAPI",
    ],
  },
  {
    title: "Databases",
    items: ["PostgreSQL", "MySQL", "Supabase", "Prisma ORM"],
  },
  {
    title: "Tools",
    items: ["Git", "GitHub", "Jupyter Notebook", "Google Colab", "VS Code"],
  },
];

export const SOFT_SKILLS: string[] = [
  "Leadership",
  "Team Collaboration",
  "Problem Solving",
  "Communication",
  "Time Management",
];

export const LANGUAGES: string[] = ["English", "Hindi", "Kannada", "Konkani"];

export const EDUCATION: EducationEntry[] = [
  {
    institution: "Jawaharlal Nehru New College of Engineering",
    degree: "Bachelor of Engineering in Artificial Intelligence and Machine Learning",
    period: "2022 – 2026",
    location: "Shimoga, India",
    score: "CGPA: 8.9",
  },
  {
    institution: "St. Joseph's Aksharadhama PU College",
    degree: "Pre-University Course",
    period: "2020 – 2022",
    location: "Shimoga, India",
    score: "Percentage: 85.6%",
  },
  {
    institution: "Mary Immaculate Girls High School",
    degree: "10th Standard (KSEEB)",
    period: "2020",
    location: "Shimoga, India",
    score: "Percentage: 82.56%",
  },
];

export const CERTIFICATIONS: CertificationEntry[] = [
  {
    title: "Cloud Computing",
    issuer: "NPTEL, IIT Kharagpur",
  },
  {
    title: "Cyber Security and Privacy",
    issuer: "NPTEL, IIT Madras",
  },
  {
    title: "Data Structures in C",
    issuer: "Great Learning Academy",
  },
  {
    title: "Python for Data Analysis",
    issuer: "Great Learning Academy",
  },
  {
    title: "Networking Foundations",
    issuer: "LinkedIn Learning",
  },
];

export const KB = [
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
      "Alvia Noronha is an Artificial Intelligence and Machine Learning engineering graduate based in Shivamogga, Karnataka, India. She has hands-on experience in Python, SQL, Data Analytics, Machine Learning, NLP, and full-stack development, and is interested in Data Analytics, Data Science, Machine Learning, and AI roles.",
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
