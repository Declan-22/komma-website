---
title: "Benchmarking Local ASR on Windows Vulkan vs. macOS Metal"
metaTitle: "Local ASR Benchmarks: Windows Vulkan vs. Metal"
slug: "benchmarking-local-asr-windows-vulkan-vs-macos-metal"
description: "A reproducible methodology for measuring WER, real-time factor, latency, and peak RAM across Parakeet TDT 0.6B v3, Cohere Transcribe 2.0 Nano, and Whisper."
publishedAt: "2026-12-31"
updatedAt: "2027-01-01"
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

Evaluating an offline speech-to-text app requires more than reading a parameter count off a model card. A model that looks impressive on a datacenter A100 can feel sluggish on a 16 GB ultrabook if cold-start weight loading, GPU shader compilation, or peak memory pressure stalls your laptop mid-meeting—a key reason [software engineers](/use-cases/engineers) and [academic & UX researchers](/use-cases/researchers) benchmark local runtimes before switching from macOS-only tools like [MacWhisper](/vs/macwhisper) or [Superwhisper](/vs/superwhisper).

This engineering note documents Komma's reproducible benchmark protocol for comparing **Parakeet TDT 0.6B v3**, **Cohere Transcribe 2.0 Nano**, **Cohere Transcribe 2.0 Nano Lite**, and **Whisper baselines** across **Windows Vulkan 1.2+** and **macOS Metal**. Consistent with our reporting policy, we separate verified external model-card specifications from real-device hardware timing measurements, and never fabricate or interpolate local WER, real-time factor (RTF), latency, or peak RAM numbers.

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

## Verified model-card specifications & reference baselines

Before measuring real-device latency and throughput on a specific laptop, here are the verified architectural specs, exact Komma disk sizes, and primary-source external reference WER figures for each model in the suite. **External reference WER figures are cited directly from upstream model cards and papers** (typically full-precision weights) and are not claimed as Komma quantized device runs.

| Model | Architecture | Parameter Count | Supported Languages | Verified Disk Size | External Reference WER (Primary Source) |
| :--- | :--- | :--- | :--- | :--- | :--- |
| **Parakeet TDT 0.6B v3** | FastConformer-TDT | ~600M (0.6B) | 25 European languages | 710 MB (Komma) | 1.93% `test-clean` / 3.59% `test-other` ([NVIDIA Model Card](https://huggingface.co/nvidia/parakeet-tdt-0.6b-v3)) |
| **Cohere Transcribe 2.0 Nano** | Compact neural ASR (8-bit local build) | 450M Nano-class | 14 languages | 504 MB (Komma) | Multilingual 14-language ASR ([Cohere Transcribe Docs](https://docs.cohere.com/docs/transcribe)) |
| **Cohere Transcribe 2.0 Nano Lite** | Compact neural ASR (4-bit local build) | 450M Nano-class (4-bit) | 14 languages | 367 MB (Komma) | Lower-RAM quantized Nano build ([Cohere Transcribe Docs](https://docs.cohere.com/docs/transcribe)) |
| **Whisper `medium` (Q5_0 baseline)** | Transformer encoder-decoder | 769M | 99 languages | ~539 MB (GGUF ref) | ~2.9% `LibriSpeech test-clean` ([OpenAI Whisper Paper](https://arxiv.org/abs/2212.04356)) |
| **Whisper `large-v3-turbo` (Q5_0 baseline)** | Pruned Transformer (32 enc / 4 dec) | 809M | 99 languages | ~574 MB (GGUF ref) | Near-`large-v3` accuracy with 4-layer decoder ([Hugging Face Model Card](https://huggingface.co/openai/whisper-large-v3-turbo)) |

## Local hardware timing status: Windows Vulkan vs. macOS Metal

Real-device short-form latency (5s / 15s utterances) and 30-minute meeting throughput (RTF, AMI WER, and peak active RSS) depend heavily on GPU driver versions, memory bandwidth, and thermal state. Rather than publishing synthetic or interpolated timing estimates, we keep **verified Komma runtime memory guarantees** clearly separated from **unmeasured local hardware timing runs** until real reference-rig captures are published:

| Hardware Target | Capture & Compute Backend | Verified Komma Memory Profile | Real-Device Timing Status (5s/15s Latency & 30-Min RTF) |
| :--- | :--- | :--- | :--- |
| **Windows 10/11 (x64 & ARM64)** | WASAPI + Vulkan 1.2+ (CPU fallback) | ~30 MB idle / <200 MB active; auto-unload | Not yet published — real-device Windows Vulkan rig capture required |
| **macOS 13+ (Apple Silicon)** | Core Audio + Apple Metal (CPU fallback) | ~30 MB idle / <200 MB active; auto-unload | Not yet published — real-device Apple Silicon Metal rig capture required |
| **Linux (Ubuntu 22.04+, Fedora, Arch)** | ALSA / PipeWire + Vulkan (UI) & CPU inference | ~30 MB idle / <200 MB active; auto-unload | Not yet published — real-device Linux x64/ARM64 CPU capture required |

## End-to-end local stack footprint (transcription + diarization + enhancement)

Because Komma runs all three stages locally—transcription, speaker diarization (**PyAnnote Segmentation 3.0 + WeSpeaker ResNet34-LM**, 32 MB on ONNX Runtime), and cited rough-note synthesis—total disk and RAM headroom matter as much as single-model throughput.

| Stack Preset | Transcription Model | Diarization | Note Enhancement | Total Verified Disk Size | Target Hardware Tier |
| :--- | :--- | :--- | :--- | :--- | :--- |
| **Compact / 4 GB Floor** | Cohere Transcribe 2.0 Nano Lite (367 MB) | PyAnnote + WeSpeaker (32 MB) | Komma Jot 0.6B (400 MB) | 799 MB | 4–8 GB RAM laptops, CPU fallback or iGPU |
| **Balanced Multilingual** | Cohere Transcribe 2.0 Nano (504 MB) | PyAnnote + WeSpeaker (32 MB) | Komma Jot 0.6B (400 MB) | 936 MB | 8–16 GB RAM daily drivers |
| **Full Long-Meeting Stack** | Parakeet TDT 0.6B v3 (710 MB) | PyAnnote + WeSpeaker (32 MB) | Komma Brief 1.7B (1.85 GB) | 2.59 GB | 16 GB+ Vulkan / Apple Silicon workstations |

## Test directly on your own machine

Hardware variance—especially across Windows GPU drivers, unified memory bandwidth on Apple Silicon, and thermal envelopes—means the most reliable benchmark is still your own laptop. You can [download Komma](/download) for Windows 10/11, macOS 13+ (Apple Silicon), or Linux with a 7-day free trial (no account and no credit card required), review our [$39 one-time pricing](/pricing), inspect the full catalog on [Komma Models](/models), or compare architectural trade-offs in [Parakeet vs. Cohere Transcribe](/blog/local-transcription-models-parakeet-vs-cohere).
