import { inject, Injectable, signal, DestroyRef } from "@angular/core";
import initial from "./snapshot.json";
import { fetchCity } from "./github";
import type { Snapshot } from "./model";
const key = "code-city.feed.1";
const interval = 1800000;
@Injectable({ providedIn: "root" })
export class Feed {
  data = signal(initial as unknown as Snapshot);
  loading = signal(false);
  notice = signal("Saved copy");
  deadline = 0;
  release = signal(0);
  constructor() {
    try {
      const saved = JSON.parse(localStorage.getItem(key) || "null");
      if (saved?.[3] > this.data()[3]) this.data.set(saved);
    } catch {
      /* Storage is optional in private browsing. */
    }
    this.deadline = Date.parse(this.data()[3]) + interval;
    const check = () => {
      if (!document.hidden && navigator.onLine && Date.now() >= this.deadline)
        void this.sync();
    };
    const id = setInterval(check, 60000);
    document.addEventListener("visibilitychange", check);
    window.addEventListener("online", check);
    inject(DestroyRef).onDestroy(() => {
      clearInterval(id);
      document.removeEventListener("visibilitychange", check);
      window.removeEventListener("online", check);
    });
    check();
  }
  async sync() {
    if (this.loading()) return;
    this.loading.set(true);
    this.deadline = Date.now() + interval;
    try {
      const before = this.data();
      const next = await fetchCity(before[1]);
      if (
        Object.entries(next[2]).some(([k, v]) =>
          v.releases.some(
            (r) => !before[2][k]?.releases.some((old) => old.id === r.id),
          ),
        )
      )
        this.release.update((v) => v + 1);
      this.data.set(next);
      this.notice.set("Updated");
      try {
        localStorage.setItem(key, JSON.stringify(next));
      } catch {
        /* Storage is optional in private browsing. */
      }
    } catch (e) {
      this.notice.set(
        /limit|403|429/i.test(String(e))
          ? "GitHub limit reached. Saved copy"
          : "Offline or unavailable. Saved copy",
      );
    } finally {
      this.loading.set(false);
    }
  }
}
