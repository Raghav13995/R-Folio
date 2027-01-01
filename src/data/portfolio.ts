/**
 * Central portfolio data for Raghav Agrawal.
 * Every fact on the site comes from this file.
 */

export type Palette = { from: string; via: string; to: string; accent: string };

export const profile = {
  fullName: 'Raghav Agrawal',
  displayName: 'Raghav Agrawal',
  firstName: 'RAGHAV',
  seriesTag: 'THE SERIES',
  originalLabel: 'AN AGRAWAL ORIGINAL',
  role: 'Associate Software Engineer at Impetus Technologies',
  tagline: ['Software Engineer', 'Full-Stack Developer', 'AI Enthusiast'],
  heroSummary:
    'Associate Software Engineer at Impetus Technologies building scalable full-stack platforms, cloud & data pipelines, and Agentic AI systems.',
  intro:
    'I am a software engineer passionate about building scalable applications, solving complex problems, and exploring emerging technologies. My interests include backend engineering, full-stack development, cloud technologies, data engineering, and Agentic AI. I enjoy transforming real-world problems into practical software solutions through clean architecture and modern technologies.',
  location: 'Indore, India',
  email: 'raghavagrawal895@gmail.com',
  links: {
    linkedin: 'https://www.linkedin.com/in/raghav-agrawal-7a72a6250/',
    instagram: 'https://www.instagram.com/raghav.agrawal.25/',
    github: 'https://github.com/Raghav13995',
    portfolioRepo: 'https://github.com/Raghav13995/R-Folio',
    leetcode: '',
    codechef: '',
  },
  resumePdf: '',
  portrait: {
    src: '/assets/portrait-720.webp',
    srcSet: '/assets/portrait-420.webp 420w, /assets/portrait-720.webp 720w, /assets/portrait-1100.webp 1100w',
    alt: 'Portrait of Raghav Agrawal',
  },
  interests: [
    'Backend Engineering',
    'Full-Stack Development',
    'Cloud & Data Engineering',
    'Agentic AI',
    'Keyboard & Music',
    'Video Editing',
    'Content Creation',
  ],
};

export const education = [
  {
    school: 'SGSITS Indore',
    place: 'Indore, MP',
    degree: 'B.Tech — Information Technology',
    period: '2022 – 2026',
    score: 'CGPA 8.08',
  },
];

export const experience = [
  {
    company: 'Impetus Technologies',
    role: 'Associate Software Engineer',
    place: 'Indore, India',
    period: 'January 2026 – Present',
    points: [
      'Building scalable enterprise software solutions with clean architecture and modern backend, cloud, and data engineering practices.',
      'Collaborating across full-stack, microservices, and data-driven workflows to transform real-world requirements into reliable systems.',
    ],
  },
];

export type CareerStep = {
  id: string;
  date: string;
  role: string;
  badge: string;
  accent: string;
  points: string[];
  tags: string[];
};

export const impetusJourney: CareerStep[] = [
  {
    id: 'poc',
    date: 'October 2026 – Present',
    role: 'Agentic AI POC',
    badge: 'Internal POC',
    accent: '#a855f7',
    points: [
      'Exploring and implementing Agentic AI technologies.',
      'Working on an internal proof of concept.',
    ],
    tags: ['Agentic AI', 'LLM Workflows', 'Internal POC'],
  },
  {
    id: 'ase',
    date: 'August 2026',
    role: 'Associate Software Engineer',
    badge: 'Full-Time',
    accent: '#ff3d5a',
    points: [
      'Transitioned to full-time employment at Impetus Technologies.',
      'Continued technical ramp-up and enterprise engineering learning.',
    ],
    tags: ['Full-Time', 'Backend Engineering', 'Java & Cloud'],
  },
  {
    id: 'trainee',
    date: 'January 2026',
    role: 'Project Trainee / Trainee Engineer',
    badge: 'Training',
    accent: '#38bdf8',
    points: [
      'Completed internal technical learning programs.',
      'Software engineering training, technical ramp-up, and self-learning.',
    ],
    tags: ['Engineering Training', 'Technical Ramp-Up', 'Foundations'],
  },
];

export type Metric = { value: string; label: string };
export type ArchStep = { layer: string; title: string; detail: string };

export type Project = {
  id: string;
  title: string;
  year: string;
  genre: string;
  logline: string;
  stack: string[];
  build: string[];
  features: string[];
  metrics: Metric[];
  architecture: ArchStep[];
  github?: string;
  liveDemo?: string;
  palette: Palette;
  motif: 'shield' | 'flow' | 'tenants' | 'agent' | 'eval';
};

/** Ordered newest-first (2026 -> 2025 -> 2024). */
export const projects: Project[] = [
  {
    id: 'agent-evaluation-platform',
    title: 'Agent Evaluation Platform',
    year: '2026',
    genre: 'Agentic AI • Evaluation • Observability',
    logline: 'End-to-end platform for benchmarking, scoring, and inspecting AI agent trajectories, tool accuracy, and reliability.',
    stack: ['Python', 'React', 'TypeScript', 'Agentic AI', 'Eval Pipelines', 'REST APIs'],
    build: [
      'Architected an Agent Evaluation Platform to systematically test and compare AI agents across curated scenarios, tool-call sequences, and rubric criteria.',
      'Enabled trajectory inspection, failure-mode diagnostics, and repeatable quality benchmarking before deploying agentic workflows.',
    ],
    features: [
      'Automated agent trajectory and outcome evaluation',
      'Tool-call accuracy and step-level inspection',
      'Comparative benchmark runs across versions',
      'Interactive evaluation results dashboard',
    ],
    metrics: [
      { value: 'Evals', label: 'trajectory benchmarking' },
      { value: 'Tool QA', label: 'step-level verification' },
      { value: 'Metrics', label: 'reliability scoring' },
    ],
    architecture: [
      { layer: 'Interface', title: 'React + TypeScript Dashboard', detail: 'Benchmark comparison views & step-level trace inspector' },
      { layer: 'API Layer', title: 'REST Eval Orchestrator', detail: 'Triggers test suites, collects trajectories & scores runs' },
      { layer: 'Eval Engine', title: 'Python Rubric & Tool Scorer', detail: 'Evaluates tool-call accuracy, reasoning steps & outcomes' },
      { layer: 'Artifacts', title: 'Benchmark Run Store', detail: 'Persists scenario datasets, agent logs & regression diffs' },
    ],
    palette: { from: '#09192e', via: '#1e3a8a', to: '#07080d', accent: '#60a5fa' },
    motif: 'eval',
  },
  {
    id: 'fraud-investigation-agent',
    title: 'Fraud Investigation Agent',
    year: '2026',
    genre: 'Agentic AI • Investigation • Automation',
    logline: 'Autonomous multi-step Agentic AI workflow designed for structured fraud triage, evidence gathering, and case investigation.',
    stack: ['Python', 'Agentic AI', 'LLM Workflows', 'Tool Calling', 'REST APIs'],
    build: [
      'Designed an Agentic AI investigation pipeline that orchestrates multi-step reasoning, tool execution, and structured evidence synthesis for fraud cases.',
      'Focused on deterministic investigation trails, explainable decision summaries, and modular agent tools for anomaly inspection.',
    ],
    features: [
      'Automated multi-step fraud case investigation',
      'Tool-augmented evidence gathering and triage',
      'Structured risk reasoning and audit summaries',
      'Modular agent orchestration architecture',
    ],
    metrics: [
      { value: 'Agentic', label: 'multi-step investigation' },
      { value: 'Triage', label: 'automated case synthesis' },
      { value: 'Trace', label: 'explainable audit trail' },
    ],
    architecture: [
      { layer: 'Trigger', title: 'Fraud Alert & Case Input', detail: 'Ingests flagged case context via REST APIs' },
      { layer: 'Reasoning', title: 'Python Agentic Orchestrator', detail: 'Plans multi-step investigation & tool execution' },
      { layer: 'Tools', title: 'Evidence & Anomaly Tools', detail: 'Queries signals, cross-checks patterns & gathers context' },
      { layer: 'Output', title: 'Explainable Audit Summary', detail: 'Produces structured risk reasoning & investigation trail' },
    ],
    palette: { from: '#2b0909', via: '#881337', to: '#09070a', accent: '#fb7185' },
    motif: 'agent',
  },
  {
    id: 'campaign-investigation-agent',
    title: 'Campaign Investigation Agent',
    year: '2026',
    genre: 'Agentic AI • Analytics • Diagnostics',
    logline: 'Intelligent campaign diagnostics agent that investigates performance shifts, surfaces root causes, and generates actionable insights.',
    stack: ['Python', 'Agentic AI', 'Data Engineering', 'SQL', 'LLM Reasoning'],
    build: [
      'Built an autonomous campaign investigation agent to analyze campaign metrics, detect anomalies across channels, and isolate root-cause drivers.',
      'Streamlined diagnostic workflows by translating complex performance datasets into clear, structured investigation reports.',
    ],
    features: [
      'Automated campaign anomaly detection',
      'Root-cause diagnostic reasoning across metrics',
      'Structured executive and analyst summaries',
      'Data-backed query and insight generation',
    ],
    metrics: [
      { value: 'Root Cause', label: 'automated diagnostics' },
      { value: 'Data + AI', label: 'metric investigation' },
      { value: 'Insights', label: 'structured reporting' },
    ],
    architecture: [
      { layer: 'Data Source', title: 'Campaign Metrics & SQL Store', detail: 'Channel performance time-series & funnel tables' },
      { layer: 'Diagnostics', title: 'Anomaly Detection Layer', detail: 'Flags metric shifts & isolates channel variances' },
      { layer: 'Agent Core', title: 'Python LLM Reasoning Agent', detail: 'Synthesizes hypotheses & queries supporting evidence' },
      { layer: 'Report', title: 'Actionable Insight Brief', detail: 'Delivers clear root-cause findings for analysts' },
    ],
    palette: { from: '#2a1805', via: '#78350f', to: '#0a0806', accent: '#f59e0b' },
    motif: 'agent',
  },
  {
    id: 'sketcha',
    title: 'Sketcha',
    year: '2025',
    genre: 'AI • Real Estate • Full-Stack',
    logline: 'AI-Powered Real Estate Platform with 360-degree property viewing, ML price prediction, and voice-enabled AI chatbot.',
    stack: ['React', 'Node.js', 'Express', 'MongoDB', 'Flask', 'Machine Learning', 'Razorpay', 'Geoapify', 'Panolens'],
    build: [
      'Built an AI-powered real estate platform combining a React frontend, Node.js/Express backend, MongoDB database, and a Flask Machine Learning service for property price prediction.',
      'Integrated interactive 360-degree property tours with Panolens, location-based exploration via Geoapify, a voice-enabled AI chatbot, and Razorpay online payments.',
    ],
    features: [
      'AI-powered real estate price prediction',
      'Interactive 360-degree property viewing',
      'Location-based property exploration',
      'AI chatbot with voice input',
      'Integrated online payments',
    ],
    metrics: [
      { value: '360°', label: 'interactive property tours' },
      { value: 'ML', label: 'Flask price prediction' },
      { value: 'Voice', label: 'AI chatbot input' },
    ],
    architecture: [
      { layer: 'Client UI', title: 'React + Panolens + Geoapify', detail: '360° virtual tours, map exploration & voice AI chat' },
      { layer: 'App Server', title: 'Node.js & Express API', detail: 'Property listings, user flows & Razorpay checkout' },
      { layer: 'ML Service', title: 'Flask Price Prediction API', detail: 'Runs trained ML valuation model on property attributes' },
      { layer: 'Database', title: 'MongoDB Atlas', detail: 'Stores listings, bookings, chats & transaction records' },
    ],
    palette: { from: '#2a0610', via: '#7a0f24', to: '#0b0710', accent: '#ff3d5a' },
    motif: 'shield',
  },
  {
    id: 'docusign-clone',
    title: 'DocuSign Clone',
    year: '2025',
    genre: 'Document Tech • Security • MERN',
    logline: 'Digital Document Signing Platform with PDF preview, signature placement, secure sharing links, and audit logs.',
    stack: ['React', 'Node.js', 'Express', 'MongoDB', 'Tailwind CSS', 'PDF-Lib', 'JWT'],
    build: [
      'Engineered a digital document signing platform enabling users to upload PDFs, preview pages, and place digital signatures accurately using PDF-Lib.',
      'Implemented JWT-authenticated workflows, secure document-sharing links, real-time status tracking, and comprehensive audit logs.',
    ],
    features: [
      'PDF uploading and preview',
      'Digital signature placement',
      'Secure document-sharing links',
      'Document status tracking',
      'Audit logs and signature workflows',
    ],
    metrics: [
      { value: 'PDF-Lib', label: 'document signing engine' },
      { value: 'JWT', label: 'secure link access' },
      { value: 'Audit', label: 'full signature trail' },
    ],
    architecture: [
      { layer: 'Client UI', title: 'React + Tailwind + PDF Preview', detail: 'Upload PDFs & position digital signatures interactively' },
      { layer: 'Security', title: 'JWT Auth & Share Links', detail: 'Tokenized recipient access & workflow permissions' },
      { layer: 'PDF Engine', title: 'Node.js + Express + PDF-Lib', detail: 'Embeds signatures into PDF bytes & tracks status' },
      { layer: 'Audit Store', title: 'MongoDB', detail: 'Logs timestamps, signer events & document state transitions' },
    ],
    palette: { from: '#071a2b', via: '#0d416b', to: '#08080e', accent: '#38bdf8' },
    motif: 'flow',
  },
  {
    id: 'gigly',
    title: 'Gigly',
    year: '2024',
    genre: 'Marketplace • SaaS • MERN',
    logline: 'Freelance Marketplace Platform with dual client/freelancer roles, real-time chat, order tracking, and Stripe payments.',
    stack: ['MongoDB', 'Express.js', 'React', 'Node.js', 'Redux Toolkit', 'Tailwind CSS', 'Stripe', 'Cloudinary'],
    build: [
      'Developed a full-featured freelance marketplace supporting distinct client and freelancer roles, gig creation, and end-to-end order management.',
      'Added real-time chat functionality, reviews and ratings, an earnings dashboard, Cloudinary media uploads, and Stripe payment integration.',
    ],
    features: [
      'Client and freelancer roles',
      'Gig creation and management',
      'Order management',
      'Chat functionality',
      'Reviews and ratings',
      'Earnings dashboard',
      'Payment integration',
    ],
    metrics: [
      { value: '2 Roles', label: 'client & freelancer flows' },
      { value: 'Stripe', label: 'integrated checkout' },
      { value: 'Chat', label: 'real-time messaging' },
    ],
    architecture: [
      { layer: 'Client UI', title: 'React + Redux Toolkit + Tailwind', detail: 'Role-aware dashboards, gig browsing & earnings views' },
      { layer: 'Backend', title: 'Node.js & Express.js API', detail: 'Order state machine, reviews, chat & role auth' },
      { layer: 'Integrations', title: 'Stripe & Cloudinary', detail: 'Secure marketplace payments & media asset hosting' },
      { layer: 'Database', title: 'MongoDB', detail: 'Persists gigs, orders, chat threads & user profiles' },
    ],
    palette: { from: '#1a0a2e', via: '#4c1d95', to: '#09070f', accent: '#a855f7' },
    motif: 'tenants',
  },
  {
    id: 'studynotion',
    title: 'StudyNotion',
    year: '2024',
    genre: 'EdTech • Full-Stack • MERN',
    logline: 'MERN Stack EdTech Platform with tailored student and instructor experiences, cloud media, and Razorpay checkout.',
    stack: ['MongoDB', 'Express.js', 'React', 'Node.js', 'Redux', 'JWT', 'Cloudinary', 'Razorpay'],
    build: [
      'Created a comprehensive EdTech platform with dedicated student learning dashboards and instructor course creation and management tools.',
      'Integrated JWT-based authentication, Cloudinary cloud media management for course videos and assets, and Razorpay payment processing.',
    ],
    features: [
      'Course creation and management',
      'Student and instructor experiences',
      'Secure authentication',
      'Payment integration',
      'Cloud-based media management',
    ],
    metrics: [
      { value: 'MERN', label: 'full-stack architecture' },
      { value: 'Cloud', label: 'Cloudinary media pipeline' },
      { value: 'Razorpay', label: 'course checkout' },
    ],
    architecture: [
      { layer: 'Client UI', title: 'React + Redux', detail: 'Student course player & instructor course builder' },
      { layer: 'Backend', title: 'Node.js + Express + JWT', detail: 'Role-protected endpoints for students & instructors' },
      { layer: 'Cloud & Pay', title: 'Cloudinary + Razorpay', detail: 'Course video/media pipeline & enrollment payments' },
      { layer: 'Database', title: 'MongoDB', detail: 'Stores courses, sections, enrollments & user accounts' },
    ],
    palette: { from: '#0c2419', via: '#115e3b', to: '#070b09', accent: '#34d399' },
    motif: 'flow',
  },
];

export type AchievementStat = {
  id: string;
  numericTarget: number;
  decimals: number;
  suffix?: string;
  displayValue: string;
  label: string;
  context: string;
  accent: string;
};

export const achievementStats: AchievementStat[] = [
  {
    id: 'cgpa',
    numericTarget: 8.08,
    decimals: 2,
    suffix: ' CGPA',
    displayValue: '8.08 CGPA',
    label: 'B.Tech Information Technology',
    context: 'SGSITS Indore (2022 – 2026)',
    accent: '#ff3d5a',
  },
  {
    id: 'class10',
    numericTarget: 98.6,
    decimals: 1,
    suffix: '%',
    displayValue: '98.6%',
    label: 'Class 10 Board Score',
    context: 'Madhya Pradesh Board',
    accent: '#a855f7',
  },
  {
    id: 'merit',
    numericTarget: 9,
    decimals: 0,
    suffix: 'th Rank',
    displayValue: '9th Rank',
    label: 'Madhya Pradesh State Merit List',
    context: 'Statewide Merit Distinction',
    accent: '#f59e0b',
  },
  {
    id: 'dsa',
    numericTarget: 1000,
    decimals: 0,
    suffix: '+',
    displayValue: '1000+',
    label: 'Coding Problems Solved',
    context: 'Across LeetCode, GFG & CodeChef',
    accent: '#34d399',
  },
  {
    id: 'class12',
    numericTarget: 92,
    decimals: 0,
    suffix: '%',
    displayValue: '92%',
    label: 'Class 12 Board Score',
    context: 'Higher Secondary',
    accent: '#38bdf8',
  },
  {
    id: 'originals',
    numericTarget: 7,
    decimals: 0,
    suffix: ' Originals',
    displayValue: '7 Originals',
    label: 'Full-Stack & Agentic AI Builds',
    context: 'End-to-End Engineering Projects',
    accent: '#fb7185',
  },
];

export type Achievement = {
  id: string;
  tag: string;
  laurel: string;
  org: string;
  title: string;
  metric: string;
  detail: string;
  link?: string;
  palette: Palette;
};

export const achievements: Achievement[] = [
  {
    id: 'mp-merit',
    tag: 'STATE MERIT',
    laurel: 'RANK 9 · MP',
    org: 'Madhya Pradesh Board',
    title: '9th Rank — State Merit List',
    metric: '98.6% • Class 10',
    detail: 'Secured 9th rank in the Madhya Pradesh State Merit List in Class 10 with 98.6%.',
    palette: { from: '#2d0611', via: '#7b1128', to: '#0a070c', accent: '#e50914' },
  },
  {
    id: 'class-12',
    tag: 'ACADEMICS',
    laurel: 'CLASS 12',
    org: 'Higher Secondary',
    title: '92% in Class 12 Boards',
    metric: '92% Aggregate',
    detail: 'Scored 92% in Class 12 board examinations with strong foundations in mathematics and computing.',
    palette: { from: '#071a2b', via: '#0f3c66', to: '#08080e', accent: '#38bdf8' },
  },
  {
    id: 'dsa-1000',
    tag: 'PROBLEM SOLVING',
    laurel: '1000+ DSA',
    org: 'LeetCode • GFG • CodeChef',
    title: '1000+ Coding Problems Solved',
    metric: 'Across 3 Platforms',
    detail: 'Solved 1000+ algorithmic and data-structure problems across LeetCode, GeeksforGeeks, and CodeChef.',
    palette: { from: '#220b34', via: '#5b1e8a', to: '#08070d', accent: '#a855f7' },
  },
];

export type Certification = { issuer: string; name: string; link: string };

export const certifications: Certification[] = [];

export type Skill = { name: string; mono: string; note?: string };
export type SkillCategory = { id: string; title: string; subtitle: string; skills: Skill[] };

export const skillCategories: SkillCategory[] = [
  {
    id: 'languages',
    title: 'Programming Languages',
    subtitle: 'Core languages for systems, backend & problem solving',
    skills: [
      { name: 'Java', mono: 'JV', note: 'Backend' },
      { name: 'C++', mono: 'C+', note: 'DSA' },
      { name: 'Python', mono: 'PY', note: 'AI & Data' },
      { name: 'JavaScript', mono: 'JS', note: 'Full-Stack' },
      { name: 'SQL', mono: 'SQ', note: 'Queries' },
    ],
  },
  {
    id: 'backend',
    title: 'Backend Development',
    subtitle: 'Enterprise Java, microservices & Node.js APIs',
    skills: [
      { name: 'Spring Boot', mono: 'SB', note: 'Microservices' },
      { name: 'Spring MVC', mono: 'SM' },
      { name: 'Spring Security', mono: 'SS', note: 'Auth' },
      { name: 'Spring Data JPA', mono: 'JP' },
      { name: 'Hibernate', mono: 'HB', note: 'ORM' },
      { name: 'REST APIs', mono: 'AP' },
      { name: 'Microservices', mono: 'MS' },
      { name: 'Node.js', mono: 'ND', note: 'Runtime' },
      { name: 'Express.js', mono: 'EX', note: 'APIs' },
    ],
  },
  {
    id: 'frontend',
    title: 'Frontend Development',
    subtitle: 'Responsive, interactive user interfaces',
    skills: [
      { name: 'React.js', mono: 'RC', note: 'SPA' },
      { name: 'HTML', mono: 'HT' },
      { name: 'CSS', mono: 'CS' },
      { name: 'Tailwind CSS', mono: 'TW', note: 'UI' },
    ],
  },
  {
    id: 'databases',
    title: 'Databases',
    subtitle: 'Relational, document & in-memory stores',
    skills: [
      { name: 'MySQL', mono: 'MY', note: 'Relational' },
      { name: 'MongoDB', mono: 'MG', note: 'Document' },
      { name: 'Redis', mono: 'RD', note: 'Cache' },
    ],
  },
  {
    id: 'cloud-data',
    title: 'Cloud & Data Engineering',
    subtitle: 'GCP, distributed data pipelines & containers',
    skills: [
      { name: 'Google Cloud Platform', mono: 'GC', note: 'Cloud' },
      { name: 'BigQuery', mono: 'BQ', note: 'Warehouse' },
      { name: 'Cloud Storage', mono: 'CS' },
      { name: 'Apache Spark', mono: 'SP', note: 'Big Data' },
      { name: 'Apache Airflow', mono: 'AF', note: 'Orchestration' },
      { name: 'ETL', mono: 'ET', note: 'Pipelines' },
      { name: 'Docker', mono: 'DK', note: 'Containers' },
    ],
  },
  {
    id: 'tools',
    title: 'Tools',
    subtitle: 'Version control, API testing & IDEs',
    skills: [
      { name: 'Git', mono: 'GT' },
      { name: 'GitHub', mono: 'GH' },
      { name: 'Postman', mono: 'PM', note: 'APIs' },
      { name: 'IntelliJ IDEA', mono: 'IJ' },
      { name: 'VS Code', mono: 'VS' },
      { name: 'PyCharm', mono: 'PC' },
    ],
  },
];

export const skillEvidence: Record<string, string[]> = {
  Java: ['Spring Boot microservices & enterprise backend engineering'],
  'C++': ['1000+ DSA problems solved across LeetCode, GFG & CodeChef'],
  Python: ['Sketcha Flask ML service & Agentic AI systems'],
  JavaScript: ['Sketcha, DocuSign Clone, Gigly, StudyNotion'],
  SQL: ['Relational modeling, MySQL & BigQuery analytics'],
  'Spring Boot': ['Enterprise backend APIs & Microservices'],
  'Spring Security': ['Authentication & authorization pipelines'],
  'Node.js': ['Sketcha, DocuSign Clone, Gigly, StudyNotion'],
  'Express.js': ['Sketcha, DocuSign Clone, Gigly, StudyNotion'],
  'React.js': ['Sketcha, DocuSign Clone, Gigly, StudyNotion, Agent Evaluation Platform'],
  'Tailwind CSS': ['DocuSign Clone, Gigly'],
  MongoDB: ['Sketcha, DocuSign Clone, Gigly, StudyNotion'],
  'Google Cloud Platform': ['Cloud & Data Engineering stack'],
  BigQuery: ['Cloud data warehousing & SQL analytics'],
  'Apache Spark': ['Distributed data processing & ETL'],
  'Apache Airflow': ['Pipeline orchestration & scheduled workflows'],
  Docker: ['Containerized application workflows'],
};

export type Episode = {
  number: number;
  code: string;
  title: string;
  timeframe: string;
  duration: string;
  runtime: string;
  synopsis: string;
  description: string;
  highlights: string[];
  tags: string[];
  palette: Palette;
};

export type Season = {
  id: string;
  number: number;
  title: string;
  subtitle: string;
  synopsis: string;
  span: string;
  period: string;
  episodes: Episode[];
};

export const seasons: Season[] = [
  {
    id: 's3',
    number: 3,
    title: 'Impetus Technologies',
    subtitle: 'Associate Software Engineer',
    synopsis: 'Joined Impetus Technologies in January 2026 as an Associate Software Engineer, focusing on backend, cloud, data engineering, and Agentic AI.',
    span: 'Jan 2026 – Present',
    period: 'January 2026 – Present',
    episodes: [
      {
        number: 1,
        code: 'S03 E01',
        title: 'Associate Software Engineer',
        timeframe: 'January 2026 – Present',
        duration: 'Now Streaming',
        runtime: 'Jan 2026 – Present',
        synopsis: 'Working as an Associate Software Engineer at Impetus Technologies.',
        description: 'Building scalable enterprise applications and exploring cloud technologies, data pipelines, and clean software architecture at Impetus Technologies.',
        highlights: ['Impetus Technologies', 'Backend & Full-Stack', 'Cloud & Data Engineering'],
        tags: ['Impetus Technologies', 'Spring Boot & Cloud', 'Data Engineering'],
        palette: { from: '#2b0909', via: '#7c1218', to: '#09070a', accent: '#ff3d5a' },
      },
      {
        number: 2,
        code: 'S03 E02',
        title: 'Agentic AI Systems',
        timeframe: '2026',
        duration: '3 Systems',
        runtime: 'Agentic AI Suite',
        synopsis: 'Agent Evaluation Platform, Fraud Investigation Agent, and Campaign Investigation Agent.',
        description: 'Designing autonomous investigation agents and an evaluation platform for trajectory inspection, reliability scoring, and tool-use verification.',
        highlights: ['Agent Evaluation Platform', 'Fraud Investigation Agent', 'Campaign Investigation Agent'],
        tags: ['Agent Evaluation', 'Fraud Investigation', 'Campaign Investigation'],
        palette: { from: '#09192e', via: '#1e3a8a', to: '#07080d', accent: '#60a5fa' },
      },
    ],
  },
  {
    id: 's2',
    number: 2,
    title: 'SGSITS Indore',
    subtitle: 'B.Tech in Information Technology',
    synopsis: 'Pursued B.Tech in Information Technology at SGSITS Indore (CGPA 8.08), solving 1000+ DSA problems and shipping full-stack platforms.',
    span: '2022 – 2026',
    period: '2022 – 2026',
    episodes: [
      {
        number: 1,
        code: 'S02 E01',
        title: 'B.Tech Information Technology',
        timeframe: '2022 – 2026',
        duration: 'CGPA 8.08',
        runtime: 'SGSITS Indore · CGPA 8.08',
        synopsis: 'Pursued B.Tech in Information Technology at SGSITS Indore, mastering core CS, Java, DBMS, and problem solving.',
        description: 'Graduated in B.Tech Information Technology (2026) with an 8.08 CGPA while solving 1000+ coding problems across LeetCode, GFG, and CodeChef.',
        highlights: ['CGPA: 8.08', '1000+ coding problems solved'],
        tags: ['CGPA 8.08', '1000+ DSA'],
        palette: { from: '#2d0710', via: '#781026', to: '#09070c', accent: '#e50914' },
      },
      {
        number: 2,
        code: 'S02 E02',
        title: 'Full-Stack Productions',
        timeframe: '2024 – 2025',
        duration: '4 Platforms',
        runtime: '4 Full-Stack Apps',
        synopsis: 'Shipped Sketcha, DocuSign Clone, Gigly, and StudyNotion across MERN, Flask ML, Stripe, Razorpay, and cloud media.',
        description: 'Built end-to-end products including Sketcha (AI Real Estate), DocuSign Clone, Gigly Freelance Marketplace, and StudyNotion EdTech.',
        highlights: ['Sketcha', 'DocuSign Clone', 'Gigly & StudyNotion'],
        tags: ['Sketcha', 'DocuSign Clone', 'Gigly', 'StudyNotion'],
        palette: { from: '#0b2217', via: '#125c39', to: '#070a08', accent: '#34d399' },
      },
    ],
  },
  {
    id: 's1',
    number: 1,
    title: 'Foundations',
    subtitle: 'Academic Excellence',
    synopsis: '9th rank in the MP State Merit List (98.6% in Class 10) and 92% in Class 12.',
    span: '2020 – 2022',
    period: '2020 – 2022',
    episodes: [
      {
        number: 1,
        code: 'S01 E01',
        title: 'MP State Merit List',
        timeframe: 'Class 10',
        duration: '98.6%',
        runtime: 'Class 10 · 98.6%',
        synopsis: 'Secured 9th rank in the Madhya Pradesh State Merit List in Class 10 with 98.6%.',
        description: 'Secured 9th rank in the Madhya Pradesh State Merit List in Class 10 with an aggregate of 98.6%.',
        highlights: ['9th Rank — MP State Merit List', '98.6% aggregate'],
        tags: ['Rank 9 — MP Merit', '98.6%'],
        palette: { from: '#1a0a2e', via: '#44166b', to: '#09070d', accent: '#a855f7' },
      },
      {
        number: 2,
        code: 'S01 E02',
        title: 'Higher Secondary',
        timeframe: 'Class 12',
        duration: '92%',
        runtime: 'Class 12 · 92%',
        synopsis: 'Completed Class 12 with 92% before entering engineering.',
        description: 'Scored 92% in Class 12, establishing a strong analytical foundation for engineering.',
        highlights: ['92% in Class 12'],
        tags: ['92% Aggregate'],
        palette: { from: '#071c2b', via: '#0f3c66', to: '#08080e', accent: '#38bdf8' },
      },
    ],
  },
];

export type IntroSlide = { kicker: string; title: string; lines: string[]; chips?: string[] };

export const introSlides: IntroSlide[] = [
  {
    kicker: 'THE ENGINEER',
    title: 'Raghav Agrawal',
    lines: [
      'Associate Software Engineer at Impetus Technologies (January 2026 – Present).',
      'B.Tech in Information Technology from SGSITS Indore (2026 · CGPA 8.08).',
    ],
    chips: ['Software Engineer', 'Full-Stack Developer', 'AI Enthusiast'],
  },
  {
    kicker: 'THE ARCHITECTURE',
    title: 'Backend, Cloud & AI',
    lines: [
      'Java, Spring Boot, React, Node.js, GCP, BigQuery, Spark, Airflow, and Agentic AI.',
    ],
    chips: ['Spring Boot', 'React.js', 'GCP & BigQuery', 'Agentic AI'],
  },
  {
    kicker: 'THE ORIGINALS',
    title: '7 Featured Builds',
    lines: [
      'Agent Evaluation Platform, Fraud & Campaign Investigation Agents, Sketcha, DocuSign Clone, Gigly, and StudyNotion.',
    ],
    chips: ['Agentic AI', 'Sketcha', 'DocuSign Clone', 'Gigly', 'StudyNotion'],
  },
];

export type ProfileId = 'raghav' | 'recruiter' | 'developer' | 'creative';
export type SectionId = 'about' | 'originals' | 'journey' | 'skills' | 'moments' | 'story';

export const viewerProfiles: {
  id: ProfileId;
  name: string;
  blurb: string;
  avatarBg: string;
  color: string;
  accent: string;
  order: SectionId[];
}[] = [
  {
    id: 'raghav',
    name: 'Raghav',
    blurb: 'Projects, experience & full story',
    avatarBg: 'linear-gradient(135deg, #e50914 0%, #7a0912 100%)',
    color: '#e50914',
    accent: '#e50914',
    order: ['originals', 'journey', 'skills', 'about', 'moments', 'story'],
  },
  {
    id: 'recruiter',
    name: 'Recruiter',
    blurb: 'Experience, projects & skills upfront',
    avatarBg: 'linear-gradient(135deg, #0ea5e9 0%, #1e3a8a 100%)',
    color: '#0ea5e9',
    accent: '#38bdf8',
    order: ['journey', 'originals', 'skills', 'moments', 'about', 'story'],
  },
  {
    id: 'developer',
    name: 'Developer',
    blurb: 'Projects, architecture & tech stack first',
    avatarBg: 'linear-gradient(135deg, #9333ea 0%, #3b0764 100%)',
    color: '#9333ea',
    accent: '#a855f7',
    order: ['originals', 'skills', 'journey', 'moments', 'about', 'story'],
  },
  {
    id: 'creative',
    name: 'Curious',
    blurb: 'Profile, builds & milestones',
    avatarBg: 'linear-gradient(135deg, #f59e0b 0%, #78350f 100%)',
    color: '#f59e0b',
    accent: '#f59e0b',
    order: ['about', 'originals', 'journey', 'moments', 'skills', 'story'],
  },
];

export const sectionMeta: Record<SectionId, { nav: string; card: string; meta: string; palette: Palette }> = {
  originals: {
    nav: 'Projects',
    card: 'Featured Projects',
    meta: '7 Originals · Latest First',
    palette: { from: '#1a0a2e', via: '#44166b', to: '#09070d', accent: '#a855f7' },
  },
  journey: {
    nav: 'Experience',
    card: 'Experience & Education',
    meta: '3 Seasons • Timeline',
    palette: { from: '#071a2b', via: '#0f3c66', to: '#08080e', accent: '#38bdf8' },
  },
  skills: {
    nav: 'Skills',
    card: 'Technical Skills',
    meta: '6 Categories',
    palette: { from: '#2b0909', via: '#7c1218', to: '#09070a', accent: '#ff3d5a' },
  },
  about: {
    nav: 'About',
    card: 'The Engineer',
    meta: 'Profile & Bio',
    palette: { from: '#240710', via: '#611022', to: '#09070b', accent: '#e50914' },
  },
  moments: {
    nav: 'Achievements',
    card: 'Achievements',
    meta: 'Merit & DSA',
    palette: { from: '#2a1805', via: '#6b3e0d', to: '#0a0806', accent: '#f59e0b' },
  },
  story: {
    nav: 'Resume',
    card: 'Resume & Contact',
    meta: 'Full Profile',
    palette: { from: '#16161e', via: '#2b2b3d', to: '#08080c', accent: '#e5e7eb' },
  },
};
