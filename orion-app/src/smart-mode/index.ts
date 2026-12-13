export { repositoryCatalog, getRepositoryCapability } from "./catalog";
export { createSmartModePlan, recommendForScene } from "./planner";
export type {
  CapabilityMatch,
  IntegrationMode,
  LicenseId,
  RepositoryCapability,
  SmartCapabilityTag,
  SmartModePlan,
  SmartModeRequest,
  SmartRenderer,
  SmartSceneBrief,
  SmartScenePlan
} from "./types";

export { filterDiscoveryCandidates } from "./discovery";
export type { RepositoryDiscoveryProvider, RepositoryDiscoveryResult, RepositoryReviewDecision } from "./discovery";
