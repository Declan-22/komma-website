---
title: "Benchmarking Local ASR on Windows Vulkan vs. macOS Metal"
slug: "benchmarking-local-asr-windows-vulkan-vs-macos-metal"
description: "A reproducible methodology for measuring WER, real-time factor, dictation latency, and peak RAM across Parakeet TDT 0.6B v3, Cohere Transcribe 2.0 Nano, and Whisper baselines."
publishedAt: "2026-12-31"
updatedAt: "2026-12-31"
author: "Komma ML & Benchmarks Editorial"
tags:
  - "Benchmarks"
  - "Local AI"
  - "Performance"
  - "Vulkan"
  - "Metal"
draft: false
ogImage: "/og/blog/benchmarking-local-asr-windows-vulkan-vs-macos-metal.png"
---

Evaluating an offline speech-to-text app requires more than reading a parameter count off a model card. A model that looks impressive on a datacenter A100 can feel sluggish on a 16 GB ultrabook if cold-start weight loading, GPU shader compilation, or peak memory pressure stalls your laptop mid-meeting.

This engineering note documents Komma's reproducible benchmark protocol for comparing **Parakeet TDT 0.6B v3**, **Cohere Transcribe 2.0 Nano**, **Cohere Transcribe 2.0 Nano Lite**, and **Whisper baselines** across **Windows Vulkan 1.2+** and **macOS Metal**. Consistent with our reporting policy, all hardware-measured WER, real-time factor, latency, and peak RAM cells are strictly reserved for verified local runs on real machines—never estimated or interpolated.

## Why Windows Vulkan and macOS Metal behave differently

Komma is built natively in Rust + GPUI so it can target each operating system's native GPU and audio APIs directly without Electron or Python runtimes:

- **Windows 10/11 (x64 & ARM64):** Komma pairs **WASAPI** audio capture with **Vulkan 1.2+** compute acceleration and automatic CPU fallback. Discrete NVIDIA/AMD GPUs and modern integrated GPUs have distinct PCIe transfer overhead and VRAM budgets, which makes cold-load vs. warm-inference separation critical.
- **macOS 13+ (Apple Silicon):** Komma pairs **Core Audio** capture with **Apple Metal** acceleration and CPU fallback. On Apple Silicon (M1 or newer), unified memory eliminates host-to-device copy latency, changing the balance between model size, memory bandwidth, and peak RSS.
- **Linux (Ubuntu 22.04+, Fedora, Arch; x64 & ARM64):** Komma pairs **ALSA / PipeWire** capture with **Vulkan** UI rendering and local CPU inference.

## Reproducible test harness & measurement protocol

To make results directly comparable across contributors and hardware tiers, every benchmark run follows five fixed rules:

1. **Audio normalization:** All evaluation clips are converted to 16 kHz, 16-bit signed PCM mono WAV before timing starts so file-decoding overhead is excluded from inference metrics.
2. **Cold vs. warm runs:** Record one cold run immediately after process launch (measuring weight load + shader/pipeline initialization) followed by five consecutive warm runs. Report the median warm **RTF** and **p95 latency**.
3. **Standardized text scoring:** Compute Word Error Rate (WER) with identical normalization across all models (lowercasing, whitespace normalization, standard English/multilingual punctuation stripping) using `jiwer` against canonical reference transcripts.
4. **Memory sampling:** Sample resident set size (RSS) and GPU memory every 100 ms during transcription, then verify that Komma returns to its `~30 MB` idle baseline after automatic model unloading completes.
5. **Fixed thermal & power state:** Plug laptops into AC power, close background video encoders and heavy browser tabs, and log exact OS version, driver version, CPU/GPU model, and Komma build version alongside every table.

```bash
# Example reproducible WER scoring command once local model outputs are saved
python3 -m pip install jiwer
python3 -c "
import jiwer, pathlib
ref = pathlib.Path('reference.txt').read_text().splitlines()
hyp = pathlib.Path('hypothesis.txt').read_text().splitlines()
transforms = jiwer.Compose([
    jiwer.ToLowerCase(),
    jiwer.RemovePunctuation(),
    jiwer.RemoveMultipleSpaces(),
    jiwer.Strip(),
])
print(f'WER: {jiwer.wer(ref, hyp, truth_transform=transforms, hypothesis_transform=transforms) * 100:.2f}%')
"
```

## Benchmark suites & hardware matrices

### 1. Short-form dictation latency (5s and 15s utterances)

System-wide voice typing lives or dies by perceived turnaround time after you release your global hotkey. We measure warm end-to-end latency from audio-capture stop to text emission across 50 utterances from `LibriSpeech test-clean` and technical dictation prompts.

| Model | Verified Disk Size | Windows Vulkan Median Latency (5s / 15s) | macOS Metal Median Latency (5s / 15s) | CPU Fallback Median Latency (5s / 15s) |
| :--- | :--- | :--- | :--- | :--- |
| **Parakeet TDT 0.6B v3** | 710 MB | Pending local hardware run | Pending local hardware run | Pending local hardware run |
| **Cohere Transcribe 2.0 Nano** | 504 MB | Pending local hardware run | Pending local hardware run | Pending local hardware run |
| **Cohere Transcribe 2.0 Nano Lite** | 367 MB | Pending local hardware run | Pending local hardware run | Pending local hardware run |
| **Whisper `medium` (Q5_0 baseline)** | ~539 MB | Pending local hardware run | Pending local hardware run | Pending local hardware run |
| **Whisper `large-v3-turbo` (Q5_0 baseline)** | ~574 MB | Pending local hardware run | Pending local hardware run | Pending local hardware run |

### 2. Long-form meeting throughput (RTF & WER on 30-minute audio)

Meeting transcription stresses sustained GPU utilization, chunk boundary accuracy, and memory stability alongside live speaker diarization (**PyAnnote Segmentation 3.0 + WeSpeaker ResNet34-LM**, 32 MB on ONNX Runtime).

| Model | Backend | 30-Min Meeting RTF | AMI Meeting WER | Peak Active RAM | Unload Recovery |
| :--- | :--- | :--- | :--- | :--- | :--- |
| **Parakeet TDT 0.6B v3** | Windows Vulkan 1.2+ | Pending local hardware run | Pending local hardware run | Pending local hardware run | Auto-unload to ~30 MB |
| **Parakeet TDT 0.6B v3** | macOS Metal | Pending local hardware run | Pending local hardware run | Pending local hardware run | Auto-unload to ~30 MB |
| **Cohere Transcribe 2.0 Nano** | Windows Vulkan 1.2+ | Pending local hardware run | Pending local hardware run | Pending local hardware run | Auto-unload to ~30 MB |
| **Cohere Transcribe 2.0 Nano** | macOS Metal | Pending local hardware run | Pending local hardware run | Pending local hardware run | Auto-unload to ~30 MB |
| **Cohere Transcribe 2.0 Nano Lite** | Windows Vulkan 1.2+ | Pending local hardware run | Pending local hardware run | Pending local hardware run | Auto-unload to ~30 MB |
| **Cohere Transcribe 2.0 Nano Lite** | macOS Metal | Pending local hardware run | Pending local hardware run | Pending local hardware run | Auto-unload to ~30 MB |
| **Whisper `large-v3-turbo` (baseline)** | Windows Vulkan 1.2+ | Pending local hardware run | Pending local hardware run | Pending local hardware run | External harness |
| **Whisper `large-v3-turbo` (baseline)** | macOS Metal | Pending local hardware run | Pending local hardware run | Pending local hardware run | External harness |

### 3. End-to-end local stack footprint (transcription + diarization + enhancement)

Because Komma runs all three stages locally—transcription, speaker diarization, and cited rough-note synthesis—total disk and RAM headroom matter as much as single-model throughput.

| Stack Preset | Transcription Model | Diarization | Note Enhancement | Total Verified Disk Size | Target Hardware Tier |
| :--- | :--- | :--- | :--- | :--- | :--- |
| **Compact / 4 GB Floor** | Cohere Transcribe 2.0 Nano Lite (367 MB) | PyAnnote + WeSpeaker (32 MB) | Komma Jot 0.6B (400 MB) | 799 MB | 4–8 GB RAM laptops, CPU fallback or iGPU |
| **Balanced Multilingual** | Cohere Transcribe 2.0 Nano (504 MB) | PyAnnote + WeSpeaker (32 MB) | Komma Jot 0.6B (400 MB) | 936 MB | 8–16 GB RAM daily drivers |
| **Full Long-Meeting Stack** | Parakeet TDT 0.6B v3 (710 MB) | PyAnnote + WeSpeaker (32 MB) | Komma Brief 1.7B (1.85 GB) | 2.59 GB | 16 GB+ Vulkan / Apple Silicon workstations |

## Test directly on your own machine

Hardware variance—especially across Windows GPU drivers, unified memory bandwidth on Apple Silicon, and thermal envelopes—means the most reliable benchmark is still your own laptop. You can [download Komma](/download) for Windows 10/11, macOS 13+ (Apple Silicon), or Linux with a 7-day free trial (no account and no credit card required), inspect the full catalog on [Komma Models](/models), or compare architectural trade-offs in [Parakeet vs. Cohere Transcribe](/blog/local-transcription-models-parakeet-vs-cohere).
