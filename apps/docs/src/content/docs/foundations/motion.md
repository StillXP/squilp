---
title: Motion
description: Durations and easings for functional motion, which stops when the device asks for reduced motion.
---

## Overview

Motion in Squilp is functional: it shows where something came from or went, or that something changed. There is no decorative motion in v1. When the device asks for reduced motion, it stops.

## Tokens

| Token | For |
| --- | --- |
| `motion.duration.instant` | No animation: 0 ms |
| `motion.duration.fast` | Small changes, such as a hover or a toggle: 120 ms |
| `motion.duration.normal` | Most transitions: 200 ms |
| `motion.duration.slow` | Large elements, such as a sheet or dialog: 320 ms |
| `motion.easing.standard` | Moving or changing on screen |
| `motion.easing.enter` | Coming onto the screen |
| `motion.easing.exit` | Leaving the screen |

## Usage

- The bigger the element or the distance, the longer the duration.
- Use `motion.easing.enter` for things that appear and `motion.easing.exit` for things that leave.
- Never use motion as the only sign that something happened.

## Platforms

- **CSS:** `transition: opacity var(--squilp-motion-duration-fast) var(--squilp-motion-easing-standard)`. Every duration drops to 0 when the device asks for reduced motion.
- **Tailwind:** `duration-fast` and `ease-standard`, which follow reduced motion too.
- **React Native:** `theme.ios.motion.duration.fast` in ms, and each easing as cubic Bézier points. Components check the device's reduce motion setting themselves.
- **Figma:** not in the library, because Figma cannot bind durations or easings to anything.

## Accessibility

- Every animation respects reduced motion (WCAG 2.3.3).
- Nothing flashes more than three times a second.
