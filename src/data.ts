export interface SceneDef {
  id: 'hero' | 'about' | 'work' | 'journey' | 'skills' | 'awards' | 'contact';
  label: string;
  /** Shot index (0..3) in manifest.json */
  shotIndex: number;
  /** Normalized range within shot [0..1] for start and end (end < start = reverse) */
  shotRange: [number, number];
  /** Horizontal anchor x (0..1 of viewport width) */
  x: number;
  /** Vertical scale factor k (scale = vh * k / 900) */
  k: number;
  /** Section scroll height in vh */
  heightVh: number;
}

export const SCENES_CONFIG: SceneDef[] = [
  { id: 'hero', label: 'Hello', shotIndex: 0, shotRange: [0, 1], x: 0.70, k: 1.0, heightVh: 230 },
  { id: 'about', label: 'About', shotIndex: 1, shotRange: [0, 1], x: 0.27, k: 1.0, heightVh: 280 },
  { id: 'work', label: 'Work', shotIndex: 2, shotRange: [0, 1], x: 0.77, k: 0.86, heightVh: 460 },
  { id: 'journey', label: 'Journey', shotIndex: 3, shotRange: [0, 0.6], x: 0.26, k: 1.0, heightVh: 240 },
  { id: 'skills', label: 'Toolkit', shotIndex: 3, shotRange: [0.6, 0.85], x: 0.50, k: 0.98, heightVh: 280 },
  { id: 'awards', label: 'Awards', shotIndex: 3, shotRange: [0.85, 1], x: 0.75, k: 1.0, heightVh: 320 },
  { id: 'contact', label: 'Contact', shotIndex: 0, shotRange: [1, 0], x: 0.50, k: 1.0, heightVh: 240 },
];

export const PROFILE = {
  firstName: 'ALBIN',
  fullName: 'Albin B Thomas',
  location: 'Bengaluru, Karnataka, India',
  roleLine1: 'CYBERSECURITY',
  roleLine2: 'ANALYST.',
  tagline:
    'MCA scholar and Cybersecurity Intern bridging SOC monitoring, vulnerability assessment, and full-stack TypeScript development to build resilient digital systems and detect threats early.',
  emailLocal: 'albinbthomas0213',
  emailDomain: '@gmail.com',
  email: 'albinbthomas0213@gmail.com',
  github: 'https://github.com/Albiieeeee',
  linkedin: 'https://www.linkedin.com/in/albin-b-thomas-15a604376',
  resumeUrl: './resume.pdf',
  year: 2026,
};

export interface ManifestoSegment {
  text: string;
  highlight?: boolean;
}

export const ABOUT_DATA = {
  sectionNumber: '01',
  sectionName: 'About me',
  manifesto: [
    { text: 'I build ' },
    { text: 'defensive security labs,', highlight: true },
    { text: ' audit live ' },
    { text: 'network traffic,', highlight: true },
    { text: ' and ship ' },
    { text: 'full-stack web apps', highlight: true },
    { text: ' — turning deep ' },
    { text: 'protocol intuition', highlight: true },
    { text: ' and clean code into systems attackers cannot break.' },
  ] as ManifestoSegment[],
  stats: [
    {
      label: 'BCA CGPA',
      sub: 'Bengaluru City Univ.',
      value: '7.85',
      decimals: 2,
      suffix: '',
    },
    {
      label: 'Labs & Problems',
      sub: 'CTF, SQL & Web Sec',
      value: '120',
      decimals: 0,
      suffix: '+',
    },
    {
      label: 'TryHackMe Rank',
      sub: 'Top percentile',
      value: '10',
      decimals: 0,
      prefix: 'TOP ',
      suffix: '%',
    },
  ],
};

export interface ProjectItem {
  id: string;
  index: string;
  category: string;
  title: string;
  description: string;
  chips: [string, string, string, string];
  githubUrl: string;
  visualType: 'shopnet' | 'farmer' | 'finance';
}

export const WORK_DATA = {
  sectionNumber: '02',
  sectionName: 'Selected work',
  projects: [
    {
      id: 'shopnet',
      index: '01',
      category: 'FULL-STACK E-COMMERCE',
      title: 'SHOPNET',
      description:
        'Full-stack shopping platform with product catalog, cart workflow, and real-time admin inventory & order tracking.',
      chips: ['PHP', 'MySQL', 'JavaScript', 'XAMPP'],
      githubUrl: 'https://github.com/Albiieeeee',
      visualType: 'shopnet',
    },
    {
      id: 'collegefarmer',
      index: '02',
      category: 'AGRI-TECH PLATFORM',
      title: 'COLLEGE FARMER',
      description:
        'Direct-market platform helping rubber farmers track daily latex rates, calculate yields, and connect with suppliers.',
      chips: ['TypeScript', 'React', 'Tailwind', 'Express'],
      githubUrl: 'https://github.com/Albiieeeee/CollegeFarmer',
      visualType: 'farmer',
    },
    {
      id: 'finance',
      index: '03',
      category: 'FINTECH SCREENER',
      title: 'FINANCE HELPER',
      description:
        'Indian equities screener and multi-company comparison matrix powered by AI insights and interactive metric guides.',
      chips: ['TypeScript', 'React', 'Gemini API', 'Node.js'],
      githubUrl: 'https://github.com/Albiieeeee/Finance',
      visualType: 'finance',
    },
  ] as ProjectItem[],
};

export interface JourneyItem {
  year: string;
  title: string;
  org: string;
}

export const JOURNEY_DATA = {
  sectionNumber: '03',
  sectionName: 'Experience & Education',
  titleLine1: 'LEARNING',
  titleLine2: 'OUT LOUD.',
  startYear: 2022,
  endYear: 2026,
  items: [
    {
      year: '2026 — PRESENT',
      title: 'MASTER OF COMPUTER APPLICATIONS',
      org: 'Lead College (Autonomous), Palakkad · University of Calicut',
    },
    {
      year: 'MAR — APR 2025',
      title: 'CYBER SECURITY INTERN',
      org: 'Gened Technologies, Bengaluru · Network & Vulnerability Assessment',
    },
    {
      year: '2022 — 2025',
      title: 'BACHELOR OF COMPUTER APPLICATIONS',
      org: 'Karnataka College of Management & Science · CGPA 7.85',
    },
  ] as JourneyItem[],
};

export const SKILLS_DATA = {
  sectionNumber: '04',
  sectionName: 'Technical Arsenal',
  titleLine1: 'EVERYTHING',
  titleLine2: 'IN ORBIT.',
  skills: [
    'Kali Linux',
    'Wireshark',
    'Nmap',
    'Burp Suite',
    'Metasploit',
    'OWASP Top 10',
    'TCP / IP',
    'Python',
    'TypeScript',
    'React',
    'Java',
    'PHP',
    'MySQL',
    'Linux CLI',
    'Firewalls',
    'Power BI',
  ],
};

export interface PlatformStat {
  platform: string;
  value: string;
  suffix: string;
  sub: string;
}

export interface CertificationItem {
  title: string;
  issuer: string;
  year: string;
}

export const AWARDS_DATA = {
  sectionNumber: '05',
  sectionName: 'Credentials & Platforms',
  platforms: [
    { platform: 'TRYHACKME', value: '45', suffix: '+', sub: 'ROOMS & CTFS' },
    { platform: 'GITHUB', value: '05', suffix: '+', sub: 'PUBLIC REPOS' },
    { platform: 'PORTSWIGGER', value: '30', suffix: '+', sub: 'WEB SEC LABS' },
    { platform: 'HACKERRANK', value: '04', suffix: '★', sub: 'SQL & PYTHON' },
  ] as PlatformStat[],
  certifications: [
    {
      title: 'Basics of Cyber Security',
      issuer: 'Gened Technologies, Bengaluru',
      year: '2025',
    },
    {
      title: 'Cyber Security Internship',
      issuer: 'Gened Technologies, Bengaluru',
      year: '2025',
    },
    {
      title: 'Google Cybersecurity Track',
      issuer: 'SIEM, Python & Incident Triage',
      year: '2025',
    },
    {
      title: 'Intro to Cybersecurity',
      issuer: 'Cisco Networking Academy',
      year: '2025',
    },
    {
      title: 'BCA · CGPA 7.85',
      issuer: 'Bengaluru City University',
      year: '2025',
    },
    {
      title: 'CompTIA Security+ Prep',
      issuer: 'SY0-701 Core Domains',
      year: '2026',
    },
  ] as CertificationItem[],
};

export const CONTACT_DATA = {
  sectionNumber: '06',
  sectionName: 'Get in touch',
  headlineLine1: "LET'S",
  headlineLine2: 'TALK',
  links: [
    { label: 'GitHub', href: PROFILE.github, cursor: 'Open', external: true },
    { label: 'LinkedIn', href: PROFILE.linkedin, cursor: 'Open', external: true },
    { label: 'Résumé', href: PROFILE.resumeUrl, cursor: 'PDF', external: true },
  ],
};
