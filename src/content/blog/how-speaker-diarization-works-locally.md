---
title: "How Local Speaker Diarization Works"
metaTitle: "Local Speaker Diarization: PyAnnote & WeSpeaker"
slug: "how-speaker-diarization-works-locally"
description: "Learn how local speaker diarization turns raw meeting audio into speaker-labeled transcripts with PyAnnote and WeSpeaker entirely on your device."
publishedAt: "2026-12-30"
updatedAt: "2026-12-31"
author: "Komma Systems Engineering"
tags:
  - "Architecture"
  - "Local AI"
  - "Diarization"
draft: false
ogImage: "/og/blog/how-speaker-diarization-works-locally.png"
---

A raw meeting transcript without speaker labels is almost unreadable. When four people talk over 45 minutes, a wall of unattributed text makes it impossible to tell who committed to an action item, who raised a concern, or who made the final call.

**Speaker diarization** is the process of answering *"who spoke when?"* in an audio stream. Historically, accurate diarization required heavy server clusters. Today, lightweight ONNX neural models run live speaker diarization on a regular laptop CPU in roughly 32 MB of disk space.

## The four stages of local speaker diarization

Modern on-device diarization splits the problem into four clean stages that run alongside speech transcription:

### 1. Voice Activity Detection (VAD)
First, the pipeline filters out silence, keyboard clicks, fans, and background noise so downstream models only process actual speech segments.

### 2. Neural speaker segmentation
A compact segmentation model (such as PyAnnote Segmentation 3.0) scans short sliding windows of audio to detect speaker turns and overlapping speech. Instead of guessing boundaries purely from pauses, the network listens for acoustic shifts in pitch, cadence, and vocal tract characteristics.

### 3. Speaker embeddings (voiceprints)
For each active speech segment, an embedding model (such as WeSpeaker ResNet34-LM) compresses the voice into a fixed-length numeric vector, typically 256 floating-point numbers. Two clips from the same person land close together in cosine similarity, even if they say completely different words.

### 4. Online clustering and local speaker memory
During a live meeting, each new embedding is compared against the speakers already seen in that call:

- If the cosine similarity passes a threshold, the segment is assigned to that existing speaker.
- If it does not match any active speaker, a new speaker cluster is created.
- When you label a speaker with a name (for example, `"Alex"` or `"Dr. Patel"`), that averaged embedding can be stored locally in your own database so future meetings automatically recognize the same voice.

## Why local diarization is so lightweight

Compared to large language models (which can take gigabytes of RAM), diarization models are tiny:

| Component | Typical size | Runtime | Runs on |
| :--- | :--- | :--- | :--- |
| PyAnnote Segmentation 3.0 + WeSpeaker ResNet34-LM | ~32 MB combined | ONNX Runtime | CPU (fast enough for real-time) |

Because the models are small and run efficiently on CPU via ONNX Runtime, they do not compete with your GPU for transcription or note enhancement.

## Getting cleaner speaker separation in real meetings

Even with strong neural embeddings, audio quality shapes diarization accuracy:

1. **Separate your mic from system audio:** Capturing your local microphone on its own channel guarantees you are never confused with a remote speaker, even during crosstalk.
2. **Use headphones when possible:** Speakerphone echo leaks remote voices back into your microphone, which can blur speaker boundaries.
3. **Give speakers a few seconds of clean speech:** Short one-word interjections (`"yeah"`, `"right"`) carry very little vocal signature; embeddings stabilize rapidly after 2 to 3 seconds of continuous speech.

## Keeping voiceprints strictly on-device

Voice embeddings are biometric data. When diarization runs in the cloud—as in tools compared in [Komma vs Otter.ai](/vs/otter-ai) or [Komma vs Fathom](/vs/fathom)—your team's and clients' voice signatures live on someone else's servers. Running PyAnnote + WeSpeaker locally ensures every voiceprint stays on your own computer, where [academic & UX researchers](/use-cases/researchers), [journalists](/use-cases/journalists), and [therapists](/use-cases/therapists) can rename or delete it at any time.

You can see the exact diarization and transcription models Komma ships on our [Models page](/models), read how Komma keeps its entire native runtime near 30 MB at idle in [Built in Rust and GPUI](/blog/rust-gpui-30mb-idle-memory-architecture), review our [$39 one-time pricing](/pricing), or [download Komma](/download) to try local speaker diarization on your own meetings with a 7-day free trial.
