import { Lighting, type Sky } from "./lighting";
import stories from "./stories.json";
import {
  Component,
  computed,
  signal,
  inject,
  viewChild,
  ElementRef,
  afterNextRender,
  effect,
  DestroyRef,
} from "@angular/core";
import { DatePipe, DecimalPipe } from "@angular/common";
import { A11yModule } from "@angular/cdk/a11y";
import { Feed } from "./feed";
import { mount } from "./skyline";
@Component({
  selector: "app-root",
  imports: [Lighting, DatePipe, DecimalPipe, A11yModule],
  templateUrl: "./app.html",
})
export class App {
  sky = signal<Sky>("Sunset");
  feed = inject(Feed);
  data = this.feed.data;
  repo = signal("");
  query = signal("");
  tab = signal("Updates");
  paused = signal(matchMedia("(prefers-reduced-motion: reduce)").matches);
  fly = signal(false);
  playing = signal(false);
  cursor = signal<number | null>(null);
  timer?: number;
  names = computed(() => Object.keys(this.data()[2]));
  projects = computed(() =>
    Object.entries(this.data()[2]).filter(
      ([k]) => !this.repo() || this.repo() === k,
    ),
  );
  commits = computed(() =>
    this.data()[0]
      .filter((c) => !this.repo() || this.repo() === c[0])
      .reverse()
      .sort((a, b) => a[2].localeCompare(b[2])),
  );
  n = computed(() =>
    Math.min(this.cursor() ?? this.commits().length, this.commits().length),
  );
  current = computed(() => this.commits()[this.n() - 1]);
  readonly stories: Record<string, string> = stories;
  scale(lines: number) {
    return Math.min(23, Math.log2(1 + lines) * 1.7);
  }
  projectName(name: string) {
    return name === "poe2-tracker"
      ? "Path of Exile 2 Tracker"
      : name === "code-city"
        ? "Code City"
        : name;
  }
  rows = computed(() => {
    const q = this.query().trim().toLowerCase();
    return this.commits()
      .map((c, i) => ({ c, i: i + 1 }))
      .reverse()
      .filter(
        ({ c }) =>
          !q ||
          [...c, this.stories[c[1]], this.projectName(c[0])]
            .join(" ")
            .toLowerCase()
            .includes(q),
      );
  });
  tabs = [
    "Updates",
    "Projects",
    "Languages",
    "Branches",
    "PRs",
    "Issues",
    "Releases",
    "Actions",
  ];
  base = "https://github.com/T-J-DEV/";
  details = computed(() => {
    const out: { label: string; detail: string; url: string }[] = [];
    for (const [name, p] of this.projects()) {
      const root = this.base + name;
      const add = (label: string, detail: string, url = root) =>
        out.push({ label, detail: name + " / " + detail, url });
      switch (this.tab()) {
        case "Projects":
          add(name, `${p.branch} · ${p.stars} stars · ${p.forks} forks`);
          break;
        case "Languages": {
          const total = Object.values(p.languages).reduce((a, b) => a + b, 0);
          for (const [l, v] of Object.entries(p.languages))
            add(l, ((100 * v) / total).toFixed(1) + "%");
          break;
        }
        case "Branches":
          for (const b of p.branches)
            add(
              b.name,
              b.name === p.branch ? "default" : "branch",
              root + "/tree/" + encodeURIComponent(b.name),
            );
          break;
        case "PRs":
        case "Issues":
          for (const i of p.issues)
            if (!!i.pull_request === (this.tab() === "PRs"))
              add(
                i.title,
                "#" +
                  i.number +
                  " · " +
                  (i.pull_request?.merged_at ? "merged" : i.state),
                root + (i.pull_request ? "/pull/" : "/issues/") + i.number,
              );
          break;
        case "Releases":
          for (const rel of p.releases)
            add(
              rel.name || rel.tag_name,
              rel.tag_name,
              root + "/releases/tag/" + encodeURIComponent(rel.tag_name),
            );
          break;
        case "Actions":
          if (!p.runs)
            add(
              "Workflow data unavailable",
              "View on GitHub",
              root + "/actions",
            );
          for (const run of p.runs ?? [])
            add(
              run.name,
              run.conclusion || run.status,
              root + "/actions/runs/" + run.id,
            );
          break;
      }
    }
    return out;
  });
  cv = viewChild.required<ElementRef<HTMLCanvasElement>>("cv");
  fx = viewChild.required<ElementRef<HTMLCanvasElement>>("fx");
  tip = viewChild.required<ElementRef<HTMLElement>>("tip");
  renderer = signal<ReturnType<typeof mount> | null>(null);
  constructor() {
    let last = 0;
    afterNextRender(() =>
      this.renderer.set(
        mount(
          this.cv().nativeElement,
          this.fx().nativeElement,
          this.tip().nativeElement,
          (n) => this.seek(n),
          () => this.fly.set(false),
        ),
      ),
    );
    effect(() => {
      const release = this.feed.release();
      this.renderer()?.update(
        this.commits(),
        this.data()[1],
        this.projects(),
        this.n(),
        this.playing(),
        this.fly(),
        this.paused(),
        release !== last,
        this.sky(),
      );
      last = release;
    });
    inject(DestroyRef).onDestroy(() => {
      clearInterval(this.timer);
      this.renderer()?.destroy();
    });
  }
  seek(n: number | null) {
    clearInterval(this.timer);
    this.playing.set(false);
    this.cursor.set(n);
  }
  choose(name: string) {
    this.repo.set(name);
    this.query.set("");
    this.seek(null);
  }
  replay() {
    if (this.playing()) return this.seek(this.n());
    if (this.n() === this.commits().length) this.cursor.set(1);
    this.playing.set(true);
    this.timer = window.setInterval(() => {
      if (this.n() >= this.commits().length) this.seek(null);
      else this.cursor.set(this.n() + 1);
    }, 700);
  }
  orbit() {
    this.paused.set(false);
    this.fly.update((v) => !v);
  }
  pause() {
    this.fly.set(false);
    this.paused.update((v) => !v);
  }
  fullscreen(el: HTMLElement) {
    if (document.fullscreenElement) void document.exitFullscreen();
    else void el.requestFullscreen?.();
  }
}
