# Codex skills

Open the directory containing AGENTS.md. Keep hidden directories when copying the project. Use `npm run skills` to populate missing skills from the Git revisions in skills-lock.json. It preserves existing folders and checks skill names and descriptions. Restart Codex to refresh discovery if necessary. A copied checkout still needs native binaries for its own operating system. Run setup there and avoid copying node_modules or .venv.

| Skill | Runtime and source |
| --- | --- |
| blender-reference-match | Included. Blender and Node.js for the landmark comparison helper |
| shot-director | Included with its MIT declaration and credits to Adrian Punk. Text guidance for planning and review |
| threejs-animation, threejs-asset-pipeline, threejs-fundamentals, threejs-geometry, threejs-interaction, threejs-lighting, threejs-loaders, threejs-materials, threejs-performance, threejs-postprocessing, threejs-react-three-fiber, threejs-shaders, threejs-textures | [CloudAI-X](https://github.com/CloudAI-X/threejs-skills). Reference skills. Browser examples may require WebGL or WebGPU |
| rea-video | [JuneYaooo](https://github.com/JuneYaooo/rea-video). Python CLI, OCR and FFmpeg |
| watch | [bradautomates](https://github.com/bradautomates/claude-video). Local frames, yt-dlp and optional transcription or cloud analysis |
| webapp-testing | [Anthropic](https://github.com/anthropics/skills/tree/main/skills/webapp-testing). Python Playwright and Chromium |

## Optional runtimes

Install Python 3.11 or 3.12. After npm setup run the following from the root.

```sh
python tools/setup-skills.py
```

Use `py -3.12` on Windows or `python3` on macOS/Linux when needed. This creates .venv, installs speech recognition and the three Python skill runtimes, downloads Chromium and checks their CLIs. Linux may require additional Playwright system libraries. Activate with `.venv\\Scripts\\Activate.ps1` in PowerShell or `source .venv/bin/activate` in a POSIX shell. Use that environment for Codex shell commands. For speech alone use `python -m pip install -r requirements.txt` inside an active virtual environment.

Choose local analysis for private videos. Watch may upload media when configured with a Gemini key. Review each upstream SKILL.md before use. External services, model downloads, credentials, subscription licenses and app connectors are separate from repository skills. No personal accounts or API keys are bundled.
