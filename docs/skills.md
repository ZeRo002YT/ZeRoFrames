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

## Original skill directories

[blender-reference-match](../.agents/skills/blender-reference-match/SKILL.md) is maintained in this repository. [Shot Director](https://github.com/AustinZ21/cinematic-skills/tree/main/skills/shot-director) is adapted from AustinZ21’s MIT project. The bundled copy retains its [license](../.agents/skills/shot-director/LICENSE).

- [rea-video](https://github.com/JuneYaooo/rea-video/tree/f3069512874086cb3f98d94c87a9e64300a61396/skills/rea-video)
- [threejs-animation](https://github.com/CloudAI-X/threejs-skills/tree/0e181866f095b5f06d005133876e926515390d95/skills/threejs-animation)
- [threejs-asset-pipeline](https://github.com/CloudAI-X/threejs-skills/tree/0e181866f095b5f06d005133876e926515390d95/skills/threejs-asset-pipeline)
- [threejs-fundamentals](https://github.com/CloudAI-X/threejs-skills/tree/0e181866f095b5f06d005133876e926515390d95/skills/threejs-fundamentals)
- [threejs-geometry](https://github.com/CloudAI-X/threejs-skills/tree/0e181866f095b5f06d005133876e926515390d95/skills/threejs-geometry)
- [threejs-interaction](https://github.com/CloudAI-X/threejs-skills/tree/0e181866f095b5f06d005133876e926515390d95/skills/threejs-interaction)
- [threejs-lighting](https://github.com/CloudAI-X/threejs-skills/tree/0e181866f095b5f06d005133876e926515390d95/skills/threejs-lighting)
- [threejs-loaders](https://github.com/CloudAI-X/threejs-skills/tree/0e181866f095b5f06d005133876e926515390d95/skills/threejs-loaders)
- [threejs-materials](https://github.com/CloudAI-X/threejs-skills/tree/0e181866f095b5f06d005133876e926515390d95/skills/threejs-materials)
- [threejs-performance](https://github.com/CloudAI-X/threejs-skills/tree/0e181866f095b5f06d005133876e926515390d95/skills/threejs-performance)
- [threejs-postprocessing](https://github.com/CloudAI-X/threejs-skills/tree/0e181866f095b5f06d005133876e926515390d95/skills/threejs-postprocessing)
- [threejs-react-three-fiber](https://github.com/CloudAI-X/threejs-skills/tree/0e181866f095b5f06d005133876e926515390d95/skills/threejs-react-three-fiber)
- [threejs-shaders](https://github.com/CloudAI-X/threejs-skills/tree/0e181866f095b5f06d005133876e926515390d95/skills/threejs-shaders)
- [threejs-textures](https://github.com/CloudAI-X/threejs-skills/tree/0e181866f095b5f06d005133876e926515390d95/skills/threejs-textures)
- [watch](https://github.com/bradautomates/claude-video/tree/03ceb42f7fa2c4439aca01752118044baabffb8f/skills/watch)
- [webapp-testing](https://github.com/anthropics/skills/tree/c82f95bc9d46711013adb11f692bcd915f559ce0/skills/webapp-testing)

## Local tools included in setup

Open the extracted folder in Codex and say **setup the engine**. The default `npm run setup` includes the Python tools. It selects an existing project environment or looks for Python 3.12 or 3.11. Use `npm run setup:core` for the renderer alone. To add or retry just the Python tools after core setup, run this from the project root.

```sh
npm run setup:python
```

Setup creates `.venv`, installs speech recognition and the three Python skill runtimes, downloads Chromium and checks their CLIs. Linux may need the matching Python venv package and Playwright system libraries. The engine detects the environment automatically. For manual Python commands activate it with `.venv\Scripts\Activate.ps1` in PowerShell or `source .venv/bin/activate` in a POSIX shell. See [Connect your creative tools](connections.md) for optional accounts and MCP servers.

Setup also makes a one-second test clip locally, probes it with rea-video, extracts a frame with Watch and opens it in Chromium through Playwright. It checks imports for OCR and speech recognition without downloading speech models. To repeat those checks after activating the environment, run `python tools/check-skills.py`. No personal footage or cloud credentials are needed.

Watch requires the FFmpeg scale filter option `force_divisible_by`. When system FFmpeg is missing or too old, setup installs a compatible [imageio-ffmpeg](https://pypi.org/project/imageio-ffmpeg/) binary inside the project environment. It leaves the system installation untouched. On platforms without a compatible wheel, install a current FFmpeg before running setup.

Choose local analysis for private videos. Watch may upload media when configured with a Gemini key. Review each upstream SKILL.md before use. External services, model downloads, credentials, subscription licenses and app connectors are separate from repository skills. No personal accounts or API keys are bundled.
