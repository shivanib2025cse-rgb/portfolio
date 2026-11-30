// Central data store for Shivani B's portfolio.
// Edit or append entries here without modifying any React components.

export const profile = {
  name: "Shivani B",
  fullName: "Shivani Balakathiresan",
  initials: "SB",
  tagline: "CSE student bridging pure mathematics and AI",
  typingPhrases: [
    "AI/ML Enthusiast · Researcher · Developer",
    "Special Polynomials · Image Enhancement",
    "Building Intelligent & Mathematical Systems",
  ],
  resumeUrl: `${import.meta.env.BASE_URL}resume.pdf`, // Place your resume PDF inside public/resume.pdf
};

export const navLinks = [
  { label: "About", href: "#about" },
  { label: "Skills", href: "#skills" },
  { label: "Research", href: "#research" },
  { label: "Projects", href: "#projects" },
  { label: "Achievements", href: "#achievements" },
  { label: "Profiles", href: "#profiles" },
  { label: "Contact", href: "#contact" },
];

export const about = {
  bio: [
    "I am a 2nd-year Computer Science & Engineering (AI & ML) undergraduate at Rajalakshmi Engineering College, Chennai, fascinated by how abstract mathematical structures power real-world intelligent systems.",
    "Outside the terminal and theorem sheets, I read widely across world literature and history, drawing perspective from how ideas evolve across centuries.",
  ],
  education: {
    degree: "B.E. Computer Science & Engineering",
    institution: "Rajalakshmi Engineering College",
    location: "Chennai, Tamil Nadu",
    year: "2nd Year · 2025 – 2029",
    highlights: [
      "Specialization in Artificial Intelligence & Machine Learning",
      "Undergraduate research in Pure Mathematics & Image Processing",
      "Active competitor in national hackathons and engineering challenges",
    ],
  },
  interests: [
    "Artificial Intelligence & ML",
    "Pure Mathematics",
    "Image Processing",
    "Literature",
    "History",
  ],
};

export const skillGroups = [
  {
    category: "Languages",
    items: ["Python", "Java", "C"],
  },
  {
    category: "AI / ML & Research",
    items: [
      "PyTorch",
      "Scikit-learn",
      "OpenCV",
      "NumPy",
      "Image Processing",
      "Mathematical Modeling",
    ],
  },
  {
    category: "Web Development",
    items: ["React", "HTML/CSS", "Tailwind CSS"],
  },
  {
    category: "Databases",
    items: ["MySQL", "JDBC"],
  },
  {
    category: "Tools & Workflow",
    items: ["Git", "GitHub", "VS Code"],
  },
];


export const projects = [
  {
    id: "bank-management",
    title: "Bank Account Management System",
    description:
      "Desktop banking application supporting secure customer onboarding, account creation, deposits, withdrawals, fund transfers, and persistent transaction logs backed by a normalized relational schema.",
    tech: ["Java", "JDBC", "MySQL"],
    githubUrl: "https://github.com/shivanib2025cse-rgb",
  }
];

export const achievements = [
  {
    id: "techgium",
    year: "2026",
    category: "Innovation Challenge",
    title: "Techgium Engineering Challenge",
    organization: "L&T Technology Services",
    description:
      "Recognized for engineering problem-solving and translating mathematical modeling into practical AI-driven prototypes.",
  },
  {
    id: "ai-summits",
    year: "2025 – 2026",
    category: "Conferences & Summits",
    title: "AI Summits Participant & Presenter",
    organization: "National AI & Deep Tech Summits",
    description:
      "Engaged in technical tracks covering computer vision, applied machine learning, and mathematically grounded image processing.",
  },
  {
    id: "designathon",
    year: "2025",
    category: "Hackathon & Design",
    title: "Designathon Award",
    organization: "Inter-Collegiate Product & Systems Designathon",
    description:
      "Awarded for human-centered system architecture and rapid prototyping under tight hackathon constraints.",
  },
];

export const codingProfiles = [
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
  email: "shivanibalakathiresan55@gmail.com", // Replace with your preferred email address
  linkedin: "https://www.linkedin.com/in/shivani-balakathiresan-515510396/",
  github: "https://github.com/shivanib2025cse-rgb",
  location: "Chennai, India",
};
