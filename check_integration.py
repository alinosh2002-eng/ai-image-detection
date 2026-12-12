"""
TruthLens AI - integration checker (provided by the supervisor).

It checks that the WEB APP really uses the trained EfficientNet-B0.
It is a test tool only: it is not part of your system and changes nothing.

How to run (from the repository root, with BOTH servers running):
    Terminal 1:  python python_pipeline/inference_server.py
    Terminal 2:  npm run dev
    Terminal 3:  python check_integration.py

Optional second run, with the Python service STOPPED (Express still running):
    python check_integration.py --service-down

Only the Python standard library is used (no pip install needed).
All tests must PASS before the online rehearsal (Sat 12 Dec, 1 PM).
"""
import argparse
import base64
import csv
import json
import os
import sys
import urllib.error
import urllib.request

RESULTS = []


def record(name, passed, detail=""):
    RESULTS.append(passed)
    print(f"[{'PASS' if passed else 'FAIL'}] {name}" + (f"\n       {detail}" if detail else ""))


def post_json(url, payload, timeout=60):
    req = urllib.request.Request(url, data=json.dumps(payload).encode(),
                                 headers={"Content-Type": "application/json"}, method="POST")
    try:
        with urllib.request.urlopen(req, timeout=timeout) as r:
            return r.status, json.loads(r.read() or b"{}")
    except urllib.error.HTTPError as e:
        try:
            body = json.loads(e.read() or b"{}")
        except ValueError:
            body = {}
        return e.code, body


def analyze(app, image_path, name):
    with open(image_path, "rb") as f:
        b64 = base64.b64encode(f.read()).decode()
    mime = "image/png" if image_path.lower().endswith(".png") else "image/jpeg"
    status, body = post_json(f"{app}/api/detect/analyze",
                             {"imageBase64": f"data:{mime};base64,{b64}", "imageName": name,
                              "preferredModel": "EfficientNet-B0"})
    return status, body.get("record", body)


def find_image(folders, name):
    for folder in folders:
        path = os.path.join(folder, name)
        if os.path.isfile(path):
            return path
    return None


def main():
    ap = argparse.ArgumentParser()
    ap.add_argument("--app", default="http://localhost:3000", help="Express web app URL")
    ap.add_argument("--model", default="http://127.0.0.1:5001", help="Python inference service URL")
    ap.add_argument("--csv", default="python_pipeline/external_test_results.csv")
    ap.add_argument("--real-dir", default="python_pipeline/Real/Real")
    ap.add_argument("--ai-dir", default="python_pipeline/AI")
    ap.add_argument("--tolerance", type=float, default=0.5, help="allowed confidence difference (%%)")
    ap.add_argument("--service-down", action="store_true",
                    help="run only the 'model service stopped' test")
    args = ap.parse_args()

    # Reference images: external-test JPG/PNG files listed in your own CSV.
    with open(args.csv, encoding="utf-8-sig") as f:
        rows = [r for r in csv.DictReader(f) if r["Image"].lower().endswith((".jpg", ".jpeg", ".png"))]
    refs = []
    for r in rows:
        path = find_image([args.real_dir, args.ai_dir], r["Image"])
        if path:
            refs.append((path, r))
    if not refs:
        sys.exit("No reference images found. Check --real-dir, --ai-dir and --csv.")
    sample = refs[0][0]

    print("=" * 64)
    if args.service_down:
        print("Mode: model service STOPPED (Express must still be running)")
        status, body = analyze(args.app, sample, "photo.jpg")
        record("T6  Model service down -> error message, not a result",
               status >= 500 and "classification" not in body,
               f"HTTP {status}: {body.get('error', body)}")
    else:
        # T0 - the Python service is up and serving the trained model
        try:
            with urllib.request.urlopen(f"{args.model}/health", timeout=10) as r:
                health = json.loads(r.read())
            record("T0  Python inference service is running", health.get("status") == "ok", str(health))
        except Exception as e:
            record("T0  Python inference service is running", False, str(e))

        # T1 + T2 - the file name must not change the result
        outs = []
        for name in ["photo.jpg", "ai_test.jpg", "midjourney_dalle_ai.jpg", "IMG_0001.jpg"]:
            status, rec = analyze(args.app, sample, name)
            outs.append((name, status, rec.get("classification"), rec.get("confidence")))
        same = len({(c, p) for _, s, c, p in outs if s == 200}) == 1 and all(s == 200 for _, s, _, _ in outs)
        record("T1+T2  Same image under 4 different names -> identical result", same,
               "; ".join(f"{n}: {c} {p}%" for n, _, c, p in outs))

        # T3 - web results must match your own external_test_results.csv
        mismatches, times = [], []
        for path, r in refs:
            status, rec = analyze(args.app, path, os.path.basename(path))
            times.append(rec.get("inferenceTimeMs"))
            exp_c, exp_p = r["Prediction"], float(r["Confidence (%)"])
            got_c, got_p = rec.get("classification"), rec.get("confidence")
            if status != 200 or got_c != exp_c or got_p is None or abs(float(got_p) - exp_p) > args.tolerance:
                mismatches.append(f"{r['Image']}: expected {exp_c} {exp_p}%, web gave {got_c} {got_p}% (HTTP {status})")
        record(f"T3  {len(refs)} external-test images match external_test_results.csv",
               not mismatches, "\n       ".join(mismatches[:10]) + (" ..." if len(mismatches) > 10 else ""))

        # T4 - times are measured, not fixed numbers
        distinct = {t for t in times if t is not None}
        record("T4  Inference times are measured (they vary)", len(distinct) > 1,
               f"{len(distinct)} different values, e.g. {sorted(distinct)[:5]}")

        # T5 - corrupted / truncated image is rejected
        with open(sample, "rb") as f:
            broken = base64.b64encode(f.read()[:3000]).decode()
        status, body = post_json(f"{args.app}/api/detect/analyze",
                                 {"imageBase64": f"data:image/jpeg;base64,{broken}", "imageName": "broken.jpg",
                                  "preferredModel": "EfficientNet-B0"})
        record("T5  Truncated JPG is rejected", status == 400, f"HTTP {status}: {body.get('error', body)}")

        print("-" * 64)
        print("Reminder: also run  python check_integration.py --service-down  with the Python service stopped.")

    print("=" * 64)
    print(f"{sum(RESULTS)}/{len(RESULTS)} tests passed")
    sys.exit(0 if all(RESULTS) else 1)


if __name__ == "__main__":
    main()
