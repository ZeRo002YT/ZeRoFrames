"""Install optional local skill runtimes with Python 3.11 or 3.12."""
import json
import filecmp
import re
import os
from pathlib import Path
import subprocess
import sys
import shutil
import venv

root = Path(__file__).resolve().parent.parent
os.chdir(root)
if sys.version_info[:2] not in ((3, 11), (3, 12)):
    raise SystemExit("Use Python 3.11 or 3.12 for skill setup.")
os.environ["PYTHONUTF8"] = "1"
for name in ("watch", "webapp-testing", "rea-video"):
    if not (root / ".agents" / "skills" / name / "SKILL.md").is_file():
        raise SystemExit("Run npm run setup before installing the Python tools.")
env = root / ".venv"
if not (env / "pyvenv.cfg").exists():
    venv.create(env, with_pip=True)
bin_dir = env / ("Scripts" if os.name == "nt" else "bin")
python = bin_dir / ("python.exe" if os.name == "nt" else "python")
os.environ["PATH"] = str(bin_dir) + os.pathsep + os.environ["PATH"]

def run(*args):
    subprocess.run([str(python), *args], check=True)

def bundled(exe):
    return Path(subprocess.check_output(
        ["node", "-p", f"require('@{exe}-installer/{exe}').path"], text=True
    ).strip())

def supports_watch(exe):
    if not exe:
        return False
    result = subprocess.run([exe, "-hide_banner", "-h", "filter=scale"],
                            capture_output=True, timeout=20)
    return result.returncode == 0 and b"force_divisible_by" in result.stdout + result.stderr

if not shutil.which("ffprobe"):
    probe = bundled("ffprobe")
    shutil.copy2(probe, bin_dir / probe.name)

# Watch needs a newer scale filter than some of the npm platform builds.
if not supports_watch(shutil.which("ffmpeg")):
    legacy = bundled("ffmpeg")
    target = bin_dir / legacy.name
    if target.is_symlink() or (target.exists() and not filecmp.cmp(target, legacy, shallow=False)):
        raise SystemExit(f"Please update the custom FFmpeg at {target} to support force_divisible_by.")
    run("-m", "pip", "install", "--only-binary=:all:", "imageio-ffmpeg==0.8.2")
    source = Path(subprocess.check_output(
        [str(python), "-c", "import imageio_ffmpeg;print(imageio_ffmpeg.get_ffmpeg_exe())"],
        encoding="utf-8"
    ).strip()).resolve()
    if not source.is_relative_to(env.resolve()) or not supports_watch(source):
        raise SystemExit("Install a current FFmpeg with force_divisible_by support and retry.")
    # Preserve system installations and avoid writing through links.
    import tempfile
    with tempfile.TemporaryDirectory(dir=bin_dir) as scratch:
        replacement = Path(scratch) / target.name
        shutil.copy2(source, replacement)
        replacement.replace(target)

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
run("tools/check-skills.py")
