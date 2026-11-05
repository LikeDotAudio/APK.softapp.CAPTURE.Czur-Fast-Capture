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
interface Entry {
    name: string;
    from?: string;
    to?: string;
    how?: string;
    kind?: string;
    topic?: string;
}
export interface SoftappSdk {
    problem(code: string, opts?: ProblemOpts): Problem;
    explain(err: unknown, opts?: {
        subject?: string;
    }): Problem;
    showProblem(p: string | Problem | unknown, opts?: ProblemOpts): HTMLElement | null;
    inheritTheme(tokens?: string[]): number;
    describe(d: {
        name: string;
        does?: string;
        inputs?: Entry[];
        outputs?: Entry[];
        controls?: Entry[];
        problems?: string[];
    }): unknown;
}
export declare function sdk(): SoftappSdk | null;
/** A camera that would not open, as a problem with the step for its real cause. */
export declare function cameraProblem(s: SoftappSdk, err: unknown, subject: string): Problem;
export {};
