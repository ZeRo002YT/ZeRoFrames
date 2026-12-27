# Software, connectors and 3D libraries

[Back to the engine](../README.md) · [All 18 Codex skills](skills.md) · [Shot guide](stories.md)

## Runtime

| Component | How ZeRoFrames uses it |
| --- | --- |
| [Codex](https://developers.openai.com/codex/) and [project skills](https://developers.openai.com/codex/skills/) | Plan shots and operate the engine from the project folder |
| [Node.js](https://nodejs.org/) and [npm](https://www.npmjs.com/) | Run the CLI, installer, tests and local dashboard |
| [Git](https://git-scm.com/) | Fetch the engine and pinned skill revisions |
| [Blender](https://www.blender.org/download/) and [bpy](https://docs.blender.org/api/current/) | Open scenes, animate cameras, run physics and render each shot |
| [Remotion](https://www.remotion.dev/), [React](https://react.dev/) and [TypeScript](https://www.typescriptlang.org/) | Assemble video, overlays, typography and audio |
| [FFmpeg](https://ffmpeg.org/) and [FFprobe](https://ffmpeg.org/ffprobe.html) | Encode shots, mix sound and inspect exports. The npm setup selects platform binaries |
| [Montserrat](https://fonts.google.com/specimen/Montserrat) via [Fontsource](https://fontsource.org/fonts/montserrat) | Render captions locally |
| [CMU Pronouncing Dictionary](https://github.com/cmusphinx/cmudict) | Derive mouth cues from words |

## Optional apps and plugins

| Source | When to use it |
| --- | --- |
| [Python](https://www.python.org/downloads/), [NumPy](https://numpy.org/) and [faster-whisper](https://github.com/SYSTRAN/faster-whisper) | Generate word times locally from English narration |
| [Three.js](https://threejs.org/), [React Three Fiber](https://r3f.docs.pmnd.rs/) and [postprocessing](https://github.com/pmndrs/postprocessing) | Supporting skills for interactive 3D, materials and shader experiments |
| [Playwright](https://playwright.dev/python/), [yt-dlp](https://github.com/yt-dlp/yt-dlp) and [rea-video](https://github.com/JuneYaooo/rea-video) | Test local pages or analyze authorized video references |
| [VoiceStudio](https://voicestudio.sh/), [Edge TTS](https://github.com/rany2/edge-tts) and [Envato](https://app.envato.com/) | Earlier production workflows for speech, sound effects and licensed media. Import your own cleared audio |

## Optional MCP connections

The renderer launches Blender directly. It runs without any Model Context Protocol server. Only add a connector if you want Codex to control a separate app. Follow the [Codex MCP guide](https://developers.openai.com/codex/mcp/) and the provider's installation steps. Keep credentials local.

- [MifBlender](https://github.com/mifsopo1/MifBlender) is the live Blender connector referenced by the bundled model-matching skill. Use the add-on and server together for work inside a running Blender session.
- [MCP for Blender](https://github.com/ahujasid/mcp-for-blender) is another option for interactive scene editing. Choose one Blender connector and review the actions it can perform.
- [Envato MCP](https://help.elements.envato.com/hc/en-us/articles/64422929040025-Envato-MCP-server) connects a separate Envato account for asset discovery and licensed workflows.

## Where to find 3D assets

| Need | Original sources |
| --- | --- |
| Props, buildings and environments | [Poly Haven models](https://polyhaven.com/models), [BlenderKit](https://www.blenderkit.com/), [Fab](https://www.fab.com/), [Sketchfab](https://sketchfab.com/3d-models), [Blend Swap](https://blendswap.com/), [Free3D](https://free3d.com/) |
| Human figures and clothing | [MakeHuman base meshes](https://github.com/makehumancommunity/makehuman/tree/master/makehuman/data), [skin materials](https://static.makehumancommunity.org/assets/assetpacks/skins02.html), [eyebrows](https://static.makehumancommunity.org/assets/assetpacks/eyebrows01.html), [eyelashes](https://static.makehumancommunity.org/assets/assetpacks/eyelashes01.html), [shirts](https://static.makehumancommunity.org/assets/assetpacks/shirts01.html) |
| Materials and HDR lighting | [ambientCG](https://ambientcg.com/), [Poly Haven textures](https://polyhaven.com/textures), [Poly Haven HDRIs](https://polyhaven.com/hdris) |
| Scientific and aircraft references | [NASA Moon Kit](https://svs.gsfc.nasa.gov/4720/), [FlightGear 777 model source](https://github.com/FGMEMBERS/777/blob/master/Models/777-300ER.ac), [Three.js planetary textures](https://github.com/mrdoob/three.js/tree/dev/examples/textures/planets) |

These are sources to explore, including libraries used in earlier work. No third-party model pack comes with the engine. Check each item's creator, license, attribution and redistribution conditions before use. Keep a copy of the terms with your local project.

Import a model into Blender, set its scale, add a named camera, pack external resources and save a .blend under `library/`. Set the shot's `blend` and `camera` fields, then run `npm run check -- your-story`.
