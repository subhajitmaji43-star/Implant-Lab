# Implant Lab — Orthopaedic Simulator Game Plan

## Concept
Browser minigame/simulator: player places screws / wires / nails in bone under fluoroscopy-style view. Score on trajectory, length, joint avoidance, fracture stability, time, and radiation shots used.

Tagline: "Don't penetrate the joint."

## Why it works
- Visual, tactile, shareable (like Bouncy Ball, but ortho)
- Teaches real skills: screw length, safe corridors, lag vs position, bicortical purchase
- Levels = procedures doctors know; leaderboard = bragging rights
- Funnel to OrthoMCQ: finish level -> 3 MCQs on that procedure -> sign up

## Core gameplay loop (30-60 sec/level)
1. Case card: age, fracture, goal (e.g. "Distal radius: place 4 distal locking screws")
2. Fluoro view (AP, toggle lateral): bone silhouette, fracture line, joint surface highlighted danger zone
3. Player: choose entry point (drag), angle (rotate), drill depth, screw length (slider 10-30mm)
4. Fire screw -> animation + check: in bone? bicortical? joint penetration? too long/short? nerve/vessel danger?
5. Score: Accuracy 40, Safety 30, Length 20, Fluoro shots/time 10. Stars 1-3.
6. Debrief: 2-line teaching point + 1 MCQ. Next level unlock.

## Controls
Mouse/touch drag = entry, scroll/slider = angle & length, button = drill / insert, toggle AP/Lateral.
Mobile-first, one-thumb friendly.

## Levels (MVP -> full)
MVP (v1, 3 levels):
1. Distal radius volar plate — distal screws, avoid joint + dorsal penetration (EPL risk)
2. Ankle syndesmosis / malleolar screw — lag screw across fracture, perpendicular rule
3. Femoral neck cannulated screws — inverted triangle, avoid joint, tip-apex distance

v2:
4. Tibial IM nail — entry point, reaming, distal locking (perfect circles)
5. Pedicle screw (lumbar) — safe corridor, breach grading
6. Scaphoid Herbert screw — central axis
7. Paediatric supracondylar K-wires — avoid ulnar nerve, Baumann angle
8. THR cup position — inclination/anteversion safe zone

## Scoring / fail states
- Joint penetration = instant red flash, -30, "Articular breach!"
- Too long = soft-tissue irritation warning
- Too short / unicortical when bicortical needed = unstable
- Wrong angle = fracture gap opens
- Perfect = "Chef's kiss. Bicortical, extra-articular."

## Tech plan
- v1: single index.html, Canvas 2D, no backend. Host GitHub Pages (like Bouncy Ball).
- Bone shapes: drawn vector silhouettes (no patient X-rays, no copyright issue). Later: your anonymised X-rays as backgrounds if you approve.
- v2: levels.json, leaderboard (local first, then OrthoMCQ login), sound, haptics.
- v3: embed in orthomcq.in, progress sync, paid level packs via Razorpay (web only, not iOS IAP issue).

## Build steps
1. Prototype Level 1 (distal radius) — playable in 1 session
2. You test on phone, tune difficulty/scoring, approve anatomy/teaching points
3. Add Levels 2-3, stars, debrief MCQs
4. Push to new GitHub repo `implant-lab`, Pages live link
5. Share reel: "Can you place the screw without penetrating the joint?" -> OrthoMCQ funnel
6. Analytics: completion rate, share rate, MCQ click-through

## Risks / guardrails
- Education only, not surgical training certification — disclaimer on start screen
- Anatomy simplified; you sign off every level's safe zone before publish
- No patient images without anonymisation + consent check

## Success metric
100 plays -> 20 shares -> 10 OrthoMCQ signups from one reel. Then build v2.
