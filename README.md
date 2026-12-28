![Zero Engine by ZeRoFrames • Codex, Blender and Remotion • 18 skills • 1080 × 1920 • 30 fps](assets/banner.png)

# ZeRoFrames

[![Visit official website](https://img.shields.io/badge/Visit_official_website-FFBA39?style=for-the-badge&logo=githubpages&logoColor=17130E)](https://zero002yt.github.io/ZeRoFrames/)

[![Tests](https://github.com/ZeRo002YT/ZeRoFrames/actions/workflows/test.yml/badge.svg)](https://github.com/ZeRo002YT/ZeRoFrames/actions/workflows/test.yml)
[![Release](https://img.shields.io/github/v/release/ZeRo002YT/ZeRoFrames?color=ff9629)](https://github.com/ZeRo002YT/ZeRoFrames/releases)
[![MIT](https://img.shields.io/badge/license-MIT-ffd34e)](LICENSE)
![Blender](https://img.shields.io/badge/Blender-5-ff862c)
![TypeScript](https://img.shields.io/badge/TypeScript-React-ffbe35)

**Direct a 3D short in Codex, from the first line of dialogue to the final frame.** ZeRoFrames gives Codex 18 project skills and a local production pipeline. Blender builds the shot, Remotion cuts it together and FFmpeg mixes the sound.

**New here?** [Download the ZIP](https://github.com/ZeRo002YT/ZeRoFrames/archive/refs/heads/main.zip), extract it and open the project folder in Codex. Say **`setup the engine`** to install the tools and render a test clip.

[Text safe area](#text-safe-area) · [Live dashboard](#live-render-dashboard) · [Engine features](#engine-features) · [Example prompt](#try-this-prompt-in-codex) · [2D to 3D](#from-2d-art-to-a-3d-character) · [Get started](#first-render) · [Make a story](#make-a-story) · [3D resources](docs/resources.md)

## Text safe area

**Keep your punchline above the description and away from the like button.** ZeRoFrames automatically keeps titles, shot labels, diagram text and subtitles inside a shared safe area for **YouTube Shorts, Instagram Reels and TikTok**. No setup is required.

![A rendered title, gravity label and caption inside a gold outline, with simulated app buttons to the right and the description below](assets/text-safe-area.png)

The renderer reserves **15% at the top, 22% on the right, 35% at the bottom and 10% on the left**. It moves edge labels inward, wraps or shrinks long text and leaves room for animated captions. If a line still cannot fit at the minimum size, the render stops and asks for shorter text.

These are conservative ZeRoFrames margins. App controls vary by device, caption length and viewing mode. Check the platform preview before posting. Text already baked into Blender footage or images needs to be positioned in the original scene. [See placement details](docs/stories.md).

## Live render dashboard

![ZeRoFrames dashboard showing a completed render, the last Blender frame and job history](assets/monitor.png)

The preview and final commands start a local web dashboard automatically. To open it independently, run **`npm run monitor`** and follow the URL printed in the terminal. The default is [http://127.0.0.1:4317/](http://127.0.0.1:4317/). If another workspace is using that port, check the printed URL for the next available port.

Every second the dashboard updates the active stage, frame count, percentage, elapsed time and estimated time remaining. Blender provides saved frames. During Remotion assembly the monitor retains the last Blender image while encoding progress advances. Turn off **Follow latest** to inspect earlier jobs, check for stalls and find the corresponding log. The dashboard only listens on this computer.

## Engine features

### Build a world around your lead

**From character sheet to editable 3D model.** Give Codex a sketch, several reference views or a starting mesh. The [Blender Reference Match skill](.agents/skills/blender-reference-match/SKILL.md) guides proportion checks, close-ups and turnarounds. Its landmark calculator measures how far corresponding points drift between reference and render. Ask for approval views before rigging and call out any angles the artist never supplied.

**Realistic environments and materials.** Codex can write Blender Python to generate geometry, place lights, shape volumetric clouds and build sets. Connect [MifBlender](https://github.com/mifsopo1/MifBlender) to work inside a running Blender session. The renderer supports base color, roughness, normal and height maps. Cycles handles reflections, light transport and shadows for final shots.

**Cast your own main character.** Start with a rigged Blender character or build one from approved art. Keep the same model, materials and voice across every scene. For a flat presenter or reaction, the overlay system can place your own transparent PNG over the 3D footage. [Walk through the character setup](docs/stories.md).

### Direct the action one beat at a time

- **Plan the shot.** The [Shot Director skill](.agents/skills/shot-director/SKILL.md) breaks a sentence into framing, lens choice, screen direction, camera movement and a cut point.
- **Animate the performance.** Pose and keyframe the rig in Blender. Use timed events for object transforms, rigid bodies for gravity and collisions, and speed ramps for slow motion. The engine samples Blender time separately from the narration clock so a slow-motion reveal can land on a specific word.
- **Move the camera.** Orbit a subject, whip toward a reveal or curve through a waypoint while tracking a moving target. Dial motion blur in per shot.
- **Cut the sequence.** Remotion plays the rendered shots in order, adding captions, highlighted words, labels, diagrams and optional character overlays. Time captions by line or use word-level speech timings.

### Control speed and motion blur

**Slow motion** stretches the moment of impact. **Fast motion** compresses a long approach. **Speed ramps** connect the two smoothly. Add **motion blur** for a fast pan or a swinging prop, then reduce it when you want a crisp freeze-like moment.

For a three-second shot, try this direction in Codex.

> Start at normal speed. Slow to quarter speed at one second so we see the catch. Accelerate to double speed at two seconds, then ease back to normal by 2.8 seconds. Use subtle motion blur and keep the dialogue on time.

The shot settings for that request are `"speed": [[0,1],[1,0.25],[2,2],[2.8,1]]` and `"blur": 0.25`. Each pair gives the second within the shot and the playback rate. Blur ranges from 0 to 1 per shot. For different blur settings, split the action into shots.

### Give each character a voice

Use [VoiceStudio](https://voicestudio.sh/) to design a narrator or clone a voice you own or have permission to use. In VoiceStudio, select a compatible model such as OmniVoice, import a clean reference with its transcript, audition a short line and save the chosen voice. Generate each character’s dialogue separately so you can direct pauses, laughs and emphasis. Check the selected model’s license before commercial use.

Export the approved takes as audio files. Assemble the spoken lines into one timed dialogue track for `voice`. Add reactions and effects at exact shot times. The engine mixes ambience and music, lowers the music under speech and checks peak levels. Local **faster-whisper** can extract word times. Phoneme-based mouth cues give animators timing for a character rig. Voice generation runs in VoiceStudio, and facial animation still needs a prepared rig.

### One script, three directions

| Style | Direction | The same plane-window shot |
| --- | --- | --- |
| **A · Cinematic education** | Clear physical demonstrations, measured camera moves and restrained graphics | Follow the route across the globe, then hold on the two local clocks. |
| **B · Illustrated 3D comedy** | Bold shapes, exaggerated poses, expressive timing and a prominent title | The passenger cheers, checks the time and freezes mid-celebration. |
| **Z · Cinematic realism** | Believable sets, detailed materials, natural acting and selective stylized reactions | Track over the wing through fireworks and push into the cabin toward a glowing phone. |

Codex uses the style to plan the art and acting. At render time, the selected letter chooses the matching shot `variants` for scenes, cameras, materials, movement and events. Shared shots keep their existing settings. The script and output timing stay fixed. Prepare the alternate scenes or settings before switching styles.

### Check the cut before you commit to a final

- **Fast previews, full-resolution finals.** Preview at 540 × 960 with Eevee. Render natively at 1080 × 1920 and 30 fps with Cycles, adaptive sampling, denoising and OptiX where available. CPU fallback handles other systems.
- **Staging review.** Look for out-of-frame subjects, overlapping bounds and caption conflicts in `out/jobs/<job>/staging.json`.
- **Export checks.** Review frame counts, dimensions, audio levels, decoding errors and warnings for black, frozen or silent sections. Every render gets a timestamped output and a QA report.

## Try this prompt in Codex

Open ZeRoFrames in Codex and paste this into a new chat. The [complete production brief](examples/new-year-flight.txt) is already in the project.

> Make a 65-second vertical video called **The Flight That Could Celebrate New Year's Twice**. Read `examples/new-year-flight.txt` and follow Style Z. Open with a Boeing 777-300ER above tropical fireworks and illuminated clouds. Push through a passenger window toward Ethan’s phone. Start with “Imagine…” and end with “And still being late.”
>
> Use the 2027-to-2026 scene as a hypothetical hook, then explain the actual UA200 flight. Check the sources, map the cast, narration, locations and sound cues to a shot timeline, and flag anything I need to supply. Show me three opening concepts for approval before full production.

**The first six seconds** in the supplied brief give Codex both the words and the camera direction.

> “Imagine celebrating twenty twenty-seven…”
>
> “Getting on a plane…”
>
> “And landing back in twenty twenty-six.”

The full example describes a particular production. Its voice references, character artwork and sound library are separate. Ask Codex to propose replacements for anything missing. [New to Codex? Start here.](#first-render)

## Made with ZeRoFrames

<a href="https://www.youtube.com/shorts/MLga68-hC9A"><img src="assets/shrimp.gif" width="275" align="right" alt="Pistol shrimp and a close look at its snapping claw"></a>

### The Shrimp That Shoots an 8,500°F Bubble

How does a shrimp turn a snap of its claw into a shockwave? This short moves from the seabed into a close-up of the claw, then slows down the formation and collapse of the bubble.

The silent loop is an eight-second excerpt from the finished production. Watch the full Short with sound or explore more videos rendered for the channel.

**[Play the full Short ↗](https://www.youtube.com/shorts/MLga68-hC9A)**

**[More renders on @notzeroframes ↗](https://youtube.com/@notzeroframes?si=6vfYH__HRq4r4GDX)**

The showcase footage is separate from the MIT-licensed engine. The installation test generates its own scene.

<br clear="right">

## From 2D art to a 3D character

Attach your character sheet to the **same Codex prompt as your story**. Ask Codex to generate and texture the lead in Blender, then show you the model before rigging.

<table class="character-pair">
<tr>
<th width="62%" align="center">2D reference</th>
<th width="38%" align="center">3D generated &amp; textured</th>
</tr>
<tr>
<td width="62%"><a href="assets/deadpan-turnaround.png"><img width="100%" src="assets/deadpan-turnaround.png" alt="2D reference sheet with front, back, side, three-quarter and face views"></a></td>
<td width="38%"><a href="assets/deadpan-model.png"><img width="100%" src="assets/deadpan-model.png" alt="Generated and textured 3D character in Blender, shown in close-up and full length"></a></td>
</tr>
</table>

**Example story prompt**

> Make a 15-second comedy about a runner who wins a race without changing his expression. Use the attached 2D sheet to model and texture him in Blender. Match the split eyebrow, half-closed eyes, ribbed tank top and knotted drawstring. Show me the face and full body for approval before rigging and animating the finish.

**How close is the match?** Our goal is 99% visual likeness. These stills show the visual comparison. A measured score would require matching camera angles and annotated landmarks.

**From model to motion.** After approving the likeness, rig the body and face in Blender. Test a slow head turn, a blink and a raised eyebrow, then animate a walk to check shoulder movement, clothing and foot contact. Review the poses against the turnaround to see whether the character stays recognizable in motion.

[Build your own lead character](docs/stories.md) · [Explore the reference-matching skill](.agents/skills/blender-reference-match/SKILL.md)

## First render

### 1. Open the engine in Codex

Start with [Codex](https://developers.openai.com/codex/), an internet connection and a working graphics driver. Codex will check your machine for the remaining tools.

**Starting from a ZIP?** Extract the entire ZIP, including hidden folders. In Codex, open the folder containing `AGENTS.md`, `package.json` and `.agents/`. Start a new local chat in that project. If you see another ZeRoFrames folder inside the one you opened, go one level deeper.

**Starting from GitHub?** With repository access, run the commands below in a terminal, then open the resulting ZeRoFrames folder in Codex.

```sh
git clone https://github.com/ZeRo002YT/ZeRoFrames.git
cd ZeRoFrames
```

### 2. Ask Codex to set it up

Type this in the project chat.

```text
setup the engine
```

Codex checks for missing software, installs the project dependencies and sets up the Python tools for transcription, video analysis and browser testing. It verifies all 18 skill folders, runs the tests and renders a short demo. Review any installation or administrator prompts. The first run downloads browser binaries and may take several minutes.

Codex then walks you through [plugin and MCP connections](docs/connections.md). You can stay local or sign in to selected services through their official screens. Keep credentials out of chat. If the skills menu needs refreshing, reopen the project.

<details>
<summary>Manual installation and core-only setup</summary>

Install [Node.js 24 LTS](https://nodejs.org/), [Git](https://git-scm.com/), [Blender 5](https://www.blender.org/download/) and [Python 3.12 or 3.11](https://www.python.org/downloads/). In the project folder, run each command on its own line. If PowerShell blocks npm, use `npm.cmd`.

```sh
npm run setup
npm test
npm run demo
```

To skip Python, use `npm run setup:core` instead of the first command. This still downloads 16 skills alongside the two bundled skills. Run `npm run setup:python` to add the Python tools later. See [skill setup](docs/skills.md) for troubleshooting.

</details>

### 3. Confirm the result

Open `out/` and play the newest `bounce-test-preview-*.mp4`. You should see a [bouncing ball](assets/demo.gif) with a short test tone. The demo generates the scene and sound locally. If Blender is missing, set `BLENDER_PATH` in a copy of `.env.example` named `.env`, then run `npm run doctor`.

**Ready for your own video?** [Make a story](#make-a-story) or [try the flight brief](#try-this-prompt-in-codex).

## Make a story

Start with the [Codex setup and test render](#first-render). Then open a new chat in the same folder. You can start with a single idea.

### 1. Turn your idea into a brief

> I want a 15-second short about a little robot catching a falling star. Ask me for anything essential that is missing, then propose the cast, locations, shot list, exact dialogue, camera moves and sound cues. Use Style B. Show me a timeline and list the files you need before you render.

Give Codex what you already have. Ask it to propose the rest.

| Decision | What to send |
| --- | --- |
| Story | A one-line idea, a script, or the [example brief](examples/new-year-flight.txt). Include the opening hook, ending and any facts to verify. |
| Cast | Who leads, who speaks, reference artwork or a model, clothes, expressions and what must stay consistent. |
| Scenes | Place, time of day, lighting, props and what physically happens on screen. |
| Timeline | Total seconds, exact lines, key moments, where to cut and which actions need slow motion. |
| Sound | Narrator, voices you can use, pronunciation, pauses, music and effects. |
| Look | Choose [A, B or Z](#engine-features). Say whether you want captions and which words to emphasize. |

### 2. Choose the shots

Here is a complete 15-second outline. Give Codex the changes in everyday language, such as “Hold on the robot’s face for one more second.”

| Time | Picture and motion | Sound |
| --- | --- | --- |
| 0–3 s | Start close on the robot’s eye. A falling star appears in the reflection. | “Did you see that?” |
| 3–10 s | Track the sprint, speed up the run and slow down just before the catch. | Metallic footsteps, then a rising whistle. |
| 10–15 s | The star lands. Hold on the robot’s stunned expression. | A soft chime, then “It’s warm!” |

### 3. Build the lead and scene

> Use my attached character sheet as the main character. Use $blender-reference-match to compare the model with the artwork and show me front, side and three-quarter views. Keep the original untouched. Ask me before rigging. Then animate the approved character in Blender and use $shot-director for the camera plan.

If you already have a model, point Codex to it. If you need one, start with the [asset directory](docs/resources.md). Put editable scenes under `library/` and audio under `assets/`. Tell Codex which assets are yours and where they live.

### 4. Create and fill the story file

Ask Codex to create the file, **or** run one of these commands once. Type the style letter when prompted and press Enter.

```sh
npm run story -- star "A little robot catches a falling star"
```

For the longer example, use the supplied brief and choose **Z**.

```sh
npm run story -- flight examples/new-year-flight.txt
```

The command saves a template. For the robot story, paste the next instruction in Codex.

> Fill stories/star.json from the approved timeline. Use the actual .blend paths, named cameras and audio files. Make the shots touch end to start, with no gaps. Keep my exact lines. List any missing file before trying to render. Run npm run check -- star and fix validation errors.

Use a timed voice or dialogue track. For a scene with no spoken lines, supply an audio mix and set `transcribe` to `false`. For automatic word timing, follow [Python setup](docs/skills.md). The [shot guide](docs/stories.md) explains individual fields.

### 5. Preview, revise and export

Run each command in order. Replace `star` with `flight` if you chose the flight example.

```sh
npm run check -- star
npm run preview -- star
```

Follow the [dashboard](#live-render-dashboard) address printed by the terminal. Play the preview in `out/`. Ask Codex for specific changes, such as “At 8 seconds, slow the catch down and keep both hands in frame.” Review again before exporting.

```sh
npm run final -- star
```

Find the final MP4 and QA report in `out/`. Keep your story, audio and Blender files for later edits. Use `npm run assets` to index media or `npm run qa -- out/your-file.mp4` to inspect an existing video.

## Software and asset sources

| Workflow | Original links |
| --- | --- |
| Render and edit | [Blender](https://www.blender.org/), [Remotion](https://www.remotion.dev/), [FFmpeg](https://ffmpeg.org/), [React](https://react.dev/) |
| AI direction | [Codex](https://developers.openai.com/codex/) and the [18 project skills](docs/skills.md) |
| Additional connections | [MifBlender](https://github.com/mifsopo1/MifBlender), [Envato MCP](https://help.elements.envato.com/hc/en-us/articles/64422929040025-Envato-MCP-server), [VoiceStudio](https://voicestudio.sh/) |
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

## Preview the website locally

After installation, run `npm run pages` and open `pages-preview/index.html`. The [site source](site/) uses relative asset paths for GitHub Pages. Run `npm run preview:github` in a Git checkout for an approximate dark-mode repository preview in `GITHUB.html`. Neither command deploys the site.

## Credits and licensing

Created by [ZeRo002YT](https://github.com/ZeRo002YT). Built with Blender, Remotion, React, FFmpeg, Montserrat, the CMU Pronouncing Dictionary and optional faster-whisper. See [skill credits](docs/skills.md).

The banner artwork, character turnaround, model screenshot, sample production brief and video excerpts are separate from the code license. Original engine code is [MIT licensed](LICENSE). Third-party software, skills and media retain their own terms. Review [Remotion licensing](https://www.remotion.dev/docs/license) for your use case. Supply media you have permission to use.

[Changes](CHANGELOG.md) · [Contributing](CONTRIBUTING.md) · [Security](SECURITY.md)
