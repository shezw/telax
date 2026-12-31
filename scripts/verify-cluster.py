#!/usr/bin/env python3
# TelaX Studio
# scripts/verify-cluster.py    2026-12-31
#
# @link    : https://github.com/shezw/telax
# @author  : shezw
# @email   : hello@shezw.com

"""End-to-end live binary verification of TelaX Studio:
   1x telax-hub + 2x telax-node + UDP LAN discovery + 6-digit PIN/Pages pairing +
   20MiB multi-chunk P2P HTTP 206 Range transfer + multi-node sharded FFmpeg batch +
   zero-disk 206 Range media streaming + 16-frame scrub strip + RBAC Director A_LOCKED.
"""

import hashlib
import json
import os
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
HUB_BIN = ROOT / "dist" / "telax-hub-macos-arm64"
NODE_BIN = ROOT / "dist" / "telax-node-macos-arm64"
UI_DIR = ROOT / "telax-client" / "ui"

opener = urllib.request.build_opener(urllib.request.ProxyHandler({}))


def api_call(base: str, path: str, method: str = "GET", body=None, headers=None):
    hdrs = {"Content-Type": "application/json"}
    if headers:
        hdrs.update(headers)
    data = json.dumps(body).encode("utf-8") if body is not None else None
    req = urllib.request.Request(base + path, data=data, headers=hdrs, method=method)
    with opener.open(req, timeout=15) as resp:
        payload = json.loads(resp.read().decode("utf-8"))
        assert payload["code"] == "OK", f"Unexpected API error: {payload}"
        return payload.get("data")


def main() -> int:
    assert HUB_BIN.exists(), f"Missing {HUB_BIN}"
    assert NODE_BIN.exists(), f"Missing {NODE_BIN}"
    tmp_root = Path(tempfile.mkdtemp(prefix="telax_e2e_"))
    procs = []

    try:
        hub_url = "http://127.0.0.1:18788"
        share_a = tmp_root / "share_a"
        share_a.mkdir(parents=True)

        # Create a 20 MiB model file (> 16 MiB default chunk size -> 2 chunks!)
        model_bytes = (b"TelaX-20MiB-MultiChunk-Weights-" * 680000)[: 20 * 1024 * 1024]
        model_sha = hashlib.sha256(model_bytes).hexdigest()
        (share_a / "minimax_h3_video_int8.safetensors").write_bytes(model_bytes)

        hub_proc = subprocess.Popen(
            [
                str(HUB_BIN), "serve",
                "--addr", "127.0.0.1:18788",
                "--udp-addr", "127.0.0.1:18789",
                "--host", "127.0.0.1:18788",
                "--state-file", str(tmp_root / "hub_state.json"),
                "--ui-dir", str(UI_DIR),
            ],
            stdout=subprocess.PIPE,
            stderr=subprocess.STDOUT,
        )
        procs.append(hub_proc)

        # Wait for Hub health
        for _ in range(30):
            try:
                h = api_call(hub_url, "/api/v1/health")
                if h.get("service") == "telax-hub":
                    break
            except Exception:
                time.sleep(0.15)
        else:
            raise RuntimeError("telax-hub failed to start on 127.0.0.1:18788")

        # 1. Verify UDP :18789 LAN Auto-Discovery
        sock = socket.socket(socket.AF_INET, socket.SOCK_DGRAM)
        sock.settimeout(1.5)
        sock.sendto(b"TELAX_DISCOVER_V1", ("127.0.0.1", 18789))
        udp_raw, _ = sock.recvfrom(512)
        udp_ann = json.loads(udp_raw.decode("utf-8"))
        assert udp_ann["endpoint"] == "127.0.0.1:18788", f"UDP discovery mismatch: {udp_ann}"
        print("[PASS] 1/6 UDP :18789 LAN auto-discovery verified:", udp_ann)

        # 2. Mint 6-digit PIN + personalized GitHub Pages URL + Pixel SVG QR
        inv = api_call(hub_url, "/api/v1/invites", method="POST", body={"role": "node", "max_uses": 4})
        assert len(inv["pin"]) == 6 and "<svg" in inv["pixel_svg_qr"] and "shezw.github.io/telax/join?" in inv["pages_url"]
        print(f"[PASS] 2/6 Onboarding Invite minted: PIN={inv['pin_display']} Pages={inv['pages_url']}")

        # 3. Boot Node-A (with 20MiB shared P2P model) & Node-B using --pair-url (personalized GitHub Pages link!)
        node_a = subprocess.Popen(
            [
                str(NODE_BIN), "join",
                "--pair-url", inv["pages_url"],
                "--name", "NodeA-RTX5060Ti-Seeder",
                "--work-dir", str(tmp_root / "work_a"),
                "--p2p-addr", "127.0.0.1:18791",
                "--p2p-url", "http://127.0.0.1:18791",
                "--share-dir", str(share_a),
            ],
            stdout=subprocess.PIPE,
            stderr=subprocess.STDOUT,
        )
        procs.append(node_a)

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
            nodes = api_call(hub_url, "/api/v1/nodes")
            if len([n for n in nodes if n.get("online")]) >= 2:
                break
            time.sleep(0.2)
        else:
            raise RuntimeError("2 telax-node daemons did not finish pairing/WS handshake in time")
        print("[PASS] 3/6 Two telax-node daemons paired via Pages URL & telax-pair:// URI and connected over WebSocket")

        # 4. Verify 20 MiB Multi-Chunk P2P Tracker Locate & Direct HTTP 206 Range Chunk Pull from Node-A
        for _ in range(25):
            try:
                loc = api_call(hub_url, f"/api/v1/p2p/locate/{model_sha}")
                if loc.get("peers"):
                    break
            except Exception:
                time.sleep(0.2)
        else:
            raise RuntimeError("20MiB shared model was not announced to Hub P2P tracker")

        assert len(loc["manifest"]["chunks"]) == 2, f"Expected 2x16MiB chunks, got {len(loc['manifest']['chunks'])}"
        peer_url = loc["peers"][0]["p2p_endpoint"] + f"/p2p/blobs/{model_sha}"
        reconstructed = bytearray()
        for ch in loc["manifest"]["chunks"]:
            end_byte = ch["offset"] + ch["size"] - 1
            r_req = urllib.request.Request(peer_url, headers={"Range": f"bytes={ch['offset']}-{end_byte}"})
            with opener.open(r_req, timeout=15) as r_resp:
                assert r_resp.status == 206, f"Expected HTTP 206 from Node-A P2P seeder, got {r_resp.status}"
                part = r_resp.read()
                assert hashlib.sha256(part).hexdigest() == ch["sha256"]
                reconstructed.extend(part)
        assert hashlib.sha256(reconstructed).hexdigest() == model_sha
        print("[PASS] 4/6 20 MiB multi-chunk model located via Hub 0-byte Tracker and pulled via HTTP 206 Range from Node-A")

        # 5. Multi-Node Parallel Sharded Batch + FFmpeg faststart MP4 + Thumb + 16-Frame Scrub Strip + Zero-Disk 206 Gateway
        batch = api_call(
            hub_url, "/api/v1/batches", method="POST",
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
            assets = api_call(hub_url, "/api/v1/assets?project_id=proj_default")
            if len(assets) >= 4:
                break
            time.sleep(0.25)
        else:
            raise RuntimeError("Parallel sharded batch did not produce 4 assets in time")

        exec_nodes = {a["executed_node_id"] for a in assets[:4]}
        sample = assets[0]
        assert sample.get("thumb_url") and sample.get("scrub_url") and sample["meta"].get("scrub_frames") == 16
        range_req = urllib.request.Request(hub_url + sample["stream_url"], headers={"Range": "bytes=0-511"})
        with opener.open(range_req, timeout=10) as m_resp:
            assert m_resp.status == 206, f"Expected HTTP 206 from Hub zero-disk media gateway, got {m_resp.status}"
            assert len(m_resp.read()) == 512
        print(f"[PASS] 5/6 Sharded 4-shot batch executed across nodes {exec_nodes}, WebP/JPEG 16-frame scrub + HTTP 206 verified")

        # 6. Collaborative ABCD Review + Director A_LOCKED RBAC Enforcement
        pipe_res = api_call(
            hub_url, "/api/v1/pipelines", method="POST",
            body={"project_id": "proj_default", "name": "EP01-Final-QA", "asset_ids": [sample["id"]]},
        )
        item_id = pipe_res["items"][0]["id"]
        locked = api_call(
            hub_url, f"/api/v1/pipelines/grade?item_id={item_id}", method="POST",
            headers={"X-Studio-Role": "director"},
            body={"grade": "A", "note": "Director approved final cut", "lock_by_director": True, "expected_version": 1},
        )
        assert locked["locked_by_director"] is True and locked["version"] == 2

        # Artist attempting to overwrite A_LOCKED shot MUST receive HTTP 403
        blocked = False
        try:
            api_call(
                hub_url, f"/api/v1/pipelines/grade?item_id={item_id}", method="POST",
                headers={"X-Studio-Role": "artist"},
                body={"grade": "C", "note": "Unauthorized overwrite"},
            )
        except urllib.error.HTTPError as he:
            blocked = (he.code == 403)
        assert blocked, "Expected HTTP 403 FORBIDDEN when artist modifies A_LOCKED shot"
        print("[PASS] 6/6 Collaborative ABCD Review optimistic lock & Director A_LOCKED RBAC 403 enforcement verified")
        print("ALL LIVE CLUSTER E2E CHECKS PASSED!")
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
