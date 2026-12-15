const DEV = "https://cdn.jsdelivr.net/gh/devicons/devicon/icons";

// name (lowercase) -> devicon path. Unknown names simply render as text chips.
const icons: Record<string, string> = {
  python: "python/python-original.svg",
  typescript: "typescript/typescript-original.svg",
  react: "react/react-original.svg",
  "next.js": "nextjs/nextjs-original.svg",
  docker: "docker/docker-original.svg",
  kubernetes: "kubernetes/kubernetes-original.svg",
  terraform: "terraform/terraform-original.svg",
  gcp: "googlecloud/googlecloud-original.svg",
  azure: "azure/azure-original.svg",
  aws: "amazonwebservices/amazonwebservices-original-wordmark.svg",
  fastapi: "fastapi/fastapi-original.svg",
  go: "go/go-original.svg",
  postgresql: "postgresql/postgresql-original.svg",
  "node.js": "nodejs/nodejs-original.svg",
  graphql: "graphql/graphql-plain.svg",
  "raspberry pi": "raspberrypi/raspberrypi-original.svg",
  arduino: "arduino/arduino-original.svg",
  opencv: "opencv/opencv-original.svg",
  ansible: "ansible/ansible-original.svg",
  "github actions": "githubactions/githubactions-original.svg",
  solidity: "solidity/solidity-original.svg",
  prometheus: "prometheus/prometheus-original.svg",
  "hugging face": "huggingface/huggingface-original.svg",
  "aws cdk": "amazonwebservices/amazonwebservices-original-wordmark.svg",
  "aws bedrock": "amazonwebservices/amazonwebservices-original-wordmark.svg",
  "aws lambda": "amazonwebservices/amazonwebservices-original-wordmark.svg",
  bigquery: "googlecloud/googlecloud-original.svg",
  "cloud run": "googlecloud/googlecloud-original.svg",
  "vertex ai": "googlecloud/googlecloud-original.svg",
  firestore: "firebase/firebase-original.svg",
};

export function techIcon(name: string): string | null {
  const p = icons[name.toLowerCase()];
  return p ? `${DEV}/${p}` : null;
}
