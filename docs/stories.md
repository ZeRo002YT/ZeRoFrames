# Story guide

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
