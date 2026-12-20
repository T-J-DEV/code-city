export type Commit = [
  project: string,
  sha: string,
  date: string,
  message: string,
];
export type Stats = Record<string, [number, number]>;
export interface Project {
  stars: number;
  forks: number;
  branch: string;
  languages: Record<string, number>;
  branches: { name: string }[];
  issues: {
    number: number;
    state: string;
    title: string;
    pull_request?: { merged_at?: string };
  }[];
  releases: { name: string; tag_name: string; id: number }[];
  failed?: boolean;
  runs?: { id: number; name: string; status: string; conclusion: string }[];
}
export type Snapshot = [Commit[], Stats, Record<string, Project>, string];
