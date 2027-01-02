---
title: "Built in Rust and GPUI"
metaTitle: "Built in Rust & GPUI: 30 MB Idle Memory Design"
slug: "rust-gpui-30mb-idle-memory-architecture"
description: "How Komma uses native Rust and GPUI instead of Electron to stay around 30 MB RAM at idle while running offline dictation and meeting notes locally."
publishedAt: "2026-12-18"
updatedAt: "2026-12-31"
author: "Komma Systems Engineering"
tags:
  - "Architecture"
  - "Rust"
  - "Performance"
draft: false
ogImage: "/og/blog/rust-gpui-30mb-idle-memory-architecture.png"
---

Voice typing and meeting note tools live in the background all day. If an app consumes hundreds of megabytes of memory just waiting for a keyboard shortcut, [software engineers](/use-cases/engineers), [writers](/use-cases/writers), and [researchers](/use-cases/researchers) quickly quit it—especially when an IDE, browser, and video call are already competing for RAM.

That constraint shaped Komma's core engineering decision: build a native desktop application in **Rust** with **GPUI**, rather than wrapping a web app inside Electron.

## The cost of background desktop apps

Most modern dictation and meeting-note desktop apps—including Electron workspaces compared in [Komma vs Notion AI](/vs/notion-ai) or cloud clients compared in [Komma vs Wispr Flow](/vs/wispr-flow)—bundle a full Chromium browser and Node.js runtime. Even before any speech recognition happens, that runtime carries memory overhead, increases the local attack surface, and slows down cold starts.

Komma takes a different approach:

| Architectural Dimension | Komma (Native Rust + GPUI) |
| :--- | :--- |
| **Desktop runtime** | Native Rust binary with GPUI (no Electron, Chromium, or Node.js wrapper) |
| **Idle memory footprint** | ~30 MB of RAM while waiting for your shortcut or next meeting |
| **Active memory footprint** | Stays under 200 MB while transcribing or enhancing with GPU acceleration |
| **Model lifecycle** | Local models load on demand and unload automatically when finished |
| **Cloud audio upload** | 0 KB uploaded to the cloud; works 100% offline after model download |
| **Platform coverage** | Windows 10/11 (x64 & ARM64, Vulkan 1.2+), macOS 13+ (Apple Silicon, Metal), and Linux (Ubuntu 22.04+, Fedora, Arch; x64 & ARM64, Vulkan UI & CPU inference) |

## Keeping RAM bounded with on-demand model unloading

A common misconception about local AI desktop apps is that model weights must stay pinned in memory all day. In Komma, the UI shell and audio capture layers remain lightweight while inference weights are managed strictly by lifecycle:

1. **Idle state (~30 MB RAM):** Komma listens for your global voice-typing shortcut and tracks upcoming read-only `.ics` calendar events without holding transcription or LLM weights in memory.
2. **Active capture and inference (<200 MB RAM with GPU acceleration):** When you hold your dictation shortcut or start recording a meeting, Komma routes microphone and system audio directly into your selected local model via Vulkan (Windows), Metal (macOS), or CPU inference (Linux and CPU fallback).
3. **Automatic unload:** Once transcription or note enhancement completes, Komma releases the model weights so your machine returns to its ~30 MB baseline.

This design makes Komma practical on laptops with as little as **4 GB of RAM** and **2 GB of free disk space**.

## Security benefits of a smaller native runtime

Choosing Rust and GPUI is not only about memory efficiency—it also narrows the security boundary:

- **Eliminated browser runtime surface:** Shipping without Electron removes Chromium and Node.js runtime vulnerabilities from the desktop binary.
- **SHA-256 model verification:** Every on-device model downloaded for transcription, diarization, or note enhancement is verified with SHA-256 before execution.
- **OS-level storage protection:** Notes, transcripts, and saved speaker voiceprints stay strictly inside your local user profile directory, inheriting full-disk encryption from macOS FileVault, Windows BitLocker, or Linux LUKS.
- **Air-gapped readiness:** After your one-time license activation and local model download, Komma operates completely offline with zero network calls required.

## System-wide voice typing without friction

Because the native shell stays resident at ~30 MB, system-wide voice typing feels immediate. Hold a global shortcut to dictate directly into any focused desktop application—email, chat, docs, or code—or let Komma copy the transcript automatically to your clipboard when no text field is focused. Searchable dictation history and custom text replacements stay local as well.

## Explore the architecture and try it locally

Review our local storage and permission model on the [Security](/security) page, inspect the on-device models on [Models](/models), review our [$39 one-time pricing](/pricing) (covering up to 2 personal computers across Windows, macOS, and Linux), or [download Komma](/download) to test the footprint on your own machine with a 7-day free trial.
