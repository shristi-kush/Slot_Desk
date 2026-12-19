# SlotDesk design system

Visual language for the campus placement booking desk. Use only these tokens.

## Color

| Token | Hex | Use |
| --- | --- | --- |
| `--color-bg` | `#FFF8F0` | Page background, panels, inputs |
| `--color-surface` | `#FFF8F0` | Form panels |
| `--color-ink` | `#4B2E2B` | Primary text, labels on caramel fills |
| `--color-muted` | `#8C5A3C` | Secondary text, labels |
| `--color-line` | `#C08552` | Dividers, borders |
| `--color-accent` | `#C08552` | Primary actions, active tab |
| `--color-accent-hover` | `#8C5A3C` | Button hover, links, open status |
| `--color-danger` | `#4B2E2B` | Errors, cancel |
| `--color-booked` | `#8C5A3C` | Booked status text |

No purple or blue gradients, glow, glassmorphism, or decorative icons.

## Typography

| Role | Font | Size / weight |
| --- | --- | --- |
| Brand / display | `"Montserrat", "Century Gothic", "Avenir Next", sans-serif` | 2rem–2.75rem, 600 |
| Heading | `"Montserrat", "Century Gothic", "Avenir Next", sans-serif` | 1.25rem–1.5rem, 600 |
| Body | `"Montserrat", "Century Gothic", "Avenir Next", sans-serif` | 1rem, 400 |
| Label / meta | `"Montserrat", "Century Gothic", "Avenir Next", sans-serif` | 0.875rem, 500 |

Load Montserrat (400, 500, 600) from Google Fonts. Century Gothic and Avenir Next are the similar fallbacks.

## Spacing

Scale: `4, 8, 12, 16, 24, 32, 48, 64` px.

- Page padding: 24px mobile, 48px desktop
- Section gap: 32px
- Row gap: 12px
- Form field gap: 12px

## Layout

- Max content width: 720px, centered
- One primary action per section
- No nested cards; list rows use a top border only
- Status as plain text, not pills

## Motion

- Page enter: opacity 0→1, 200ms ease
- Button hover: background color only, 150ms
- No continuous animation
