---
name: kaur-care-reels
description: Edit Kaur Care talking-head TikToks and Reels from the founder's raw phone footage, in the house style learned from a reference founder-launch reel. Use when a raw video is uploaded for editing, or when writing a reel script or storyboard.
---

> **Note:** the Kaur Care style guide (`.claude/skills/kaur-care-style/SKILL.md`) replaces this skill wherever the two disagree.

# Kaur Care reels: house style

Learned from a founder-launch reference reel (51s, talking head plus app screen recordings).
Copy the technique, never the reference's words, footage or branding.

## Structure (35 to 50 seconds)
1. 0 to 5s: who I am and what I built. One big serif word on screen in the first second ("HI" style).
2. 5 to 18s: ask the viewer a question, then three quick everyday pain examples, one per cut.
3. 18 to 22s: "So I built Kaur Care." Hold on the face, slight punch-in.
4. 22 to 40s: full-screen phone screen recordings of kaurcare.com (postcode search, results, GP brief, letters).
   The screen shows the thing at the second it is named. Captions sit over the screen recording.
5. 40s to end: back to face for the close (consulting line, LSE line, call to action).

## Pace
- A cut or punch-in roughly every 1 to 2 seconds. Remove every pause and breath.
- Alternate wide and close framing between jump cuts (scale 100% then 115%).
- Two or three bigger moments in the whole reel, not one per sentence.

## Captions
- Every spoken phrase captioned, 2 to 5 words at a time, lower-middle (around 65% down), never over the face.
- Small, clean sans (Plus Jakarta Sans 600), white with a soft dark shadow. No boxes, no bouncing.
- Word timings from faster-whisper (base.en) run locally: `scratchpad/stt/bin/python`.

## Brand layer (Kaur Care, not the reference)
- Opening word card: serif (Cormorant Garamond 700), cream text, top-left, first 1 to 2 seconds only.
- Feature labels during screen recordings: small sage (#2D5A47) tag with cream text, upright 12px-style eyebrow.
- End card 2s: sage background, emblem and wordmark, kaurcare.com.
- Never: beige plus orange "AI look", emojis, slow fades on everything, curly script fonts, dashes in on-screen text.

## Sound
- Voice first. No music baked in (the founder adds a sound in the app). Optional soft pop only when a card appears, quieter than voice.

## Rules
- No medical advice, no promised outcomes, no patient stories, no client claims.
- Storyboard table first (time, what is said, what is on screen, what is cut). Render only after approval.
- Output: 1080x1920, 30fps, H.264, AAC, faststart.
- After each round of notes, append the notes below.

## Founder notes
- Wants face-to-camera, not faceless.
- Hook must start with "I built" or "I just graduated from LSE, and I built".
- Typography (v2, approved direction): hook "I built / *this.*" in Cormorant Garamond Bold 210, cream, with "this." in Cormorant SemiBold italic terracotta (#C87A5A), top-left, fades out by 2.2s.
- Captions: Plus Jakarta Sans Bold 100, white with a 5px dark sage (#234738) outline and soft shadow, 330px from the bottom so they sit on the chest. White alone disappears over light clothing.
- Highlight key words in light terracotta (#F0C9B6): LSE, Health Policy, registered nurse, stuck, built, Kaur Care, postcode, employers, organisations, NHS, bio.
- Fonts for libass: Cormorant TTFs converted from @fontsource/cormorant-garamond woff2 with fonttools; Plus Jakarta Sans Bold from public/fonts.
- Always caption "Kaur Care" (speech recognition hears "CoreCare"), and "employers" not "employees".
- Cut overclaims such as "it'll just sort it out for you".

## Length
- TikToks and reels are 30 seconds or less. Write scripts of about 6 short lines (about 70 words).

## Hooks and storytelling
- Formula: hook in 0-2s (said and on screen), tension, payoff, then a question or loop. No "Hi guys".
- Hook types: personal story, insider secret ("Nurses know this. Patients don't."), relatable pain, bold opinion, curiosity or list.
- Arcs: the moment, before/after, building in public, myth vs truth, comment reply. Use "Part 1" series to grow followers.
