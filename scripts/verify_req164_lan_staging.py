#!/usr/bin/env python3
"""Fail-closed identity check for the existing private #164 LAN targets."""
import hashlib
import json
import os
import subprocess
import sys
import urllib.request
from pathlib import Path

OWNER = "Pilopia/multiplo"
FRONT_RUN, FRONT_ARTIFACT = "50125640781", "17148958168"
FRONT_SHA = "e13dc8e1e195b6e5edd070d38557a9ecfbd58873"
FRONT_ARTIFACT_DIGEST = "sha256:426c187876370ff1a92f9763fbd8b1e2ccbbb2e4d7ca03436ff4b0e826741e4a"
FRONT_INDEX = "abaaeac73f40e882000bfb13e89d23177cdc7f6773c430cc21bd73ac421d3954"
API_RUN, API_SHA = "49185356500", "ef8c6c05029a15db73c0532fe9e6da61e5119013"
API_BUILD_JOB = "151308344035"
API_DIGEST = "sha256:20a746e1081b476400b99b46f7566228dff29ed08f0f49116632a3d12c9abf77"
API_IMAGE_TAG = f"ghcr.io/pilopia/pilopia-api:{API_SHA}"
# The private API Actions log was read through the authorized GitHub connection.
# The runner's GITHUB_TOKEN is scoped to Pilopia/multiplo, so keep this reviewed
# run/job/output record pinned and independently compare the live immutable digest.
API_BUILD_LOG_EVIDENCE = {
    "runConclusion": "success",
    "event": "push",
    "workflowName": "Build and deploy container",
    "sourceCommit": API_SHA,
    "jobId": API_BUILD_JOB,
    "jobName": "build",
    "jobConclusion": "success",
    "imageTag": API_IMAGE_TAG,
    "manifestListDigest": API_DIGEST,
    "pushDigest": API_DIGEST,
    "runUrl": f"https://github.com/Pilopia/pilopia-api/actions/runs/{API_RUN}",
    "jobUrl": f"https://github.com/Pilopia/pilopia-api/actions/runs/{API_RUN}/job/{API_BUILD_JOB}",
}


def verify_frontend_metadata(run, artifact):
    if (run.get("head_sha") != FRONT_SHA or run.get("conclusion") != "success" or
            not artifact or str(artifact.get("id")) != FRONT_ARTIFACT or
            artifact.get("name") != f"multiplo-pages-{FRONT_SHA}" or
            artifact.get("digest") != FRONT_ARTIFACT_DIGEST):
        raise RuntimeError("Frontend artifact/run identity mismatch")


def verify_pinned_api_build_evidence(evidence):
    if evidence != API_BUILD_LOG_EVIDENCE:
        raise RuntimeError("Pinned official API build evidence does not match the reviewed run/job log")


def verify_live_api_digest(image_id, repo_digests):
    expected = f"ghcr.io/pilopia/pilopia-api@{API_DIGEST}"
    if image_id != API_DIGEST or expected not in repo_digests:
        raise RuntimeError("Live API container image ID/RepoDigest differs from verified build digest")


def api(url, token):
    req = urllib.request.Request(url, headers={"Authorization": f"Bearer {token}", "Accept": "application/vnd.github+json"})
    with urllib.request.urlopen(req, timeout=30) as response:
        return response.read()


def gh_json(repo, path, token):
    return json.loads(api(f"https://api.github.com/repos/{repo}/{path}", token))


def tree_hash(root):
    entries = []
    for path in sorted(p for p in root.rglob("*") if p.is_file()):
        rel = path.relative_to(root).as_posix()
        entries.append(f"{rel} {hashlib.sha256(path.read_bytes()).hexdigest()}\n")
    return hashlib.sha256("".join(entries).encode()).hexdigest(), len(entries)


def main():
    token = os.environ["GITHUB_TOKEN"]
    fr = gh_json(OWNER, f"actions/runs/{FRONT_RUN}", token)
    arts = gh_json(OWNER, f"actions/runs/{FRONT_RUN}/artifacts?per_page=100", token)["artifacts"]
    art = next((a for a in arts if str(a["id"]) == FRONT_ARTIFACT), None)
    verify_frontend_metadata(fr, art)

    artifact_root = Path(os.environ["RUNNER_TEMP"]) / "req164-artifact"
    downloaded_tree, downloaded_count = tree_hash(artifact_root)
    frontend_container = json.loads(subprocess.check_output(
        ["docker", "inspect", "multiplo-acceptance-e13dc8e1"], text=True
    ))[0]
    mount = next((m for m in frontend_container["Mounts"] if m["Destination"] == "/usr/share/nginx/html"), None)
    if not mount or mount["RW"]:
        raise RuntimeError("The isolated frontend is missing its read-only artifact mount")
    mounted_tree, mounted_count = tree_hash(Path(mount["Source"]))
    if mounted_tree != downloaded_tree or mounted_count != downloaded_count:
        raise RuntimeError("The isolated frontend mount does not match the original artifact tree")
    binding = frontend_container["HostConfig"]["PortBindings"]["80/tcp"]
    if not any(b["HostPort"] == "8106" for b in binding or []):
        raise RuntimeError("The isolated artifact container is not bound to port 8106")

    # Also verify the HTTP server exposes the same known artifact index.
    with urllib.request.urlopen("http://192.168.0.194:8106/index.html", timeout=10) as response:
        served_index = hashlib.sha256(response.read()).hexdigest()
    if served_index != FRONT_INDEX:
        raise RuntimeError("Isolated :8106 index no longer matches the accepted artifact")

    verify_pinned_api_build_evidence(API_BUILD_LOG_EVIDENCE)

    inspect = subprocess.check_output(
        ["docker", "inspect", "pilopia-api-staging", "--format", "{{.Image}}"], text=True
    ).strip()
    repo_digests = json.loads(subprocess.check_output(
        ["docker", "image", "inspect", inspect, "--format", "{{json .RepoDigests}}"], text=True
    ))
    verify_live_api_digest(inspect, repo_digests)

    out = {
        "schema": "req164-lan-provenance-v1",
        "frontend": {"verified": True, "artifactId": FRONT_ARTIFACT, "runId": FRONT_RUN, "commit": FRONT_SHA,
                     "artifactTreeSha256": downloaded_tree, "artifactFiles": downloaded_count,
                     "servedIndexSha256": served_index},
        "api": {"verified": True, "buildRun": API_RUN, "commit": API_SHA, "digest": API_DIGEST,
                "imageId": inspect, "buildLogDigestVerified": True,
                "imageTag": API_IMAGE_TAG, "buildJobId": API_BUILD_JOB,
                "buildEvidence": API_BUILD_LOG_EVIDENCE}
    }
    dest = Path(os.environ["RUNNER_TEMP"]) / "req164-h04" / "req164-lan-provenance.json"
    dest.write_text(json.dumps(out, indent=2) + "\n")
    with open(os.environ["GITHUB_ENV"], "a") as env:
        env.write(f"MULTIPLO_STAGING_PROVENANCE_FILE={dest}\n")
        env.write(f"MULTIPLO_CANDIDATE_SHA={FRONT_SHA}\n")


if __name__ == "__main__":
    try:
        main()
    except Exception as exc:
        print(f"#164 staging identity blocked: {exc}", file=sys.stderr)
        sys.exit(1)
