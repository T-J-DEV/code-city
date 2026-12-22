import { Component, model, ChangeDetectionStrategy } from "@angular/core";
export type Sky = "Dawn" | "Sunset" | "Midnight";
@Component({
  selector: "app-lighting",
  changeDetection: ChangeDetectionStrategy.OnPush,
  template: ` <div role="group" aria-label="City lighting">
    @for (sky of skies; track sky) {
      <button [attr.aria-pressed]="choice() === sky" (click)="choice.set(sky)">
        <i></i>{{ sky }}
      </button>
    }
  </div>`,
  styles: `
    :host {
      position: absolute;
      right: 3vw;
      top: 82px;
    }
    div {
      display: flex;
      background: #060f24cf;
      border: 1px solid #ffffff38;
      border-radius: 30px;
      padding: 3px;
    }
    button {
      display: flex;
      align-items: center;
      gap: 7px;
      border-radius: 24px;
      padding: 0 14px;
      height: 36px;
      font-size: 13px;
      color: #d1dbef;
    }
    button[aria-pressed="true"] {
      background: #fff4df;
      color: #151729;
      font-weight: bold;
    }
    i {
      height: 12px;
      width: 12px;
      border-radius: 50%;
      background: linear-gradient(#66eaff, #ffc1e6);
    }
    button:nth-child(2) i {
      background: linear-gradient(#ff407a, #ffae35);
    }
    button:last-child i {
      background: linear-gradient(#705cff, #31eed1);
    }
    @media (max-width: 850px) {
      :host {
        top: auto;
        bottom: 60px;
        right: 50%;
        transform: translateX(50%);
      }
      button {
        font-size: 12px;
        padding: 0 10px;
      }
    }
  `,
})
export class Lighting {
  readonly skies: Sky[] = ["Dawn", "Sunset", "Midnight"];
  choice = model<Sky>("Sunset");
}
