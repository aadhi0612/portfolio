import projectsJson from "../content/projects.generated.json";
import eventsJson from "../content/events.generated.json";
import postsJson from "../content/posts.generated.json";

export const profile = {
  name: "Aadhityaa SB",
  title: "Senior AI Developer",
  tagline: "Agentic AI · MCP · AWS Community Builder",
  email: "aadhityaa0612@gmail.com",
  phone: "+91 90030 27530",
  location: "Chennai, India",
  resume: "/Aadhityaa_SB_Resume.pdf",
  photo: "profile.jpg",
  about:
    "AI Developer with 6+ years building and deploying production AI systems: LLMs, agentic AI, multi-agent orchestration, Model Context Protocol, RAG/GraphRAG, MLOps and AIOps across AWS, GCP and Azure. A forward-deployed engineer who embeds with client teams, turns requirements into production AI, and documents and hands over what ships. Manages and mentors teams of 10+, and has delivered 252+ events and sessions since 2023 (about 100 virtual, the rest in person) as an AWS Community Builder.",
  socials: [
    { label: "LinkedIn", href: "https://www.linkedin.com/in/aadhi0612/" },
    { label: "GitHub", href: "https://github.com/aadhi0612" },
    { label: "Website", href: "https://flowcv.me/aadhi0612" },
    { label: "AWS Builder Center", href: "https://builder.aws.com/community/@aadhityaa?tab=badges" },
  ],
};

export const roles = ["Agent Builder", "MCP Engineer", "Forward Deployed Engineer", "Community Builder", "Robotics Tinkerer"];

export const stats = [
  { value: 6, suffix: "+", label: "Years building AI" },
  { value: 252, suffix: "+", label: "Events & sessions since 2023" },
  { value: 10, suffix: "+", label: "Engineers led" },
  { value: 2.5, suffix: "M", label: "Students reached at Camu", decimals: 1 },
  { value: 8067, suffix: "", label: "Incident tickets classified" },
  { value: 13, suffix: "", label: "Terraform modules shipped" },
];

export type Project = {
  id: string;
  title: string;
  category: Category;
  org: string;
  summary: string;
  metric: { value: string; label: string };
  bullets: string[];
  stack: string[];
  images: string[];
  video?: string;
  from: string;
  to: string;
};

export type Category = "Agents" | "MCP" | "RAG" | "Safety" | "Cloud" | "Media" | "Robotics";
export const categories: Category[] = ["Agents", "MCP", "RAG", "Safety", "Cloud", "Media", "Robotics"];

export const projects: Project[] = projectsJson as Project[];

export type Job = {
  id: string;
  company: string;
  role: string;
  place: string;
  period: string;
  summary: string;
  bullets: string[];
  stack: string[];
  logo: string;
  images: string[];
  color: string;
};

export const experience: Job[] = [
  {
    id: "ey",
    company: "EY India (Ernst & Young)",
    role: "AI Developer, Senior Consultant",
    place: "Bangalore",
    period: "03/2025 — Present",
    summary: "Lead AI developer on GCP, AWS and Azure workstreams for a global FMCG client.",
    bullets: [
      "Architected a centralized GenAI foundation platform on GCP (Vertex AI) with a single API for model selection, RAG, vector storage, prompt management and evaluation.",
      "Automated Terraform provisioning with 13 reusable modules, driven by a unified Azure DevOps pipeline.",
      "Configured Apigee proxies for Gemini and built LLM cost dashboards across 21+ API keys and 6 projects.",
      "Launched an AI Catalog and agent governance platform with OpenTelemetry tracing and RAGAS scores.",
      "Designed multi-agent workflows with Google ADK, LangChain, LangGraph and Strands, including an Azure copilot with 8 MCP connectors.",
      "Migrated secrets from 22 Azure Key Vaults to GCP Secret Manager; built a pandas ITSM pipeline that classified 8,067 incident tickets by category, RCA and top offender.",
      "Built and operate the AI video storyboard and ad generation platform (Veo, Imagen, Lyria, Chirp).",
      "Forward-deployed engineer: gathered requirements, shipped prototypes, deployed to Cloud Run, and handed over architecture docs, runbooks and dashboards.",
      "Manage and mentor engineers across GCP, AWS and Azure workstreams while staying hands-on.",
    ],
    stack: ["GCP", "Vertex AI", "Gemini", "Apigee", "Terraform", "Azure", "LangGraph", "Python", "TypeScript", "React", "PostgreSQL"],
    logo: "logo-ey.png",
    images: ["exp-ey-1.jpg"],
    color: "#fbbf24",
  },
  {
    id: "camu",
    company: "Camu (Octoze Technologies)",
    role: "AI Developer",
    place: "Chennai",
    period: "05/2024 — 02/2025",
    summary: "Brought AI features to a campus platform serving 2.5M students across 12 countries.",
    bullets: [
      "Introduced AI features to Camu, used by 10M+ users daily, deployed on AWS and GCP.",
      "Scalable RAG chatbots and agent-based workflows improved module navigation speed by 70% for 2M+ users across 12 countries.",
      "Managed a team of 5 UI developers integrating AI-API backends with frontends.",
      "Cloud migration cut operational costs by 30% through optimized AI model hosting; scaled workflows cut latency by 60%.",
      "Multi-agent CLI tool analyzed 1,000+ code files and generated Swagger APIs; Multi-Agent Orchestrator connecting APIs to chatbots lifted interactions by 70%.",
      "LLM pipelines on AWS SageMaker cut AI integration time from 45 to 15 minutes.",
    ],
    stack: ["GCP", "AWS Bedrock", "SageMaker", "LangChain", "OpenAI", "n8n", "DeepSeek", "Hugging Face"],
    logo: "logo-camu.jpeg",
    images: ["exp-camu-1.jpg"],
    color: "#22d3ee",
  },
  {
    id: "clar",
    company: "Clar Technologies",
    role: "Software Developer",
    place: "Coimbatore",
    period: "05/2022 — 05/2024",
    summary: "Led 10+ engineers across blockchain, DevOps and AI work.",
    bullets: [
      "Directed a team of 10+ engineers, providing mentorship and meeting strict milestones.",
      "Built a multi-tenant SaaS platform and a decentralized deep-tier financing solution (Cosmos SDK, CosmWasm, IBC) handling up to 120 TPS as microservices.",
      "Automated deployment with Ansible, cutting deployment time 70% across 800+ VMs.",
      "Built an AI model for an AR company with 94.1% accuracy on object detection and projections.",
      "Automated the Internal Developer Portal; semantic search improved search accuracy by 70%; RAG chatbot for blockchain data on AWS Bedrock.",
      "Interviewed 500+ candidates, hired 20 and onboarded them, growing headcount by 200%.",
    ],
    stack: ["Go", "TypeScript", "Solidity", "Docker", "Ansible", "Prometheus", "AWS", "GitHub Actions"],
    logo: "logo-clar.png",
    images: ["exp-clar-1.jpg"],
    color: "#a78bfa",
  },
  {
    id: "fearless",
    company: "Fearless Thinkers Pvt. Ltd.",
    role: "Founder",
    place: "Chennai",
    period: "12/2018 — 04/2022",
    summary: "Patented an AI-powered bio-waste processing machine, funded with ₹8 lakh.",
    bullets: [
      "Patented an AI-powered bio-waste processing machine, securing ₹8 lakh in funding.",
      "Trained ML models on 10,000+ images and 100MB of sensor data, reaching 92% accuracy; the deployed machine cut waste accumulation by 40% across key zones.",
      "Built and open-sourced an agriculture leaf-disease detection model at 89% accuracy.",
    ],
    stack: ["Python", "Raspberry Pi", "Machine Learning", "Object Detection", "Embedded Systems"],
    logo: "logo-fearless.jpeg",
    images: ["exp-fearless-1.jpg", "exp-fearless-2.jpg"],
    color: "#34d399",
  },
];

export const skillGroups = [
  { group: "Agentic AI & LLMs", items: ["AI Agents", "Multi-Agent Systems", "Agent Orchestration", "Planner-Specialist Agents", "A2A Protocol", "Swarm Agents", "Agent Memory", "Tool Calling", "Structured Output", "Prompt Engineering", "Context Engineering", "Human-in-the-Loop"] },
  { group: "MCP & Tool Engineering", items: ["Model Context Protocol", "Custom MCP Servers", "FastMCP", "AgentCore Gateway", "Tool Schemas", "Tool Allowlisting", "Hooks & Middleware", "OpenAPI Generation"] },
  { group: "RAG & Knowledge", items: ["RAG", "GraphRAG", "Hybrid Retrieval", "Semantic Search", "Vector Databases", "Knowledge Graphs", "Ontology Modeling", "Entity Resolution", "Embeddings", "Amazon Neptune", "OpenSearch Serverless", "Azure AI Search", "PII Redaction"] },
  { group: "AI Safety & Governance", items: ["Bedrock Guardrails", "Automated Reasoning", "Policy-as-Code", "Prompt Injection Defense", "RAGAS", "Audit Logging", "AI Observability", "OpenTelemetry", "Responsible AI"] },
  { group: "AI Platforms & Frameworks", items: ["AWS Bedrock", "Bedrock AgentCore", "Strands Agents", "Google ADK", "LangChain", "LangGraph", "SageMaker", "Vertex AI", "Gemini", "OpenAI", "Azure OpenAI", "DeepSeek", "Claude", "Hugging Face", "n8n", "Ollama"] },
  { group: "Robotics & Hardware", items: ["Agentic Robotics", "Raspberry Pi", "Arduino", "Marlin / G-code", "Inverse Kinematics", "MuJoCo", "URDF Digital Twin", "OpenCV", "Homography Calibration", "ToF & Force Sensors", "Sim-to-Real"] },
  { group: "Generative Media", items: ["Veo", "Imagen", "Lyria", "Chirp", "Text-to-Video", "Text-to-Speech", "Music Generation", "FFmpeg", "Signed URLs"] },
  { group: "Backend & Full-Stack", items: ["Python", "TypeScript", "Node.js", "GoLang", "FastAPI", "Flask", "Fastify", "GraphQL (AppSync)", "React", "Next.js", "REST APIs", "Microservices", "Event-Driven", "Pydantic", "Socket.IO"] },
  { group: "Cloud, DevOps & MLOps", items: ["AWS", "GCP", "Azure", "Lambda", "Step Functions", "DynamoDB", "EventBridge", "CDK", "EKS", "Cloud Run", "BigQuery", "Terraform", "Ansible", "Docker", "Kubernetes", "CI/CD", "GitHub Actions", "Apigee", "Prometheus"] },
  { group: "Leadership & Delivery", items: ["Client Requirements", "Solution Architecture", "Rapid Prototyping", "Technical Documentation", "ADRs", "Runbooks", "Stakeholder Management", "Team Leadership", "Mentoring", "Hiring"] },
];

export type Event = {
  id: string;
  title: string;
  kind: "Speaker" | "Organizer" | "Community" | "Publication" | "Workshop";
  when: string;
  summary: string;
  details: string[];
  images: string[];
  deck?: { label: string; href: string };
};

export const events: Event[] = eventsJson as Event[];

export const builderCenterUrl = "https://builder.aws.com/community/@aadhityaa?tab=badges";

export type Post = {
  id: string;
  date: string;
  title: string;
  kind: "event" | "post" | "repost";
  author?: string;
  text: string;
  url: string;
  sharedUrl?: string;
  images: string[];
};

/** LinkedIn posts from the data export, newest first. */
export const posts: Post[] = postsJson as Post[];

export const education = [
  { title: "B.E. Mechanical Engineering", place: "Vel Tech High Tech Dr RR and Dr SR Engineering College", when: "2017 — 2021", note: "CGPA 7.6/10, First Class. Top 1% (90/7,000) in the Vel Tech entrance exam." },
  { title: "AI/ML Certification", place: "IIT Kharagpur", when: "Certified", note: "Also a Certified Blockchain Developer." },
];
