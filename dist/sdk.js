/**
 * CZUR Fast Capture Point — the shared softapp client (vendor/apk-softapp/apk-softapp.js),
 * loaded as a classic script before this module. Typed here only as far as this app uses it;
 * absent (page opened without vendor/), every call is skipped and the old behaviour stands.
 */
export function sdk() {
    return (window.APKSoftapp) ?? null;
}
/** A camera that would not open, as a problem with the step for its real cause. */
export function cameraProblem(s, err, subject) {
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
    }
    else if (p.code === "device_unreachable") {
        p.fix = ["Check the scanner's USB cable and power, pick it in the camera list, then Retry."].concat(p.fix);
    }
    else if (p.code === "permission_denied") {
        p.fix = ["Allow the camera for this page (the camera icon in the address bar), then Retry."].concat(p.fix);
    }
    return p;
}
