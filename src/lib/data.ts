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
    "AI Developer with 6+ years building and deploying production AI systems: LLMs, agentic AI, multi-agent orchestration, Model Context Protocol, RAG/GraphRAG, MLOps and AIOps across AWS, GCP and Azure. A forward-deployed engineer who embeds with client teams, turns requirements into production AI, and documents and hands over what ships. Manages and mentors teams of 10+, and has delivered 50+ technical sessions as an AWS Community Builder.",
  socials: [
    { label: "LinkedIn", href: "https://www.linkedin.com/in/aadhi0612/" },
    { label: "GitHub", href: "https://github.com/aadhi0612" },
    { label: "Website", href: "https://flowcv.me/aadhi0612" },
  ],
};

export const roles = ["Agent Builder", "MCP Engineer", "Forward Deployed Engineer", "Community Builder", "Robotics Tinkerer"];

export const stats = [
  { value: 6, suffix: "+", label: "Years building AI" },
  { value: 50, suffix: "+", label: "Talks & sessions" },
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

export const projects: Project[] = [
  {
    id: "agent-runtime",
    title: "Planner-led Multi-Agent Runtime",
    category: "Agents",
    org: "Amazon Bedrock AgentCore",
    summary: "A planner that picks among 5 specialist agents and only calls Gateway-approved tools.",
    metric: { value: "5", label: "specialist agents" },
    bullets: [
      "Planner selects among 5 specialist agents (Advisor, Investor, Reconciliation, Compliance, Knowledge), grounds them with hybrid retrieval, and invokes each via AgentCore Runtime and Identity.",
      "Produces a cited draft that is never shown to users directly.",
      "Versioned Skill registry (\"Agent Crew\"): reusable workflow templates tenants clone and customize in an Agent Builder UI. The planner matches and parameterizes a Skill, falling back to unguided planning so the catalog never blocks a query.",
      "AgentCore Memory with session context, opt-in long-term memory by tenant policy, and per-entity cross-run history recalled by a context agent.",
      "Strands Agents SDK patterns: single, tool-enabled, local Ollama, A2A coordinator-to-specialist, and swarm.",
    ],
    stack: ["AWS Bedrock", "AgentCore", "Strands Agents", "Python", "Ollama"],
    images: ["project-agent-runtime-1.jpg", "project-agent-runtime-2.jpg"],
    from: "#22d3ee",
    to: "#6366f1",
  },
  {
    id: "policy-gate",
    title: "Policy Gate & Human-in-the-Loop",
    category: "Safety",
    org: "Bedrock Guardrails · Step Functions",
    summary: "Every draft routes to exactly one path: VALID to approval, or REVIEW to a human.",
    metric: { value: "1", label: "review mechanism" },
    bullets: [
      "Policy-verification gate using Bedrock Guardrails and Automated Reasoning checks (suitability, fee limit, citation present) against versioned policy packs stored as data. Ambiguous drafts default to REVIEW.",
      "Human-in-the-loop with Step Functions task-token callbacks, SNS reviewer notification and exactly-once resumption, one mechanism for both policy-check and integration items.",
      "Auditable decision records: append-only audit log, examiner-ready evidence packages and citation-backed responses published as events with DLQ-backed delivery.",
      "Separate rule-authoring service (draft, review, publish, immutable versioned rule packs) so rule changes need no agent redeploy.",
    ],
    stack: ["Bedrock Guardrails", "Step Functions", "SNS", "EventBridge", "DynamoDB"],
    images: ["project-policy-gate-1.png"],
    from: "#a78bfa",
    to: "#ec4899",
  },
  {
    id: "mcp-servers",
    title: "Custom MCP Servers & Tool Registry",
    category: "MCP",
    org: "FastMCP · AgentCore Gateway",
    summary: "Typed MCP tools for market data, WhatsApp and discovery, secured with allowlists and hooks.",
    metric: { value: "13", label: "custom Strands tools" },
    bullets: [
      "Custom MCP servers (FastMCP, Python MCP SDK) with typed tools for real-time stock prices, portfolio performance, news and exchange-announcement summaries, WhatsApp messaging and subscription lookup.",
      "A discovery server for vector-store search, config lookup and validation, and GitHub README fetch.",
      "13 custom Strands tools in a single registry that auto-generates each AgentCore Gateway inputSchema, with configurable transport resolving to local functions or MCP-backed proxies.",
      "Audit, PII-masking, security and metrics hooks carry identity and authorization context; per-agent allowlists and Gateway-only access mean even a successful prompt injection reaches only pre-validated tools.",
      "Tools deployed as AWS Lambda targets behind API Gateway and AgentCore Gateway; WhatsApp OTP-login assistant with 3 subscription tiers (5, 25 and 100 stocks).",
    ],
    stack: ["FastMCP", "Python", "AWS Lambda", "API Gateway", "AgentCore"],
    images: ["project-mcp-1.png", "project-mcp-2.png"],
    from: "#34d399",
    to: "#22d3ee",
  },
  {
    id: "healthcare",
    title: "Safety-First Healthcare Agents",
    category: "Safety",
    org: "Reference architecture",
    summary: "Six specialist agents with defense in depth: deterministic policy beats model judgment.",
    metric: { value: "6", label: "specialist agents" },
    bullets: [
      "Orchestrator in explicit Python control flow calling 6 specialist Strands agents (context, document-field extraction, evidence retrieval, safety verification, care coordination, escalation), each returning Pydantic structured output with source evidence and a confidence score.",
      "A deterministic policy engine hard-blocks medication changes and medical advice; the safety agent may escalate but never relax it. The escalation agent has no tool beyond human approval.",
      "Evidence agent returns EVIDENCE_NOT_FOUND instead of fabricating citations; Bedrock Guardrails sit on untrusted document content.",
      "Every agent step persisted to DynamoDB; served via FastAPI on Lambda with Cognito JWT; auto-approve and stop-for-human paths verified end to end on live AWS.",
    ],
    stack: ["Strands Agents", "FastAPI", "Pydantic", "DynamoDB", "Cognito"],
    images: ["project-healthcare-1.png"],
    from: "#f472b6",
    to: "#f59e0b",
  },
  {
    id: "graphrag",
    title: "Document Intelligence & GraphRAG",
    category: "RAG",
    org: "Neptune · OpenSearch · Bedrock",
    summary: "From raw documents to a composed retrieval API with facts, citations and reasoning path.",
    metric: { value: "3", label: "evidence channels" },
    bullets: [
      "Evidence pipeline: content-hash dedupe, Step Functions orchestrating Bedrock Data Automation with Textract fallback and DLQ, Comprehend PII redaction, and provenance-tagged Evidence Units from advisor uploads, custodian batch feeds and live API records.",
      "Versioned ontology stored as data, Bedrock entity and relationship extraction, canonical entity resolution.",
      "Amazon Neptune knowledge graph with Neptune Analytics GraphRAG plus an OpenSearch Serverless vector index using Bedrock embeddings.",
      "Merged into one composed retrieval API returning facts, citations, reasoning path and access-filtered context.",
    ],
    stack: ["Amazon Neptune", "OpenSearch", "Bedrock", "Textract", "Step Functions"],
    images: ["project-graphrag-1.png"],
    from: "#38bdf8",
    to: "#a78bfa",
  },
  {
    id: "genai-platform",
    title: "GenAI Foundation Platform",
    category: "Cloud",
    org: "EY · Global FMCG client · GCP",
    summary: "One API for model selection, RAG, vector storage, prompts and evaluation on Vertex AI.",
    metric: { value: "13", label: "Terraform modules" },
    bullets: [
      "Architected a centralized GenAI platform on GCP (Vertex AI): a single API for model selection, RAG knowledge-base embeddings, vector DB storage, prompt management and model evaluation, shipped through Cloud Build CI/CD as independent microservices.",
      "Terraform IaC with 13 reusable modules (IAM, Cloud Run, Cloud SQL, BigQuery, Composer, Artifact Registry, Databricks, custom roles) driven by a unified Azure DevOps pipeline that turns a JSON request into a validated, deployed GCP environment.",
      "Apigee API proxies exposing Gemini models, and LLM cost dashboards (Flask, Cloud Run, BigQuery billing export) attributing spend per API key, service account, project and owner across 21+ API keys and 6 projects.",
    ],
    stack: ["GCP", "Vertex AI", "Terraform", "Apigee", "BigQuery", "Cloud Run"],
    images: ["project-genai-platform-1.png"],
    from: "#60a5fa",
    to: "#22d3ee",
  },
  {
    id: "ai-catalog",
    title: "AI Catalog & Agent Governance",
    category: "Cloud",
    org: "EY · React 19 · Fastify",
    summary: "Discover, classify by autonomy level and monitor every agent, tool and MCP server.",
    metric: { value: "RAGAS", label: "eval scores tracked" },
    bullets: [
      "Platform to discover, classify by autonomy level and monitor AI agents, tools and MCP servers (React 19, Fastify, PostgreSQL, Drizzle ORM).",
      "Observability for token usage, latency and RAGAS evaluation scores, with OpenTelemetry tracing for agent and tool calls.",
      "Multi-agent workflows with Google ADK, LangChain, LangGraph and Strands Agents across GCP, AWS and Azure, including an Azure enterprise copilot (Azure OpenAI, AI Search, Durable Functions, Redis semantic cache, Cosmos DB memory) integrating 8 MCP connectors (Slack, Jira, Zendesk, Confluence, SharePoint, SQL, Cosmos DB, AI Search).",
    ],
    stack: ["React", "TypeScript", "PostgreSQL", "OpenTelemetry", "LangGraph", "Azure"],
    images: ["project-ai-catalog-1.png", "project-ai-catalog-2.png"],
    from: "#fbbf24",
    to: "#f97316",
  },
  {
    id: "ad-studio",
    title: "AI Video Storyboard & Ad Studio",
    category: "Media",
    org: "EY · FMCG client · Vertex AI",
    summary: "Text description in, complete advertising video out, for YouTube and TV campaigns.",
    metric: { value: "4", label: "generative models" },
    bullets: [
      "Turns text descriptions into complete ad videos with Imagen (storyboards), Veo (motion video), Chirp (voiceover) and Lyria (music) on Vertex AI, exported through a web interface.",
      "Provisioned with Terraform (Cloud Run, Artifact Registry, Cloud Storage with IAM, Firestore with indexes, service accounts) and containerized Next.js app deployed via scripted build.",
      "NextAuth sign-in and middleware, per-user storage in Firestore and signed URLs for media; long-running generation handled with exponential backoff and jitter retries.",
    ],
    stack: ["Vertex AI", "Next.js", "Docker", "Terraform", "Firestore"],
    images: ["project-ad-studio-1.png", "project-ad-studio-2.png"],
    from: "#f472b6",
    to: "#8b5cf6",
  },
  {
    id: "robot-arm",
    title: "Agentic Voice-Controlled Robot Arm",
    category: "Robotics",
    org: "Personal project · AWS Community Day Bengaluru 2026",
    summary: "Speak a command; a Strands agent plans the pick-and-place and the arm does it.",
    metric: { value: "10", label: "trial benchmark" },
    bullets: [
      "Raspberry Pi robotic arm: a Strands Agent on Bedrock Claude Haiku 4.5 plans pick-and-place commands via custom @tool functions, converted to G-code for an Arduino Mega running Marlin firmware.",
      "Inverse kinematics (IKPy) to overcome Marlin's 4-axis limit, dual-camera vision with homography calibration, ToF and force-sensor feedback.",
      "SIM mode with a MuJoCo digital twin (URDF) to run without hardware, plus a pytest suite, a 10-trial benchmark with LLM-judge evaluation, and systemd auto-start.",
    ],
    stack: ["Raspberry Pi", "Arduino", "OpenCV", "Python", "MuJoCo"],
    images: ["project-robot-arm-1.jpg", "project-robot-arm-2.jpg", "project-robot-arm-3.jpg"],
    video: "project-robotic-arm.mp4",
    from: "#a3e635",
    to: "#22d3ee",
  },
  {
    id: "saas",
    title: "Multi-Tenant AI SaaS Platform",
    category: "Cloud",
    org: "AWS CDK · AppSync · Marketplace",
    summary: "9 bounded-context services with an AWS Marketplace tenant lifecycle.",
    metric: { value: "9", label: "bounded contexts" },
    bullets: [
      "9 bounded-context services with a registered contract register (sync APIs and at-least-once events on EventBridge), shared AWS CDK infrastructure with KMS, WAF, CloudTrail and X-Ray.",
      "React Cloudscape UI over an AppSync GraphQL boundary with 4 persona workspaces and Cognito federation.",
      "AWS Marketplace tenant lifecycle: ResolveCustomer registration, agreements, entitlements recomputed on every change, idempotent provisioning and offboarding, and usage metering.",
      "AI-DLC spec-driven development with ADRs and KB-Delta reconciliation across repositories.",
    ],
    stack: ["AWS CDK", "AppSync", "GraphQL", "EventBridge", "React", "Cognito"],
    images: ["project-saas-1.png"],
    from: "#2dd4bf",
    to: "#3b82f6",
  },
];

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
};

export const events: Event[] = [
  {
    id: "techx",
    title: "TechX Conf 2024",
    kind: "Speaker",
    when: "2024",
    summary: "Spoke to 5000+ professionals at Asia's largest AI & Cloud conference.",
    details: [
      "Topic: scalable deployment of NVIDIA NIM with Amazon EKS.",
      "Audience: 5000+ AI and cloud professionals.",
    ],
    images: ["event-techx-1.jpg", "event-techx-3.jpg", "event-techx-4.jpg", "event-techx-2.jpg"],
  },
  {
    id: "community-day",
    title: "AWS Community Day Bengaluru 2026",
    kind: "Speaker",
    when: "2026",
    summary: "Live demo of a voice-powered AI agent controlling a robot arm.",
    details: [
      "Talk: voice-powered AI agents with AWS Strands.",
      "Demoed the agentic voice-controlled robot arm: Strands agent on Bedrock Claude Haiku 4.5 driving Raspberry Pi hardware.",
    ],
    images: ["event-community-day-1.jpg", "event-community-day-2.jpg", "event-community-day-3.jpg"],
  },
  {
    id: "ug-puducherry",
    title: "AWS User Group Puducherry",
    kind: "Organizer",
    when: "Ongoing",
    summary: "Co-organizer: 20+ meetups on agentic AI, Bedrock AgentCore and Kiro.",
    details: [
      "Co-organized 20+ meetups on agentic AI, Bedrock AgentCore and Kiro.",
      "Part of 50+ AI/ML and cloud sessions delivered (30 virtual, 20 in-person).",
    ],
    images: ["event-ug-puducherry-1.jpg", "event-ug-puducherry-2.jpg", "event-ug-puducherry-3.jpg"],
  },
  {
    id: "community-builder",
    title: "AWS Community Builder",
    kind: "Community",
    when: "AI Engineer category",
    summary: "Recognized AWS Community Builder in the AI Engineering category.",
    details: ["Shares knowledge on AI and cloud with the global AWS community through talks, content and open source."],
    images: ["event-community-builder-1.png"],
  },
  {
    id: "student-builder",
    title: "AWS Student Builder Group Launch",
    kind: "Workshop",
    when: "Mailam Engineering College",
    summary: "Chief Guest for 400+ students; led an AWS Kickstart workshop at Amrita Vishwa Vidyapeetham.",
    details: [
      "Chief Guest at the AWS Student Builder Group launch at Mailam Engineering College (400+ students).",
      "Led the AWS Kickstart workshop at Amrita Vishwa Vidyapeetham, Chennai.",
    ],
    images: ["event-student-builder-1.jpg", "event-student-builder-2.jpg"],
  },
  {
    id: "ieee",
    title: "IEEE Publications",
    kind: "Publication",
    when: "Co-author",
    summary: "Household robotics paper and Autonomous Agentic Edge Operating System.",
    details: ["IEEE PDCR: Household robotics paper (co-author).", "Autonomous Agentic Edge Operating System (co-author)."],
    images: ["event-ieee-1.png", "event-ieee-2.png"],
  },
];

export const education = [
  { title: "B.E. Mechanical Engineering", place: "Vel Tech High Tech Dr RR and Dr SR Engineering College", when: "2017 — 2021", note: "CGPA 7.6/10, First Class. Top 1% (90/7,000) in the Vel Tech entrance exam." },
  { title: "AI/ML Certification", place: "IIT Kharagpur", when: "Certified", note: "Also a Certified Blockchain Developer." },
];
