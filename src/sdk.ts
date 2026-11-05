/**
 * CZUR Fast Capture Point — the shared softapp client (vendor/apk-softapp/apk-softapp.js),
 * loaded as a classic script before this module. Typed here only as far as this app uses it;
 * absent (page opened without vendor/), every call is skipped and the old behaviour stands.
 */

export interface Problem {
  code: string;
  title: string;
  cause: string;
  fix: string[];
  retry: boolean;
  detail?: string;
  subject?: string;
}

export interface ProblemOpts {
  subject?: string;
  detail?: string;
  fix?: string[];
  into?: HTMLElement;
  onRetry?: () => void;
}

interface Entry { name: string; from?: string; to?: string; how?: string; kind?: string; topic?: string }

export interface SoftappSdk {
  problem(code: string, opts?: ProblemOpts): Problem;
  explain(err: unknown, opts?: { subject?: string }): Problem;
  showProblem(p: string | Problem | unknown, opts?: ProblemOpts): HTMLElement | null;
  inheritTheme(tokens?: string[]): number;
  describe(d: { name: string; does?: string; inputs?: Entry[]; outputs?: Entry[]; controls?: Entry[]; problems?: string[] }): unknown;
}

export function sdk(): SoftappSdk | null {
  return ((window as unknown as { APKSoftapp?: SoftappSdk }).APKSoftapp) ?? null;
}

/** A camera that would not open, as a problem with the step for its real cause. */
export function cameraProblem(s: SoftappSdk, err: unknown, subject: string): Problem {
  if (!navigator.mediaDevices?.getUserMedia) {
    return s.problem("unsupported_browser", {
      subject,
      detail: "navigator.mediaDevices is missing: the page is not on https or localhost",
      fix: ["Open the capture page over https:// or from localhost; browsers hide cameras on plain http."]
    });
  }
  const p = s.explain(err, { subject });
  if (p.code === "device_busy") {
    p.fix = ["Close the other app holding the scanner (CZUR software, a call, the desktop main.py capture), then Retry."].concat(p.fix);
  } else if (p.code === "device_unreachable") {
    p.fix = ["Check the scanner's USB cable and power, pick it in the camera list, then Retry."].concat(p.fix);
  } else if (p.code === "permission_denied") {
    p.fix = ["Allow the camera for this page (the camera icon in the address bar), then Retry."].concat(p.fix);
  }
  return p;
}
