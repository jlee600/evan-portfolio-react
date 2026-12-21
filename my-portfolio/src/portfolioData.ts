export type MetricChange = {
  label: string;
  before: string;
  after: string;
};

export type Project = {
  id: number;
  name: string;
  year: string;
  tech: string[];
  href?: string;
  demo?: string;
  image: string;
  imageAlt?: string;
  headline: string;
  highlight?: string;
  details: string[];
  evidence?: string;
  comparison?: MetricChange;
  emphasis?: string[];
  sourceLabel?: string;
};

export type Experience = {
  id: string;
  category: "Professional" | "Academic";
  company: string;
  role: string;
  team?: string;
  dates: string;
  location: string;
  logo: string;
  logoScale: number;
  description: string;
  outcome: string;
  comparison?: MetricChange;
  emphasis?: string[];
  projectId?: number;
};

type SkillGroup = {
  category: string;
  areas: {
    label?: string;
    tools: string[];
    emphasis?: string[];
    context?: (string | { text: string; href: string })[];
  }[];
};

export const profile = {
  name: "Evan Lee",
  role: "Software Engineer",
  school: "Georgia Institute of Technology",
  schoolLocation: "Atlanta, GA",
  educationLogo: "/img/logo/georgia-tech.png",
  education: [
    { degree: "B.S. Computer Science", date: "Graduated Dec 2026", concentration: "AI & Information", gpa: "3.96/4.00", honor: "Highest Honor" },
    { degree: "M.S. Computer Science", date: "Expected Dec 2027", concentration: "Artificial Intelligence" },
  ],
  location: "Atlanta, GA, USA",
  phone: "770-331-4776",
  email: "evanj3034@gmail.com",
  github: "https://github.com/jlee600",
  githubDisplay: "github.com/jlee600",
  linkedin: "https://www.linkedin.com/in/jlee4223/",
  linkedinDisplay: "linkedin.com/in/jlee4223",
  website: "https://evanlee.site",
  resume: "/img/resume.pdf",
  about: "I work on backend systems, data infrastructure, and applied machine learning.",
  availability: "Open to backend and data-focused software engineering roles.",
  authorization: "U.S. permanent resident",
};

export const featuredProjectIds = [2, 11, 7];

export const experiences: Experience[] = [
  {
    id: "ibm",
    category: "Professional",
    company: "IBM",
    role: "Software Engineer Intern",
    dates: "May 2026 - Aug 2026",
    location: "San Jose, CA",
    logo: "/img/logo/ibm.png",
    logoScale: 1.12,
    description: "For watsonx Orchestrate, I built a release pipeline that deduplicated more than 65,000 issues across repositories. I also ran the checks for secrets and container images in parallel so teams could validate a release sooner.",
    outcome: "Changelogs had 37% fewer duplicate entries across 12 teams.",
    comparison: { label: "Release validation", before: "10 min", after: "1 min" },
    emphasis: ["37% fewer duplicate entries", "release pipeline"],
  },
  {
    id: "klsa",
    category: "Professional",
    company: "K.L. Scott & Associates",
    role: "Software Engineer Intern",
    dates: "Oct 2025 - Dec 2025",
    location: "Atlanta, GA",
    logo: "/img/logo/klsa.jpg",
    logoScale: 0.92,
    description: "I built the backend for a system that checks insurance clauses with four agents. When a check failed, the team needed to know where the decision came from. I modeled each step in PostgreSQL so they could trace a result back to the original clause.",
    outcome: "Reached 93% validation accuracy across more than 2,100 insurance policy clauses.",
    emphasis: ["93% validation accuracy", "2,100 insurance policy clauses", "PostgreSQL"],
  },
  {
    id: "sendsafely",
    category: "Professional",
    company: "SendSafely",
    role: "Software Engineer Intern",
    dates: "May 2025 - Aug 2025",
    location: "Newark, DE",
    logo: "/img/logo/ss.png",
    logoScale: 0.68,
    description: "I built a Spring Boot service that checks download credentials before serving a file. I also set up tag-triggered publishing so maintainers could release Python, Java, and JavaScript SDKs without repeating the same manual steps.",
    outcome: "Served over 50,000 encrypted downloads per month with time to first byte under 200 ms.",
    emphasis: ["50,000 encrypted downloads per month", "under 200 ms", "Spring Boot service"],
  },
  {
    id: "gt-teaching",
    category: "Academic",
    company: "Georgia Tech College of Computing",
    role: "Teaching Assistant",
    team: "CS 3300 Software Engineering",
    dates: "Aug 2026 - Dec 2026",
    location: "Atlanta, GA",
    logo: "/img/logo/coc.jpg",
    logoScale: 0.82,
    description: "In CS 3300, I met with teams each week to work through decisions about Spring Boot, REST APIs, and deployment to Google Cloud.",
    outcome: "Guided five student teams from software design through deployment.",
    emphasis: ["five student teams", "Spring Boot, REST APIs, and deployment to Google Cloud"],
  },
  {
    id: "gt-database-research",
    category: "Academic",
    company: "Georgia Tech College of Computing",
    role: "Research Assistant",
    team: "Advanced Database Systems Lab",
    dates: "Jan 2026 - Dec 2026",
    location: "Atlanta, GA",
    logo: "/img/logo/coc.jpg",
    logoScale: 0.82,
    description: "On TokenSmith, I tested whether a student’s question surfaced the right textbook passage. I compared keyword and vector search, then evaluated a hybrid that combined the two.",
    outcome: "Raised Recall@5 from 64% to 88% with retrieval latency under 300 ms.",
    projectId: 2,
    emphasis: ["Recall@5 from 64% to 88%", "under 300 ms", "keyword and vector search"],
  },
  {
    id: "epic-research",
    category: "Academic",
    company: "Georgia Tech Research Institute",
    role: "Research Assistant",
    team: "EPIC Lab",
    dates: "Jan 2025 - May 2026",
    location: "Atlanta, GA",
    logo: "/img/logo/epic.jpeg",
    logoScale: 0.81,
    description: "I trained gait-intent models for hip-exoskeleton research and built a Jetson launcher that handled Wi-Fi, SSH, and controller startup in one workflow.",
    outcome: "Cut experiment setup from about five minutes to under one. The gait models reached 0.882 macro F1 on held-out subjects.",
    projectId: 3,
    emphasis: ["five minutes to under one", "0.882 macro F1", "Jetson launcher"],
  }
];

export const projects: Project[] = [
  {
    id: 2,
    name: "TokenSmith",
    year: "2026",
    tech: ["Electron", "Python", "Ollama", "Hybrid Search"],
    href: "https://github.com/georgia-tech-db/TokenSmith",
    image: "/img/tokensmith.png",
    headline: "A desktop study app that answers questions using your course materials.",
    highlight: "Recall@5 rose from 64% to 88% on textbook queries.",
    details: [
      "Students can import notes and textbooks, open the passages used in an answer, and practice with quizzes.",
      "Hybrid retrieval combines keyword and semantic search. Ollama runs models locally, with an optional cloud model connection.",
    ],
    evidence: "The retrieval benchmark checks evidence coverage across 33 live questions.",
    comparison: { label: "Recall@5", before: "64%", after: "88%" },
    emphasis: ["64% to 88%", "33 live questions", "keyword and semantic search"],
  },
  {
    id: 11,
    name: "Web Bot Auth Gateway",
    year: "2026",
    tech: ["Go", "Redis", "Kubernetes", "Grafana"],
    href: "https://github.com/jlee600/web-bot-auth-gateway",
    image: "/img/web-bot.png",
    imageAlt: "Grafana dashboard showing request rate, p99 response latency, quota decisions, and key-directory events.",
    headline: "A Go reverse proxy that verifies signed crawler requests and applies shared quotas.",
    highlight: "1,500 signed req/s │ p99 < 20 ms (local)",
    details: [
      "The gateway verifies Ed25519 signatures against registered keys, then applies per-bot or anonymous quotas through Redis.",
      "A local dashboard shows request rates, latency, quota decisions, and key-directory activity.",
    ],
    evidence: "In a local two-replica test, the gateway handled 1,500 signed requests per second at under 20 ms p99. A separate test cut key fetches from 1,800 to 6.",
    emphasis: ["1,500 signed requests", "under 20 ms p99", "p99 under 20 ms", "1,800 to 6"],
  },
  {
    id: 4,
    name: "Adversarial AI Game Agent",
    year: "2025",
    tech: ["Python", "Alpha–Beta Search", "A* Search", "Regression"],
    href: "https://github.com/jlee600/Chicken-Game",
    image: "/img/chicken.png",
    headline: "A time-limited agent for a two-player strategy game with hidden trapdoors.",
    details: [
      "Combines depth-limited alpha-beta search with A* routing and a probability map for hidden trapdoors.",
      "Tunes board-scoring weights from match logs and switches to shallower search as the clock runs down.",
    ],
    evidence: "Placed 34th out of 102 teams in Georgia Tech’s Fall 2025 ByteFight tournament.",
    emphasis: ["34th out of 102 teams", "depth-limited alpha-beta search"],
  },
  {
    id: 7,
    name: "5-Stage Pipelined Processor",
    year: "2025",
    tech: ["CircuitSim", "LC-3200b", "Assembly"],
    href: "https://github.com/jlee600/lc3200b-pipelined-processor",
    demo: "/img/lc3_report.pdf",
    image: "/img/lc3.png",
    headline: "A five-stage LC-3200b processor built and tested in CircuitSim.",
    highlight: "Assembly tests │ forwarding + branch flush verified",
    details: [
      "Hardwired control drives instruction fetch, decode, execution, memory access, and writeback.",
      "Priority-encoded forwarding resolves register dependencies. A flush circuit clears wrong-path instructions after branches.",
    ],
    evidence: "Verified final register values with custom assembly programs, including an exponentiation test.",
    emphasis: ["forwarding and branch flushing", "custom assembly programs"],
  },
  {
    id: 1,
    name: "Hate-Speech Detector",
    year: "2026",
    tech: ["Python", "Scikit-learn", "TF-IDF"],
    href: "https://github.com/jlee600/automated-hate-speech-detection",
    image: "/img/hate.png",
    headline: "An evaluation of three classifiers on the Measuring Hate Speech dataset.",
    details: [
      "Compared logistic regression, a linear SVM, and multinomial naive Bayes using word and phrase features.",
      "Used precision, recall, and precision–recall AUC to compare the trade-offs between the models.",
    ],
    evidence: "Naive Bayes reached 80.1% test recall. Logistic regression had the highest test PR AUC at 0.841.",
    emphasis: ["80.1% test recall", "test PR AUC at 0.841"],
  },
  {
    id: 3,
    name: "Exoskeleton Dashboard",
    year: "2026",
    tech: ["Python", "JavaScript", "SSH", "NVIDIA Jetson"],
    href: "https://github.com/jlee600/Exo-Launcher",
    demo: "https://youtu.be/DgRfzM1G72I",
    image: "/img/rhex2.png",
    headline: "A local dashboard for running hip-exoskeleton controllers on NVIDIA Jetsons.",
    details: [
      "Researchers can choose a Jetson profile, start or stop a controller, and check its status from one screen.",
      "The Python backend reuses one SSH connection and batches telemetry reads to avoid repeated round trips.",
    ],
    emphasis: ["reuses one SSH connection"],
  },
  {
    id: 5,
    name: "CollabPlan AI",
    year: "2025",
    tech: ["FastAPI", "React", "Ollama", "SQLite"],
    href: "https://github.com/jlee600/CollabPlan-AI",
    demo: "https://youtu.be/iZvC5hSalXE",
    image: "/img/collabplan.png",
    headline: "A local-first tool for turning meetings and voice notes into transcripts and tasks.",
    details: [
      "Accepts audio recordings or pasted text. faster-whisper handles transcription, and pyannote can label speakers.",
      "Ollama extracts tasks, owners, due dates, and open questions. Users can review previous runs and export to CSV or Markdown.",
    ],
    emphasis: ["label speakers", "export to CSV or Markdown"],
  },
  {
    id: 6,
    name: "Hip Exoskeleton Controls",
    year: "2025",
    tech: ["Python", "PyTorch", "Optuna", "NVIDIA Jetson"],
    href: "https://www.epic.gatech.edu/powered-hip-exoskeleton/",
    sourceLabel: "Lab project",
    image: "/img/hipexo.jpg",
    headline: "Gait-intent modeling and deployment tooling for Georgia Tech’s powered hip exoskeleton.",
    details: [
      "Trained temporal convolutional models on recorded gait data for intent prediction.",
      "Built the inference workflow for NVIDIA Jetson so the lab could move models from training into controller experiments.",
    ],
    emphasis: ["temporal convolutional models", "inference workflow for NVIDIA Jetson"],
  },
  {
    id: 8,
    name: "Airline Management System",
    year: "2025",
    tech: ["MySQL", "Relational Design", "Stored Procedures"],
    image: "/img/airline.png",
    headline: "A MySQL database that simulates flights and tracks passengers and crew.",
    details: [
      "Models aircraft, airports, routes, individual legs, pilot licenses, and passenger records with relational constraints.",
      "Stored procedures handle pilot assignment, boarding, takeoff, and landing. Views report the state of flights, people, and routes.",
    ],
    emphasis: ["relational constraints", "pilot assignment, boarding, takeoff, and landing"],
  },
  {
    id: 9,
    name: "Spotify Wrapped Clone",
    year: "2024",
    tech: ["Java", "Android", "SQLite", "Spotify API"],
    href: "https://github.com/jlee600/Spotify-Project",
    demo: "https://youtu.be/cEpOLU2JK2M",
    image: "/img/spotify.png",
    headline: "An Android app that generates a Spotify Wrapped-style recap on demand.",
    details: [
      "Signs in with Spotify and fetches top tracks and artists. Genre rankings are tallied from artist metadata.",
      "Saves past recaps in SQLite and provides track previews and a way to compare recaps with friends.",
    ],
    emphasis: ["Saves past recaps in SQLite"],
  },
  {
    id: 10,
    name: "Han River EDA",
    year: "2023",
    tech: ["Python", "Pandas", "Matplotlib"],
    href: "https://github.com/jlee600/HanRiverEDA/blob/main/Downloads/1302_project_1.ipynb",
    demo: "/img/eda_report.pdf",
    sourceLabel: "Notebook",
    image: "/img/eda.png",
    headline: "A notebook exploring Han River water-quality measurements.",
    details: [
      "Cleans the raw CSV, drops incomplete rows, and converts air temperature to Celsius before comparison.",
      "Plots relationships among depth, salinity, temperature, and pH. Sequence charts use measurement order for the x-axis.",
    ],
    emphasis: ["depth, salinity, temperature, and pH"],
  },
];

export const skills: SkillGroup[] = [
  {
    category: "Backend",
    areas: [
      {
        label: "Services & APIs",
        tools: ["Django", "Spring Boot", "FastAPI", ".NET", "REST APIs"],
        emphasis: ["Django", "Spring Boot", "FastAPI"],
        context: [
          "I built ", { text: "release tooling at IBM", href: "#experience/ibm" },
          " with Django and Db2, ", { text: "encrypted downloads at SendSafely", href: "#experience/sendsafely" },
          " with Spring Boot, and the ", { text: "CollabPlan AI", href: "#projects/5" }, " with FastAPI.",
        ],
      },
      {
        label: "Data & state",
        tools: ["PostgreSQL", "Redis", "IBM Db2"],
        emphasis: ["PostgreSQL", "Redis"],
        context: [
          "PostgreSQL records how each ", { text: "policy check", href: "#experience/klsa" },
          " reached its decision. Redis shares ", { text: "request quotas", href: "#projects/11" }, " across gateway replicas.",
        ],
      },
    ],
  },
  {
    category: "AI / ML",
    areas: [
      {
        label: "Document retrieval",
        tools: ["RAG", "FAISS", "BM25", "llama.cpp"],
        emphasis: ["FAISS", "BM25"],
        context: [
          "For ", { text: "TokenSmith", href: "#experience/gt-database-research" },
          ", I compared keyword and vector search on textbook questions and ran models locally with llama.cpp.",
        ],
      },
      {
        label: "Model pipelines",
        tools: ["LangChain", "Hugging Face"],
        emphasis: ["LangChain", "Hugging Face"],
        context: [
          "I used LangChain for ", { text: "insurance policy checks", href: "#experience/klsa" },
          " and a Hugging Face model to ", { text: "label speakers in transcripts", href: "#projects/5" }, ".",
        ],
      },
      {
        label: "Training & evaluation",
        tools: ["PyTorch", "Optuna", "Scikit-learn"],
        emphasis: ["PyTorch", "Scikit-learn"],
        context: [
          "I tuned ", { text: "gait-intent models", href: "#experience/epic-research" },
          " with PyTorch and Optuna, and compared ", { text: "text classifiers", href: "#projects/1" }, " in Scikit-learn.",
        ],
      },
    ],
  },
  {
    category: "Tools & Cloud",
    areas: [
      {
        label: "Deployment",
        tools: ["Linux", "Docker", "Kubernetes", "Helm"],
        emphasis: ["Kubernetes", "Helm"],
        context: [
          "I used Helm to run release checks across ", { text: "IBM’s Kubernetes environments", href: "#experience/ibm" },
          ". The ", { text: "gateway repo", href: "#projects/11" }, " has both a Docker Compose demo and a Helm deployment.",
        ],
      },
      {
        label: "Cloud services",
        tools: ["AWS", "Azure", "Google Cloud"],
        emphasis: ["AWS", "Azure"],
        context: [
          "AWS Secrets Manager backed ", { text: "download credential checks", href: "#experience/sendsafely" },
          ", Azure hosted the ", { text: "policy database", href: "#experience/klsa" },
          ", and I helped ", { text: "CS 3300 teams", href: "#experience/gt-teaching" }, " deploy to Google Cloud.",
        ],
      },
      {
        label: "Releases & testing",
        tools: ["GitHub Actions", "Playwright"],
        emphasis: ["GitHub Actions", "Playwright"],
        context: [
          "I automated ", { text: "SDK releases", href: "#experience/sendsafely" },
          " with GitHub Actions and use Playwright to check this portfolio’s layouts and navigation.",
        ],
      },
    ],
  },
  {
    category: "Languages",
    areas: [{ tools: ["Python", "Java", "C/C++", "Go", "C#", "SQL", "TypeScript", "JavaScript"] }],
  },
];

type CourseworkLevel = {
  id: "undergraduate" | "graduate";
  label: string;
  thread?: string;
  courses: { code: string; title: string; category: string }[];
};

export const coursework: CourseworkLevel[] = [
  {
    id: "undergraduate",
    label: "Undergraduate",
    thread: "Information Internetworks & Artificial Intelligence",
    courses: [
      { code: "CS 1331", title: "Object-Oriented Programming", category: "Computer Science" },
      { code: "CS 1332", title: "Data Structures & Algorithms", category: "Computer Science" },
      { code: "CS 2050", title: "Discrete Math for CS", category: "Computer Science" },
      { code: "CS 2340", title: "Objects & Design", category: "Computer Science" },
      { code: "CS 2110", title: "Computer Organization & Programming", category: "Computer Science" },
      { code: "CS 2200", title: "Systems & Networks", category: "Computer Science" },
      { code: "CS 3001", title: "Computing & Society", category: "Computer Science" },
      { code: "CS 3251", title: "Computer Networking I", category: "Computer Science" },
      { code: "CS 3510", title: "Design & Analysis of Algorithms", category: "Computer Science" },
      { code: "CS 3600", title: "Artificial Intelligence", category: "Computer Science" },
      { code: "CS 3630", title: "Perception & Robotics", category: "Computer Science" },
      { code: "CS 4400", title: "Database Systems", category: "Computer Science" },
      { code: "CS 4476", title: "Computer Vision", category: "Computer Science" },
      { code: "CS 4641", title: "Machine Learning", category: "Computer Science" },
      { code: "CS 6262", title: "Network Security", category: "Computer Science" },
      { code: "CS 7637", title: "Knowledge-Based AI", category: "Computer Science" },
      { code: "MATH 1551", title: "Differential Calculus", category: "Mathematics" },
      { code: "MATH 1552", title: "Integral Calculus", category: "Mathematics" },
      { code: "MATH 1554", title: "Linear Algebra", category: "Mathematics" },
      { code: "MATH 2550", title: "Multivariable Calculus", category: "Mathematics" },
      { code: "MATH 3670", title: "Statistics and Applications", category: "Mathematics" },
      { code: "MATH 3012", title: "Applied Combinatorics", category: "Mathematics" },
    ],
  },
  { id: "graduate", label: "Graduate", courses: [] },
];
