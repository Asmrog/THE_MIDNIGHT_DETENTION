# UI Overhaul Notes

Visual/UX-only pass over `index.html`, `style.css`, and a handful of UI class/icon toggles in `game.js`.
No gameplay systems (physics, AI, audio, cinematic timeline, endings) were changed.

## Design tokens (`style.css` → `:root`)

| Token group | Values | Used for |
|---|---|---|
| Spacing | `--space-1` 8px, `--space-2` 16px, `--space-3` 24px, `--space-4` 32px | All padding/margin/gap on panels, buttons, HUD and modals. 4px is used only as a micro-adjustment at ≤350px. |
| Radii | `--radius-sm` 6px, `--radius-md` 12px, `--radius-lg` 16px | Every card, button, badge, switch and modal. Circular controls keep `50%`. |
| Elevation | `--shadow-sm`, `--shadow-md`, `--shadow-lg` | HUD bar, prompts, alerts, modals, ending cards. |
| Motion | `--transition-fast` 150ms, `--transition-base` 250ms, `--transition-slow` 400ms, `--ease-spring` | Press feedback, tab underline, toggles, card entrances. |
| Glass | `--glass-bg: rgba(8,10,16,.75)`, `--glass-bg-strong`, `--glass-border: rgba(230,184,0,.15)` | Unified HUD bar, settings modal, prompts, alerts, endings. `backdrop-filter: blur(14px)` (10px only on the mobile D-pad). |
| Type | `--font-serif` Cinzel, `--font-sans` Inter, `--font-typewriter` Special Elite, `--font-arabic` Cairo/Amiri | Cinzel for titles and key values, Inter for body/UI, Special Elite for BPM, key badge and version badge, Cairo/Amiri for Arabic. |
| Color | Existing blood/amber/text palette retained | Dark horror aesthetic unchanged. |

## Component changes

- **HUD** — the three former cards are now sections of one `.hud-status-bar` with thin amber dividers, icon + uppercase label + larger value. At ≤768px the objective spans its own row and keys/pulse/settings share the second row. The bar fits 320px without overflow. Cards slide in from their nearest edge when the cinematic ends (`#hud.hud-visible`).
- **Settings button** — 44×44 circular, gear rotates 90° on hover with an amber glow, scales to 0.9 on press, and breathes (opacity 0.7→1 over 3s) until settings are first opened.
- **Interaction prompt** — `[ E ]` key badge (press + glow animation), FontAwesome icon, bounce-in from 20px below, then a gentle float.
- **Alert banner** — icon + text in separate nodes, slide-down/fade-in, opacity-only border glow, 0.5s fade before the original 3.2s hide. Icon is chosen from the message: car / door / key / ghost / warning.
- **Mobile D-pad** — glass blur + inner shadow, amber fill and 0.88 scale on press, W/A/S/D labels (hidden ≤480px), existing `navigator.vibrate(8)` haptic hint retained.
- **Start screen** — pulsing radial-gradient backdrop, red title glow via an opacity-only pseudo-element, rotating conic-gradient shimmer ring on WAKE UP, ghost-styled SETTINGS, and a `v1.1.0 • Built by Ibrahim Anwar` badge.
- **Settings modal** — AUDIO / AI / CREDITS tabs with a sliding amber underline; spring-eased toggle knobs; amber range track with glowing knob; shimmering developer name. Tab switching only toggles `active`/`hidden` classes and `aria-selected`.
- **Cinematic overlay** — delayed letterbox bars and vignette appear after the Phase 1 fade; eyelids, skip button, `data-testid="skip-cinematic"`, and the JS-driven black fade are untouched.
- **End screens** — game-over title glitch (opacity/translate only), 10s skull rotation, Dacia car wobble, Arabic quote handwriting reveal, and rotating conic sunlight rays.

## Accessibility & performance

- Every button/tab/slider has a visible FontAwesome icon and an `aria-label`; tablist/tab/tabpanel roles and `aria-selected` are wired.
- Amber 2px `:focus-visible` outline on all interactive elements (with a sibling outline for hidden checkboxes).
- `prefers-reduced-motion` collapses all animations/transitions to near-instant and disables eyelid transitions.
- Entrances and feedback animate `transform` and `opacity`; glows pulse on pseudo-element opacity instead of repainting `box-shadow` every frame.
- Touch targets are ≥44px (toggle and range have invisible enlarged hit areas).
- Short viewports (≤700px tall) compress the intro stack and scroll it internally; the mobile alert sits below the two-row HUD.

## JS hooks preserved

All original IDs are unchanged. `game.js` additions are limited to:

- UI node lookups (`hudSettings`, `promptIcon`, `alertIcon`, `alertText`).
- `setupSettingsTabs()` — class/attribute toggles only, called from `setupSettingsEvents()`.
- `showAlertBanner()` — writes the message into `#alert-text`, swaps `#alert-icon`'s class, toggles `alert-fade`.
- `checkInteractionPrompt()` — swaps `#prompt-icon`'s class.
- `wakeUpSequence()` — adds `hud-visible` / `mobile-visible` entrance classes.
- `openSettingsModal()` — removes the `settings-hint` class.
- Volume handler — also syncs the `--range-progress` CSS variable.

Arabic strings, `Ibrahim Anwar - 2026`, and all Dacia Duster 2019 references are preserved verbatim.
