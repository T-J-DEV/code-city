import type { Commit, Stats, Project } from "./model";
export function mount(
  cv: HTMLCanvasElement,
  fx: HTMLCanvasElement,
  tip: HTMLElement,
  pick: (n: number) => void,
  manual: () => void,
): {
  update(
    items: Commit[],
    stats: Stats,
    projects: [string, Project][],
    n: number,
    grow: boolean,
    fly: boolean,
    paused: boolean,
    release: boolean,
    sky: import("./lighting").Sky,
  ): void;
  zoomBy(k: number): void;
  destroy(): void;
};
