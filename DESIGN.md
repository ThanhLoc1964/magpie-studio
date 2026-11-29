# Design System — Lộc Chôm Chỉa Multi-Medium Studio

## 1. Visual Philosophy (Anti-Slop Workbench)

Lộc Chôm Chỉa Studio is an **Operate-mode multi-medium creative workbench** covering **Video**, **AI Image**, and **Slide Presentation Decks** in one persistent desktop studio.

- **Stage-first hierarchy:** The active artwork (9:16 / 16:9 / 1:1 Video artboard, AI Image lightbox, or live interactive 16:9 Slide deck) owns the center of the viewport. Prompt composition docks cleanly at the bottom of the stage, and technical parameters sit inside a quiet `304px` hairline-divided right inspector.
- **Zero AI-slop chrome:** No navy/slate dark grounds, no neon outer glows, no gradients on buttons/chrome/cards/text, no resting card drop shadows, no eyebrow kickers above headings, and no 11-card redundant style wall clogging the workspace.
- **Color belongs to the artwork and live state:** Chrome stays neutral and quiet; vibrant color appears inside the live artwork preview, the compact 4-color Style Swatch bars, active selection markers, and live execution status.

## 2. Four Switchable Studio Skins (`data-studio-skin`)

Users can switch the entire studio's atmosphere live from the bottom-left **Giao diện xưởng** control (persisted in `localStorage("lcc-studio-skin")`):

| Skin ID | Name | Mode | Ground | Surface | Primary Action | Accent (Selection / Live) | Panel Radius | Signature Move |
|---|---|---|---|---|---|---|---|---|
| `darkroom` *(default)* | Phòng tối | Dark | `#0B0B0C` | `#121214` | `#F5F5F2` pill / `#0B0B0C` ink | `#F06246` (Safelight Vermilion) | `10px` | Calibrated obsidian darkroom lightbox; artwork is the sole bright color field |
| `atelier` | Giấy sáng | Light | `#ECEAE4` | `#FFFFFF` | `#161614` / `#FFFFFF` ink | `#1D5FBF` (Studio Cobalt) | `12px` | Warm linen L-frame with inset white drafting sheet & registration crop marks on the artboard |
| `graphite` | Graphite | Dark | `#111113` | `#151518` | `#38BDF8` / `#07131D` ink | `#38BDF8` (Precision Sky) | `0px` | Edge-to-edge flush `1px #25252B` tiled studio seams, compact precision controls |
| `saville` | Saville | Dark | `#0A0A0B` | `#111112` | `#F2F2EF` / `#0A0A0B` ink | `#E5A93C` (Edition Gold) | `2px` | Generous matte black gallery air, sharp architectural edges, 4-color Saville swatch bars on recent editions |

All text tiers across all 4 skins hold `>= 4.5:1` WCAG AA contrast against their grounds and surfaces.

## 3. Typography

- **Primary UI face:** `Be Vietnam Pro` (`400`, `500`, `600`, `700`, `800`) — crisp Vietnamese diacritics across all weights.
- **Technical / Data face:** `JetBrains Mono` (`400`, `500`, `600`) — strictly for technical dimensions (`1080×1920`, `30 FPS`, `−14 LUFS`), slugs, file paths, JSON/Markdown editors, and console logs.
- **Scale & Figures:** Disciplined app-screen scale (`12px` meta/controls, `13px` controls/body, `14px` prompt input/brand, `15–16px` workbench heading, `22px` secondary view headings). All numbers use `font-variant-numeric: tabular-nums`.

## 4. Layout & Responsive Architecture

- **Desktop (`> 1140px`):** `228px` Left Studio Rail | `1fr` Center Stage (`48px` Medium Bar + Illuminated Canvas + Grounded Command Dock) | `304px` Right Properties Inspector.
- **Compact Desktop (`<= 1380px`):** Redundant telemetry readout hides gracefully so medium tabs and the primary CTA stay single-line.
- **Medium / Tablet (`<= 1140px`):** Properties Inspector stacks cleanly below the Stage + Command Dock.
- **Mobile (`<= 860px`):** Left Studio Rail folds into an off-canvas drawer behind a compact `48px` mobile top bar (`#btn-mobile-nav`), keeping the stage and controls full-width with zero horizontal overflow.

## 5. Key Reusable Patterns

- **Tactile Style Swatch Picker (`.active-swatch-trigger` + `.swatch-picker-drawer`):** Replaces heavy poster card walls with a compact 4-color vertical swatch bar + specimen list inside the right inspector.
- **Proportional Scene Rhythm Strip (`.scene-rhythm-bar`):** Displays live scene pacing computed directly from the chosen template and target duration directly beneath the Video artboard.
- **Unified Library (`#view-videos`):** Single studio vault with `Tất cả / Video / Ảnh AI / Slide` filters and medium-appropriate viewers.
- **Custom Studio Checkboxes:** Appearance-normalized `16×16px` controls styled to each skin's border and accent tokens (no harsh white native checkboxes on dark skins).
- **Execution Trace Drawer (`#jobs-drawer`):** Overflow-safe `310px | 1fr` split with 2-line clamped job titles, non-wrapping badges, compact clickable Contact Sheet preview, and XSS-safe Markdown rendering for Antigravity responses.
