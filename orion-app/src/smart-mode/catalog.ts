import type { RepositoryCapability } from "./types";

/**
 * Curated starter catalog. Entries are recommendations, not installed dependencies.
 * Re-check upstream metadata before adopting code in production.
 */
export const repositoryCatalog: RepositoryCapability[] = [
  {
    id: "opus-motion-library",
    name: "Opus Motion Library",
    repository: "GovinduSasanka/opus-motion-library",
    url: "https://github.com/GovinduSasanka/opus-motion-library",
    defaultBranch: "main",
    license: "MIT",
    licenseUrl: "https://github.com/GovinduSasanka/opus-motion-library/blob/main/LICENSE",
    licenseVerified: true,
    reviewedAt: "2026-12-13",
    renderers: ["remotion", "react"],
    tags: ["kinetic-typography", "data-visualization", "transitions", "hud", "character-animation", "motion-backgrounds", "3d"],
    integrationMode: "selective-source-adoption",
    compatibility: "remotion-4-react-19",
    status: "candidate",
    notes: [
      "Upstream documents Remotion 4 and React 19 support.",
      "Prefer copying only selected motion source into an isolated ORION adapter.",
      "Its package declares optional peer dependencies including Remotion add-ons and Three.js; verify the exact component dependency tree before installing anything.",
      "Do not import the entire library or its MCP server into the ORION render bundle by default."
    ]
  },
  {
    id: "openmotion",
    name: "OpenMotion",
    repository: "nexu-io/openmotion",
    url: "https://github.com/nexu-io/openmotion",
    defaultBranch: "main",
    license: "Apache-2.0",
    licenseUrl: "https://github.com/nexu-io/openmotion/blob/main/LICENSE",
    licenseVerified: true,
    reviewedAt: "2026-12-13",
    renderers: ["standalone-workflow"],
    tags: ["storyboard", "reference-recreation", "shot-planning", "asset-workflow"],
    integrationMode: "workflow-reference-only",
    compatibility: "external-runtime",
    status: "reference",
    notes: [
      "Use as an architectural reference for shot planning, Motion.md, reference analysis, and agent workflows.",
      "Do not embed its full-stack application into the Remotion renderer.",
      "Upstream currently documents Node.js >=22.18 and bring-your-own-agent/API-key workflows for AI providers."
    ]
  },
  {
    id: "motion-canvas",
    name: "Motion Canvas",
    repository: "motion-canvas/motion-canvas",
    url: "https://github.com/motion-canvas/motion-canvas",
    defaultBranch: "main",
    license: "MIT",
    licenseUrl: "https://github.com/motion-canvas/motion-canvas/blob/main/LICENSE",
    licenseVerified: true,
    reviewedAt: "2026-12-13",
    renderers: ["motion-canvas"],
    tags: ["vector-animation", "voiceover-sync", "scene-timeline", "explainer"],
    integrationMode: "external-renderer-prototype",
    compatibility: "external-runtime",
    status: "reference",
    notes: [
      "Useful reference for timeline-driven vector animation and voice-over synchronization.",
      "Treat as a separate renderer prototype; do not mix its runtime into Remotion scenes."
    ]
  },
  {
    id: "manim-community",
    name: "Manim Community",
    repository: "ManimCommunity/manim",
    url: "https://github.com/ManimCommunity/manim",
    defaultBranch: "main",
    license: "MIT",
    licenseUrl: "https://github.com/ManimCommunity/manim/blob/main/LICENSE",
    licenseVerified: true,
    reviewedAt: "2026-12-13",
    renderers: ["python"],
    tags: ["math", "science", "equations", "geometry", "explainer"],
    integrationMode: "external-renderer-prototype",
    compatibility: "external-runtime",
    status: "reference",
    notes: [
      "Recommend for mathematical, scientific, equation, and geometry sequences.",
      "Render as a separate clip and import the verified output into the Remotion timeline.",
      "Requires a Python rendering environment and its own dependencies."
    ]
  },
  {
    id: "three-js",
    name: "Three.js",
    repository: "mrdoob/three.js",
    url: "https://github.com/mrdoob/three.js",
    defaultBranch: "dev",
    license: "MIT",
    licenseUrl: "https://github.com/mrdoob/three.js/blob/dev/LICENSE",
    licenseVerified: true,
    reviewedAt: "2026-12-13",
    renderers: ["react", "remotion"],
    tags: ["3d", "industrial-visualization", "product-visualization"],
    integrationMode: "remotion-three-adapter-required",
    compatibility: "external-runtime",
    status: "candidate",
    notes: [
      "Use for selected 3D scenes such as machinery, products, spatial diagrams, and camera moves.",
      "Requires a tested Remotion/Three.js rendering adapter and explicit dependency review.",
      "Do not add Three.js to package.json until a concrete scene passes a render prototype."
    ]
  }
];

export const getRepositoryCapability = (id: string): RepositoryCapability | undefined =>
  repositoryCatalog.find((entry) => entry.id === id);
