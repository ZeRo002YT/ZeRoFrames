# Security

Report security issues privately through [GitHub private reporting](https://github.com/ZeRo002YT/ZeRoFrames/security/advisories/new). Include the version, platform, reproduction steps and expected impact. Remove tokens, private paths and media from logs. Avoid public issues for vulnerabilities.

The current release receives fixes. Only use trusted Blender files, story plans, executable overrides and skills. Keep the monitor on loopback. Keep secrets outside Git and review staged files before pushing.

## Working with media

Use project-relative paths with forward slashes, such as `library/scene.blend` and `assets/voice.wav`. Copy files into the project instead of linking them. Studio serves `examples/`. Plans, transcripts and staging reports stay under `out/jobs/`. Each render serves only its own `media/` directory. Dashboard previews come from `out/jobs/` and progress comes from .log files.

When upgrading from 1.0.0, close previous dashboard and Studio processes when idle. Older jobs remain under `public/productions/`. Move private jobs outside that folder before using older tooling or serving files. Never serve the repository root. Local processes and users with filesystem access can still read job data.

Use updated Blender, FFmpeg and FFprobe builds. Set `FFMPEG_PATH` and `FFPROBE_PATH` to trusted executables to override bundled tools. Rendering disables Blender script auto-execution, compositing and the sequencer. These controls do not sandbox untrusted files. Review downloaded skills and use an isolated environment for unfamiliar assets.
