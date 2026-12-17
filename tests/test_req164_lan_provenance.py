import sys
import unittest
from pathlib import Path

sys.path.insert(0, str(Path(__file__).resolve().parents[1] / "scripts"))
import verify_req164_lan_staging as gate


class LanProvenanceGateTests(unittest.TestCase):
    def test_accepts_exact_candidate_artifact(self):
        gate.verify_frontend_metadata(
            {"head_sha": gate.FRONT_SHA, "conclusion": "success"},
            {"id": gate.FRONT_ARTIFACT, "name": f"multiplo-pages-{gate.FRONT_SHA}", "digest": gate.FRONT_ARTIFACT_DIGEST},
        )

    def test_rejects_wrong_artifact_or_candidate(self):
        run = {"head_sha": gate.FRONT_SHA, "conclusion": "success"}
        artifact = {"id": gate.FRONT_ARTIFACT, "name": f"multiplo-pages-{gate.FRONT_SHA}", "digest": gate.FRONT_ARTIFACT_DIGEST}
        for mutation in (
            {**artifact, "id": "17148958169"},
            {**artifact, "name": "multiplo-pages-deadbeef"},
            {**artifact, "digest": "sha256:" + "0" * 64},
            {**run, "head_sha": "deadbeef"},
        ):
            with self.subTest(mutation=mutation), self.assertRaises(RuntimeError):
                gate.verify_frontend_metadata(mutation if "head_sha" in mutation else run,
                                              None if "head_sha" in mutation else mutation)

    def test_accepts_digest_only_when_official_build_log_binds_it(self):
        run = {"head_sha": gate.API_SHA, "conclusion": "success", "event": "push", "name": "Build and deploy container"}
        job = {"name": "build", "conclusion": "success"}
        valid_log = f"naming to ghcr.io/pilopia/pilopia-api:{gate.API_SHA}\ndigest: {gate.API_DIGEST}"
        gate.verify_api_build(run, job, valid_log)
        with self.assertRaises(RuntimeError):
            gate.verify_api_build(run, job, valid_log.replace(gate.API_DIGEST, "sha256:" + "0" * 64))

    def test_live_container_must_match_image_and_repository_digest(self):
        expected_repo = f"ghcr.io/pilopia/pilopia-api@{gate.API_DIGEST}"
        gate.verify_live_api_digest(gate.API_DIGEST, [expected_repo])
        with self.assertRaises(RuntimeError):
            gate.verify_live_api_digest("sha256:" + "0" * 64, [expected_repo])
        with self.assertRaises(RuntimeError):
            gate.verify_live_api_digest(gate.API_DIGEST, ["ghcr.io/pilopia/pilopia-api@sha256:" + "0" * 64])

    def test_private_api_build_evidence_requires_a_read_only_actions_token(self):
        with self.assertRaisesRegex(RuntimeError, "PILOPIA_API_ACTIONS_READ_TOKEN"):
            gate.require_api_actions_token("")
        gate.require_api_actions_token("configured-token-not-read-or-printed")


if __name__ == "__main__":
    unittest.main()
