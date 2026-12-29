"""Single CLI entrypoint for the Oddball Avenue Blender Ricks-kit pipeline (v2.4.1).

Commands:
  python tools/ricks_cli.py export <project> [--pose-sheet]
  python tools/ricks_cli.py proxy  <project> [--frames 0-89]
  python tools/ricks_cli.py render <project> [--frames 0-89] [--samples 8] [--resume]
  python tools/ricks_cli.py mux    <project> --out <mp4> [--frames-dir work/frames] [--audio audio/mix.wav] [--daylight|--night]
  python tools/ricks_cli.py qa     <project> --video <mp4> [--strict]
"""
import argparse
import json
import os
import shutil
import subprocess
import sys
from pathlib import Path

ROOT = Path(__file__).resolve().parent.parent
QA_GATE = ROOT / "tools" / "qa" / "qa_gate.py"


def _find_blender() -> str:
    env_bin = os.environ.get("BLENDER_PATH") or os.environ.get("BLENDER")
    if env_bin and Path(env_bin).is_file():
        return env_bin
    which_bin = shutil.which("blender")
    if which_bin:
        return which_bin
    for candidate in (
        r"C:\Program Files\Blender Foundation\Blender 5.3\blender.exe",
        r"C:\Program Files\Blender Foundation\Blender 5.2\blender.exe",
        "/Applications/Blender.app/Contents/MacOS/Blender",
        "/usr/bin/blender",
    ):
        if Path(candidate).is_file():
            return candidate
    return env_bin or "blender"


def _run(cmd, cwd=None):
    print(">>", " ".join(str(x) for x in cmd))
    res = subprocess.run([str(x) for x in cmd], cwd=str(cwd) if cwd else None)
    if res.returncode != 0:
        sys.exit(res.returncode)


def cmd_export(a):
    proj = Path(a.project).resolve()
    bdir = proj / "blender"
    _run([sys.executable, bdir / "build.py"], cwd=bdir)
    args = ["node", "export.mjs", "data"]
    if a.pose_sheet:
        args.insert(2, "--pose-sheet")
    _run(args, cwd=bdir)


def cmd_proxy(a):
    proj = Path(a.project).resolve()
    bdir = proj / "blender"
    out = proj / "work" / "proxy"
    out.mkdir(parents=True, exist_ok=True)
    _run([
        _find_blender(), "-b", "-P", bdir / "scene.py", "--",
        "--data", bdir / "data", "--out", out,
        "--frames", a.frames, "--engine", "WORKBENCH", "--scale", "0.5",
    ])


def cmd_render(a):
    proj = Path(a.project).resolve()
    bdir = proj / "blender"
    out = proj / "work" / "frames"
    out.mkdir(parents=True, exist_ok=True)
    cmd = [
        _find_blender(), "-b", "-P", bdir / "scene.py", "--",
        "--data", bdir / "data", "--out", out,
        "--frames", a.frames, "--engine", "EEVEE",
        "--scale", str(a.scale), "--samples", str(a.samples),
    ]
    if a.resume:
        cmd.append("--resume")
    _run(cmd)


def cmd_mux(a):
    proj = Path(a.project).resolve()
    fdir = proj / a.frames_dir
    audio = proj / a.audio
    out = Path(a.out)
    if not out.is_absolute():
        out = ROOT / out
    out.parent.mkdir(parents=True, exist_ok=True)
    if a.night:
        vf = (
            "format=gbrp,split[a][b];[b]curves=all='0/0 0.5/0 1/1',gblur=sigma=20[g];"
            "[a][g]blend=all_mode=screen:all_opacity=0.42,"
            "curves=all='0/0.075 0.16/0.17 0.5/0.52 0.88/0.92 1/1',"
            "format=yuv444p,colorbalance=rs=-0.015:gs=-0.005:bs=0.045:rh=0.02:gh=0.01:bh=-0.01,"
            "vignette=angle=0.24,noise=alls=3:allf=t,format=yuv420p,"
            "setparams=color_primaries=bt709:color_trc=bt709:colorspace=bt709:range=tv"
        )
    else:
        vf = (
            "format=gbrp,split[a][b];[b]curves=all='0/0 0.50/0 0.85/0.85 1/1',gblur=sigma=18[g];"
            "[a][g]blend=all_mode=screen:all_opacity=0.42,"
            "curves=all='0/0 0.35/0.38 0.72/0.80 0.84/0.94 1/1',"
            "format=yuv444p,colorbalance=rs=-0.01:gs=0.0:bs=0.02:rh=0.025:gh=0.01:bh=-0.01,"
            "vignette=angle=0.14,noise=alls=2:allf=t,format=yuv420p,"
            "setparams=color_primaries=bt709:color_trc=bt709:colorspace=bt709:range=tv"
        )
    _run([
        "ffmpeg", "-y", "-framerate", str(a.fps), "-start_number", "0",
        "-i", str(fdir / "f%04d.jpg"), "-i", str(audio),
        "-vf", vf,
        "-c:v", "libx264", "-preset", "slow", "-crf", "18",
        "-pix_fmt", "yuv420p",
        "-colorspace", "bt709", "-color_primaries", "bt709", "-color_trc", "bt709", "-color_range", "tv",
        "-c:a", "aac", "-b:a", "192k", "-ar", "48000", "-ac", "2",
        "-shortest", "-movflags", "+faststart", str(out),
    ])


def cmd_qa(a):
    proj = Path(a.project).resolve()
    cmd = [sys.executable, QA_GATE, "--video", a.video, "--out", proj / "work" / "qa_report.json", "--fps", str(a.fps)]
    script_p = proj / "script.txt"
    if not script_p.is_file():
        alt = proj / "work" / "script_check.txt"
        if alt.is_file():
            cmd += ["--script", str(alt)]
    else:
        cmd += ["--script", str(script_p)]
    sheet_p = proj / "work" / "qa_contact_sheet.png"
    sheet_p.parent.mkdir(parents=True, exist_ok=True)
    cmd += ["--sheet", str(sheet_p)]

    # Infer twist timestamp (H4) from render.json or shots.json when available
    twist_sec = a.twist_sec
    if twist_sec is None:
        rm_p = proj / "render.json"
        if rm_p.is_file():
            try:
                rm = json.loads(rm_p.read_text(encoding="utf-8"))
                if isinstance(rm.get("twist_sec"), (int, float)):
                    twist_sec = float(rm["twist_sec"])
            except Exception:
                pass
    if twist_sec is None:
        sh_p = proj / "shots.json"
        if sh_p.is_file():
            try:
                sh = json.loads(sh_p.read_text(encoding="utf-8"))
                for s in sh.get("shots") or []:
                    if isinstance(s, dict) and "twist" in str(s.get("id", "")).lower():
                        if isinstance(s.get("start"), (int, float)):
                            twist_sec = float(s["start"])
                            break
            except Exception:
                pass
    if twist_sec is not None:
        cmd += ["--twist-sec", str(twist_sec)]

    for flag, fname in (
        ("--words", "work/words.json"),
        ("--captions", "work/captions.ass"),
        ("--shots", "shots.json"),
        ("--render-meta", "render.json"),
        ("--assets", "assets.json"),
        ("--sources", "sources.json"),
        ("--frames-json", "blender/data/frames.json"),
        ("--cache-manifest", "blender/data/cache_manifest.json"),
        ("--cam-log", "blender/data/cam_log.json"),
    ):
        p = proj / fname
        if p.is_file():
            cmd += [flag, str(p)]
    if a.strict:
        cmd.append("--strict")
    _run(cmd)


def main():
    ap = argparse.ArgumentParser(description="Oddball Avenue Blender Ricks-kit CLI (v2.4.1)")
    sub = ap.add_subparsers(dest="cmd", required=True)

    p = sub.add_parser("export")
    p.add_argument("project")
    p.add_argument("--pose-sheet", action="store_true")
    p.set_defaults(fn=cmd_export)

    p = sub.add_parser("proxy")
    p.add_argument("project")
    p.add_argument("--frames", default="0-89")
    p.set_defaults(fn=cmd_proxy)

    p = sub.add_parser("render")
    p.add_argument("project")
    p.add_argument("--frames", default="0-89")
    p.add_argument("--scale", type=float, default=1.0)
    p.add_argument("--samples", type=int, default=8)
    p.add_argument("--resume", action="store_true")
    p.set_defaults(fn=cmd_render)

    p = sub.add_parser("mux")
    p.add_argument("project")
    p.add_argument("--out", required=True)
    p.add_argument("--frames-dir", default="work/frames")
    p.add_argument("--audio", default="audio/mix.wav")
    p.add_argument("--fps", type=int, default=30)
    p.add_argument("--night", action="store_true")
    p.set_defaults(fn=cmd_mux)

    p = sub.add_parser("qa")
    p.add_argument("project")
    p.add_argument("--video", required=True)
    p.add_argument("--fps", type=int, default=30)
    p.add_argument("--twist-sec", type=float, default=None)
    p.add_argument("--strict", action="store_true")
    p.set_defaults(fn=cmd_qa)

    args = ap.parse_args()
    args.fn(args)


if __name__ == "__main__":
    main()
