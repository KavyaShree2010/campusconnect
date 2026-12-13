# Design System

## Theme
**Cyber-Futuristic & Minimalist**
Inspired by high-tech synthetic interfaces, terminal screens, and cyberpunk aesthetics. Dark mode by default. The UI should strictly feel like a minimalist digital hub—a premium, futuristic event directory emphasizing discovery and sharp visuals.

## Colors
- **Background (Deep Space):** `#0c101a` to `#040814` (Very dark navy/pure black).
- **Surface (Glass/Panel):** Transparent or a faint tint `rgba(15, 23, 42, 0.4)` with light backdrop blurs. Keep panels very subtle.
- **Primary Accent (Neon Cyan):** `#86e8d2` to `#42E6D0` (Used for primary buttons, data points, thin dividing lines).
- **Secondary Accent (Hot Magenta/Pink):** `#ea118c` to `#FF007F` (Used for thick frame borders, highlights, and glowing text).
- **Text (Pure Tech):** `#F8FAFC` (White for strong headings/primary text).
- **Muted Text (Terminal Gray):** `#64748B` or `#a0aec0` (For secondary info).
- **Borders/Lines:** `rgba(255, 255, 255, 0.15)` or `rgba(66, 230, 208, 0.3)` (for very thin structural geometry lines).

## UI/UX Rules & Layout Geometry
- **Outer Framing:** Consider using thick continuous solid colored borders (e.g., hot magenta) hugging the entire application viewport mimicking a synthetic display frame.
- **Structural Lines:** Use razor-thin 1px horizontal and vertical lines dividing layout spaces, crossing exactly in the middle of sections to form crosshairs or quadrants.
- **Shapes:** Absolute sharp edges (`0px` border-radius). No rounded corners anywhere. 
- **Corners:** Use subtle bounding boxes, corner crosshairs (`⌜ ⌝`), and targeted HUD markers on major containers.
- **Typography Mix:** Mix **Solid** bright white text and **Outlined** (stroke-only) text for large display headings. 
- **Central Focus:** High-contrast, symmetrical hero imagery centered perfectly on screen backgrounds. Background dotted grids (`radial-gradient` or CSS grids) with low opacity.

## Typography
- **Display/Hero:** *Syncopate*, *Orbitron*, or *Bebas Neue* (Tall, rigid, uppercase). Must support thick font weight and CSS text-stroke (outlined text look).
- **Body & Controls:** *Inter* or *Manrope* (Clean, ultra-legible, mostly uppercase with very generous letter-spacing).
- **Technical/Inputs:** *JetBrains Mono*, *Space Mono*, or *Share Tech Mono*. Used for input fields, metadata, links, and HUD labels.