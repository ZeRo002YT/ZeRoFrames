![ZeRoFrames 3D Video Engine](assets/banner.png)

# ZeRoFrames

[![Tests](https://github.com/ZeRo002YT/ZeRoFrames/actions/workflows/test.yml/badge.svg)](https://github.com/ZeRo002YT/ZeRoFrames/actions/workflows/test.yml)
[![Release](https://img.shields.io/github/v/release/ZeRo002YT/ZeRoFrames)](https://github.com/ZeRo002YT/ZeRoFrames/releases)
[![MIT](https://img.shields.io/badge/license-MIT-68f9c8)](LICENSE)
![Blender](https://img.shields.io/badge/Blender-5-orange)
![TypeScript](https://img.shields.io/badge/TypeScript-React-3178c6)

Turn a timed JSON story and your Blender scenes into a vertical video. Blender animates the shots, FFmpeg mixes audio and Remotion assembles the edit with captions. Run the pipeline from a terminal or a Codex project.

[First render](#first-render) · [Live dashboard](#live-render-dashboard) · [Tools and 3D models](docs/resources.md) · [18 Codex skills](docs/skills.md)

## Made with ZeRoFrames

<a href="https://www.youtube.com/shorts/MLga68-hC9A"><img src="assets/shrimp.gif" width="275" align="right" alt="Pistol shrimp and a close look at its snapping claw"></a>

### The Shrimp That Shoots an 8,500°F Bubble

How does a shrimp turn a snap of its claw into a shockwave? This short moves from the seabed into a close-up of the claw, then slows down the formation and collapse of the bubble.

The silent loop is an eight-second excerpt from the finished production. Watch the full Short with sound or explore more videos rendered for the channel.

**[Play the full Short ↗](https://www.youtube.com/shorts/MLga68-hC9A)**

**[More renders on @notzeroframes ↗](https://youtube.com/@notzeroframes?si=6vfYH__HRq4r4GDX)**

The showcase footage is separate from the MIT-licensed engine. The installation test generates its own scene.

<br clear="right">

## First render

Install [Node.js 24 LTS](https://nodejs.org/), [Git](https://git-scm.com/) and [Blender](https://www.blender.org/download/) with a working graphics driver. Development used Blender 5.2 on Windows. From a fresh terminal run

```sh
git clone https://github.com/ZeRo002YT/ZeRoFrames.git
cd ZeRoFrames
npm run setup
npm run demo
```

For a ZIP download, extract it with hidden folders intact and start at `npm run setup` in the extracted root. On Windows use `npm.cmd` if PowerShell blocks npm scripts.

Setup installs locked npm dependencies, fetches 16 pinned skills from GitHub and runs the engine checks. For the engine alone run `npm ci` and `npm run doctor`. The first render downloads a headless browser. The demo generates its own scene and test tone. [Preview the generated test](assets/demo.gif). Find the 36-frame MP4 and QA report in `out/`. No account, voice model or private assets are needed for the demo.

<br clear="right">

## Engine features

- **Direct the camera.** Animate orbits, whip moves, focus targets, speed ramps, motion blur and rigid bodies in Blender.
- **Review the staging.** Track rendering on the [local dashboard](#live-render-dashboard) and review projected subject bounds in `public/productions/<job>/staging.json`.
- **Mix the soundtrack.** Add your own narration, ambience, timed effects and music with automatic ducking. Supply word timings or opt into local speech recognition.
- **Export at 30 fps.** Preview at 540 × 960 with Eevee or render at 1080 × 1920 with Cycles. Finals try OptiX and fall back to CPU. QA checks frame count, dimensions, audio levels and decoding.

## Live render dashboard

![ZeRoFrames dashboard showing a completed render, the last Blender frame and job history](assets/monitor.png)

The preview and final commands start a local web dashboard automatically. To open it independently, run **`npm run monitor`** and follow the URL printed in the terminal. The default is [http://127.0.0.1:4317/](http://127.0.0.1:4317/). If another workspace is using that port, check the printed URL for the next available port.

Every second the dashboard updates the active stage, frame count, percentage, elapsed time and estimated time remaining. Blender provides saved frames. During Remotion assembly the monitor retains the last Blender image while encoding progress advances. Turn off **Follow latest** to inspect earlier jobs, check for stalls and find the corresponding log. The dashboard only listens on this computer.

## Make a story

```sh
npm run story -- orbit "Follow the ball as it falls"
```

Choose A for cinematic, B for illustrated comedy or Z for a realistic demonstration. This creates a shot template. Supply the scene, camera, action and audio before rendering. See [the story guide](docs/stories.md) and the [working example](stories/bounce-test.json).

```sh
npm run check -- orbit
npm run preview -- orbit
npm run final -- orbit
```

Use `npm run assets` to catalog local media and `npm run qa -- out/your-file.mp4` to inspect an export. Copy `.env.example` to `.env` if Blender, Python, FFmpeg or FFprobe need explicit executable paths. Environment variables take precedence.

## Software and asset sources

| Workflow | Original links |
| --- | --- |
| Render and edit | [Blender](https://www.blender.org/), [Remotion](https://www.remotion.dev/), [FFmpeg](https://ffmpeg.org/), [React](https://react.dev/) |
| Optional AI tools | [Codex](https://developers.openai.com/codex/), [MifBlender](https://github.com/mifsopo1/MifBlender), [Envato MCP](https://help.elements.envato.com/hc/en-us/articles/64422929040025-Envato-MCP-server), [VoiceStudio](https://voicestudio.sh/) |
| 3D models and materials | [Poly Haven](https://polyhaven.com/), [BlenderKit](https://www.blenderkit.com/), [Sketchfab](https://sketchfab.com/3d-models), [Fab](https://www.fab.com/), [MakeHuman](https://github.com/makehumancommunity/makehuman), [ambientCG](https://ambientcg.com/) |

See the [full software, MCP and 3D resource directory](docs/resources.md) for setup links, additional model libraries and licensing notes. The core demo runs without MCP connections.

## Codex and skills

Open the repository root in Codex. After setup, reopen the project if needed and check the skills menu. Try asking Codex to use `$shot-director` to plan a three-shot sequence. [Skill setup](docs/skills.md) covers all 18 skills, optional Python tools, cloud permissions and troubleshooting.

| Path | Purpose |
| --- | --- |
| `src/` | React and TypeScript composition and subtitles |
| `tools/` | Node CLI, Blender Python, FFmpeg mixing, QA and dashboard |
| `stories/` | Timed shot plans |
| `assets/`, `library/`, `public/` | Documentation graphics and local production inputs or intermediates |
| `.agents/skills/` | Project instructions and skill helpers |
| `tests/`, `.github/workflows/` | Automated checks |

## Credits and licensing

Created by [ZeRo002YT](https://github.com/ZeRo002YT). Built with Blender, Remotion, React, FFmpeg, Montserrat, the CMU Pronouncing Dictionary and optional faster-whisper. See [skill credits](docs/skills.md).

Original engine code is [MIT licensed](LICENSE). Third-party software, skills and media retain their own terms. Review [Remotion licensing](https://www.remotion.dev/docs/license) for your use case. Supply media you have permission to use.

[Changes](CHANGELOG.md) · [Contributing](CONTRIBUTING.md) · [Security](SECURITY.md)
