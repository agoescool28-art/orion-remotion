import { repositoryCatalog } from "./catalog";
import type {
  CapabilityMatch,
  RepositoryCapability,
  SmartCapabilityTag,
  SmartModePlan,
  SmartModeRequest,
  SmartSceneBrief
} from "./types";

const unique = <T,>(items: T[]): T[] =>
  items.filter((item, index) => items.indexOf(item) === index);

const scoreRepository = (
  scene: SmartSceneBrief,
  repository: RepositoryCapability,
  request: SmartModeRequest
): CapabilityMatch | null => {
  const matchedTags = scene.tags.filter((tag) => repository.tags.indexOf(tag) !== -1);
  if (matchedTags.length === 0) return null;

  const rendererMatch = repository.renderers.indexOf(request.renderer) !== -1;
  const isExternal =
    repository.integrationMode === "workflow-reference-only" ||
    repository.integrationMode === "external-renderer-prototype" ||
    (repository.compatibility === "external-runtime" && !rendererMatch);

  if (isExternal && !request.allowExternalRenderers) return null;

  let score = matchedTags.length * 10;
  const reasons = matchedTags.map((tag) => "Supports " + tag);

  if (rendererMatch) {
    score += 8;
    reasons.push("Matches requested renderer: " + request.renderer);
  } else if (isExternal) {
    score -= 3;
    reasons.push("Requires a separate renderer or exported-clip workflow");
  }

  if (repository.licenseVerified) {
    score += 2;
    reasons.push("License reviewed: " + repository.license);
  }

  if (repository.status === "reference") {
    score -= 2;
    reasons.push("Reference workflow only; not a drop-in ORION dependency");
  }

  if (repository.integrationMode === "selective-source-adoption") {
    score += 3;
    reasons.push("Can be evaluated for selective source adoption");
  }

  return {
    repositoryId: repository.id,
    score,
    matchedTags,
    reasons,
    integrationMode: repository.integrationMode
  };
};

const makeProductionNotes = (
  scene: SmartSceneBrief,
  recommendations: CapabilityMatch[]
): string[] => {
  const notes = [
    "Preserve the approved ORION visual-quality benchmark; do not reuse one layout for every scene.",
    "Use the scene action to explain the narration, not decorative motion alone.",
    "Keep voice-over timing and kinetic typography synchronized to the same frame timeline."
  ];

  if (scene.durationFrames > 300) {
    notes.push("Long scene: divide into visual beats and review a short prototype before full rendering.");
  }
  if (recommendations.length === 0) {
    notes.push("No catalog match found. Use native Remotion primitives and flag the scene for manual visual design.");
  }
  return notes;
};

export const recommendForScene = (
  scene: SmartSceneBrief,
  request: SmartModeRequest
): CapabilityMatch[] =>
  repositoryCatalog
    .map((repository) => scoreRepository(scene, repository, request))
    .filter((match): match is CapabilityMatch => match !== null)
    .sort((a, b) => b.score - a.score);

export const createSmartModePlan = (request: SmartModeRequest): SmartModePlan => {
  const scenes = request.scenes.map((scene) => {
    const recommendations = recommendForScene(scene, request);
    return {
      ...scene,
      recommendations,
      productionNotes: makeProductionNotes(scene, recommendations)
    };
  });

  const totalFrames = scenes.reduce((total, scene) => total + scene.durationFrames, 0);
  const allTags: SmartCapabilityTag[] = unique(
    request.scenes.reduce<SmartCapabilityTag[]>(
      (tags, scene) => tags.concat(scene.tags),
      []
    )
  );

  return {
    title: request.title,
    profile: "hybrid",
    renderer: request.renderer,
    fps: request.fps,
    width: request.width,
    height: request.height,
    totalFrames,
    totalDurationSeconds: totalFrames / request.fps,
    scenes,
    discoveryMode: "curated-catalog",
    guardrails: [
      "Never modify the main branch from Smart Mode.",
      "Never install a repository automatically; require a compatibility and dependency review.",
      "Verify upstream license files and third-party assets before adoption.",
      "Keep external renderers isolated and import only reviewed render outputs.",
      "Preserve existing ORION compositions, VO, and kinetic-typography timing.",
      "Require prototype approval before producing a long-form video.",
      "Requested capability tags: " + (allTags.join(", ") || "none") + "."
    ]
  };
};
