# Memories — Project Specification

> A mobile-optimized web app for capturing and reliving memories through polaroid photography and vinyl-driven voice playback.

---

## 1. Vision & Experience

Memories is an intimate, tactile digital experience that pairs photographs with voice recordings. Every interaction is designed to evoke the feeling of holding a physical polaroid and placing a needle on a record — nostalgic, deliberate, and personal.

The app's signature moment is the **record player interaction**: the user physically spins a vinyl turntable on their phone screen to hear the voice note attached to a memory. The audio plays forward or rewinds based on the direction of rotation, the waveform tracks in real time, and releasing the record triggers a realistic deceleration. This is the core emotional mechanic — it forces the user to be present and intentional when revisiting a memory.

---

## 2. User Roles & Access

| Role | Description |
|---|---|
| **Authenticated User** | Full CRUD access to their own collections and memories. Can share collections. |
| **Anonymous Viewer** | Accesses a shared collection via public URL. Full read-only experience (grid, viewer, record player). No auth required. Cannot create, edit, or delete anything. |

---

## 3. Core Data Model

### 3.1 Entities

**User**
- `id` (UUID, primary key)
- `email` (unique)
- `password_hash`
- `display_name`
- `created_at`

**Collection**
- `id` (UUID, primary key)
- `user_id` (FK → User)
- `title` (string)
- `share_token` (unique, nullable — generated on first share)
- `created_at`
- `updated_at`

**Memory**
- `id` (UUID, primary key)
- `collection_id` (FK → Collection)
- `image_url` (Supabase Storage path)
- `voice_note_url` (Supabase Storage path, nullable)
- `waveform_data` (JSON array of amplitude values, nullable)
- `duration_seconds` (float, nullable)
- `sort_order` (integer)
- `created_at`

### 3.2 Relationships

- A User has many Collections.
- A Collection has many Memories.
- A Memory belongs to exactly one Collection.
- Deleting a Collection cascades to its Memories (and associated storage files).

### 3.3 Constraints

- Voice notes are optional per memory.
- Voice notes have a maximum duration of **60 seconds**.
- Images are always stored as **square crops**.
- `waveform_data` is generated at upload/recording time and persisted so the client never has to re-analyze audio.

---

## 4. User-Facing Screens & Flows

### 4.1 Authentication

**Sign Up**
- Email + password form.
- Minimal fields: email, password, optional display name.
- Redirects to the Collections screen on success.

**Sign In**
- Email + password.
- Redirects to the Collections screen on success.

**Sign Out**
- Accessible from a settings/profile affordance.
- Returns to the Sign In screen.

The auth UI should be simple and on-brand — dark background, warm tones, minimal friction. No social login, no magic links.

### 4.2 Collections Screen

This is the authenticated user's home screen after login.

- Displays all of the user's collections as a vertical list or card layout.
- Each collection card shows the title, a thumbnail (first memory's image or a placeholder), and the memory count.
- **"+ New Collection"** button prominently placed.
- Tapping a collection navigates to its **Browser View**.
- Each collection has a context menu or action for: rename, delete, and share (generate/copy share link).

### 4.3 Browser View (Grid)

This is the primary view for a single collection, showing all memories as polaroids.

**Layout**
- 2-column grid of polaroid cards.
- Dark background (near-black, matching reference images).
- Cards are slightly rotated at random subtle angles (±2–4°) to feel organic and hand-placed, as seen in the reference.
- Generous spacing between cards.

**Polaroid Card**
- White border framing a square image.
- Below the image (still within the white polaroid border): a **static waveform visualization** derived from the memory's actual audio data. Each memory's waveform looks unique. If the memory has no voice note, this area is either blank or shows a subtle placeholder.
- The waveform uses a pink/magenta color palette as shown in the reference images.

**Actions**
- **"+ New memory"** button in the header area (matching the reference pill-shaped button style).
- Tapping a polaroid opens the **Viewer**.
- Long-press or edit mode for reordering or deleting memories.

**Header**
- Collection title displayed prominently (bold, left-aligned, large type — "Memories" style from the reference).
- Back navigation to the Collections screen.

### 4.4 Memory Creation Flow

Triggered by the "+ New memory" button within a collection. This is a **two-step flow**.

**Step 1: Image Capture**
- Option to take a photo (mobile camera via `<input capture>`) or select from the device's photo library.
- Once selected, the image is **cropped to a square**. The app should provide a simple crop interface — a square overlay on the image that the user can pan/zoom within. The crop is mandatory; the user cannot skip it.
- After confirming the crop, the user advances to Step 2.

**Step 2: Voice Note (Optional)**
- The user sees a preview of their cropped image displayed as a polaroid.
- Two options are presented: **Record** or **Upload**.
  - **Record**: A prominent mic button. Tap to start recording, tap again to stop. A live waveform or timer is displayed during recording. Max duration is 60 seconds — recording auto-stops at the limit.
  - **Upload**: File picker filtered to audio formats (`.mp3`, `.m4a`, `.wav`, `.ogg`, `.webm`). Files exceeding 60 seconds are rejected with a clear error message.
- After recording/uploading, the user can **preview** the voice note (simple play/pause).
- **"Save Memory"** button commits the memory. The user can also skip the voice note entirely with a **"Skip"** or **"Save without voice note"** action.
- On save: the image and voice note are uploaded to Supabase Storage, waveform data is computed from the audio, and the Memory record is created in the database.

### 4.5 Viewer

The Viewer is the immersive full-screen experience for a single memory. This is the app's centerpiece.

**Layout (top to bottom)**
1. **Time indicator** — current playback position and total duration (e.g., `0:14 / 0:27`) displayed at the top. Hidden if the memory has no voice note.
2. **Polaroid carousel** — The current memory's polaroid is displayed large and centered. Adjacent memories peek in from the left and right edges (visible in the reference). The polaroid includes the square image and the interactive waveform underneath.
3. **Instruction text** — "turn clockwise to hear the memory" displayed below the polaroid. This hint can fade out after the user's first interaction.
4. **Record player** — A photorealistic vinyl turntable rendered at the bottom half of the screen.

**Background**
- Dark, warm wood texture behind the turntable area (matching the reference).
- The upper portion is a darker, more neutral tone.

**Navigation**
- **Swipe left/right** on the polaroid area to move between memories within the collection.
- Swiping transitions the polaroid with a smooth horizontal slide, and the waveform + audio state resets for the new memory.
- A back/close button returns to the Browser View.

**Waveform (Interactive)**
- Displayed below the image within the polaroid.
- Shows the full waveform of the voice note.
- A **playhead** (vertical line/marker) tracks the current playback position.
- Played portions of the waveform are visually distinguished from unplayed portions (e.g., brighter pink vs. faded pink).
- The waveform updates in real time as the user rotates the record.

**Memories Without Voice Notes**
- The polaroid displays without a waveform.
- The time indicator is hidden.
- The record player is visible but visually "inactive" — the tonearm is resting off the record, or the turntable is dimmed/grayed. This maintains visual consistency while making it clear there's nothing to play.
- The instruction text is hidden or replaced with something like "no voice note."

### 4.6 Record Player — Interaction Design

This section defines the most complex and important interaction in the app.

**Visual Design**
- The turntable must be **high-fidelity and photorealistic**. It should look like a real vinyl record player — a platter with a vinyl record on it, a tonearm, and a base. This can be achieved with a high-quality SVG/image asset layered with CSS transforms for rotation, or a canvas-based rendering.
- The vinyl record itself is the interactive element. The platter and base are static.
- The tonearm should animate into position when the user begins interacting (moves from rest onto the record) and return to rest when playback ends or the memory has no audio.

**Rotational Gesture (Primary)**
- The user places their finger on the vinyl and rotates clockwise to play audio forward.
- Counter-clockwise rotation rewinds/seeks backward through the audio.
- The angular velocity of the user's gesture maps to playback speed. A slow rotation plays audio slowly; a fast spin plays at normal or accelerated speed. There should be a **target "normal playback" rotation speed** that feels natural — roughly one full revolution per 2–3 seconds maps to 1x playback speed.
- The vinyl visually rotates in sync with the user's finger position (direct manipulation — no lag).
- The waveform playhead and time indicator update in real time during rotation.

**Deceleration on Release**
- When the user lifts their finger, the record does not stop immediately.
- It decelerates smoothly over ~0.5–1 second, simulating physical inertia.
- Audio playback speed decreases proportionally during deceleration and stops when the record stops.
- The deceleration curve should feel natural — an ease-out with a slight "drag" quality.

**Tap to Play (Fallback)**
- Tapping the vinyl (or a small play affordance on the turntable) toggles **auto-play**.
- During auto-play, the vinyl spins automatically at a constant speed (1x playback), the waveform tracks, and the time indicator counts up.
- Tapping again pauses auto-play and stops the record (with the same deceleration effect).
- The user can grab the record during auto-play to take over manual control. Releasing it returns to auto-play if it was active, or stops with deceleration.
- Auto-play stops naturally when the audio reaches the end.

**Edge Cases**
- If the user rotates past the end of the audio, the record stops — no looping.
- If the user rewinds past the beginning, the playhead stays at 0:00.
- Very fast spinning should cap at a reasonable max playback speed (e.g., 3x) to avoid jarring audio artifacts.
- The gesture detection must distinguish between a rotation (play/seek) and a horizontal swipe (navigate to next/previous memory). The simplest heuristic: interactions that start on the vinyl area are rotations; interactions that start on the polaroid area are swipes.

### 4.7 Sharing

- From the Collections screen or within the Browser View, the user can tap a "Share" action for a collection.
- On first share, a unique `share_token` is generated and a public URL is constructed: `https://<domain>/share/<share_token>`.
- The URL is copied to the clipboard (with a confirmation toast).
- The share link can be regenerated (invalidating the old one) or revoked.

**Shared View**
- Visiting the share URL renders the **Browser View** and **Viewer** for that collection.
- The experience is identical to the authenticated view — polaroid grid, tapping into the viewer, record player, swiping between memories — except:
  - No "+ New memory" button.
  - No edit/delete/reorder capabilities.
  - No collection title editing.
  - No navigation to other collections.
  - No auth UI shown.
- If the share token is invalid or revoked, a friendly error page is displayed.

---

## 5. Technical Architecture

### 5.1 Stack

| Layer | Technology |
|---|---|
| Framework | Next.js 14+ (App Router) |
| Language | TypeScript |
| Styling | Tailwind CSS + CSS Modules for complex animations |
| Database | Supabase (Postgres) |
| Auth | Supabase Auth (email/password) |
| File Storage | Supabase Storage (two buckets: `images`, `voice-notes`) |
| Audio Processing | Web Audio API (waveform generation on the client) |
| Deployment | Vercel (recommended) |

### 5.2 Project Structure (Single Repo)

The application is a single Next.js repository. Key organizational boundaries:

```
/app
  /(auth)          → Sign in, sign up pages
  /(main)          → Authenticated layout (collections, browser, viewer)
  /share/[token]   → Public shared collection (no auth layout)
/components
  /ui              → Generic UI components (buttons, inputs, modals, toasts)
  /polaroid        → Polaroid card and frame components
  /waveform        → Static waveform renderer, interactive waveform tracker
  /turntable       → Record player visual, rotation gesture handler, audio engine
  /collection      → Collection cards, list, creation modal
  /memory          → Memory creation flow (image crop, voice recorder, upload)
/lib
  /supabase        → Supabase client, server-side helpers, storage utilities
  /audio           → Waveform analysis, audio playback controller
  /gestures        → Rotation gesture detection, deceleration physics
  /sharing         → Share token generation and validation
/hooks             → Custom React hooks (useRotation, useAudioPlayback, etc.)
/types             → TypeScript type definitions
/public
  /assets          → Turntable images/SVGs, textures, static assets
```

### 5.3 Key Technical Modules

**5.3.1 Rotation Gesture Engine**

This module interprets touch events on the vinyl into angular displacement.

- Tracks `touchstart`, `touchmove`, `touchend` on the turntable element.
- Computes the angle between the touch point and the center of the vinyl on each move event.
- Emits a stream of angular deltas (positive = clockwise, negative = counter-clockwise).
- On `touchend`, applies a deceleration curve using `requestAnimationFrame`, emitting decreasing deltas until velocity reaches zero.
- Exposes a clean API: `onRotate(deltaAngle)`, `onDecelerationComplete()`.

**Completion Criteria:** The rotation feels like direct manipulation with no perceptible lag. Deceleration is smooth and physically convincing. The module correctly handles edge cases like multi-touch, rapid direction changes, and very slow or very fast gestures.

**5.3.2 Audio Playback Controller**

This module maps angular displacement to audio playback position.

- Maintains a `currentTime` state for the active voice note.
- Consumes angular deltas from the Rotation Gesture Engine and translates them to time deltas (based on a defined "degrees per second of audio" ratio).
- Uses the Web Audio API for playback with variable speed support.
- Handles auto-play mode: plays at 1x speed, emits synthetic angular deltas to keep the vinyl spinning.
- Clamps `currentTime` between 0 and duration.
- Caps effective playback speed at ~3x.

**Completion Criteria:** Audio scrubbing is smooth and responsive. Forward and reverse both work. Auto-play toggles correctly. Audio does not glitch at speed boundaries. Playback stops cleanly at audio end.

**5.3.3 Waveform Analyzer & Renderer**

Two responsibilities: generating waveform data from audio, and rendering it.

- **Analysis**: Uses the Web Audio API (`OfflineAudioContext` + `AnalyserNode`) to extract amplitude data from an audio file. Produces a fixed-length array (e.g., 80–120 samples) of normalized amplitude values. This runs once at upload/recording time and the result is persisted in the database.
- **Static Renderer**: Draws the waveform as vertical bars within the polaroid. Used on the Browser View grid. Pink/magenta color palette. Each bar's height corresponds to an amplitude sample.
- **Interactive Renderer**: Same visual, but with a playhead overlay. Bars to the left of the playhead are "active" (brighter), bars to the right are "inactive" (faded). The playhead position is driven by the Audio Playback Controller's `currentTime`.

**Completion Criteria:** Waveforms are visually distinct per memory and accurately represent the audio's character. The interactive waveform tracks smoothly in real time. The static waveform matches the reference aesthetic.

**5.3.4 Turntable Visual**

The photorealistic record player rendering.

- The base, platter, and tonearm are high-quality image assets (PNG or SVG) layered and positioned with CSS.
- The vinyl record is a separate element that receives a CSS `transform: rotate(Xdeg)` driven by the cumulative angle from the gesture engine.
- The tonearm animates between "resting" (off-record) and "playing" (on-record) positions using CSS transitions.
- The overall rendering must feel premium — no aliasing artifacts, smooth rotation at 60fps, and natural shadow/lighting on the assets.

**Completion Criteria:** The turntable looks photorealistic and high-quality on mobile screens. The vinyl rotates smoothly at 60fps with no jank. The tonearm transition is polished. The wood-texture background complements the turntable.

**5.3.5 Image Crop Module**

Handles square cropping of uploaded images.

- Presents the selected image with a fixed square overlay.
- The user can pan and pinch-to-zoom the image behind the overlay.
- On confirm, the crop is applied client-side (canvas-based) and the resulting square image is uploaded.
- The crop interaction must be smooth on mobile — no lag, correct handling of touch gestures.

**Completion Criteria:** Cropping is intuitive and responsive. The output is always a perfect square. The module handles various input aspect ratios (landscape, portrait, already square).

**5.3.6 Voice Recorder**

In-browser voice recording using the MediaRecorder API.

- Requests microphone permission on first use.
- Displays a live recording indicator (pulsing icon, elapsed timer).
- Auto-stops at 60 seconds.
- Outputs audio in a web-friendly format (WebM/Opus or MP3).
- Provides playback preview after recording.
- Handles permission denial gracefully with a clear message.

**Completion Criteria:** Recording works reliably on iOS Safari and Android Chrome. The UI clearly communicates recording state. The 60-second limit is enforced. Output audio quality is good.

### 5.4 Storage Architecture

**Supabase Storage Buckets**

| Bucket | Contents | Access |
|---|---|---|
| `images` | Square-cropped memory images | Public read (images are served via public URLs for performance). Write requires auth. |
| `voice-notes` | Audio recordings and uploads | Public read (needed for shared collections). Write requires auth. |

File naming convention: `{user_id}/{collection_id}/{memory_id}.{ext}`

**Row Level Security (RLS)**

All database tables use Supabase RLS policies:
- Users can only read/write their own Collections and Memories.
- The shared collection endpoint uses a server-side query that bypasses RLS (using a service role key) to fetch collection data by `share_token`.

### 5.5 API Routes

The app uses Next.js Server Actions and/or Route Handlers for backend logic:

- **Auth**: Handled by Supabase Auth client library (no custom routes needed).
- **Collections CRUD**: Create, read, update, delete collections. Generate/revoke share tokens.
- **Memories CRUD**: Create (with file uploads), read, update sort order, delete (with storage cleanup).
- **Shared Collection**: Public endpoint that fetches a collection + its memories by `share_token`. No auth required.
- **Waveform Processing**: Waveform analysis happens client-side, but the result is sent to the server as part of memory creation.

---

## 6. Mobile Optimization

This is a **mobile-first** application. Desktop is not a primary target but should not be broken.

- All touch interactions (rotation, swiping, cropping, recording) are designed for touch screens.
- The viewport is optimized for phone screens (375–430px width).
- The record player turntable is sized to fill the lower portion of the screen without requiring scrolling in the Viewer.
- Performance budgets: the Viewer must render at 60fps during rotation on mid-range phones (e.g., iPhone 12, Pixel 6).
- Images are served in optimized formats (WebP where supported) and appropriate sizes via Supabase image transforms or Next.js `<Image>`.
- Touch event handling uses `{ passive: false }` where needed to prevent scroll interference during rotation gestures.
- The app should be installable as a PWA (manifest, service worker for basic offline shell) but this is a stretch goal, not a launch requirement.

---

## 7. Visual Design Direction

The aesthetic is **warm, nostalgic, and tactile** — a digital space that feels analog.

**Color Palette**
- Background: near-black (#0A0A0A to #111111)
- Polaroid frame: warm white (#F5F0EB)
- Waveform: pink/magenta gradient (#FF4D8D → #FF8FB1)
- Text: off-white (#E8E0D8)
- Accents: warm gold/amber for interactive elements

**Typography**
- A distinctive serif or hand-written display font for headings ("Memories", collection titles).
- A clean, readable sans-serif for body text, timestamps, and UI labels.
- Avoid generic system fonts. The typography should reinforce the nostalgic, personal tone.

**Textures & Atmosphere**
- Wood grain texture behind the turntable (warm, dark brown tones).
- Subtle grain/noise overlay on dark backgrounds for depth.
- Polaroid cards have very subtle drop shadows to feel like they're resting on a surface.
- The random slight rotation on grid polaroids (±2–4°) reinforces the "scattered on a table" feeling.

**Iconography**
- Minimal. Use simple line icons for actions (back, share, delete, add).
- The record player and polaroids carry the visual weight — UI chrome should recede.

---

## 8. Acceptance Criteria Summary

The project is considered complete when all of the following are met:

### Authentication
- [ ] User can sign up with email/password.
- [ ] User can sign in and is redirected to their collections.
- [ ] User can sign out.
- [ ] Unauthenticated users are redirected to sign in (except shared links).

### Collections
- [ ] User can create a new collection with a title.
- [ ] User can view all their collections on the home screen.
- [ ] User can rename and delete collections.
- [ ] Deleting a collection removes all associated memories and storage files.
- [ ] User can generate a share link for a collection.
- [ ] User can revoke/regenerate a share link.

### Memory Creation
- [ ] User can upload or capture an image within a collection.
- [ ] Image is cropped to square via an interactive crop UI.
- [ ] User can record a voice note in-browser (max 60s, auto-stop).
- [ ] User can upload a pre-recorded audio file (max 60s, validated).
- [ ] User can skip the voice note and save an image-only memory.
- [ ] Waveform data is generated from the audio and stored in the database.

### Browser View
- [ ] Memories are displayed as polaroid cards in a 2-column grid.
- [ ] Each polaroid shows the square image and a unique static waveform (or blank if no audio).
- [ ] Polaroids have subtle random rotation for organic feel.
- [ ] Tapping a polaroid opens the Viewer.

### Viewer
- [ ] Current memory is displayed as a large, centered polaroid with interactive waveform.
- [ ] Adjacent memories are partially visible on the edges.
- [ ] Swiping left/right navigates between memories.
- [ ] Time indicator shows current position and total duration.
- [ ] Record player turntable is rendered at the bottom of the screen with high visual fidelity.
- [ ] Instruction text ("turn clockwise to hear the memory") is displayed and fades after first interaction.

### Record Player Interaction
- [ ] Clockwise rotation on the vinyl plays audio forward.
- [ ] Counter-clockwise rotation rewinds audio.
- [ ] Rotation speed maps proportionally to playback speed.
- [ ] Releasing the record triggers smooth, realistic deceleration.
- [ ] The vinyl visually rotates in sync with the user's finger at 60fps.
- [ ] Tapping the vinyl toggles auto-play (record spins, audio plays at 1x).
- [ ] User can grab the record during auto-play to take manual control.
- [ ] Waveform playhead tracks in real time during all playback modes.
- [ ] Playback stops at audio end (no looping). Rewind stops at 0:00.
- [ ] Tonearm animates between resting and playing positions.
- [ ] Memories without voice notes show an inactive/disabled turntable state.

### Sharing
- [ ] Shared link loads the full Browser View + Viewer experience for the collection.
- [ ] No authentication is required to access a shared link.
- [ ] Shared view is read-only (no create, edit, delete, or reorder actions).
- [ ] Invalid/revoked share links show an appropriate error page.

### Performance & Quality
- [ ] Viewer renders at 60fps during vinyl rotation on mid-range mobile devices.
- [ ] Touch gestures (rotation, swiping, cropping) are responsive with no lag.
- [ ] Images are optimized for mobile loading times.
- [ ] The turntable graphic is photorealistic and visually polished.
- [ ] The overall aesthetic matches the dark, warm, nostalgic design direction.

---

## 9. Out of Scope (V1)

The following are explicitly not part of the initial release:

- Light mode or theme switching.
- Social login or passwordless auth.
- Collaborative editing (multiple users contributing to one collection).
- Desktop-optimized layout.
- PWA / offline mode.
- Push notifications.
- Memory captions or text annotations.
- Video memories.
- Analytics or usage tracking.
- Monetization or payment.