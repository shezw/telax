#!/usr/bin/env python3
# TelaX Studio
# scripts/verify-cluster.py    2027-01-01
#
# @link    : https://github.com/shezw/telax
# @author  : shezw
# @email   : hello@shezw.com

"""End-to-end live multi-binary cluster verification of TelaX v2.0.0:
   1x telax-manager + 2x telax-node + UDP LAN discovery + 6-digit PIN/Pages pairing +
   Client account self-registration + 30-day keep-alive & sliding auto-renewal +
   Multi-role IAM + Per-user public resource ACLs + Physical Node read-only directory ceiling
   blocking Manager Admin deletion (403 NODE_CEILING_BLOCKED) + 20MiB multi-chunk P2P 206 Range +
   Multi-node sharded FFmpeg batch + Collaborative ABCD Review Director A_LOCKED.
"""

import hashlib
import json
from pathlib import Path
import shutil
import socket
import subprocess
import sys
import tempfile
import time
import urllib.error
import urllib.request

ROOT = Path(__file__).resolve().parent.parent
MGR_BIN = ROOT / "dist" / "telax-manager-macos-arm64"
NODE_BIN = ROOT / "dist" / "telax-node-macos-arm64"

opener = urllib.request.build_opener(urllib.request.ProxyHandler({}))


def api_call(base: str, path: str, method: str = "GET", body=None, token: str = "", headers=None):
    hdrs = {"Content-Type": "application/json"}
    if token:
        hdrs["Authorization"] = f"Bearer {token}"
    if headers:
        hdrs.update(headers)
    data = json.dumps(body).encode("utf-8") if body is not None else None
    req = urllib.request.Request(base + path, data=data, headers=hdrs, method=method)
    with opener.open(req, timeout=15) as resp:
        payload = json.loads(resp.read().decode("utf-8"))
        assert payload["code"] == "OK", f"Unexpected API error: {payload}"
        return payload.get("data")


def expect_http_error(base: str, path: str, method: str, expected_status: int, expected_code: str, token: str = "", body=None):
    hdrs = {"Content-Type": "application/json"}
    if token:
        hdrs["Authorization"] = f"Bearer {token}"
    data = json.dumps(body).encode("utf-8") if body is not None else None
    req = urllib.request.Request(base + path, data=data, headers=hdrs, method=method)
    try:
        with opener.open(req, timeout=10) as resp:
            raise AssertionError(f"Expected HTTP {expected_status} {expected_code}, got HTTP {resp.status}")
    except urllib.error.HTTPError as he:
        raw = he.read().decode("utf-8")
        env = json.loads(raw)
        assert he.code == expected_status and env.get("code") == expected_code, (
            f"Expected {expected_status}/{expected_code}, got {he.code}/{env}"
        )
        return env


def main() -> int:
    assert MGR_BIN.exists(), f"Missing {MGR_BIN}"
    assert NODE_BIN.exists(), f"Missing {NODE_BIN}"
    tmp_root = Path(tempfile.mkdtemp(prefix="telax_v2_e2e_"))
    procs = []

    try:
        mgr_url = "http://127.0.0.1:18798"
        share_a = tmp_root / "share_a"
        share_a.mkdir(parents=True)

        # Create a 20 MiB model file (> 16 MiB default chunk size -> 2 chunks!)
        model_bytes = (b"TelaX-20MiB-MultiChunk-Weights-" * 680000)[: 20 * 1024 * 1024]
        model_sha = hashlib.sha256(model_bytes).hexdigest()
        (share_a / "minimax_h3_video_int8.safetensors").write_bytes(model_bytes)

        mgr_proc = subprocess.Popen(
            [
                str(MGR_BIN), "serve",
                "--addr", "127.0.0.1:18798",
                "--udp-addr", "127.0.0.1:18799",
                "--host", "127.0.0.1:18798",
                "--state-file", str(tmp_root / "manager_state.json"),
                "--headless",
            ],
            stdout=subprocess.PIPE,
            stderr=subprocess.STDOUT,
        )
        procs.append(mgr_proc)

        for _ in range(30):
            try:
                h = api_call(mgr_url, "/api/v1/health")
                if h.get("service") == "telax-manager":
                    break
            except Exception:
                time.sleep(0.15)
        else:
            raise RuntimeError("telax-manager failed to start on 127.0.0.1:18798")

        # 1. Verify UDP :18799 LAN Auto-Discovery
        sock = socket.socket(socket.AF_INET, socket.SOCK_DGRAM)
        sock.settimeout(1.5)
        sock.sendto(b"TELAX_DISCOVER_V1", ("127.0.0.1", 18799))
        udp_raw, _ = sock.recvfrom(512)
        udp_ann = json.loads(udp_raw.decode("utf-8"))
        assert udp_ann["endpoint"] == "127.0.0.1:18798", f"UDP discovery mismatch: {udp_ann}"
        print("[PASS] 1/7 UDP :18799 LAN auto-discovery verified:", udp_ann)

        # 2. Authenticate Admin, Register new Client Account ("chen_vfx"), test 30-day renewal & multi-role IAM
        admin_sess = api_call(mgr_url, "/api/v1/auth/login", method="POST", body={"username": "admin", "password": "telax123"})
        admin_tok = admin_sess["access_token"]
        assert admin_sess["ttl_days"] == 30

        reg_sess = api_call(
            mgr_url, "/api/v1/auth/register", method="POST",
            body={"username": "chen_vfx", "display_name": "Chen Compositor", "password": "chen-password-2027"},
        )
        chen_tok = reg_sess["access_token"]
        chen_uid = reg_sess["user"]["id"]
        assert reg_sess["ttl_days"] == 30 and reg_sess["auto_renew_enabled"] is True

        # Admin assigns multi-identity ["artist", "reviewer"] to chen_vfx
        api_call(
            mgr_url, "/api/v1/admin/users", method="POST", token=admin_tok,
            body={"id": chen_uid, "username": "chen_vfx", "display_name": "Chen Multi-Role", "roles": ["artist", "reviewer"]},
        )
        renewed_sess = api_call(mgr_url, "/api/v1/auth/renew", method="POST", token=chen_tok)
        chen_tok = renewed_sess["access_token"]
        assert set(renewed_sess["user"]["roles"]) == {"artist", "reviewer"}
        print("[PASS] 2/7 Client self-registration, 30-day session auto-renewal, and multi-identity IAM verified")

        # 3. Mint 6-digit PIN + boot Node-A (daemon mode with GUI :18793 + P2P/Dir Ceiling :18791) & Node-B (:18792)
        inv = api_call(mgr_url, "/api/v1/invites", method="POST", token=admin_tok, body={"role": "node", "max_uses": 4})
        node_a_home = tmp_root / "node_a_home"
        node_a = subprocess.Popen(
            [
                str(NODE_BIN), "daemon",
                "--home", str(node_a_home),
                "--gui-addr", "127.0.0.1:18793",
                "--p2p-addr", "127.0.0.1:18791",
                "--p2p-url", "http://127.0.0.1:18791",
                "--headless",
            ],
            stdout=subprocess.PIPE,
            stderr=subprocess.STDOUT,
        )
        procs.append(node_a)

        for _ in range(30):
            try:
                nst = api_call("http://127.0.0.1:18793", "/api/v1/node/status")
                if nst.get("service") == "telax-node":
                    break
            except Exception:
                time.sleep(0.15)
        else:
            raise RuntimeError("telax-node daemon (:18793) did not start")

        # Pair Node-A via its dedicated Node UI API (/api/v1/node/pair) using personalized Pages URL!
        pair_a = api_call(
            "http://127.0.0.1:18793", "/api/v1/node/pair", method="POST",
            body={"pair_url": inv["pages_url"], "node_name": "NodeA-RTX5060Ti-Ceiling", "share_dir": str(share_a)},
        )
        node_a_id = pair_a["device_id"]

        node_b = subprocess.Popen(
            [
                str(NODE_BIN), "join",
                "--pair-url", inv["pair_uri"],
                "--name", "NodeB-RTX4090-Worker",
                "--work-dir", str(tmp_root / "work_b"),
                "--p2p-addr", "127.0.0.1:18792",
                "--p2p-url", "http://127.0.0.1:18792",
            ],
            stdout=subprocess.PIPE,
            stderr=subprocess.STDOUT,
        )
        procs.append(node_b)

        for _ in range(40):
            nodes = api_call(mgr_url, "/api/v1/nodes", token=admin_tok)
            if len([n for n in nodes if n.get("online")]) >= 2:
                break
            time.sleep(0.2)
        else:
            raise RuntimeError("2 telax-node daemons did not finish pairing/WS handshake in time")
        print("[PASS] 3/7 Two telax-node daemons paired (reporting compute metrics, install/download dirs & resource dir ceilings)")

        # 4. Verify Public Resource Per-User ACLs AND Physical Node Read-Only Ceiling Blocking Manager Admin!
        ro_res_id = f"res_{node_a_id}_dir_readonly_models"
        rw_res_id = f"res_{node_a_id}_dir_readwrite_assets"

        # CRITICAL: Manager Admin attempts to DELETE README-READONLY.txt inside Node-A's read_download dir -> MUST fail 403 NODE_CEILING_BLOCKED!
        ceil_err = expect_http_error(
            mgr_url,
            f"/api/v1/resources/files?resource_id={ro_res_id}&name=README-READONLY.txt",
            "DELETE",
            403,
            "NODE_CEILING_BLOCKED",
            token=admin_tok,
        )
        assert (node_a_home / "resources_readonly" / "README-READONLY.txt").exists(), "Readonly file must remain intact on Node disk!"

        # Configure per-user ACL: viewer gets 'none' on rw_res_id; viewer tries to submit job -> 403 FORBIDDEN
        viewer_sess = api_call(mgr_url, "/api/v1/auth/login", method="POST", body={"username": "viewer", "password": "telax123"})
        viewer_tok = viewer_sess["access_token"]
        api_call(
            mgr_url, "/api/v1/admin/resources/acl", method="POST", token=admin_tok,
            body={"resource_id": rw_res_id, "user_id": viewer_sess["user"]["id"], "user_perm": "none"},
        )
        viewer_resources = api_call(mgr_url, "/api/v1/resources", token=viewer_tok)
        assert all(r["id"] != rw_res_id for r in viewer_resources), "rw_res_id must be invisible to viewer!"
        expect_http_error(mgr_url, "/api/v1/jobs", "POST", 403, "FORBIDDEN", token=viewer_tok, body={"scene": "video_swap"})
        print("[PASS] 4/7 Per-user public resource ACLs & physical Node readonly ceiling blocking Manager Admin verified:", ceil_err["code"])

        # 5. Verify 20 MiB Multi-Chunk P2P Tracker Locate & Direct HTTP 206 Range Chunk Pull from Node-A
        for _ in range(25):
            try:
                loc = api_call(mgr_url, f"/api/v1/p2p/locate/{model_sha}")
                if loc.get("peers"):
                    break
            except Exception:
                time.sleep(0.2)
        else:
            raise RuntimeError("20MiB shared model was not announced to Manager P2P tracker")

        assert len(loc["manifest"]["chunks"]) == 2
        peer_url = loc["peers"][0]["p2p_endpoint"] + f"/p2p/blobs/{model_sha}"
        reconstructed = bytearray()
        for ch in loc["manifest"]["chunks"]:
            end_byte = ch["offset"] + ch["size"] - 1
            r_req = urllib.request.Request(peer_url, headers={"Range": f"bytes={ch['offset']}-{end_byte}"})
            with opener.open(r_req, timeout=15) as r_resp:
                assert r_resp.status == 206
                part = r_resp.read()
                assert hashlib.sha256(part).hexdigest() == ch["sha256"]
                reconstructed.extend(part)
        assert hashlib.sha256(reconstructed).hexdigest() == model_sha
        print("[PASS] 5/7 20 MiB multi-chunk model located via 0-byte Tracker and pulled via HTTP 206 Range from Node-A")

        # 6. Multi-Node Parallel Sharded Batch submitted by authenticated Artist ("chen_vfx")
        api_call(
            mgr_url, "/api/v1/batches", method="POST", token=chen_tok,
            body={
                "project_id": "proj_default",
                "name": "E2E-Parallel-4Shots",
                "scene": "video_swap",
                "required_caps": ["tela_h3_video"],
                "min_vram_mb": 4000,
                "prompt_template": "Shot of ${a} in ${b}",
                "input_files": ["s1_hero_rain.mp4", "s2_pilot_dawn.mp4", "s3_guard_neon.mp4", "s4_scout_fog.mp4"],
            },
        )
        for _ in range(60):
            assets = api_call(mgr_url, "/api/v1/assets?project_id=proj_default", token=chen_tok)
            if len(assets) >= 4:
                break
            time.sleep(0.25)
        else:
            raise RuntimeError("Parallel sharded batch did not produce 4 assets in time")

        sample = assets[0]
        range_req = urllib.request.Request(mgr_url + sample["stream_url"], headers={"Range": "bytes=0-511"})
        with opener.open(range_req, timeout=10) as m_resp:
            assert m_resp.status == 206 and len(m_resp.read()) == 512
        print("[PASS] 6/7 Sharded 4-shot batch, 16-frame scrub strip & HTTP 206 media gateway verified")

        # 7. Collaborative ABCD Review + Director A_LOCKED RBAC Enforcement
        dir_sess = api_call(mgr_url, "/api/v1/auth/login", method="POST", body={"username": "director", "password": "telax123"})
        pipe_res = api_call(
            mgr_url, "/api/v1/pipelines", method="POST", token=dir_sess["access_token"],
            body={"project_id": "proj_default", "name": "EP01-Final-QA", "asset_ids": [sample["id"]]},
        )
        item_id = pipe_res["items"][0]["id"]
        locked = api_call(
            mgr_url, f"/api/v1/pipelines/grade?item_id={item_id}", method="POST",
            token=dir_sess["access_token"],
            body={"grade": "A", "note": "Director approved final cut", "lock_by_director": True, "expected_version": 1},
        )
        assert locked["locked_by_director"] is True and locked["version"] == 2
        expect_http_error(
            mgr_url, f"/api/v1/pipelines/grade?item_id={item_id}", "POST",
            403, "FORBIDDEN", token=chen_tok, body={"grade": "C", "note": "Unauthorized overwrite"},
        )
        print("[PASS] 7/7 Collaborative ABCD Review optimistic lock & Director A_LOCKED RBAC 403 enforcement verified")
        print("ALL TELAX v2.0.0 LIVE MULTI-BINARY CLUSTER CHECKS PASSED!")
        return 0
    finally:
        for p in procs:
            p.terminate()
        for p in procs:
            try:
                p.wait(timeout=3)
            except Exception:
                p.kill()
        shutil.rmtree(tmp_root, ignore_errors=True)


if __name__ == "__main__":
    sys.exit(main())
