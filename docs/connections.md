# Connect your creative tools

[Back to setup](../README.md#first-render) · [All 18 skills](skills.md) · [Tools and asset libraries](resources.md)

**You can render locally now.** ZeRoFrames launches Blender directly. For a local workflow, choose **Skip connections** and use your own models and audio. You can return later by asking Codex to “Connect my ZeRoFrames tools”.

## Choose what you need

| I want to… | Choose |
| --- | --- |
| Edit a scene in an open Blender window | [MifBlender or MCP for Blender](#live-blender) |
| Generate speech with a local voice app | [VoiceStudio](#voicestudio) |
| Find stock assets and sound effects | [Envato](#envato) |
| Generate online narration from text | [Edge TTS](#edge-tts) |

## How Codex should guide you

1. Ask which options to connect. Respect **Skip**. Check existing plugins and MCP servers first. A working integration needs no duplicate registration.
2. For each choice, explain what the tool can access, where it runs and whether it needs an account. Show any changes to shared Codex settings or installed apps before applying them. Get approval for the selected changes.
3. Codex can run the commands below when its CLI is available. For the app, open **Settings → MCP servers** and use the equivalent URL or command from the [Codex MCP guide](https://developers.openai.com/codex/mcp/). CLI registrations normally affect other projects too. Never paste passwords, tokens or login redirects into chat or the repository.
4. Let the user complete any browser login. Reopen Codex if discovery needs refreshing. Test each connection with a read-only request and report **verified**, **needs action** or **skipped**. A server listed by `codex mcp list` still needs a working tool call.

## Live Blender

Save any open work. Choose **one** bridge. Both use [uv](https://docs.astral.sh/uv/getting-started/installation/) for the commands below. These add-ons can control the open scene. Keep the listener local and use a blank scene for testing.

- **[MifBlender](https://github.com/mifsopo1/MifBlender)** works with the bundled character-matching skill. Close Blender after saving. Run `uvx mifblender-mcp setup --json` to review detected installations. Then run `uvx mifblender-mcp setup` interactively and select the intended Blender version and Codex only. Reopen Blender and check **N → MifBridge → Listening** in the viewport. Ask Codex to call `bl_status` and report the Blender version without changing the scene.
- **[MCP for Blender](https://github.com/ahujasid/mcp-for-blender)** is an alternative. Run `uvx mcp-for-blender install-addon`, then enable **MCP for Blender** in Blender preferences under **Add-ons**. Run `codex mcp add blender -- uvx mcp-for-blender`. In the viewport open **N → MCP for Blender** and start the server if stopped. Ask Codex to list scene objects without editing them.

## VoiceStudio

Install and open [VoiceStudio](https://voicestudio.sh/). Keep the app running. Connect its [local MCP server](https://voicestudio.sh/docs/mcp) with the command below. Leave it on localhost.

```sh
codex mcp add voicestudio --url http://localhost:3900/mcp/
```

Ask Codex to count available voices without generating audio. Choose a voice you have permission to use. The app may need a model download. Export approved narration to `assets/voice.wav` and use that relative path for the story’s `voice` field.

## Envato

If the Envato plugin is available in Codex, use its **Connect** flow. Otherwise use [Envato’s official MCP setup](https://help.elements.envato.com/hc/en-us/articles/64422929040025-Envato-MCP-server).

```sh
codex mcp add envato --url https://app.envato.com/api/public/v1/mcp
```

Sign in on Envato’s page and review account permissions. If needed, run `codex mcp login envato`. Ask for a search for “wooden door sound effect” without downloading, licensing or generating anything. Confirm plan requirements and asset rights before using results.

## Edge TTS

[Edge TTS](https://github.com/rany2/edge-tts) sends text to an online speech service. It runs from the command line without an MCP server. With permission, run `uvx edge-tts --list-voices` to test connectivity. Get approval before sending any script. For private narration, use your own recording or a local voice model.

## Disconnect

Disable the selected plugin or server in Codex settings. For CLI registrations, confirm the name with `codex mcp list`, then run `codex mcp remove NAME` using that exact name. For OAuth, sign out first with `codex mcp logout NAME` and revoke access in the provider account if needed. Stop the corresponding Blender listener and disable the add-on, or quit VoiceStudio. Removing a Codex registration alone leaves external apps installed.
