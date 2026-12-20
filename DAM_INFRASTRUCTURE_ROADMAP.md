# DAM AI Classroom — infrastructure and capability roadmap

This roadmap tracks the remaining items that require real infrastructure, specialist assets or substantial engineering. It intentionally distinguishes code shipped from features that are not yet operational.

## Phase 1 — Secure identity and cloud learner records

Status: frontend integration committed and deployed; Supabase project setup is still required.

- [x] Email/password sign-up and sign-in interface.
- [x] Password reset request flow.
- [x] Per-user learner profile table and cloud-state table.
- [x] Row Level Security policies so a learner can only access their own rows.
- [x] Sync profile, lesson notes, progress, assignments, feedback, study settings and practice code.
- [x] Avoid importing browser data from a different email account.
- [ ] Create the Supabase Free project.
- [ ] Run supabase/schema.sql in the Supabase SQL Editor.
- [ ] Add the Project URL and public anon/publishable key to the Render static site.
- [ ] Configure and test a custom SMTP sender for email confirmation and password resets.
- [ ] Test two accounts, sign-out, password reset, two devices and RLS isolation.

The first cloud version keeps the learner's notes and learning records in one versioned JSON document per account. It is suitable for the first sync release; later work should split large records into dedicated tables and add conflict-aware editing for two devices working at the same time.

## Phase 2 — Full-body humanoid robot characters and animation

Status: twelve procedural humanoid android designs are in the classroom; professional rigged asset packs and expressive animation clips are not yet integrated.

- Source or create appropriately licensed robot GLB assets.
- Verify licences, model scale, polygon count, textures and skeleton before using them.
- Rig the humanoid mesh with shoulder, elbow, wrist, finger, hip, knee, ankle, neck and head joints.
- Add idle, listen, explain, point-to-board, wave, demonstrate, celebrate and rest animation clips.
- Add speech-synchronised mouth shapes and expression controls where the rig supports them.
- Optimise lower-detail variants for phones and low-data mode.

Do not ship a static model and call it fully rigged. Each robot must be checked in the classroom renderer with the actual animation clips.

## Phase 3 — Pronunciation and speaking assessment

Status: the existing speaking lab can use browser speech recognition and text-to-speech, but it does not grade pronunciation accurately.

A possible self-hosted evaluation candidate is OpenPronounce. It reports phoneme-level information and pronunciation scores on CPU, and documents English plus French, Spanish, German, Italian, Portuguese and Dutch. Its first run downloads two 1.2 GB Wav2Vec2 checkpoints, so it must be benchmarked on the target hardware before deployment. Its current licence is AGPL; using it in a distributed closed-source product requires reviewing its licence or obtaining a commercial licence. Its non-English learner validation is more limited than English, so every language needs its own test set and human-reviewed baseline.

- [ ] Benchmark memory, speed and score reliability on the available hardware.
- [ ] Start with a clearly labelled English read-aloud pilot.
- [ ] Collect consented practice recordings and human-rated reference scores.
- [ ] Add word/phoneme feedback, recording replay and retry.
- [ ] Add additional languages only after validating the model and licensing.
- [ ] Keep Qur'an/Tajweed recitation assessment separate and require qualified recitation review; ordinary speech scores are not Tajweed certification.

## Phase 4 — Physics and chemistry laboratories

Status: current labs are starter demonstrations; full subject simulations are not yet present.

- Physics: build focused interactive experiments for motion, forces, energy, circuits, waves, optics, pressure and electricity.
- Chemistry: build molecule construction, bonding, molecular geometry, balancing equations, mole calculations, concentration and reaction-energy activities.
- Each lab should have adjustable variables, a live visual model, units, graph/table output, a prediction prompt and a worked explanation.
- Simulations must state assumptions and limits; a visual model must not be presented as a real laboratory measurement.

The plan is to build DAM-owned web simulations with open libraries and attribution where required. PhET's regular simulations are CC BY-NC 4.0, so they should not be embedded in DAM unless the intended use is confirmed to be non-commercial or an appropriate commercial licence is obtained.

## Phase 5 — Native applications

Status: PWA foundation exists; Android and Windows packages are not yet built.

- Android: use Capacitor to wrap the existing web application, then add native storage, notifications, app lifecycle and offline-download support as needed.
- Windows: use Tauri 2 to package the same web frontend as a lightweight desktop application.
- Reuse the same secure Supabase identity and learner records across web, Android and Windows.
- Build and test signed installers/APKs, update flows, deep links, offline recovery and device permissions.

## Phase 6 — Production readiness

- Test backup/export and account deletion flows.
- Add learner consent and privacy information, especially for minors and voice recordings.
- Add moderation and abuse controls for public AI use.
- Add error reporting and operational health checks without logging passwords, tokens or private lesson content.
- Perform load, security and low-bandwidth tests before inviting a large student population.
