export type SmartCapabilityTag =
  | "kinetic-typography" | "data-visualization" | "transitions" | "hud"
  | "character-animation" | "motion-backgrounds" | "3d" | "storyboard"
  | "reference-recreation" | "shot-planning" | "asset-workflow"
  | "vector-animation" | "voiceover-sync" | "scene-timeline" | "explainer"
  | "math" | "science" | "equations" | "geometry"
  | "industrial-visualization" | "product-visualization";

export type SmartRenderer = "remotion" | "react" | "motion-canvas" | "python" | "standalone-workflow";
export type IntegrationMode = "selective-source-adoption" | "workflow-reference-only" | "external-renderer-prototype" | "remotion-three-adapter-required";
export type LicenseId = "MIT" | "Apache-2.0";

export interface RepositoryCapability {
  id: string;
  name: string;
  repository: string;
  url: string;
  defaultBranch: string;
  license: LicenseId;
  licenseUrl: string;
  licenseVerified: boolean;
  reviewedAt: string;
  renderers: SmartRenderer[];
  tags: SmartCapabilityTag[];
  integrationMode: IntegrationMode;
  compatibility: "remotion-4-react-19" | "standalone" | "external-runtime";
  status: "candidate" | "reference";
  notes: string[];
}

export interface SmartSceneBrief {
  id: string;
  title: string;
  summary: string;
  durationFrames: number;
  tags: SmartCapabilityTag[];
}

export interface SmartModeRequest {
  title: string;
  fps: number;
  width: number;
  height: number;
  renderer: SmartRenderer;
  allowExternalRenderers?: boolean;
  scenes: SmartSceneBrief[];
}

export interface CapabilityMatch {
  repositoryId: string;
  score: number;
  matchedTags: SmartCapabilityTag[];
  reasons: string[];
  integrationMode: IntegrationMode;
}

export interface SmartScenePlan extends SmartSceneBrief {
  recommendations: CapabilityMatch[];
  productionNotes: string[];
}

export interface SmartModePlan {
  title: string;
  profile: "hybrid";
  renderer: SmartRenderer;
  fps: number;
  width: number;
  height: number;
  totalFrames: number;
  totalDurationSeconds: number;
  scenes: SmartScenePlan[];
  guardrails: string[];
  discoveryMode: "curated-catalog";
}
