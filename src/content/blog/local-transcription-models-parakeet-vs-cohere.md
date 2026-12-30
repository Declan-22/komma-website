---
title: "Choosing a Local Transcription Model: Parakeet TDT 0.6B v3 vs. Cohere Transcribe 2.0 Nano"
slug: "local-transcription-models-parakeet-vs-cohere"
description: "How Komma's verified on-device transcription, diarization, and note enhancement models compare by footprint, hardware acceleration, and workflow fit on Windows and macOS."
publishedAt: "2026-12-22"
updatedAt: "2026-12-22"
author: "Komma Team"
tags:
  - "Local AI"
  - "Models"
  - "Transcription"
draft: false
---

Running speech recognition locally changes how you evaluate models. Instead of picking a cloud API endpoint and paying per minute, you balance disk footprint, memory headroom, language coverage, and hardware acceleration on the laptop already on your desk.

Komma ships a curated set of on-device models for Windows and macOS. Every model downloads once, verifies against a SHA-256 checksum, runs locally with 0 KB of audio uploaded to the cloud, and unloads from memory automatically when idle.

## Verified on-device model catalog

Komma separates its local AI pipeline into three distinct stages: **transcription**, **speaker diarization**, and **note enhancement**. Keeping each stage modular lets you pair a lighter transcription model with a fuller note-synthesis model—or keep the entire stack compact on a 4 GB RAM machine.

| Model | Stage | Download Size | Verified Role in Komma |
| :--- | :--- | :--- | :--- |
| **Parakeet TDT 0.6B v3** | Transcription | 710 MB | Fast multilingual speech recognition running locally on-device |
| **Cohere Transcribe 2.0 Nano** | Transcription | 504 MB | High-accuracy 14-language local transcription |
| **Cohere Transcribe 2.0 Nano Lite** | Transcription | 367 MB | Lighter build optimized for lower RAM usage |
| **PyAnnote Segmentation 3.0 + WeSpeaker ResNet34-LM** | Speaker Diarization | 32 MB | Real-time speaker separation and saved voiceprint memory via ONNX Runtime |
| **Komma Brief 1.7B** | Note Enhancement | 1.85 GB | Fine-tuned local model for long, structured meeting notes with verbatim citations |
| **Komma Jot 0.6B** | Note Enhancement | 400 MB | Fastest local note enhancement model for quick summaries and constrained hardware |

## Parakeet TDT 0.6B v3 vs. Cohere Transcribe 2.0 Nano

When you set up Komma for system-wide voice typing or local meeting notes, your primary choice is between **Parakeet TDT 0.6B v3** and the **Cohere Transcribe 2.0 Nano** family.

### When to pick Parakeet TDT 0.6B v3 (710 MB)

Parakeet TDT 0.6B v3 is designed for fast multilingual speech recognition. If your primary workflow is holding a global shortcut to dictate directly into an editor, chat client, or email composer throughout the day—and you have room for a 710 MB model on disk—Parakeet provides a responsive local experience for rapid voice typing and live meeting transcription.

### When to pick Cohere Transcribe 2.0 Nano (504 MB)

Cohere Transcribe 2.0 Nano trims the download footprint by roughly 200 MB compared with Parakeet while focusing on high-accuracy 14-language transcription. It is a strong default for multilingual teams and long conversations where transcription fidelity across supported languages matters as much as local efficiency.

### When to pick Cohere Transcribe 2.0 Nano Lite (367 MB)

On thinner laptops or systems closer to Komma's 4 GB minimum RAM floor, Cohere Transcribe 2.0 Nano Lite reduces the model footprint to 367 MB. Paired with **Komma Jot 0.6B** (400 MB) and the 32 MB diarization bundle, the entire local AI stack stays well under Komma's 2 GB free disk space requirement.

## Hardware acceleration and memory lifecycle

Local inference only feels invisible when it respects battery life and system memory. Komma accelerates local models using native GPU backends without requiring third-party runtime toolchains:

- **Windows:** Vulkan 1.2+ acceleration on Windows 10 and 11 (64-bit x64 and ARM64), with automatic CPU fallback when a compatible GPU is unavailable.
- **macOS:** Apple Metal acceleration on macOS 13 Ventura or later (Apple Silicon and Intel), also with CPU fallback.
- **Automatic unloading:** Komma sits around 30 MB of RAM at idle, stays under 200 MB while transcribing or enhancing with GPU acceleration, and unloads local models automatically once dictation or note synthesis finishes.

## Pairing transcription with diarization and note enhancement

Transcription alone produces a wall of text. During meetings, Komma combines your chosen transcription model with **PyAnnote Segmentation 3.0 + WeSpeaker ResNet34-LM** (32 MB on ONNX Runtime) to separate speakers in real time and match saved local voiceprints across recurring calls.

After a recording wraps, you can synthesize your rough notes and transcript into structured meeting notes with verbatim transcript citations using either **Komma Brief 1.7B** (1.85 GB, tuned for longer meetings) or **Komma Jot 0.6B** (400 MB, tuned for speed and lower memory usage).

## Inspect the full model lineup

You can review every supported model and its exact disk size on the [Komma Models](/models) page, or [download Komma](/download) to try all local models on your own hardware with a 7-day free trial—no account and no credit card required.
