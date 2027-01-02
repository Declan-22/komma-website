---
title: "Offline Dictation on Linux with PipeWire and ALSA"
slug: "linux-pipewire-offline-dictation-guide"
description: "How native Rust voice typing and bot-free local meeting capture work on Ubuntu, Fedora, and Arch with PipeWire, ALSA, and Linux LUKS."
publishedAt: "2027-01-01"
updatedAt: "2027-01-01"
author: "Komma Systems Engineering"
tags:
  - "Linux"
  - "Voice Typing"
  - "Audio"
  - "Local AI"
draft: false
ogImage: "/og/blog/linux-pipewire-offline-dictation-guide.png"
---

Linux desktop users have historically been an afterthought for voice typing and meeting-note apps. Legacy dictation suites like [Dragon NaturallySpeaking](/vs/dragon-naturallyspeaking) are Windows-only, built-in OS tools like [Windows Voice Access](/vs/windows-voice-access) and [Apple Dictation](/vs/apple-dictation) are locked to their respective platforms, and most cloud dictation tools—such as those compared in [Komma vs Wispr Flow](/vs/wispr-flow)—either skip Linux altogether or require streaming every spoken word to remote servers.

Komma ships natively for **Linux (Ubuntu 22.04+, Fedora, Arch; 64-bit x64 & ARM64)** alongside Windows 10/11 and macOS 13+ (Apple Silicon), bringing system-wide offline voice typing and bot-free local meeting notes to Linux desktops with **0 KB cloud upload**.

## Native ALSA and PipeWire audio capture

Modern Linux distributions have standardized around **PipeWire** (with ALSA compatibility underneath) for low-latency audio routing. Rather than relying on browser tabs, virtual cloud bots, or fragile PulseAudio workarounds, Komma taps directly into **ALSA / PipeWire** for both microphone and system audio capture.

| Layer | Linux Implementation in Komma | Benefit |
| :--- | :--- | :--- |
| **Audio capture** | Native **ALSA / PipeWire** mic & loopback capture | Works with Zoom, Meet, Teams, Discord, and in-person audio without call bots |
| **UI & rendering** | Native Rust + GPUI with **Vulkan** UI rendering | No Electron, Chromium, or Node.js overhead (~30 MB idle RAM) |
| **Speech inference** | Local **CPU inference** (x64 & ARM64) | Zero CUDA or proprietary GPU driver lock-in; runs on 4 GB RAM+ |
| **Storage protection** | Local user profile directory | Inherits **Linux LUKS** full-disk encryption and OS user permissions |

Because microphone input and PipeWire loopback output are captured on separate streams, Komma immediately distinguishes your voice from remote participants during calls—giving [software engineers](/use-cases/engineers) and [academic & UX researchers](/use-cases/researchers) clean transcripts without installing a bot or browser extension.

## Choosing local models for Linux CPU inference

On Linux, Komma pairs Vulkan UI rendering with local CPU inference, keeping active memory **under 200 MB** and unloading weights automatically when finished so your IDE, containers, and browser stay responsive:

- **Cohere Transcribe 2.0 Nano Lite (367 MB):** The lightest transcription build, ideal for 4–8 GB RAM Linux laptops and fast hold-to-talk dictation.
- **Cohere Transcribe 2.0 Nano (504 MB):** High-accuracy 14-language transcription for multilingual dictation and technical calls.
- **Parakeet TDT 0.6B v3 (710 MB):** Fast multilingual speech recognition for high-volume voice typing and long meetings.
- **PyAnnote Segmentation 3.0 + WeSpeaker ResNet34-LM (32 MB):** Real-time local speaker diarization and saved voiceprints via ONNX Runtime on CPU.
- **Komma Jot 0.6B (400 MB) & Komma Brief 1.7B (1.85 GB):** Fine-tuned local note-enhancement models that turn rough bullets into structured notes with verbatim transcript citations.

Every model downloads once, verifies against a SHA-256 checksum, and runs 100% offline afterward.

## System-wide voice typing on Linux desktops

Whether you are a [writer](/use-cases/writers) drafting Markdown in Neovim or Obsidian, or an [engineer](/use-cases/engineers) writing PR descriptions in a browser or terminal, Komma's global shortcut dictates directly into your focused window—and falls back automatically to the clipboard if no text field is active. Custom text replacements let you normalize CLI flags, package names, and project acronyms locally before text is pasted.

## One license across Linux, Windows, and macOS

One **[$39 USD one-time license](/pricing)** covers up to **2 personal computers** across Windows 10/11, macOS 13+ (Apple Silicon), and Linux (Ubuntu 22.04+, Fedora, Arch; x64 & ARM64), with 1 year of updates included and perpetual use of your version.

Inspect the full local model lineup on [Models](/models), read our cross-platform [offline speech-to-text guide for Windows, macOS, and Linux](/blog/offline-speech-to-text-windows-mac-guide), review our local-first architecture on [Security](/security), or [download Komma](/download) for Linux to start a 7-day free trial with no account and no credit card required.
