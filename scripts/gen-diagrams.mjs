// Generates architecture-diagram cover images for projects without screenshots.
// Content comes from each project's own description. Run: node scripts/gen-diagrams.mjs
import { writeFileSync } from "node:fs";

const D = [
  { f: "project-ad-studio-1", t: "AI Ad Studio · generation pipeline", c: ["#f472b6", "#8b5cf6"], lanes: [
    ["Text brief", "Imagen · storyboard", "Veo · motion video", "Chirp · voiceover", "Lyria · music"],
    ["Next.js web UI", "NextAuth + middleware", "Firestore · per-user", "Signed URLs · media"] ] },
  { f: "project-ad-studio-2", t: "AI Ad Studio · infrastructure", c: ["#f472b6", "#8b5cf6"], lanes: [
    ["Terraform", "Cloud Run", "Artifact Registry", "Cloud Storage + IAM"],
    ["Firestore + indexes", "Service accounts", "Backoff + jitter retries", "Vertex AI"] ] },
  { f: "project-ai-catalog-1", t: "AI Catalog · discover, classify, monitor", c: ["#fbbf24", "#f97316"], lanes: [
    ["Agents", "Tools", "MCP servers"],
    ["Catalog API · Fastify", "PostgreSQL · Drizzle", "Autonomy level classification"],
    ["React 19 UI"] ] },
  { f: "project-ai-catalog-2", t: "AI Catalog · observability & orchestration", c: ["#fbbf24", "#f97316"], lanes: [
    ["Agent + tool calls", "OpenTelemetry tracing", "Token usage · latency", "RAGAS scores"],
    ["Google ADK", "LangChain", "LangGraph", "Strands Agents"] ] },
  { f: "project-genai-platform-1", t: "GenAI Foundation Platform · one API", c: ["#60a5fa", "#22d3ee"], lanes: [
    ["Apigee proxies", "Platform API", "Model selection · Gemini", "Vertex AI"],
    ["RAG embeddings", "Vector DB", "Prompt management", "Evaluation"],
    ["Terraform · 13 modules", "Cloud Run · Cloud SQL", "BigQuery cost dashboards"] ] },
  { f: "project-graphrag-1", t: "Document Intelligence & GraphRAG", c: ["#38bdf8", "#a78bfa"], lanes: [
    ["Content-hash dedupe", "Step Functions", "Bedrock Data Automation", "Textract fallback", "Comprehend PII"],
    ["Versioned ontology", "Bedrock extraction", "Entity resolution", "Neptune graph", "OpenSearch vectors"],
    ["Composed retrieval API: facts · citations · reasoning path"] ] },
  { f: "project-healthcare-1", t: "Safety-First Healthcare Agents", c: ["#f472b6", "#f59e0b"], lanes: [
    ["FastAPI on Lambda", "Cognito JWT", "Python orchestrator"],
    ["Context", "Field extraction", "Evidence", "Safety check", "Escalation"],
    ["Deterministic policy engine", "Bedrock Guardrails", "DynamoDB step log"] ] },
  { f: "project-mcp-1", t: "Custom MCP Servers", c: ["#34d399", "#22d3ee"], lanes: [
    ["Market data", "Portfolio", "News + filings", "Discovery server"],
    ["FastMCP · typed tools", "AWS Lambda targets", "API Gateway", "AgentCore Gateway"],
    ["WhatsApp assistant · OTP login · 3 tiers"] ] },
  { f: "project-mcp-2", t: "Tool Registry & Security Hooks", c: ["#34d399", "#22d3ee"], lanes: [
    ["13 Strands tools", "Single registry", "Gateway inputSchema"],
    ["Audit hook", "PII-masking hook", "Security hook", "Metrics hook"],
    ["Per-agent allowlists", "Gateway-only access"] ] },
  { f: "project-policy-gate-1", t: "Policy Gate & Human-in-the-Loop", c: ["#a78bfa", "#ec4899"], lanes: [
    ["Draft", "Guardrails + Automated Reasoning", "VALID → approval", "REVIEW → human"],
    ["Step Functions task token", "SNS reviewer alert", "Exactly-once resume"],
    ["Append-only audit log", "Evidence packages", "EventBridge + DLQ", "Versioned rule packs"] ] },
  { f: "project-saas-1", t: "Multi-Tenant AI SaaS Platform", c: ["#2dd4bf", "#3b82f6"], lanes: [
    ["React Cloudscape UI", "AppSync GraphQL", "Cognito federation", "4 persona workspaces"],
    ["9 bounded-context services", "EventBridge events", "Shared AWS CDK"],
    ["Marketplace ResolveCustomer", "Agreements", "Entitlements", "Idempotent provisioning"] ] },
];

const W = 1280, H = 800, esc = (s) => s.replace(/&/g, "&amp;").replace(/</g, "&lt;").replace(/>/g, "&gt;");
for (const d of D) {
  const [a, b] = d.c, n = d.lanes.length, h = 120, gap = 64, top = (H - (n * h + (n - 1) * gap)) / 2 + 24;
  let s = `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 ${W} ${H}" width="${W}" height="${H}" font-family="Inter,Segoe UI,Helvetica,Arial,sans-serif">`;
  s += `<defs><linearGradient id="g" x1="0" y1="0" x2="1" y2="1"><stop offset="0" stop-color="${a}"/><stop offset="1" stop-color="${b}"/></linearGradient>`;
  s += `<pattern id="p" width="40" height="40" patternUnits="userSpaceOnUse"><path d="M40 0H0V40" fill="none" stroke="#ffffff" stroke-opacity=".05"/></pattern>`;
  s += `<marker id="m" markerWidth="8" markerHeight="8" refX="7" refY="4" orient="auto"><path d="M0 0L8 4L0 8z" fill="${b}"/></marker></defs>`;
  s += `<rect width="${W}" height="${H}" fill="#0a0e1a"/><rect width="${W}" height="${H}" fill="${a}" fill-opacity=".08"/><rect width="${W}" height="${H}" fill="url(#p)"/>`;
  d.lanes.forEach((lane, li) => {
    const y = top + li * (h + gap), m = 70, k = lane.length;
    const bw = (W - 2 * m - (k - 1) * 56) / k;
    lane.forEach((label, i) => {
      const x = m + i * (bw + 56), size = bw < 200 ? 22 : 26;
      s += `<rect x="${x}" y="${y}" width="${bw}" height="${h}" rx="16" fill="#ffffff" fill-opacity=".06" stroke="url(#g)" stroke-width="2"/>`;
      const words = label.split(" "), lines = []; let cur = "";
      for (const w of words) { if ((cur + " " + w).trim().length > Math.floor(bw / (size * 0.6))) { lines.push(cur); cur = w; } else cur = (cur + " " + w).trim(); }
      lines.push(cur);
      lines.forEach((ln, j) => { s += `<text x="${x + bw / 2}" y="${y + h / 2 + 7 - (lines.length - 1) * 15 + j * 30}" fill="#fff" font-size="${size}" font-weight="600" text-anchor="middle">${esc(ln)}</text>`; });
      if (i < k - 1) s += `<line x1="${x + bw + 6}" y1="${y + h / 2}" x2="${x + bw + 50}" y2="${y + h / 2}" stroke="${b}" stroke-width="2.5" marker-end="url(#m)"/>`;
    });
    if (li < n - 1) { const ny = top + (li + 1) * (h + gap); s += `<line x1="${W / 2}" y1="${y + h + 6}" x2="${W / 2}" y2="${ny - 8}" stroke="${b}" stroke-opacity=".7" stroke-width="2.5" marker-end="url(#m)"/>`; }
  });
  s += `</svg>`;
  writeFileSync(`public/images/${d.f}.svg`, s);
}
console.log("wrote", D.length);
