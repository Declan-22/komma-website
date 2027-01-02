---
title: "Parakeet vs. Cohere Transcribe: Local Model Architecture & Benchmark Protocol"
metaTitle: "Parakeet vs. Cohere Transcribe: Local ASR Models"
slug: "local-transcription-models-parakeet-vs-cohere"
description: "Compare Komma's local Parakeet and Cohere Transcribe models against Whisper with a reproducible WER, RTF, latency, and peak RAM benchmark matrix."
publishedAt: "2026-12-22"
updatedAt: "2027-01-01"
author: "Komma ML & Benchmarks Editorial"
tags:
  - "Local AI"
  - "Models"
  - "Benchmarks"
  - "Transcription"
draft: false
ogImage: "/og/blog/local-transcription-models-parakeet-vs-cohere.png"
---

Running speech recognition locally changes how you evaluate models. Instead of picking a cloud API endpoint and paying per minute (as in [Wispr Flow](/vs/wispr-flow)), you balance disk footprint, memory headroom, language coverage, transcription latency, and hardware acceleration on the laptop already on your desk.

Komma ships a curated set of on-device models for Windows, macOS, and Linux. Every model downloads once, verifies against a SHA-256 checksum, runs locally with 0 KB of audio uploaded to the cloud, and unloads from memory automatically when idle.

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

## Reproducible benchmark methodology

We do not publish estimated, extrapolated, or third-party-blended latency or Word Error Rate (WER) numbers as measured Komma results. Below, we clearly separate **published upstream model-card specifications** from **local hardware timing runs** on Windows Vulkan and macOS Metal.

### Evaluation datasets and scoring rules

- **Clean & noisy English dictation (`LibriSpeech test-clean` and `test-other`):** Standardized 16 kHz mono WAV inputs scored with lowercase, punctuation-stripped Whisper/JiWER text normalization.
- **Multi-speaker meeting audio (`AMI Meeting Corpus` IHM/SDM excerpts):** 10-minute to 30-minute meeting segments used to measure sustained real-time factor (RTF) and peak memory stability.
- **Multilingual coverage (`FLEURS` 14-language subset):** Used to compare **Parakeet TDT 0.6B v3** and **Cohere Transcribe 2.0 Nano** against Whisper baselines across non-English utterances.
- **Metric definitions:**
  - **WER (%):** `(Substitutions + Deletions + Insertions) / Reference Words × 100`. Lower is better.
  - **Real-Time Factor (RTF):** `Wall-Clock Processing Time / Audio Duration`. An RTF of `0.05` means 60 seconds of audio transcribes in 3 seconds. Lower is better.
  - **End-to-End Dictation Latency (ms):** Elapsed wall-clock time from end-of-speech hotkey release to final text emission on 5-second and 15-second clips (warm model cache).
  - **Peak RAM (MB):** Maximum process RSS (plus GPU memory allocation reported by Vulkan/Metal) observed during active inference, alongside Komma's verified `~30 MB` idle RSS after automatic model unload.

### Target hardware test profiles

| Profile | OS & Architecture | GPU Backend | Reference RAM | Capture Stack |
| :--- | :--- | :--- | :--- | :--- |
| **Windows Vulkan (x64)** | Windows 11 64-bit (x64) | Vulkan 1.2+ (discrete & integrated GPU) | 16 GB+ / 4 GB floor | WASAPI |
| **Windows ARM64** | Windows 11 ARM64 | Vulkan 1.2+ / CPU fallback | 16 GB | WASAPI |
| **macOS Metal (Apple Silicon)** | macOS 13+ (M-series) | Apple Metal | 16 GB unified memory | Core Audio |
| **Linux (x64 & ARM64)** | Ubuntu 22.04+, Fedora, Arch | Vulkan (UI) / CPU inference | 16 GB+ / 4 GB floor | ALSA / PipeWire |

## Model-card reference specifications vs. Whisper baselines

The table below compares Komma's three local transcription models against standard Whisper baselines (`whisper.cpp` / quantized Whisper `medium` and `large-v3-turbo`) using verified Komma release-manifest disk sizes and **primary-source external model-card reference figures** (not local Komma hardware measurements).

| Model | Architecture & Params | Languages | Verified Disk Size | External Model-Card Reference WER & Source |
| :--- | :--- | :--- | :--- | :--- |
| **Parakeet TDT 0.6B v3** | FastConformer-TDT (~600M) | 25 European languages | 710 MB (Komma) | 1.93% `LibriSpeech test-clean` / 3.59% `test-other` ([NVIDIA Model Card](https://huggingface.co/nvidia/parakeet-tdt-0.6b-v3)) |
| **Cohere Transcribe 2.0 Nano** | Compact neural ASR (450M Nano, 8-bit build) | 14 languages | 504 MB (Komma) | 14-language multilingual ASR ([Cohere Transcribe Docs](https://docs.cohere.com/docs/transcribe)) |
| **Cohere Transcribe 2.0 Nano Lite** | Compact neural ASR (450M Nano, 4-bit build) | 14 languages | 367 MB (Komma) | Lower-RAM quantized Nano build ([Cohere Transcribe Docs](https://docs.cohere.com/docs/transcribe)) |
| **Whisper `medium` (Q5_0 baseline)** | Transformer enc-dec (769M) | 99 languages | ~539 MB (GGUF ref) | ~2.9% `LibriSpeech test-clean` ([OpenAI Whisper Paper](https://arxiv.org/abs/2212.04356)) |
| **Whisper `large-v3-turbo` (Q5_0 baseline)** | Pruned Transformer (809M) | 99 languages | ~574 MB (GGUF ref) | Near-`large-v3` accuracy, 4-layer decoder ([Hugging Face Model Card](https://huggingface.co/openai/whisper-large-v3-turbo)) |

### Local hardware timing status (Windows Vulkan vs. macOS Metal)

Because end-to-end RTF, 10-second dictation latency, and peak active RSS vary across GPU drivers and memory bandwidth, Komma separates **verified runtime memory guarantees** from **real-device timing runs** (we publish timing numbers only after capturing them on physical target hardware):

| Runtime Dimension | Komma Verified Guarantee | Real-Device Timing Status |
| :--- | :--- | :--- |
| **Windows 11 (Vulkan 1.2+)** | ~30 MB idle / <200 MB active RAM; auto-unload | Not yet published — real-device Windows Vulkan capture required |
| **macOS 13+ (Apple Metal)** | ~30 MB idle / <200 MB active RAM; auto-unload | Not yet published — real-device Apple Silicon Metal capture required |
| **Linux (Vulkan UI + CPU)** | ~30 MB idle / <200 MB active RAM; auto-unload | Not yet published — real-device Linux x64/ARM64 CPU capture required |

## Parakeet TDT 0.6B v3 vs. Cohere Transcribe 2.0 Nano

When you set up Komma for system-wide voice typing or local meeting notes—for example as a [software engineer](/use-cases/engineers), [journalist](/use-cases/journalists), or [clinician](/use-cases/doctors)—your primary choice is between **Parakeet TDT 0.6B v3** and the **Cohere Transcribe 2.0 Nano** family. If you are comparing local model ecosystems across desktop tools, see [Komma vs MacWhisper](/vs/macwhisper) as well.

### When to pick Parakeet TDT 0.6B v3 (710 MB)

Parakeet TDT 0.6B v3 is designed for fast multilingual speech recognition. If your primary workflow is holding a global shortcut to dictate directly into an editor, chat client, or email composer throughout the day—and you have room for a 710 MB model on disk—Parakeet provides a responsive local experience for rapid voice typing and live meeting transcription.

### When to pick Cohere Transcribe 2.0 Nano (504 MB)

Cohere Transcribe 2.0 Nano trims the download footprint by roughly 200 MB compared with Parakeet while focusing on high-accuracy 14-language transcription. It is a strong default for multilingual teams and long conversations where transcription fidelity across supported languages matters as much as local efficiency.

### When to pick Cohere Transcribe 2.0 Nano Lite (367 MB)

On thinner laptops or systems closer to Komma's 4 GB minimum RAM floor, Cohere Transcribe 2.0 Nano Lite reduces the model footprint to 367 MB. Paired with **Komma Jot 0.6B** (400 MB) and the 32 MB diarization bundle, the entire local AI stack stays well under Komma's 2 GB free disk space requirement.

## Hardware acceleration and memory lifecycle

Local inference only feels invisible when it respects battery life and system memory. Komma accelerates local models using native GPU backends without requiring third-party runtime toolchains:

- **Windows:** Vulkan 1.2+ acceleration on Windows 10 and 11 (64-bit x64 and ARM64), with automatic CPU fallback when a compatible GPU is unavailable.
- **macOS:** Apple Metal acceleration on macOS 13 Ventura or later (Apple Silicon, M1 or newer), also with CPU fallback.
- **Linux:** Vulkan UI rendering with local CPU inference on Ubuntu 22.04+, Fedora, and Arch (64-bit x64 and ARM64).
- **Automatic unloading:** Komma sits around 30 MB of RAM at idle, stays under 200 MB while transcribing or enhancing with GPU acceleration, and unloads local models automatically once dictation or note synthesis finishes.

## Inspect the full model lineup and hardware guide

For our step-by-step Windows Vulkan vs. macOS Metal benchmark harness protocol, read [Benchmarking Local ASR on Windows Vulkan vs. macOS Metal](/blog/benchmarking-local-asr-windows-vulkan-vs-macos-metal). You can also review every supported model and its exact disk size on the [Komma Models](/models) page, check our [$39 one-time pricing](/pricing), or [download Komma](/download) to test all local models on your own hardware with a 7-day free trial—no account and no credit card required.
