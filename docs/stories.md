# Story guide

## Set up a recurring lead

1. Create a separate folder such as `library/cast/nova/`. Save the approved turnaround, model, materials and rig there. Keep the original files unchanged.
2. For drawings, ask Codex to use the Blender Reference Match skill to compare silhouette, eye spacing, proportions and colors. Approve the model from several angles. For an existing rig, test a neutral pose and one gesture.
3. Link or append the character collection into each Blender shot. Animate the rig and facial controls in Blender. Keep the material names, scale, clothing and voice consistent.
4. Add the visible mesh names to the shot’s `subjects` array for framing checks. This list monitors objects already present in the scene. It does not import a model.
5. Preview the speaking and action shots together. Check the gaze, foot contact, mouth timing and silhouette before final export.

## Edit the timeline

Run `npm run demo` once. Copy `stories/bounce-test.json` to `stories/orbit.json` to experiment with a working setup. The generated scene is in `library/demo.blend` and the test signal is in `out/demo.wav`. Replace them with your own files for a production.

Each shot needs contiguous `in` and `out` times in seconds, an `action` description, a project-relative `blend` path and a named Blender `camera`. The description is a planning note. Animate your scene in Blender or specify moves, events and physics. An optional `variants` object keyed by A, B or Z overrides visual fields for the selected style. Use an unparented camera without constraints for generated moves.

- `move` takes three-dimensional coordinates for `from`, `to` and `target`. Choose `orbit` with `degrees`, `whip` or a linear path with smooth easing.
- `speed` contains pairs of local seconds and positive rates starting at zero. Only Blender source time changes.
- `events` use shot-relative `at` times and optional `sound`, `gain`, object names and transforms.
- `voice` is a required audio file that fits the timeline after `offset`. Use an audio mix and `transcribe: false` for a nonverbal video. Add optional `music` or shot-level `ambience`.
- For timed speech, set `words` to a JSON file with entries like `{"word":"Hello","start":0,"end":0.4}`. Otherwise install Python dependencies and enable transcription. The first transcription downloads base.en into `.models/`.
- Use `say` per shot, explicit `captions` with in/out/text, or `autoCaptions`. Subtitle presets include legacy, realistic, zero, editorial and off.
- Optional legacy `zeroPose` accepts your own transparent `zero_*.png` from `public/assets/zero/` with `zero` set to hook, reaction or punchline. Omit both fields for ordinary footage.

Keep project paths relative to the repository and review all scripts and files before using third-party projects. Each render gets a timestamped output. The monitor is local to the machine on port 4317.


## Text safe area

All Remotion text overlays stay between 10% and 78% of frame width and between 15% and 65% of frame height. These layout bounds scale with preview and final resolution. The picture still fills the frame.

- Style B uses the story title. A and Z use the shot label. Both sit in the upper band.
- For manual captions or shot dialogue, set `zone` to `upper`, `safe`, `lower` or `bottom`. Even the bottom setting stops above the app description. The realistic preset defaults to that bottom band.
- Editorial diagram coordinates are percentages. The renderer brings the entire label box inside the bounds. Review multiple labels together as clamping can place them on top of one another.
- Use these same margins for text you draw into a Blender scene. The engine cannot move text that has become part of the footage.
