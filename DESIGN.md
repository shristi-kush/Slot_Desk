# SlotDesk design system

Visual language for the campus placement booking desk. Use only these tokens.

## Color

| Token | Hex | Use |
| --- | --- | --- |
| `--color-bg` | `#F7F5F1` | Page background |
| `--color-surface` | `#FFFFFF` | Form panels, list rows |
| `--color-ink` | `#1C1A17` | Primary text |
| `--color-muted` | `#5C574F` | Secondary text, labels |
| `--color-line` | `#D9D3C8` | Dividers, borders |
| `--color-accent` | `#0F5C5C` | Primary actions, open status |
| `--color-accent-hover` | `#0A4545` | Button hover |
| `--color-danger` | `#8B3A2A` | Errors, cancel |
| `--color-booked` | `#6B5E4F` | Booked status text |

No purple or blue gradients, glow, glassmorphism, or decorative icons.

## Typography

| Role | Font | Size / weight |
| --- | --- | --- |
| Brand / display | `"Fraunces", Georgia, serif` | 2rem–2.75rem, 600 |
| Heading | `"Fraunces", Georgia, serif` | 1.25rem–1.5rem, 600 |
| Body | `"Source Sans 3", "Segoe UI", sans-serif` | 1rem, 400 |
| Label / meta | `"Source Sans 3", "Segoe UI", sans-serif` | 0.875rem, 500 |

Load Fraunces and Source Sans 3 from Google Fonts.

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
