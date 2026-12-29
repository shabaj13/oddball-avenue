#!/usr/bin/env python3
"""
ENGINE v4 audio mastering helper:
Applies broadcast voice clarity EQ + gentle leveling + stereo -14 LUFS loudness mastering.
Usage:
  python audio_master.py <raw_video.mp4> <out_master.mp4>
"""
import sys
import subprocess


def master_av(raw_mp4: str, out_mp4: str) -> None:
    af = (
        "highpass=f=80,"
        "equalizer=f=190:t=q:w=1.1:g=1.4,"
        "equalizer=f=3100:t=q:w=1.2:g=2.4,"
        "acompressor=threshold=-17dB:ratio=2.4:attack=6:release=85:makeup=1.5,"
        "loudnorm=I=-14.0:TP=-1.5:LRA=7"
    )
    vf = "scale=out_color_matrix=bt709:out_range=tv,format=yuv420p"
    cmd = [
        "ffmpeg", "-y", "-i", raw_mp4,
        "-vf", vf,
        "-c:v", "libx264", "-preset", "medium", "-crf", "17",
        "-pix_fmt", "yuv420p",
        "-colorspace", "bt709", "-color_primaries", "bt709", "-color_trc", "bt709", "-color_range", "tv",
        "-af", af,
        "-c:a", "aac", "-b:a", "192k",
        "-movflags", "+faststart",
        out_mp4,
    ]
    subprocess.run(cmd, check=True)


if __name__ == "__main__":
    if len(sys.argv) < 3:
        raise SystemExit("Usage: python audio_master.py <raw.mp4> <out.mp4>")
    master_av(sys.argv[1], sys.argv[2])
