// Central data store for Shivani B's portfolio.
// Edit or append entries here without modifying any React components.

export const profile = {
  name: "Shivani B",
  fullName: "Shivani Balakathiresan",
  initials: "SB",
  tagline: "CSE (AI & ML) student building intelligent, real-world software",
  typingPhrases: [
    "AI/ML Enthusiast · Developer · Problem Solver",
    "Java · Python · React · MySQL",
    "Building Intelligent Systems",
  ],
  resumeUrl: null, // To show a "Download Resume" button, add public/resume.pdf and set this to `${import.meta.env.BASE_URL}resume.pdf`
};

export const navLinks = [
  { label: "About", href: "#about" },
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
    cgpa: "9.12",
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
      "Full-stack banking platform with a web dashboard and a console CLI. Supports savings & current accounts, deposits, withdrawals, atomic fund transfers, fixed deposits, loans with EMI payments, branch reports, and CSV export of the transaction ledger. Built on a Java REST backend with MySQL stored procedures, triggers, and views.",
    tech: ["Java", "MySQL", "JDBC", "REST API", "HTML/CSS/JS", "OOP"],
    githubUrl: "https://github.com/shivanib2025cse-rgb/BankAccountManagementSystem",
  },
  {
    id: "fds-record",
    title: "Foundations of Data Science Lab",
    description:
      "20 Jupyter notebook experiments covering data cleaning, handling missing values, exploratory data analysis, visualization, regression and classification models, hypothesis testing, time-series decomposition, and text processing with NLTK.",
    tech: ["Python", "Pandas", "Scikit-learn", "Seaborn", "Statsmodels", "NLTK"],
    githubUrl: "https://github.com/shivanib2025cse-rgb/FDS-RECORD",
  },
  {
    id: "daa-record",
    title: "Design & Analysis of Algorithms Record",
    description:
      "Lab record of algorithm design experiments and their complexity analysis, completed as part of the DAA course.",
    tech: ["Algorithms", "Data Structures", "Complexity Analysis"],
    githubUrl: "https://github.com/shivanib2025cse-rgb/DAA_RECORD",
  },
];

export const achievements = [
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
    description: "Participated in SIH, building hospital management software.",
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
  email: "shivanibalakathiresan55@gmail.com",
  linkedin: "https://www.linkedin.com/in/shivani-balakathiresan-515510396/",
  github: "https://github.com/shivanib2025cse-rgb",
  location: "Chennai, India",
};
