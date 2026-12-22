import { TestBed } from "@angular/core/testing";
import { App } from "./app";
import { Feed } from "./feed";
import { vi, expect, it } from "vitest";

it("filters and restores the snapshot without changing the timeline", () => {
  vi.stubGlobal(
    "ResizeObserver",
    class {
      observe = vi.fn();
      disconnect = vi.fn();
    },
  );
  vi.spyOn(HTMLCanvasElement.prototype, "getContext").mockReturnValue(null);
  vi.stubGlobal("matchMedia", () => ({
    matches: true,
    addListener: vi.fn(),
    removeListener: vi.fn(),
  }));
  vi.spyOn(Feed.prototype, "sync").mockResolvedValue();
  const f = TestBed.createComponent(App);
  f.detectChanges();
  const root: HTMLElement = f.nativeElement;
  const dialog = root.querySelector("dialog")!;
  dialog.close = vi.fn();
  const input = root.querySelector("input[type=search]") as HTMLInputElement;
  const count = () => root.querySelectorAll(".log button").length;
  const initial = count();
  expect(initial).toBeGreaterThan(0);
  input.value = "own address";
  input.dispatchEvent(new Event("input"));
  f.detectChanges();
  expect(root.querySelector(".log")?.textContent).toContain(
    "city.kempysnetwork.org",
  );
  input.value = "never-matching-query";
  input.dispatchEvent(new Event("input"));
  f.detectChanges();
  expect(count()).toBe(0);
  input.value = "";
  input.dispatchEvent(new Event("input"));
  f.detectChanges();
  expect(count()).toBe(initial);
  const btn = root.querySelectorAll<HTMLButtonElement>(".log button")[1];
  btn.click();
  f.detectChanges();
  expect(root.querySelector("article a")?.textContent).toContain(
    f.componentInstance.stories[
      f.componentInstance.commits()[initial - 2][1]
    ] || f.componentInstance.commits()[initial - 2][3],
  );
  f.destroy();
  vi.restoreAllMocks();
  vi.unstubAllGlobals();
});
