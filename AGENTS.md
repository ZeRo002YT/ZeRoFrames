# Working with ZeRoFrames

Use the repository root as the working directory. Keep local credentials, model caches and production media out of Git.

## When the user says “setup the engine”

Treat this phrase and equivalent requests as a request to perform the full local installation and guide the user through optional connections. Opening the folder alone should never trigger installation. Read README.md, skills-lock.json and docs/connections.md. Execute the following steps yourself, respecting the user's preferences and any required approvals.

1. Check that the folder contains package.json and the two bundled skills in .agents/skills. Check the OS, architecture, available disk space, active renders and existing tools. Preserve projects, custom settings and credentials. Avoid replacing dependencies during a render. Explain that setup downloads software, browser binaries and skills.
2. Check versions of Node.js, npm, Git, Blender and Python. Prefer Node.js 24 LTS with npm, Blender 5 and Python 3.12 or 3.11 with venv and pip. Check the standard Blender install directories, the project's .env overrides and the Windows Python launcher before assuming anything is missing. Respect an explicit core-only request by skipping Python.
3. Install missing prerequisites through a trusted package manager where available. Use winget on Windows, an existing Homebrew installation on macOS, or the distribution package manager on Linux. Verify package IDs, publishers and versions before installing. Follow OS and Codex approval prompts. Avoid replacing a working system tool or changing the default Python. If a package is unavailable, use the official download links in README.md and guide the user through any necessary manual steps. Refresh PATH for the current process or use absolute executable paths, then recheck the versions.
4. Run `npm run setup` from the project root, using `npm.cmd` in PowerShell if necessary. This includes the Python tools. Use `npm run setup:core` only for an explicit core-only request or as a clearly reported fallback when Python is blocked. Check the output for all 18 skills, the engine doctor and the Python runtime checks. Address errors and retry the affected steps. If only the Python stage fails, use `npm run setup:python` to retry it and continue testing the renderer.
5. Run `npm test` and `npm run demo`. Verify the new MP4 and QA report in out/, inspect the staging report and share the actual local dashboard URL from this run. Use the generated demo assets only. If the skills menu needs refreshing, tell the user to reopen the project in Codex.
6. Walk through docs/connections.md. Check available plugins and MCP tools first. Offer local-only use or the relevant optional integrations. For each selected service, explain its permissions, guide the user through the official connection flow and verify with a harmless check. Only enable a connection with the user's authorization. Have the user sign in through the provider and never request passwords, tokens or API keys in chat. Do not upload media or change unrelated settings.
7. Report what passed, what was skipped, what needs sign-in and what remains blocked. Distinguish installed skill files from verified runtime checks and connected accounts. Offer a first story prompt.

## When the user says “connect my ZeRoFrames tools”

Resume at step 6 without reinstalling anything. Offer a short menu with local only, live Blender, VoiceStudio, Envato and Edge TTS. Allow multiple choices and handle one connection at a time. Use docs/connections.md for the steps and verification. If a login is required, wait for the user to finish the provider's sign-in before checking the connection.

## Video work

For new video work, confirm the story, timing, authorized assets and style. Use shot-director for shot planning and blender-reference-match for approved artwork. Preserve originals. Keep each project in its own story and asset paths. Use Blender for 3D and Remotion for assembly. Start with npm run demo or a short preview. Review staging.json, the QA report, adjacent frames and audio before a final export. The local monitor defaults to http://127.0.0.1:4317/. Share the actual URL printed for this workspace.

Use the active project virtual environment for Python skills. Do not send media to cloud services without permission. Run npm test after engine changes.
