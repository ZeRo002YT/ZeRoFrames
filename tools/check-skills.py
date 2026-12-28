"""Offline smoke tests for the optional runtimes. Use only generated inputs."""
import json
import os
from pathlib import Path
import subprocess
import sys
import tempfile

root = Path(__file__).resolve().parent.parent
os.chdir(root)
os.environ["PATH"] = str(Path(sys.executable).parent) + os.pathsep + os.environ["PATH"]
os.environ["PYTHONUTF8"] = "1"
skills = root / ".agents" / "skills"
sys.path.insert(0, str(skills / "watch" / "scripts"))

from frames import extract_at_timestamps
from faster_whisper import WhisperModel
from rapidocr_onnxruntime import RapidOCR
from playwright.sync_api import sync_playwright


def run(*cmd):
    return subprocess.check_output(cmd, encoding="utf-8", timeout=90)


run(sys.executable, "-m", "yt_dlp", "--version")
run(sys.executable, skills / "webapp-testing/scripts/with_server.py", "--help")
print("Speech recognition, OCR and yt-dlp imports passed")
with tempfile.TemporaryDirectory(prefix="zeroframes check ") as folder:
    work = Path(folder)
    video = work / "test.mp4"
    run("ffmpeg", "-v", "error", "-f", "lavfi", "-i",
        "color=c=gold:s=160x240:r=30:d=1", "-c:v", "libx264", str(video))
    info = json.loads(run(sys.executable, "-m", "rea_video", "probe", video))
    if (info["width"], info["height"]) != (160, 240):
        raise RuntimeError("rea-video returned unexpected dimensions")
    frames, _ = extract_at_timestamps(str(video), work, [0.25], resolution=160)
    if len(frames) != 1 or not (work / "cue_0000.jpg").stat().st_size:
        raise RuntimeError("Watch could not extract a frame")
    print("rea-video probe and Watch frame extraction passed")

    with sync_playwright() as playwright:
        browser = playwright.chromium.launch()
        try:
            page = browser.new_page(offline=True)
            page.goto((work / "cue_0000.jpg").as_uri())
            if not page.locator("img").evaluate("image => image.naturalWidth"):
                raise RuntimeError("Chromium could not display the extracted frame")
        finally:
            browser.close()
    print("Playwright and Chromium passed")
