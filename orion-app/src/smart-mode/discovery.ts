import type { LicenseId, SmartCapabilityTag, SmartRenderer } from "./types";

/**
 * A discovery result is untrusted metadata returned by a future server-side
 * GitHub search provider. It must not enter the curated catalog until reviewed.
 */
export interface RepositoryDiscoveryResult {
  repository: string;
  url: string;
  description: string;
  defaultBranch: string;
  license: LicenseId | "UNKNOWN";
  licenseUrl?: string;
  stars?: number;
  pushedAt?: string;
  topics: SmartCapabilityTag[];
  detectedRenderers: SmartRenderer[];
  archived: boolean;
}

export interface RepositoryDiscoveryProvider {
  search(query: string, limit?: number): Promise<RepositoryDiscoveryResult[]>;
}

export interface RepositoryReviewDecision {
  repository: string;
  approved: boolean;
  reviewedCommit: string;
  licenseEvidenceUrl: string;
  dependencyReviewComplete: boolean;
  renderProofUrl?: string;
  notes: string[];
}

/**
 * A result is eligible for human review only. This function deliberately does
 * not auto-install, auto-approve, or add a repository to the production catalog.
 */
export const filterDiscoveryCandidates = (
  results: RepositoryDiscoveryResult[]
): RepositoryDiscoveryResult[] =>
  results.filter(
    (result) => !result.archived && result.license !== "UNKNOWN"
  );
