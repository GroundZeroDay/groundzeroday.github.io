---
title: "FlipperSOC: Career Day Demonstration"
description: "A handheld cybersecurity education project exploring security telemetry, local analysis, and how a SOC analyst interprets events."
date: "2026-12-30"
topic: "Security Operations"
status: "In progress"
featured: true
published: true
image: "/assets/images/projects/flipper-soc/architecture.png"
image_alt: "Career Day architecture: Flipper Zero or a command-line demo connects to a Linux host, which generates synthetic authentication events, optionally requests local AI interpretation, and records training evidence."
---

## Overview

FlipperSOC started as a way to make cybersecurity more tangible during a career day demonstration. Rather than explain security operations entirely through slides, I wanted to show how an event can become something an analyst can investigate.

The project uses a Flipper Zero as a portable interface to a Linux host. The host does the actual processing; the handheld is not a network sensor or a SIEM by itself.

This is an educational proof of concept, not an attempt to build an enterprise security platform.

## Design and architecture

![FlipperSOC career day architecture showing the handheld interface, Linux bridge, synthetic events, optional local AI and saved evidence.]({{ '/assets/images/projects/flipper-soc/architecture.png' | relative_url }})

The original v1.0.0 design collected basic network configuration on the Linux host and optionally asked a locally hosted Ollama model to summarize it. The handheld communicated with the host over USB.

The subsequent career day release candidate focuses on a deliberately controlled authentication scenario. The demonstration can run from the command line without the handheld, making it easier to test and repeat.

| Component | Responsibility |
| --- | --- |
| Flipper Zero | Handheld interface for commands and results |
| Linux / Python bridge | Coordinates commands, event generation and responses |
| Synthetic authentication events | Provides a repeatable training scenario without real login attempts |
| Local Ollama model | Optional interpretation of the observed events |
| Local evidence | Stores structured event and detection records for later review |

The career day mode defaults to simulated data. Live collection is outside the demonstrated workflow and requires explicit lab configuration.

## Implementation

The demonstration generates four synthetic authentication records: three failed login events followed by one successful login event. It records the sequence as a known training pattern and returns a concise summary for review.

This pattern is a useful starting point for discussing suspicious authentication behavior. It does not establish that an actual system was compromised.

A key design decision is that the demonstration is not dependent on a language model returning a successful response. If local AI is disabled or unavailable, the script returns a deterministic explanation and still attempts to record the evidence. When enabled, the model is intended to help interpret evidence, not to determine the training alert or execute security actions.

I used AI assistance during development, release preparation, test creation and documentation. I ran the release candidate on my Linux system and reviewed the resulting behavior. This distinction matters: code generation is not a substitute for validating what the project actually does.

## Validation

I extracted the career day release candidate into a separate folder, preserving the original development project, and ran the automated checks and the command-line demonstration.

| Check | Observed result |
| --- | --- |
| Automated release checks on Linux | All six tests passed |
| Synthetic authentication demonstration with AI disabled | Four simulated events generated; training detection stored |
| Short local Ollama request | Model returned a response |
| Full authentication demo with AI enabled | Both tested model configurations fell back to the deterministic explanation |
| Handheld build and end-to-end USB workflow for this release candidate | Not yet verified |
| Optional live integrations | Outside the validated career day scope |

The automated checks cover the default demo boundary, AI tool restrictions, empty summaries, explicit lab scope, local HTTP configuration and handling of an unavailable model.

The successful command-line demonstration produced a warning-level training detection with the summary:

```text
SIM AUTH EVENT
FAIL:3 SUCCESS:1

Training pattern: repeated failed logins followed by a success.
Suspicious in context; no real login or compromise occurred.
```

This is a shortened excerpt of the observed fallback output, not a live incident or a handheld screenshot.

## Lessons learned

- A useful security demonstration does not need production-scale infrastructure. Clear, repeatable evidence is more important than additional features.
- Local AI can be useful for explaining telemetry, but a dependable demonstration needs an alternative when the model does not respond as expected.
- Synthetic training data allows a scenario to be repeated without introducing real authentication activity.
- Preparing a project for public sharing is different from running it in a private lab. Machine-specific configuration, runtime state, logs and test credentials must be reviewed separately from the source.

## Current state and next steps

The command-line career day demonstration has been validated in its synthetic mode. The full AI interpretation path still needs investigation, and the current release candidate has not yet been validated end to end on the Flipper Zero.

The project will remain scoped to a career day proof of concept. Source distribution is on hold until the release candidate receives further review. The purpose of this entry is to document the work and the lessons already demonstrated, rather than imply that every planned capability is complete.
