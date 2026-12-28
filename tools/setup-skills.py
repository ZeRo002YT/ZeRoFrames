"""Install optional local skill runtimes with Python 3.11 or 3.12."""
import json
import re
import os
from pathlib import Path
import subprocess
import sys
import shutil
import venv

root = Path(__file__).resolve().parent.parent
os.chdir(root)
env = root / ".venv"
if not (env / "pyvenv.cfg").exists():
    venv.create(env, with_pip=True)
bin_dir = env / ("Scripts" if os.name == "nt" else "bin")
python = bin_dir / ("python.exe" if os.name == "nt" else "python")
os.environ["PATH"] = str(bin_dir) + os.pathsep + os.environ["PATH"]

for exe in ("ffmpeg", "ffprobe"):
    if not shutil.which(exe):
        source = subprocess.check_output(
            ["node", "-p", f"require('@{exe}-installer/{exe}').path"], text=True
        ).strip()
        shutil.copy2(source, bin_dir / Path(source).name)

def run(*args):
    subprocess.run([str(python), *args], check=True)

revision = json.loads(Path("skills-lock.json").read_text())["skills"]["rea-video"]["commit"]
if not re.fullmatch("[0-9a-f]{40}", revision):
    raise ValueError("Expected pinned skill revision")
run("-m", "pip", "install", "-r", "requirements.txt", "playwright", "yt-dlp",
    "rea-video[ocr] @ git+https://github.com/JuneYaooo/rea-video.git@" + revision)
run("-m", "playwright", "install", "chromium")
run("-m", "pip", "check")
run("-m", "rea_video", "--help")
run(".agents/skills/webapp-testing/scripts/with_server.py", "--help")
run(".agents/skills/watch/scripts/setup.py", "--json")
