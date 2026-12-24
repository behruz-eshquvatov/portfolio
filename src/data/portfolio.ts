import { sitePath } from "@/sitePath";

export type ExternalLink = { label: string; href: string };
export type Project = {
  category: string;
  title: string;
  summary: string;
  tags: readonly string[];
  video?: string;
  notes: readonly { heading: string; body: string; highlight: string }[];
  preview?: { image: string; imageAlt: string };
  featured?: {
    image: string;
    imageAlt: string;
    description: string;
    contribution: string;
  };
  links?: readonly ExternalLink[];
  collaborators?: readonly ExternalLink[];
};

export const profile = {
  name: "Behruz Eshquvatov",
  brandName: "Behruz",
  status: "Available for work",
  location: "Tashkent, UZ",
  focus: "Full-stack & backend engineering",
  languages: [
    { name: "Uzbek", code: "UZ" },
    { name: "Russian", code: "RU" },
    { name: "English", code: "EN" },
  ],
  metadataDescription:
    "Behruz Eshquvatov is a Computer Science student and full-stack and backend developer based in Tashkent, Uzbekistan.",
};

export const navigation = ["About", "Stack", "Projects", "Contact"] as const;

export const hero = {
  headline: ["Systems", "built", "to last."],
  intro:
    "Computer Science student and full-stack developer in Tashkent building practical web apps, APIs, and interactive tools.",
  resumeCta: "Résumé",
  contactCta: "Wanna hire",
};

export const aboutBio: readonly (string | ExternalLink)[] = [
  "Computer Science student and builder focused on shipping practical products, solving 100+ algorithmic problems on ",
  { label: "LeetCode", href: "https://leetcode.com/u/behruz-eshquvatov/" },
  ", and collaborating across freelance work, mentoring, and hackathons.",
];

type AboutEntry = {
  role: string;
  organization: ExternalLink;
  details: string;
};

export type TimelineEntry = {
  organization: ExternalLink;
  role: string;
  image?: string;
  description?: string;
  skills?: readonly string[];
  milestone?: string;
  location?: string;
  start: string;
  end?: string;
  context?: string;
};

export const experience: readonly TimelineEntry[] = [
  {
    organization: { label: "IT Park", href: "https://www.it-park.uz/en/itpark/about" },
    role: "Frontend & Backend Mentor",
    image: sitePath("/experience/it-park.webp"),
    description: "IT Park helps technology companies and founders in Uzbekistan turn early ideas into businesses. It runs startup programs and technical workshops, and helps teams bring their products to market with legal, marketing, and accounting support.",
    skills: ["Mentoring", "JavaScript", "React", "Redux Toolkit"],
    start: "2023-02",
    end: "2024-12",
    location: "Jarkurgan",
  },
  {
    organization: { label: "Kwork", href: "https://kwork.com/" },
    role: "Freelance Developer",
    image: sitePath("/experience/kwork.webp"),
    description: "Kwork is a freelance marketplace for services including web development, design, and marketing. Freelancers list what they offer in a service catalog, where clients can compare prices and deliverables before placing an order.",
    skills: ["Client Collaboration", "SvelteKit", "TypeScript", "Tailwind CSS", "JavaScript"],
    start: "2025-05",
    end: "2026-12",
    milestone: "25+ projects",
  },
  {
    organization: { label: "Univora", href: "https://univora.uz/en" },
    role: "Frontend Developer Intern",
    image: sitePath("/experience/univora.webp"),
    description: "Univora develops custom applications and digitizes everyday workflows for organizations. Its products include UniTest for online assessments, Raqamli Maktab for school administration, and UniPark for parking management.",
    skills: ["React", "TypeScript", "Zustand", "TanStack Query", "Docker", "Nginx"],
    start: "2026-07",
    end: "2026-12",
    context: "Hybrid",
  },
  {
    organization: { label: "Itransition", href: "https://www.itransition.com/" },
    role: "Frontend Developer Intern",
    image: sitePath("/experience/itransition.webp"),
    description: "Itransition is a global software engineering and IT consulting company. It helps organizations turn ideas into working products, modernize existing applications, and keep those systems running through testing, maintenance, and support.",
    skills: ["Frontend Development", "React", "TypeScript", "Git", "Teamwork"],
    start: "2026-12",
  },
];

export const education: readonly TimelineEntry[] = [
  {
    role: "B.S. Computer Science",
    organization: { label: "PDP University", href: "https://university.pdp.uz/" },
    image: sitePath("/experience/pdp.webp"),
    description: "PDP University is a technology-focused university in Tashkent. Its undergraduate programs cover programming, software development, and how to design and evaluate IT systems.",
    skills: ["ITS", "Data Structures", "Algorithms", "Node.js", "Python", "BSA", "Enterprise in IT", "Philosophy", "Management", "Leadership"],
    start: "2025-10",
    end: "2028",
    milestone: "GPA 4.7",
  },
  {
    role: "Peer-to-Peer Program",
    organization: { label: "School 21", href: "https://21-school.uz/" },
    image: sitePath("/experience/school-21.webp"),
    description: "School 21 offers tuition-free, project-based IT training. Participants learn at their own pace by solving programming challenges, collaborating, and reviewing each other’s work.",
    skills: ["C", "Linux", "Bash", "Git", "Algorithms", "Self-Learning", "Python", "Networking", "PostgreSQL", "Responsibility"],
    start: "2026-07",
  },
];

export const volunteering: readonly TimelineEntry[] = [
  {
    role: "Volunteer",
    organization: { label: "IT Community of Uzbekistan", href: "https://itcom.uz/" },
    image: sitePath("/experience/it-community.webp"),
    description: "IT Community of Uzbekistan connects students, developers, and tech professionals across the country. It organizes meetups, hackathons, and career events where people can learn and meet others in the field.",
    skills: ["Teamwork", "Communication", "Event Organization", "Community Building"],
    start: "2025-12",
  },
];

const monthFormat = new Intl.DateTimeFormat("en", { month: "short", year: "numeric", timeZone: "UTC" });

export function formatTimelineDate(date?: string) {
  if (!date) return "Present";
  return date.length === 4 ? date : monthFormat.format(new Date(`${date}-01T00:00:00Z`));
}

function toLedgerEntry({ role, organization, start, end, context, location, milestone }: TimelineEntry): AboutEntry {
  const endLabel = end?.length === 4 ? `’${end.slice(2)}` : formatTimelineDate(end);
  return {
    role,
    organization,
    details: [`${formatTimelineDate(start)} – ${endLabel}`, context, location, milestone].filter(Boolean).join(" · "),
  };
}

export const aboutLedger: readonly {
  category: string;
  entries: readonly AboutEntry[];
}[] = [
  { category: "Experience", entries: [...experience].reverse().map(toLedgerEntry) },
  { category: "Education", entries: education.map(toLedgerEntry) },
  { category: "Volunteering", entries: volunteering.map(toLedgerEntry) },
];

export const contact = {
  headline: "Let’s talk",
  email: "behruz.eshquvatov2@gmail.com",
  phone: "+998 7673456",
  year: 2026,
};

export const socials: readonly ExternalLink[] = [
  { label: "GitHub", href: "https://github.com/behruz-eshquvatov" },
  { label: "LinkedIn", href: "https://www.linkedin.com/in/behruz-eshquvatov/" },
  { label: "Telegram", href: "https://t.me/behruz_eshquvatov" },
];

export const stack = [
  {
    label: "Backend",
    icon: "stack",
    items: ["Node.js", "Express", "NestJS", "Python", "FastAPI", "C"],
  },
  {
    label: "Databases",
    icon: "database",
    items: ["PostgreSQL", "SQLite", "MySQL", "MongoDB", "Redis"],
  },
  {
    label: "DevOps & Linux",
    icon: "terminal",
    items: ["Docker", "Linux", "Git", "CI/CD"],
  },
  {
    label: "Frontend & Mobile",
    icon: "code",
    items: [
      "JavaScript",
      "TypeScript",
      "React",
      "Next.js",
      "SvelteKit",
      "React Native",
      "Tailwind CSS",
      "SCSS",
    ],
  },
] as const;

export const projects: readonly Project[] = [
  {
    title: "Aven",
    category: "IELTS practice & learning platform",
    featured: {
      image: sitePath("/projects/aven.jpg"),
      imageAlt: "Aven’s IELTS preparation website",
      description: "An IELTS practice platform that helps students track progress and teachers plan lessons around recurring mistakes.",
      contribution: "I separated features into modules while keeping the backend deployable as a single application.",
    },
    summary:
      "Aven helps IELTS students track their progress and teachers plan lessons around recurring mistakes.",
    tags: ["Python", "FastAPI", "React", "PostgreSQL", "MongoDB", "Docker", "AI agents"],
    notes: [
      {
        heading: "Backend",
        highlight: "modular monolith",
        body: "I built Aven’s FastAPI backend as a modular monolith. That let me keep each feature’s logic in its own module while giving our team a single application to run and deploy.",
      },
      {
        heading: "Frontend",
        highlight: "AI agents",
        body: "I also owned the frontend. Our team had no designer, and most of the product logic lived in the backend. I directed AI agents to implement most of the interface and reviewed their work, which freed up time for the backend.",
      },
    ],
    collaborators: [
      { label: "Aziz Usanov", href: "https://github.com/usanovazizsh1-eng" },
      { label: "Behruz Eshquvatov", href: "https://github.com/behruz-eshquvatov" },
    ],
    links: [
      { label: "GitHub", href: "https://github.com/behruz-eshquvatov/aven" },
      { label: "Live site", href: "https://aven.courses/" },
    ],
  },
  {
    title: "Trekbook",
    category: "Interactive travel journal",
    summary:
      "Trekbook turns trip photos and stories into a digital travel journal with a custom cover and pages you can flip through. I met the client through Kwork and worked with them for about a year, focusing on the frontend.",
    tags: ["SvelteKit", "TypeScript", "Tailwind CSS", "PWA"],
    notes: [
      {
        heading: "Frontend",
        highlight: "page editor",
        body: "I built the page editor and reading view. The editor tracks pages by ID so changes land on the intended entry, and adding a page opens it immediately for editing. I gave the cover and inside pages different fields so travellers can customise the cover and compose each entry with cropped photos and formatted text. In the reading view, they can flip through the finished journal page by page.",
      },
    ],
    collaborators: [
      { label: "Behruz Eshquvatov", href: "https://github.com/behruz-eshquvatov" },
      { label: "Artem", href: "https://github.com/san100791" },
    ],
    links: [
      { label: "GitHub", href: "https://github.com/behruz-eshquvatov/trekbook" },
    ],
  },
  {
    title: "Gigaplay",
    category: "Gaming showcase",
    summary: "Gigaplay is a gaming studio showcase where visitors can browse the game catalog, learn about the studio, and see its awards. A single landing page takes visitors from the featured games to the studio’s story.",
    tags: ["React", "JavaScript", "Tailwind CSS", "Framer Motion"],
    notes: [{
      heading: "Frontend",
      body: "I built the landing page and organised the game catalog around a reusable card. Each game follows the same layout so visitors can scan the lineup quickly. I also built the studio and awards sections so visitors can learn about the team behind the games.",
      highlight: "reusable card",
    }],
    collaborators: [
      { label: profile.name, href: "https://github.com/behruz-eshquvatov" },
    ],
    links: [
      { label: "GitHub", href: "https://github.com/behruz-eshquvatov/gigaplay" },
      { label: "Live site", href: "https://gigaplays.netlify.app/" },
    ],
  },
  {
    title: "CareTrack MRMS",
    category: "Medical record management system",
    summary: "CareTrack MRMS gives clinic staff one place to manage patient records, doctor profiles, and diagnoses. Administrators, clinicians, and receptionists use the same application, with access tailored to their responsibilities.",
    tags: [
      "React", "TypeScript", "TanStack Start", "Tailwind CSS",
      "Node.js", "Express", "MongoDB", "JWT",
    ],
    notes: [
      {
        heading: "Backend",
        body: "The Express API enforces role-based access control so staff can only perform actions their role permits. In MongoDB, patients, doctors, and diagnoses are stored separately. Each diagnosis links to the relevant patient and doctor, so it can be traced back to both records.",
        highlight: "role-based access control",
      },
      {
        heading: "Frontend",
        body: "The React and TanStack Start interface gives clinic staff dedicated views for patient records, doctor profiles, and diagnoses. Staff can browse records and use forms to create or update them where their role permits.",
        highlight: "dedicated views",
      },
    ],
    collaborators: [
      { label: profile.name, href: "https://github.com/behruz-eshquvatov" },
    ],
    links: [
      { label: "GitHub", href: "https://github.com/behruz-eshquvatov/caretrack-mrms" },
    ],
  },
  {
    title: "Unitest",
    category: "Frontend assessment",
    summary: "Akobir Marupov and I worked together on Unitest, a frontend assessment project for Univora. I used the project to practise structuring a React and TypeScript app and serving its production build with Docker and Nginx.",
    tags: ["React", "TypeScript", "Vite", "Tailwind CSS", "Docker", "Nginx"],
    notes: [{
      heading: "Frontend",
      body: "I grouped the screens around React routes and experimented with separating client state from data fetched from the API. I used Zustand for state owned by the interface and TanStack Query for server data.",
      highlight: "React routes",
    }],
    collaborators: [
      { label: profile.name, href: "https://github.com/behruz-eshquvatov" },
      { label: "Akobir Marupov", href: "https://github.com/akobirmarupov" },
    ],
    links: [
      { label: "GitHub", href: "https://github.com/behruz-eshquvatov/unitest" },
      { label: "Live site", href: "https://uni-test.uz/" },
    ],
  },
  {
    title: "Tire Media",
    preview: {
      image: sitePath("/projects/tire_media.webp"),
      imageAlt: "Tire Media’s business software website",
    },
    category: "Business software showcase",
    summary: "I built a multi-page site for browsing business software and integration services, with dedicated pages for offerings such as 1C and Bitrix24.",
    tags: ["HTML", "JavaScript", "Tailwind CSS", "Vite", "GSAP", "Lenis"],
    notes: [{
      heading: "Frontend",
      body: "I organised the service pages around a consistent layout and experimented with scroll-driven motion. I used animation to introduce sections as visitors moved through the page.",
      highlight: "scroll-driven motion",
    }],
    collaborators: [{ label: profile.name, href: "https://github.com/behruz-eshquvatov" }],
    links: [
      { label: "GitHub", href: "https://github.com/behruz-eshquvatov/tire-media" },
      { label: "Live site", href: "https://tire.media/" },
    ],
  },
  {
    title: "Tech House",
    category: "E-commerce storefront",
    featured: {
      image: sitePath("/projects/tech_house.webp"),
      imageAlt: "Tech House storefront with product categories and featured deals",
      description: "A technology storefront with a product catalog, category navigation, and featured deals.",
      contribution: "I organized the TypeScript frontend around reusable catalog components and client-side routes so browsing felt consistent across views.",
    },
    summary: "I built a storefront frontend for browsing technology products. I used it to practise organising a typed React application around a product catalog.",
    tags: ["React", "TypeScript", "Vite", "Tailwind CSS", "shadcn/ui", "React Router"],
    notes: [{
      heading: "Frontend",
      body: "I experimented with reusable interface components and client-side routing to keep the storefront consistent as visitors moved between views.",
      highlight: "reusable interface components",
    }],
    collaborators: [{ label: profile.name, href: "https://github.com/behruz-eshquvatov" }],
    links: [
      { label: "GitHub", href: "https://github.com/behruz-eshquvatov/tech-house" },
      { label: "Live site", href: "https://tech-house-e.netlify.app/" },
    ],
  },
  {
    title: "M-Family",
    category: "Furniture catalog",
    summary: "I built a furniture catalog frontend with product listings and pagination. The repository includes sample catalog data served through JSON Server for local development.",
    tags: ["React", "JavaScript", "Redux Toolkit", "React Router", "Bootstrap", "JSON Server"],
    notes: [{
      heading: "Frontend",
      body: "I experimented with shared catalog state in Redux Toolkit and with paginated browsing so the interface could present the product listings in smaller batches.",
      highlight: "shared catalog state",
    }],
    collaborators: [{ label: profile.name, href: "https://github.com/behruz-eshquvatov" }],
    links: [
      { label: "GitHub", href: "https://github.com/behruz-eshquvatov/m-mebel" },
      { label: "Live site", href: "https://m-mebels.netlify.app/" },
    ],
  },
  {
    title: "Samo",
    category: "Travel companion",
    featured: {
      image: sitePath("/projects/samo.webp"),
      imageAlt: "Samo’s trip personalization screen with travel categories and places to visit",
      description: "An Uzbekistan travel companion with landmark discovery, multi-day routes, and an AI voice guide.",
      contribution: "I worked on the FastAPI backend that supplies landmark and transit data for route planning. The voice guide uses a curated collection of local landmarks and cultural notes.",
    },
    summary: "Samo helps travellers explore Uzbekistan’s Silk Road cities, from Tashkent to Khiva. Travellers can discover landmarks on a map, plan routes across several days, and listen to Humo, an AI voice guide that tells stories about the places they visit.",
    tags: ["Python", "FastAPI", "PostGIS"],
    notes: [
      {
        heading: "Backend",
        body: "I worked on the FastAPI backend that supplies landmark and transit data for route planning. Humo’s voice pipeline transcribes spoken questions, retrieves relevant information from a curated collection of Uzbek landmarks and cultural notes, and streams the generated answer back as speech.",
        highlight: "voice pipeline",
      },
    ],
    collaborators: [
      { label: profile.name, href: "https://github.com/behruz-eshquvatov" },
      { label: "Bukhara Dev", href: "https://github.com/BUKHARA07" },
      { label: "Stella", href: "https://github.com/StellaWatson" },
      { label: "muniragenjebaeva-coder", href: "https://github.com/muniragenjebaeva-coder" },
    ],
    links: [{ label: "Live site", href: "https://samo-system32.up.railway.app/" }],
  },
];
