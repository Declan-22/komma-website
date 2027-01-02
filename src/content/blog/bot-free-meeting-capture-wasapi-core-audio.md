---
title: "Bot-Free Meeting Notes"
metaTitle: "Bot-Free Meeting Capture: WASAPI, Core Audio, ALSA"
slug: "bot-free-meeting-capture-wasapi-core-audio"
description: "Capture meetings without call bots using native WASAPI on Windows, Core Audio on macOS, and ALSA or PipeWire on Linux with 100% local AI notes."
publishedAt: "2026-12-14"
updatedAt: "2026-12-31"
author: "Komma Systems Engineering"
tags:
  - "Meeting Notes"
  - "Privacy"
  - "Audio"
draft: false
ogImage: "/og/blog/bot-free-meeting-capture-wasapi-core-audio.png"
---

Cloud meeting recorders (like [Otter.ai](/vs/otter-ai) or [Fireflies.ai](/vs/fireflies-ai)) usually work by injecting a virtual participant bot into your Zoom, Google Meet, or Microsoft Teams call. That bot announces itself to every attendee, streams raw audio to third-party cloud servers, and breaks down completely during in-person conversations, lectures, or air-gapped calls.

Komma captures meetings without ever joining a call as a bot. Instead, it taps directly into native operating system audio APIs and runs the entire transcription, diarization, and note-synthesis pipeline locally on your computer.

## Native OS capture instead of call bots

Because Komma captures audio at the operating system level, it works uniformly alongside **Zoom, Google Meet, Microsoft Teams, Discord, recorded lectures, and in-person conversations**—without requiring calendar OAuth tokens or platform-specific plugins.

| Pipeline Stage | Local Mechanism in Komma | Data Boundary |
| :--- | :--- | :--- |
| **Audio capture (Windows)** | Native **WASAPI** microphone + system audio capture | Stays on device (0 KB uploaded) |
| **Audio capture (macOS)** | Native **Core Audio** microphone + system audio capture | Stays on device (0 KB uploaded) |
| **Audio capture (Linux)** | Native **ALSA / PipeWire** microphone + system audio capture | Stays on device (0 KB uploaded) |
| **Speech recognition** | Parakeet TDT 0.6B v3 (710 MB), Cohere Transcribe 2.0 Nano (504 MB), or Nano Lite (367 MB) | Local Vulkan / Metal / CPU inference |
| **Speaker diarization** | PyAnnote Segmentation 3.0 + WeSpeaker ResNet34-LM (32 MB, ONNX Runtime) | Local voiceprints stored in user profile |
| **Note synthesis** | Komma Brief 1.7B (1.85 GB) or Komma Jot 0.6B (400 MB) | Structured notes + verbatim transcript citations |
| **Calendar context** | Read-only `.ics` feed subscriptions (Google, Apple, Outlook) + `.ics` export | Local calendar sync, no bot invites |

## Live speaker diarization and persistent speaker memory

Capturing both your microphone and system audio is only half the problem. When multiple colleagues speak on a call, an unlabeled transcript is hard to scan later.

Komma runs **PyAnnote Segmentation 3.0 + WeSpeaker ResNet34-LM** (32 MB via ONNX Runtime) locally alongside transcription to separate speakers in real time—see our deep dive on [how local speaker diarization works](/blog/how-speaker-diarization-works-locally). When you assign a name to a speaker, Komma saves that voiceprint strictly on your device so future meetings recognize returning voices automatically—without ever sending biometric voice data to a remote server.

## Rough notes synthesized with verbatim citations

During a meeting, you still want to jot down quick bullet points, decisions, and follow-ups in your own words—similar to the rough-notes workflow compared in [Komma vs Granola](/vs/granola), but executed 100% locally. Komma combines your rough notes with the local diarized transcript using a fine-tuned on-device model:

- **Komma Brief 1.7B (1.85 GB):** Fine-tuned for longer, multi-topic meetings where structured detail matters.
- **Komma Jot 0.6B (400 MB):** Built for fast local note enhancement and lower-memory machines.

Every synthesized note links back to **verbatim transcript citations**, so you can verify exact wording in seconds instead of trusting an ungrounded summary.

## Minimal permissions and transparent privacy boundaries

Native capture does not require broad, always-on surveillance:

- **Strict recording scope:** Microphone and system audio permissions are used strictly while you actively hold your voice-typing shortcut or run a note transcription.
- **Scoped input simulation:** Accessibility permissions are used solely to paste dictated text into your currently focused application when using system-wide voice typing.
- **Read-only calendar sync:** Subscribe to `.ics` feeds from Google Calendar, Apple Calendar, or Outlook to keep meeting titles organized, and export `.ics` events directly from your notes.
- **One-time ownership:** Komma is a **[$39 USD one-time purchase](/pricing)** covering up to 2 personal computers across Windows, macOS, and Linux (including 1 year of updates, and you keep using your version forever), with no monthly subscription or per-minute cloud fees.

## Try bot-free local notes on your next call

Inspect the on-device models powering Komma on the [Models](/models) page, read our step-by-step guide to [recording Zoom, Teams, and Meet calls without a bot](/blog/record-zoom-teams-meet-without-bot), see how [lawyers](/use-cases/lawyers) and [founders](/use-cases/founders) run bot-free local workflows, compare Komma against browser extensions like [Tactiq](/vs/tactiq) or cloud video recorders like [Loom](/vs/loom) on [Comparisons](/vs), review [Pricing](/pricing), or [download Komma](/download) to start a 7-day free trial with no account and no credit card required.
