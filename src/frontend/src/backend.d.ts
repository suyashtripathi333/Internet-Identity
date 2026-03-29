import type { Principal } from "@icp-sdk/core/principal";
export interface Some<T> {
    __kind__: "Some";
    value: T;
}
export interface None {
    __kind__: "None";
}
export type Option<T> = Some<T> | None;

export type AnalysisStatus = 
  | { pending: null }
  | { processing: null }
  | { completed: null }
  | { failed: null };

export interface AnalysisResults {
  bugs: string;
  improvements: string;
  complexity: string;
  summary: string;
}

export interface AnalysisRecord {
  id: string;
  repoUrl: string;
  repoName: string;
  status: AnalysisStatus;
  createdAt: bigint;
  completedAt: Option<bigint>;
  results: Option<AnalysisResults>;
  errorMessage: Option<string>;
  userId: Principal;
}

export type Res<T, E> = { ok: T } | { err: E };

export interface backendInterface {
  submitAnalysis(repoUrl: string): Promise<Res<string, string>>;
  getHistory(): Promise<AnalysisRecord[]>;
  getAnalysis(id: string): Promise<Res<AnalysisRecord, string>>;
  deleteAnalysis(id: string): Promise<Res<null, string>>;
  setAdmin(p: Principal): Promise<void>;
  setGeminiApiKey(key: string): Promise<void>;
  setGithubToken(token: string): Promise<void>;
  getAdminPrincipal(): Promise<Option<Principal>>;
  _initializeAccessControlWithSecret(secret: string): Promise<void>;
}
