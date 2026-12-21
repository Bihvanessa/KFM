---
name: Unity & Grace
colors:
  surface: '#f7f9ff'
  surface-dim: '#d7dadf'
  surface-bright: '#f7f9ff'
  surface-container-lowest: '#ffffff'
  surface-container-low: '#f1f4f9'
  surface-container: '#ebeef3'
  surface-container-high: '#e5e8ee'
  surface-container-highest: '#e0e3e8'
  on-surface: '#181c20'
  on-surface-variant: '#5d3f3c'
  inverse-surface: '#2d3135'
  inverse-on-surface: '#eef1f6'
  outline: '#926f6b'
  outline-variant: '#e7bdb8'
  surface-tint: '#c00014'
  primary: '#ba0013'
  on-primary: '#ffffff'
  primary-container: '#e31e24'
  on-primary-container: '#fffafa'
  inverse-primary: '#ffb4ab'
  secondary: '#1f5eab'
  on-secondary: '#ffffff'
  secondary-container: '#78acff'
  on-secondary-container: '#003f7d'
  tertiary: '#595c5d'
  on-tertiary: '#ffffff'
  tertiary-container: '#727475'
  on-tertiary-container: '#fafbfc'
  error: '#ba1a1a'
  on-error: '#ffffff'
  error-container: '#ffdad6'
  on-error-container: '#93000a'
  primary-fixed: '#ffdad6'
  primary-fixed-dim: '#ffb4ab'
  on-primary-fixed: '#410002'
  on-primary-fixed-variant: '#93000d'
  secondary-fixed: '#d6e3ff'
  secondary-fixed-dim: '#a8c8ff'
  on-secondary-fixed: '#001b3d'
  on-secondary-fixed-variant: '#00468b'
  tertiary-fixed: '#e1e3e4'
  tertiary-fixed-dim: '#c5c7c8'
  on-tertiary-fixed: '#191c1d'
  on-tertiary-fixed-variant: '#454748'
  background: '#f7f9ff'
  on-background: '#181c20'
  surface-variant: '#e0e3e8'
typography:
  display-lg:
    fontFamily: Manrope
    fontSize: 48px
    fontWeight: '800'
    lineHeight: 56px
    letterSpacing: -0.02em
  headline-lg:
    fontFamily: Manrope
    fontSize: 32px
    fontWeight: '700'
    lineHeight: 40px
  headline-lg-mobile:
    fontFamily: Manrope
    fontSize: 28px
    fontWeight: '700'
    lineHeight: 36px
  headline-md:
    fontFamily: Manrope
    fontSize: 24px
    fontWeight: '600'
    lineHeight: 32px
  body-lg:
    fontFamily: Manrope
    fontSize: 18px
    fontWeight: '400'
    lineHeight: 28px
  body-md:
    fontFamily: Manrope
    fontSize: 16px
    fontWeight: '400'
    lineHeight: 24px
  label-md:
    fontFamily: Manrope
    fontSize: 14px
    fontWeight: '600'
    lineHeight: 20px
    letterSpacing: 0.01em
  nav-item:
    fontFamily: Manrope
    fontSize: 12px
    fontWeight: '500'
    lineHeight: 16px
rounded:
  sm: 0.25rem
  DEFAULT: 0.5rem
  md: 0.75rem
  lg: 1rem
  xl: 1.5rem
  full: 9999px
spacing:
  base: 4px
  xs: 8px
  sm: 16px
  md: 24px
  lg: 48px
  xl: 80px
  gutter: 16px
  margin-mobile: 20px
  margin-desktop: auto
  max-width: 1200px
---

## Brand & Style
The brand personality for this design system is peaceful, welcoming, and grounded in community. It aims to evoke a sense of spiritual belonging and institutional reliability. 

The design style is **Corporate / Modern** with a humanist touch. It utilizes generous whitespace to promote a feeling of serenity and clarity. The visual language balances the authority of established tradition with the accessibility of a modern, mobile-first community hub. By combining clean layouts with soft elevation and friendly typography, the interface remains approachable for all age groups while maintaining a professional digital presence.

## Colors
The color palette is directly derived from the institutional logo to ensure brand continuity. 

- **Primary Red (#E31E24):** Used for primary actions, critical highlights, and the "Give" button to ensure high visibility and energy.
- **Secondary Blue (#1A5BA8):** Utilized for headers, sub-navigation, and secondary call-to-actions to convey trust and stability.
- **Neutrals:** The background system relies on a pure white base with light gray (`#F8F9FA`) surface containers to define sections without introducing visual clutter. Typography uses a deep charcoal (`#212529`) rather than pure black to reduce eye strain and improve reading comfort.

## Typography
This design system uses **Manrope** for its modern, geometric construction and exceptional legibility across all screen sizes. 

- **Headlines:** Use Bold (700) and ExtraBold (800) weights to create a clear information hierarchy. Mobile headlines are scaled down slightly to prevent awkward line breaks while maintaining impact.
- **Body Text:** Set with generous line heights (1.5x minimum) to ensure long-form content, such as sermon notes or blog posts, remains highly readable.
- **Labels:** Used for buttons and navigation items, utilizing a medium weight for clarity against colored backgrounds.

## Layout & Spacing
The system follows a **Fluid Grid** model that transitions into a centered **Fixed Grid** on large displays.

- **Mobile (Up to 767px):** Uses a 4-column grid with 20px side margins and 16px gutters. A sticky bottom navigation bar is mandatory for thumb-friendly reachability.
- **Tablet (768px - 1023px):** Transitions to an 8-column grid. The navigation moves to a top-header format but may retain a mobile-style "Give" floating action button.
- **Desktop (1024px+):** A 12-column grid with a maximum content width of 1200px. Header navigation features horizontal links with soft-shadowed dropdown menus.
- **Spacing Rhythm:** All spacing is based on a 4px/8px baseline grid to ensure mathematical harmony between elements.

## Elevation & Depth
Depth is created through **Tonal Layers** and **Ambient Shadows**. 

- **Level 0 (Base):** The primary background color.
- **Level 1 (Cards/Sections):** White surfaces with a very soft, diffused shadow (0px 4px 20px rgba(0,0,0,0.05)). This is used for event cards and sermon listings.
- **Level 2 (Interactive):** Elements like buttons or active cards use a slightly more pronounced shadow on hover or focus to indicate interactivity.
- **Level 3 (Overlays):** Mobile bottom sheets and desktop dropdowns use a high-elevation shadow (0px 10px 30px rgba(0,0,0,0.1)) to visually separate the foreground task from the background content.

## Shapes
The shape language is defined as **Rounded**, avoiding sharp edges to reinforce the "welcoming" brand pillar.

- **Standard Elements:** Buttons and input fields use a 0.5rem (8px) corner radius.
- **Containers:** Large cards and content blocks use a `rounded-lg` (16px) or `rounded-xl` (24px) radius to create a soft, friendly aesthetic.
- **Specialty:** Small badges or tags may use pill-shapes (full rounding) to differentiate them from functional buttons.

## Components
- **Buttons:** Minimum height of 44px for touch targets. Primary buttons use the logo Red with white text. Secondary buttons use the logo Blue. 
- **Sticky Bottom Nav:** Fixed to the bottom of mobile viewports. Contains four icon/label pairs: Home, Sermons, Events, and Give. The 'Give' icon/button should be visually emphasized with a primary red background or a distinct stroke.
- **Cards:** Used for Events and Sermons. Features a `rounded-lg` radius, Level 1 shadow, and a 16px internal padding.
- **Input Fields:** Outlined style with 1px border in a soft neutral color. On focus, the border transitions to the Secondary Blue.
- **Mobile Bottom Sheets:** For complex inputs like custom donation amounts, use a sliding bottom sheet that covers 60-90% of the screen height, featuring a top "drag handle" affordance.
- **Chips:** Small, rounded labels used for categorizing sermons (e.g., "New Testament," "Family," "Grace").