// Central data store for Shivani B's portfolio.
// Edit or append entries here without modifying any React components.

export const profile = {
  name: "Shivani B",
  fullName: "Shivani Balakathiresan",
  initials: "SB",
  tagline: "CSE student building intelligent, real-world software",
  typingPhrases: [
    "AI/ML Enthusiast · Developer · Problem Solver",
    "Java · Python · React · MySQL",
    "Building Intelligent Systems",
  ],
  resumeUrl: null, // To show a "Download Resume" button, add public/resume.pdf and set this to `${import.meta.env.BASE_URL}resume.pdf`
};

export const navLinks = [
  { label: "About", href: "#about" },
  { label: "Experience", href: "#experience" },
  { label: "Skills", href: "#skills" },
  { label: "Projects", href: "#projects" },
  { label: "Achievements", href: "#achievements" },
  { label: "Profiles", href: "#profiles" },
  { label: "Contact", href: "#contact" },
];

export const about = {
  bio: [
    "I am a 2nd-year Computer Science & Engineering (AI & ML) undergraduate at Rajalakshmi Engineering College, Chennai, passionate about building intelligent systems and practical software that solves real-world problems.",
    "Outside of coding, I read widely across world literature and history, drawing perspective from how ideas evolve across centuries.",
  ],
  education: {
    degree: "B.E. Computer Science & Engineering",
    institution: "Rajalakshmi Engineering College",
    location: "Chennai, Tamil Nadu",
    year: "2nd Year · 2025 – 2029",
    cgpa: "9.2",
    highlights: [
      "Specialization in Artificial Intelligence & Machine Learning",
      "Hands-on projects in Java, Python, and full-stack web development",
      "Active competitor in national hackathons and engineering challenges",
    ],
  },
  interests: [
    "Artificial Intelligence & ML",
    "Data Science",
    "Full-Stack Development",
    "Literature",
    "History",
  ],
};

export const skillGroups = [
  {
    category: "Languages",
    items: ["Python", "Java", "C", "SQL", "JavaScript"],
  },
  {
    category: "Data Science & ML",
    items: [
      "Pandas",
      "NumPy",
      "Scikit-learn",
      "Matplotlib",
      "Seaborn",
      "SciPy",
      "Statsmodels",
      "NLTK",
    ],
  },
  {
    category: "Web Development",
    items: ["React", "HTML/CSS", "Tailwind CSS", "REST APIs"],
  },
  {
    category: "Databases",
    items: ["MySQL", "JDBC", "Stored Procedures", "Triggers & Views"],
  },
  {
    category: "Tools & Workflow",
    items: ["Git", "GitHub", "VS Code", "Jupyter", "Google Colab"],
  },
];

export const projects = [
  {
    id: "novabank",
    title: "NovaBank — Bank Account Management System",
    description:
      "Full-stack banking platform with a web dashboard and a console CLI. Supports savings & current accounts, deposits, withdrawals, atomic fund transfers, fixed deposits, loans with EMI payments, branch reports, and CSV export of the transaction ledger. Built on a Java REST backend with PostgreSQL (Supabase) stored functions, triggers, and views.",
    tech: ["Java", "PostgreSQL", "Supabase", "JDBC", "REST API", "HTML/CSS/JS", "OOP"],
    githubUrl: "https://github.com/shivanib2025cse-rgb/BankAccountManagementSystem",
    demoUrl: "https://bankaccountmanagementsystem.onrender.com/"

  },
  {
    id: "lily",
    title: "Lily — Generative 3D Flowers in WebGL",
    description:
      "A bouquet of lilies drawn entirely from points and lines in raw WebGL, with no libraries. Petals, stamens, buds, leaves and stems are built from parametric surfaces, then brought to life with custom shaders: a slow breathing wobble, rippling petals and shimmering grains. The bouquet turns to follow your cursor.",
    tech: ["WebGL", "GLSL Shaders", "JavaScript", "Generative Art", "3D Graphics"],
    githubUrl: "https://github.com/shivanib2025cse-rgb/lily",
    // Served from this site (public/lily.html), so it works locally and live
    demoUrl: `${import.meta.env.BASE_URL}lily.html`,
  },
  {
    id: "keyboard-therapist",
    title: "Keyboard Therapist",
    description:
      "A playful web app where every key on the keyboard is a patient. Press a key, physically or with the mouse, and it shares what it has been going through. Includes random patient sessions, live clinic statistics, recent patients and a tongue-in-cheek \u201cHow useless is this?\u201d meter.",
    tech: ["Web App", "Vercel"],
    demoUrl: "https://keyboard-therapist.vercel.app",
  },
  {
    id: "medikiosk",
    title: "MediKiosk — Smart India Hackathon",
    description:
      "Built for Smart India Hackathon 2026 on problem statement SIH26047, \u201cPatient Case-Taking Software\u201d, set by the Ministry of Ayush. MediKiosk helps take a patient\u2019s case history in a structured way for doctors.",
    tech: ["Smart India Hackathon", "HealthTech"],
    githubUrl: "https://github.com/shivanib2025cse-rgb/medikiosk",
    demoUrl: "https://medikiosk-sooty.vercel.app",
  },
];

export const experience = [
  {
    id: "annz",
    type: "Internship",
    role: "Full Stack Development Intern",
    organization: "Annz Technology",
    period: "Nov 2026 – Present",
    description: "Working on full-stack development at Annz Technology.",
  },
  {
    id: "enactus",
    type: "Club Membership",
    role: "Tech Research Member",
    organization: "Enactus · Rajalakshmi Engineering College",
    period: "2026 – Present",
    description: "Tech Research Member at Enactus, the college club for innovation-driven, social-impact projects.",
  },
];

export const achievements = [
  {
    id: "intel",
    category: "Certification",
    title: "Introduction to Semiconductors",
    organization: "Intel",
    year: "1 Dec 2026",
    description: "Completed Intel's Introduction to Semiconductors certification.",
  },
  {
    id: "nptel",
    category: "Certification",
    title: "Internet of Things — Elite + Gold",
    organization: "NPTEL",
    year: "Jul – Oct 2026",
    description: "Scored 97% in the NPTEL Internet of Things course, earning Elite + Gold certification.",
  },
  {
    id: "tech-fiesta-coding",
    category: "Coding Contest",
    title: "Common Coding Challenge",
    organization: "Tech Fiesta · Chennai Institute of Technology",
    year: "7 Aug 2026",
    description: "Participated in the Common Coding Challenge at Tech Fiesta.",
  },
  {
    id: "tech-fiesta-dual",
    category: "Coding Contest",
    title: "Dual Programmers",
    organization: "Tech Fiesta · Chennai Institute of Technology",
    year: "7 Aug 2026",
    description: "Participated in Dual Programmers, a pair-programming contest at Tech Fiesta.",
  },
  {
    id: "agentic-ai",
    category: "Workshop",
    title: "Agentic AI Workshop",
    organization: "Tech Fiesta · Chennai Institute of Technology",
    year: "7 Aug 2026",
    description: "Participated in a hands-on workshop on building agentic AI systems.",
  },
  {
    id: "aws-workshop",
    category: "Workshop",
    title: "AWS Workshop",
    year: "9 Feb 2026",
    description: "Participated in a workshop on Amazon Web Services (AWS) cloud.",
  },
  {
    id: "video-editing-workshop",
    category: "Workshop",
    title: "Video Editing Workshop",
    organization: "Photography Club · Rajalakshmi Engineering College",
    year: "7 Jan 2026",
    description: "Participated in a video editing workshop run by the college Photography Club.",
  },
  {
    id: "cybersecurity-workshop",
    category: "Workshop",
    title: "Cybersecurity Workshop",
    organization: "Intellexa Club · Rajalakshmi Engineering College",
    year: "2 Sep 2025",
    description: "Participated in a cybersecurity workshop run by Intellexa, a club at my college.",
  },
  {
    id: "techgium",
    category: "Engineering Challenge",
    title: "Techgium",
    organization: "L&T Technology Services",
    description: "Award recognition at Techgium, L&T Technology Services' engineering challenge.",
  },
  {
    id: "ai-summits",
    category: "AI Summits",
    title: "AI Summit Awards",
    description: "Awards won at AI summits.",
  },
  {
    id: "designathon",
    category: "Design",
    title: "Designathon Award",
    description: "Award winner at a Designathon.",
  },
  {
    id: "sih",
    category: "Hackathon",
    title: "Smart India Hackathon",
    organization: "Government of India",
    description: "Participated in SIH 2026, building MediKiosk for problem statement SIH26047 (Patient Case-Taking Software, Ministry of Ayush).",
  },
];

export const codingProfiles = [
  {
    id: "linkedin",
    platform: "LinkedIn",
    handle: "shivani-balakathiresan",
    url: "https://www.linkedin.com/in/shivani-balakathiresan-515510396/",
    tagline: "My professional profile: education, experience, and certifications.",
  },
  {
    id: "leetcode",
    platform: "LeetCode",
    handle: "shivani_20082011",
    url: "https://leetcode.com/u/shivani_20082011/",
    tagline: "Data structures, algorithms, and daily problem solving in Python & Java.",
  },
  {
    id: "github",
    platform: "GitHub",
    handle: "shivanib2025cse-rgb",
    url: "https://github.com/shivanib2025cse-rgb",
    tagline: "Open-source repositories, AI/ML experiments, simulations, and coursework.",
  },
];

export const contact = {
  email: "shivanibalakathiresan55@gmail.com",
  linkedin: "https://www.linkedin.com/in/shivani-balakathiresan-515510396/",
  github: "https://github.com/shivanib2025cse-rgb",
  location: "Chennai, India",
};
