/**
 * PERSONALIZED PORTFOLIO CONFIGURATION — SUMITHRA S
 * ---------------------------------------------------------------------------
 * Single source of truth populated from Sumithra S's LinkedIn profile PDF
 * (https://www.linkedin.com/in/sumithras14/).
 */

export type ProjectCategory = 'Machine Learning' | 'AI & NLP' | 'Full-Stack Web';

export interface CapabilityItem {
  id: string;
  index: string;
  title: string;
  description: string;
  deliverables: string[];
}

export interface SkillGroup {
  label: string;
  items: string[];
}

export interface EducationItem {
  id: string;
  institution: string;
  degree: string;
  period: string;
  location: string;
  focus: string;
  coursework: string[];
  highlight: string;
}

export interface ExperienceItem {
  id: string;
  role: string;
  company: string;
  period: string;
  location: string;
  summary: string;
  impact: string[];
}

export interface ProjectItem {
  id: string;
  title: string;
  subtitle: string;
  category: ProjectCategory;
  year: string;
  role: string;
  featured?: boolean;
  summary: string;
  challenge: string;
  outcome: string;
  metrics: string;
  stack: string[];
  artworkType: 'agri-chain' | 'sentiment-nlp' | 'wealthmate-app';
  /** Optional: drop a local path (e.g. "/images/project.jpg") to replace the built-in studio artwork */
  imageUrl?: string;
  liveUrl?: string;
  repoUrl?: string;
}

export interface SocialLink {
  label: string;
  handle: string;
  href: string;
}

export interface PortfolioConfig {
  brand: {
    name: string;
    shortMark: string;
    role: string;
    location: string;
    availability: string;
    resumePdfUrl: string;
  };
  hero: {
    kicker: string;
    headline: string;
    intro: string;
    primaryCta: string;
    secondaryCta: string;
    foxMapCaption: string;
  };
  revealShowcase: {
    eyebrow: string;
    headline: string;
    subheadline: string;
    /** Optional: add a portrait or workspace photo path here to replace the interactive studio composition */
    showcaseImageUrl?: string;
    chapters: {
      id: string;
      label: string;
      title: string;
      body: string;
      metricLabel: string;
      metricValue: string;
    }[];
  };
  about: {
    headline: string;
    paragraphs: string[];
    metrics: { value: string; label: string }[];
    capabilities: CapabilityItem[];
    skillGroups: SkillGroup[];
  };
  education: EducationItem[];
  experience: ExperienceItem[];
  projects: ProjectItem[];
  contact: {
    headline: string;
    subheadline: string;
    email: string;
    timezone: string;
    responseNote: string;
    socials: SocialLink[];
  };
}

export const PORTFOLIO_CONFIG: PortfolioConfig = {
  brand: {
    name: 'Sumithra S',
    shortMark: 'SS',
    role: 'Computer Science & Engineering Student · Aspiring Full-Stack Developer',
    location: 'Chennai, Tamil Nadu, India',
    availability: 'Open to Software Engineering Roles & Collaborations',
    resumePdfUrl: '/assets/resume.pdf',
  },
  hero: {
    kicker: 'CSE Student · Aspiring Software & Full-Stack Engineer · Chennai',
    headline: 'Turning ideas into practical software and data-driven solutions.',
    intro:
      'I am Sumithra S, a Computer Science and Engineering student building full-stack web apps, machine learning models, and clear data visualizations.',
    primaryCta: 'Explore My Projects',
    secondaryCta: 'About Me',
    foxMapCaption: 'Sumithra S · Portfolio Map',
  },
  revealShowcase: {
    eyebrow: 'About Myself & What I Build',
    headline: 'Curious by nature, driven by real-world engineering impact.',
    subheadline:
      'From blockchain-verified agriculture forecasting to DistilBERT sentiment pipelines and Firebase finance apps, I love bridging clean code with meaningful outcomes.',
    chapters: [
      {
        id: 'about-me',
        label: '01. About Myself',
        title: 'Building practical software through continuous learning.',
        body: 'I am a Computer Science and Engineering student at Rajalakshmi Institute of Technology with a strong foundation in software development, machine learning, and modern web technologies.',
        metricLabel: 'Academic Track',
        metricValue: 'B.E. Computer Science · 2027',
      },
      {
        id: 'what-i-do',
        label: '02. What I Do',
        title: 'Full-stack apps, applied ML, and clear data storytelling.',
        body: 'I design responsive web interfaces with HTML, CSS, JavaScript, and Firebase, train Python NLP and forecasting models, and translate complex datasets into visual clarity with Power BI.',
        metricLabel: 'Core Domains',
        metricValue: 'Full-Stack · ML · Data Viz',
      },
      {
        id: 'how-i-work',
        label: '03. Engineering Mindset',
        title: 'Problem-solving, teamwork, and clear communication.',
        body: 'I believe great software starts with understanding real user challenges—strengthening my craft every day to build dependable solutions that create measurable real-world value.',
        metricLabel: 'Next Chapter',
        metricValue: 'Entry-Level SWE Roles',
      },
    ],
  },
  about: {
    headline: 'What I focus on',
    paragraphs: [
      'I enjoy turning ambitious ideas into working applications—whether securing agricultural transaction trails with SHA-256 hashing, analyzing social media sentiment with transformer models, or crafting responsive personal finance trackers backed by Firebase.',
      'During my virtual internship at Infosys Springboard, I saw firsthand how effective data visualization makes complex information effortless to act on. Today, I am actively deepening my full-stack and software engineering skills and welcoming entry-level opportunities and meaningful collaborations.',
    ],
    metrics: [
      { value: '2027', label: 'B.E. CSE Graduation Cohort' },
      { value: '3', label: 'End-to-End Flagship Projects' },
      { value: '4 mos', label: 'Infosys Springboard Internship' },
      { value: '10+', label: 'Languages, Databases & Tools' },
    ],
    capabilities: [
      {
        id: 'cap-fullstack',
        index: '01',
        title: 'Full-Stack Web Development',
        description:
          'Building clean, responsive web applications with semantic HTML, CSS, JavaScript, SQL, and Firebase authentication and cloud storage.',
        deliverables: ['HTML, CSS & JavaScript', 'Firebase Auth & Cloud DB', 'Responsive UI'],
      },
      {
        id: 'cap-ml',
        index: '02',
        title: 'Machine Learning & Applied NLP',
        description:
          'Developing Python pipelines for predictive crop yield forecasting and transformer-based social sentiment classification using DistilBERT.',
        deliverables: ['Python', 'DistilBERT & NLP', 'Yield Forecasting'],
      },
      {
        id: 'cap-dataviz',
        index: '03',
        title: 'Data Visualization & Analytics',
        description:
          'Structuring raw datasets into executive-ready dashboards and visual narratives using Microsoft Power BI and SQL.',
        deliverables: ['Microsoft Power BI', 'SQL Analytics', 'Visual Storytelling'],
      },
    ],
    skillGroups: [
      {
        label: 'Programming',
        items: ['Python', 'C', 'JavaScript'],
      },
      {
        label: 'Web & Databases',
        items: ['HTML', 'CSS', 'SQL', 'Firebase'],
      },
      {
        label: 'Data & Tools',
        items: ['Microsoft Power BI', 'Data Visualization', 'Git', 'GitHub', 'VS Code', 'Eclipse'],
      },
    ],
  },
  education: [
    {
      id: 'edu-rit',
      institution: 'Rajalakshmi Institute of Technology',
      degree: 'Bachelor of Engineering (B.E.) — Computer Science and Engineering',
      period: 'Sep 2023 – May 2027',
      location: 'Chennai, Tamil Nadu, India',
      focus: 'Software Engineering, Machine Learning, Web Development & Data Systems',
      coursework: [
        'Data Structures & Algorithms',
        'Database Management (SQL)',
        'Machine Learning & NLP',
        'Web Application Engineering',
      ],
      highlight:
        'Combining strong computer science fundamentals with hands-on applied projects spanning blockchain security, transformer NLP, and cloud-backed web apps.',
    },
  ],
  experience: [
    {
      id: 'exp-infosys',
      role: 'Virtual Intern — Data Visualization & Analytics',
      company: 'Infosys Springboard',
      period: 'Jan 2025 – Apr 2025 (4 months)',
      location: 'Virtual · India',
      summary:
        'Completed an intensive 4-month virtual internship focused on data visualization principles and turning complex datasets into clear, decision-ready visual reports.',
      impact: [
        'Built structured analytical views using Microsoft Power BI to communicate key trends cleanly.',
        'Applied visual hierarchy and storytelling techniques to simplify multi-variable datasets for non-technical audiences.',
        'Strengthened technical documentation, collaborative problem-solving, and professional engineering communication.',
      ],
    },
  ],
  projects: [
    {
      id: 'proj-agri',
      title: 'Agriculture Tracking & Yield Forecasting System',
      subtitle: 'Tamper-evident supply chain records paired with ML crop yield prediction',
      category: 'Machine Learning',
      year: '2025',
      role: 'Developer · Blockchain & ML',
      featured: true,
      summary:
        'Developed a blockchain-based agriculture tracking solution using SHA-256 cryptographic hashing for secure transaction records alongside machine learning models for crop yield forecasting.',
      challenge:
        'Agricultural supply chains often lack transparent provenance records while farmers and distributors face unpredictable seasonal yield estimates.',
      outcome:
        'Combined immutable SHA-256 ledger hashing with predictive machine learning forecasting to provide verifiable tracking and forward-looking harvest insights.',
      metrics: 'SHA-256 cryptographic ledger · ML crop yield prediction',
      stack: ['Python', 'Machine Learning', 'SHA-256', 'Blockchain', 'Data Analytics'],
      artworkType: 'agri-chain',
    },
    {
      id: 'proj-sentiment',
      title: 'Political Sentiment Analysis',
      subtitle: 'Transformer-powered NLP opinion mining across social media streams',
      category: 'AI & NLP',
      year: '2025',
      role: 'ML & NLP Developer',
      summary:
        'Built an NLP-based sentiment analysis system using Python and DistilBERT to classify and analyze public political opinions shared across social media.',
      challenge:
        'Unstructured social media commentary contains nuance, sarcasm, and shifting context that simple keyword classifiers fail to capture accurately.',
      outcome:
        'Implemented a DistilBERT transformer pipeline in Python to extract nuanced sentiment polarities and present clear aggregate opinion trends.',
      metrics: 'DistilBERT NLP pipeline · Social opinion classification',
      stack: ['Python', 'DistilBERT', 'NLP', 'Transformers', 'Data Visualization'],
      artworkType: 'sentiment-nlp',
    },
    {
      id: 'proj-wealthmate',
      title: 'WealthMate – Personal Finance Tracker',
      subtitle: 'Responsive income and expense tracker backed by Firebase',
      category: 'Full-Stack Web',
      year: '2025',
      role: 'Full-Stack Web Developer',
      summary:
        'Designed and built a responsive personal finance management web application with Firebase authentication and cloud data storage to help users track income and expenses effortlessly.',
      challenge:
        'Students and young professionals need a fast, clutter-free way to log daily expenses across desktop and mobile without complex spreadsheets.',
      outcome:
        'Created an intuitive responsive web app with secure Firebase user accounts, real-time expense logging, and instant balance summaries.',
      metrics: 'Firebase Auth & Cloud Storage · Mobile & desktop responsive',
      stack: ['HTML', 'CSS', 'JavaScript', 'Firebase Auth', 'Firebase Storage'],
      artworkType: 'wealthmate-app',
    },
  ],
  contact: {
    headline: 'Let’s connect and build something meaningful.',
    subheadline:
      'I am open to entry-level software engineering roles, full-stack internships, and collaborative technical projects. Feel free to reach out directly!',
    email: 'sasikalas0029@gmail.com',
    timezone: 'Chennai, India (IST)',
    responseNote: 'Open to Software Engineering & Full-Stack roles',
    socials: [
      {
        label: 'LinkedIn',
        handle: 'linkedin.com/in/sumithras14',
        href: 'https://www.linkedin.com/in/sumithras14/',
      },
      {
        label: 'Resume PDF',
        handle: 'LinkedIn Profile PDF',
        href: '/assets/resume.pdf',
      },
    ],
  },
};
