# BuxarLive — Design System

> **Version 1.1** | *"Buxar ki Dhadkan, Har Khabar Apna"*
> Last updated: May 2026

---

## Table of Contents

1. [Brand Identity](#1-brand-identity)
2. [Design Tokens](#2-design-tokens)
3. [Color Palette](#3-color-palette)
4. [Typography](#4-typography)
5. [Spacing & Grid](#5-spacing--grid)
6. [Shadows & Elevation](#6-shadows--elevation)
7. [Border Radius](#7-border-radius)
8. [Z-Index Scale](#8-z-index-scale)
9. [Iconography](#9-iconography)
10. [Component Library](#10-component-library)
11. [Component States](#11-component-states)
12. [Screen Layouts](#12-screen-layouts)
13. [Navigation Architecture](#13-navigation-architecture)
14. [Micro-interactions & Animations](#14-micro-interactions--animations)
15. [Motion Tokens](#15-motion-tokens)
16. [Dark Mode](#16-dark-mode)
17. [Accessibility](#17-accessibility)
18. [Platform-Specific Notes](#18-platform-specific-notes)
19. [Design Assets](#19-design-assets)

---

## 1. Brand Identity

### Brand Name
**BuxarLive** — *Buxar ki Dhadkan, Har Khabar Apna*

### Tagline Usage

| Context | Text |
|---------|------|
| Primary | "Buxar ki Dhadkan" |
| Secondary | "Har Khabar Apna" |
| Onboarding CTA | "Padho aur Kamao" |
| Community voice | "Apni awaaz bane" |

### Brand Personality

| Trait | Description |
|-------|-------------|
| **Local Hero** | Knows Buxar inside out — hyper-local, block-level relevance |
| **Helper** | Rewards you for reading, sharing, and contributing |
| **Storyteller** | Makes news feel personal, not distant or bureaucratic |
| **Trustworthy** | Warm and approachable, never tabloid-sensational |

### Tone of Voice
- **Language**: Bhojpuri/Hinglish mix — readers should feel spoken *to*, not at
- **Register**: Friendly, informal; never cold or overly formal
- **Encouragement**: Celebrate reader actions ("Wah! Aaj ka pehla khabar padha!")
- **Community-first**: Amplify local voices, cite local reporters by name

### Naming Conventions (for UI copy)
| Feature | Preferred label | Avoid |
|---------|----------------|-------|
| Coins | "Buxar Coins" / "🪙 Sikke" | "Points" |
| Article | "Khabar" | "Article" / "Post" |
| Reporter | "Patrakar" | "Author" |
| Breaking | "Taza Khabar 🔴" | "Flash" |
| Notifications | "Suchna 🔔" | "Alerts" |

---

## 2. Design Tokens

> All tokens are consumed as CSS variables in NativeWind / React Native StyleSheet. Define once in `tokens.ts` and import app-wide.

```ts
// tokens.ts
export const tokens = {
  // --- Color ---
  color: {
    primary50:  '#E3F2FD',
    primary100: '#BBDEFB',
    primary400: '#42A5F5',
    primary500: '#208AEF',  // Brand primary
    primary600: '#1A6FC4',
    primary700: '#1554A0',
    neutral50:  '#FAFAFA',
    neutral100: '#F5F5F5',
    neutral200: '#EEEEEE',
    neutral300: '#E0E0E0',
    neutral500: '#9E9E9E',
    neutral700: '#616161',
    neutral900: '#212121',
    success:    '#4CAF50',
    warning:    '#FF9800',
    error:      '#E53935',
    info:       '#2196F3',
    coinGold:   '#FFD700',
    coinBronze: '#CD7F32',
    coinText:   '#8B6914',
  },

  // --- Typography ---
  font: {
    hindi:   'Noto Sans Devanagari',
    display: 'Inter',
    mono:    'JetBrains Mono',
  },
  fontSize: {
    h1: 28, h2: 24, h3: 20, h4: 18,
    bodyLg: 16, body: 14, bodySm: 13,
    caption: 12, tiny: 10,
  },

  // --- Spacing (base 4px) ---
  space: {
    1: 4,  2: 8,  3: 12,  4: 16,  5: 20,
    6: 24, 8: 32, 10: 40, 12: 48,
  },

  // --- Border Radius ---
  radius: {
    sm: 6, md: 8, lg: 12, xl: 16, full: 9999,
  },

  // --- Motion ---
  duration: {
    instant: 0,  fast: 150,  normal: 300,  slow: 500,  xslow: 800,
  },
  easing: {
    standard:    'cubic-bezier(0.4, 0, 0.2, 1)',
    decelerate:  'cubic-bezier(0, 0, 0.2, 1)',
    accelerate:  'cubic-bezier(0.4, 0, 1, 1)',
    spring:      'spring(1, 200, 20, 0)',  // react-native-reanimated
  },

  // --- Z-Index ---
  z: {
    base: 0, card: 10, fab: 20, dropdown: 30,
    sticky: 40, bottomNav: 50, modal: 60,
    toast: 70, overlay: 80,
  },
};
```

---

## 3. Color Palette

### Primary Colors

| Token | Hex | Usage |
|-------|-----|-------|
| `--primary-50` | `#E3F2FD` | Light backgrounds, badge fills |
| `--primary-100` | `#BBDEFB` | Hover states, selection highlight |
| `--primary-400` | `#42A5F5` | Active tab indicator, inline links |
| `--primary-500` | `#208AEF` | **Brand primary** — CTA buttons, header, active icons |
| `--primary-600` | `#1A6FC4` | Pressed/active state |
| `--primary-700` | `#1554A0` | Text on light backgrounds, active badges |

### Neutral Colors

| Token | Hex | Usage |
|-------|-----|-------|
| `--neutral-50` | `#FAFAFA` | Screen background |
| `--neutral-100` | `#F5F5F5` | Card background, input fill |
| `--neutral-200` | `#EEEEEE` | Dividers, borders, skeleton base |
| `--neutral-300` | `#E0E0E0` | Disabled states, placeholder text |
| `--neutral-500` | `#9E9E9E` | Secondary text, captions, metadata |
| `--neutral-700` | `#616161` | Body text |
| `--neutral-900` | `#212121` | Headings, primary text |

### Semantic Colors

| Token | Hex | Usage |
|-------|-----|-------|
| `--success` | `#4CAF50` | Coins earned, active streak, success states |
| `--warning` | `#FF9800` | Streak at risk, pending withdrawal |
| `--error` | `#E53935` | Breaking news dot, form errors, red badges |
| `--info` | `#2196F3` | Info cards, AI badge background |

### Badge Rarity Colors

| Rarity | Hex | Ring | Animation |
|--------|-----|------|-----------|
| Common | `#9E9E9E` | Gray, no glow | None |
| Rare | `#2196F3` | Silver + soft blue glow | Subtle pulse |
| Epic | `#9C27B0` | Gold ring + inner glow | Shimmer |
| Legendary | `#FF6F00` | Rainbow shimmer | Pulse + particles |

> **Usage rule**: Never use Legendary animation outside the Badge Earn Modal. In list views, show the Legendary ring without full animation to avoid visual noise.

### Coin / Reward Colors

| Token | Hex | Usage |
|-------|-----|-------|
| `--coin-gold` | `#FFD700` | Coin icon, earned amount display |
| `--coin-bronze` | `#CD7F32` | Spent coins, muted/historic state |
| `--coin-text` | `#8B6914` | Text rendered on coin-colored backgrounds |

### Dark Mode Overrides

| Token | Light | Dark |
|-------|-------|------|
| `--bg-primary` | `#FAFAFA` | `#121212` |
| `--bg-card` | `#FFFFFF` | `#1E1E1E` |
| `--bg-surface` | `#F5F5F5` | `#2C2C2C` |
| `--text-primary` | `#212121` | `#F5F5F5` |
| `--text-secondary` | `#616161` | `#B0B0B0` |
| `--border` | `#EEEEEE` | `#333333` |
| `--shadow` | `rgba(0,0,0,0.08)` | `rgba(0,0,0,0.4)` |

---

## 4. Typography

### Font Stack

| Role | Font | Fallback | Notes |
|------|------|----------|-------|
| Hindi headings & body | Noto Sans Devanagari | System | Load via Google Fonts |
| English UI & content | Inter / SF Pro | system-ui, sans-serif | Prefer SF Pro on iOS |
| Monospace (codes, UPI) | JetBrains Mono | Courier New | Wallet/code display only |

### Type Scale

| Level | Size | Line Height | Weight | Letter Spacing | Usage |
|-------|------|-------------|--------|----------------|-------|
| H1 | 28px | 36px | 700 Bold | -0.5px | Breaking news title, hero headline |
| H2 | 24px | 32px | 700 Bold | -0.3px | Screen titles |
| H3 | 20px | 28px | 600 SemiBold | 0 | News card title |
| H4 | 18px | 24px | 600 SemiBold | 0 | Section headers, modal titles |
| Body-LG | 16px | 24px | 400 Regular | 0 | Article body content |
| Body | 14px | 20px | 400 Regular | 0 | Default UI text |
| Body-SM | 13px | 18px | 400 Regular | 0.1px | Card metadata, captions |
| Caption | 12px | 16px | 500 Medium | 0.2px | Badges, timestamps, category tags |
| Tiny | 10px | 14px | 600 SemiBold | 0.5px | Badge tier labels (ALL CAPS) |

### NativeWind / Tailwind v4 Theme Extension

```ts
// tailwind.config.ts
export const theme = {
  extend: {
    fontFamily: {
      hindi:   ['Noto Sans Devanagari', 'sans-serif'],
      display: ['Inter', 'system-ui', 'sans-serif'],
      mono:    ['JetBrains Mono', 'Courier New', 'monospace'],
    },
    fontSize: {
      'h1':       ['28px', { lineHeight: '36px', fontWeight: '700', letterSpacing: '-0.5px' }],
      'h2':       ['24px', { lineHeight: '32px', fontWeight: '700', letterSpacing: '-0.3px' }],
      'h3':       ['20px', { lineHeight: '28px', fontWeight: '600' }],
      'h4':       ['18px', { lineHeight: '24px', fontWeight: '600' }],
      'body-lg':  ['16px', { lineHeight: '24px' }],
      'body':     ['14px', { lineHeight: '20px' }],
      'body-sm':  ['13px', { lineHeight: '18px', letterSpacing: '0.1px' }],
      'caption':  ['12px', { lineHeight: '16px', fontWeight: '500', letterSpacing: '0.2px' }],
      'tiny':     ['10px', { lineHeight: '14px', fontWeight: '600', letterSpacing: '0.5px' }],
    },
  },
}
```

### Hindi / Devanagari Usage Rules
- Always use `font-hindi` for Bhojpuri/Hindi copy — never render Devanagari in Inter
- Line height should be at least **1.5× font size** for Devanagari for comfortable reading
- Avoid italic for Devanagari; use bold for emphasis instead

---

## 5. Spacing & Grid

### Base Unit: **4px**

| Token | px | Tailwind | Typical Usage |
|-------|----|----------|---------------|
| `space-1` | 4px | `p-1` | Micro gaps, icon padding |
| `space-2` | 8px | `p-2` | Tight inline spacing |
| `space-3` | 12px | `p-3` | Button padding, chip padding |
| `space-4` | 16px | `p-4` | Standard card padding, screen horizontal edges |
| `space-5` | 20px | `p-5` | Section breathing room |
| `space-6` | 24px | `p-6` | Modal padding, list item spacing |
| `space-8` | 32px | `p-8` | Card group gaps |
| `space-10` | 40px | `p-10` | Major section separators |
| `space-12` | 48px | `p-12` | Bottom nav safe area padding |

### Layout Grid

| Property | Value | Notes |
|----------|-------|-------|
| Max content width | 480px | Mobile-first; never enforce on smaller screens |
| Screen horizontal padding | 16px | Applied to `SafeAreaView` wrapper |
| Card column count (phone) | 1 | Full-width cards in vertical feed |
| Card column count (tablet) | 2 | Side-by-side grid |
| Card gap (vertical) | 12px | Between feed items |
| Card gap (horizontal) | 12px | In grid layouts |
| Bottom nav height | 56px + safe area | Always add `useSafeAreaInsets().bottom` |
| Sticky header height | 56px | + `useSafeAreaInsets().top` |

### Touch Target Sizes

| Target type | Minimum size | Notes |
|-------------|-------------|-------|
| Interactive icon | 44×44px | iOS HIG minimum |
| Button | 48px height | Full-width or ≥120px wide |
| List item tap area | Full width × 48px min | No cramped tappable rows |
| Chip/filter pill | 32px height | Horizontal scroll |

---

## 6. Shadows & Elevation

| Level | Y | Blur | Spread | Color | Usage |
|-------|---|------|--------|-------|-------|
| 1 — Subtle | 1px | 3px | 0 | `rgba(0,0,0,0.08)` | Standard cards |
| 2 — Raised | 2px | 6px | 0 | `rgba(0,0,0,0.10)` | Raised cards, bottom sheet handle |
| 3 — Float | 4px | 12px | 0 | `rgba(0,0,0,0.12)` | Modals, FAB, dropdowns |
| 4 — Nav | -2px | 12px | 0 | `rgba(0,0,0,0.08)` | Bottom nav bar (shadow goes upward) |

```ts
// tailwind.config.ts — shadow tokens
boxShadow: {
  'card':   '0 1px 3px rgba(0,0,0,0.08)',
  'raised': '0 2px 6px rgba(0,0,0,0.10)',
  'modal':  '0 4px 12px rgba(0,0,0,0.12)',
  'nav':    '0 -2px 12px rgba(0,0,0,0.08)',
  'fab':    '0 4px 16px rgba(32,138,239,0.30)',  // brand-tinted FAB shadow
}
```

> **Dark mode**: Multiply shadow alpha by 5× (e.g. `rgba(0,0,0,0.40)`) since dark surfaces don't reveal depth naturally through lightness. Also rely more on `border` than shadows on dark backgrounds.

---

## 7. Border Radius

| Token | Value | Tailwind | Usage |
|-------|-------|----------|-------|
| `rounded-sm` | 6px | `rounded-sm` | Badges, small status tags |
| `rounded-md` | 8px | `rounded-md` | Buttons, inputs, category chips |
| `rounded-lg` | 12px | `rounded-lg` | Cards, floating dropdowns |
| `rounded-xl` | 16px | `rounded-xl` | Bottom sheet top corners, hero image |
| `rounded-2xl` | 20px | `rounded-2xl` | Feature banners, onboarding cards |
| `rounded-full` | 9999px | `rounded-full` | Avatars, pill badges, coin icons |

---

## 8. Z-Index Scale

| Layer | Value | Elements |
|-------|-------|----------|
| `z-base` | 0 | Default content |
| `z-card` | 10 | Raised cards, image overlays |
| `z-fab` | 20 | Floating action buttons |
| `z-dropdown` | 30 | Autocomplete, dropdowns |
| `z-sticky` | 40 | Sticky header, sticky category chips |
| `z-bottom-nav` | 50 | Bottom tab bar |
| `z-modal` | 60 | Bottom sheets, modals, dialogs |
| `z-toast` | 70 | Toast notifications, coin earn toast |
| `z-overlay` | 80 | Badge earn celebration overlay, full-screen overlays |

---

## 9. Iconography

### Icon Libraries

| Library | Usage |
|---------|-------|
| **Expo Symbols** (SF Symbols on iOS) | Primary system icons — navigation, actions |
| **Lucide React Native** | Supplementary icons where SF Symbols unavailable |
| **Custom SVG** | Badge rarity frames, coin icon, BuxarLive logo mark |

### Icon Sizes

| Size | Usage |
|------|-------|
| 24px | Navigation bar icons, primary actions |
| 20px | Secondary actions (like, share, bookmark) |
| 16px | Inline content icons (clock, eye, play) |
| 14px | Status indicators (verified, breaking dot) |
| 32–64px | Badge display (size varies by context) |

### Stroke Weight
- Navigation / action icons: **Outline** (inactive), **Filled** (active/selected)
- Status dots: Always **filled**
- Do not mix stroke weights within the same component

### Key Icon Map

| Function | Expo Symbol | Lucide fallback |
|----------|-------------|-----------------|
| Home | `house.fill` | `Home` |
| News feed | `newspaper.fill` | `Newspaper` |
| Trending | `flame.fill` | `TrendingUp` |
| Coins | `dollarsign.circle.fill` | `Coins` |
| Badge / Trophy | `seal.fill` | `Medal` |
| Notification | `bell.fill` | `Bell` |
| Share | `square.and.arrow.up` | `Share2` |
| Like | `heart.fill` | `Heart` |
| Save | `bookmark.fill` | `Bookmark` |
| Comment | `message.fill` | `MessageCircle` |
| Play | `play.fill` | `Play` |
| Audio/TTS | `waveform` | `Radio` |
| Breaking dot | `circle.fill` (red) | `Circle` |
| Search | `magnifyingglass` | `Search` |
| Settings | `gearshape.fill` | `Settings` |
| Camera (submit) | `camera.fill` | `Camera` |

---

## 10. Component Library

### 10.1 Buttons

| Variant | Default Style | Use Case |
|---------|--------------|----------|
| **Primary** | `bg-primary-500 text-white rounded-md px-6 py-3 font-semibold shadow-card` | Main CTAs, login |
| **Secondary** | `bg-neutral-100 text-neutral-700 rounded-md px-6 py-3 border border-neutral-200` | Alternative actions |
| **Ghost** | `text-primary-500 bg-transparent px-3 py-2` | Inline text actions |
| **Danger** | `bg-error text-white rounded-md px-6 py-3` | Delete, deactivate |
| **Icon** | `w-11 h-11 rounded-full bg-neutral-100 items-center justify-center` | Like, share, save |
| **Pill** | `rounded-full px-4 py-2 bg-primary-50 text-primary-600 text-caption` | Category filter chips |
| **Loading** | Same as Primary + spinner, `opacity-80`, non-interactive | Async CTA |

**Button anatomy**: `[Leading Icon?] Label [Trailing Icon?]` — icons always 20px

---

### 10.2 News Card

```
┌──────────────────────────────────┐
│  [Featured Image — 16:9]         │  ← aspect-[16/9], rounded-t-lg
│  ──────────────────────────────  │
│  🔴 Crime  ·  5 min ago          │  ← Category chip (caption) + timestamp
│                                  │
│  Title line that can go up to    │  ← H3, 2 lines max (line-clamp-2)
│  two lines before truncating     │
│                                  │
│  👁 1.2k  ❤ 340  💬 12  🪙 +2  │  ← Stats row (caption, neutral-500)
└──────────────────────────────────┘
```

| Property | Spec |
|----------|------|
| Image | Cloudinary `w_400,h_225,c_fill,f_webp,q_auto` |
| Title | H3, `line-clamp-2`, `text-neutral-900` |
| Category chip | `bg-primary-50 text-primary-700 rounded-sm px-2 py-0.5 text-caption` |
| Breaking chip | `bg-error text-white rounded-sm px-2 py-0.5 text-caption` |
| Coin pill | `bg-coin-gold/20 text-coin-text rounded-full px-2 py-0.5 text-tiny` |
| Card padding | 12px horizontal, 12px vertical (inner) |
| Card rounding | `rounded-lg` (12px) |
| Card shadow | `shadow-card` |

---

### 10.3 Breaking News Banner

```
┌─ 🔴 LIVE ────────────────────────────────────────┐
│  Buxar mein badi khabar: Ganga bridge bandh ...   │  ← Marquee, loops
└──────────────────────────────────────────────────┘
```

| Property | Spec |
|----------|------|
| Background | `bg-error` `#E53935` |
| Text | White, `font-semibold`, Body-SM |
| "LIVE" pill | `bg-white text-error rounded-sm px-1.5 py-0.5 text-tiny font-bold` |
| Animation | Horizontal marquee, 30px/s, looping, pause on press |
| Tap action | Navigate to Breaking News list |
| Height | 36px fixed |

---

### 10.4 AI Summary Card

```
┌─ 🤖 AI Saransh ──────────────────┐
│                                   │
│  Is khabar ka saransh yah hai ki  │
│  Buxar mein naya pul...           │
│                                   │
│  [AI Generated] · Not verified    │  ← Disclaimer, tiny text
└───────────────────────────────────┘
```

| Property | Spec |
|----------|------|
| Background | `bg-primary-50` |
| Left border | 3px solid `--primary-500` |
| Border radius | `rounded-md` (right corners only) |
| Icon | `✨` sparkle or robot emoji, 16px |
| Disclaimer | `text-tiny text-neutral-400` |
| Expand | "Poora padhen →" ghost link if truncated |

---

### 10.5 Audio Player (TTS)

```
Compact (default):
┌─────────────────────────────────────┐
│  ▶  ──────────────●──────  2:30    │  ← Waveform scrubber
│     Audio sunein (Hindi)  1×       │  ← Speed selector
└─────────────────────────────────────┘

Expanded (on tap):
┌─────────────────────────────────────┐
│  [Waveform visualization]           │
│  ▶  00:45 ──────●─────── 2:30      │
│  [1×]  [1.5×]  [2×]                │  ← Speed
│  ≪ Peeche  ▶ Play  Aage ≫          │
└─────────────────────────────────────┘
```

| State | Visual |
|-------|--------|
| Idle | ▶ icon, waveform gray |
| Playing | ⏸ icon, waveform animates in primary-500 |
| Paused | ▶ icon, waveform frozen |
| Loading | Spinner, "Audio load ho raha hai..." |
| Error | `⚠ Audio unavailable` in warning color |

---

### 10.6 Bottom Tab Bar

```
┌──────────────────────────────────────┐
│   🏠        📰        🔔        👤   │
│  Home    Category   Notif.  Profile  │
│   ●                                  │  ← Active dot (primary-500)
└──────────────────────────────────────┘
```

| Property | Spec |
|----------|------|
| Height | 56px + `insets.bottom` (safe area) |
| Background | `bg-white` / `bg-[#1A1A1A]` dark |
| Active icon | `text-primary-500` + dot indicator below |
| Inactive icon | `text-neutral-400` |
| Notification badge | Red filled circle, count up to "9+" |
| Tab label | `text-tiny` (10px), visible always |
| Shadow | `shadow-nav` |

---

### 10.7 Badge Display

```
Small (32×32) — grid view:
┌────┐
│ 🏆 │
└────┘  Label below (tiny, truncate)

Medium (48×48) — shelf/collection:
┌──────┐
│  🏆  │
└──────┘  Badge Name (caption)
          Rarity pill

Large (64×64) — earn modal/detail:
┌────────┐
│   🏆   │  ← Ring animation (rarity-specific)
└────────┘  Badge Name (H4)
            "Rare · Earned 14 May" (caption)

Locked:
┌────┐
│ 🔒 │  ← Grayscale overlay + lock icon
└────┘  "Complete 10 reads" hint
```

---

### 10.8 Coin Display

```
Balance:   🪙 1,250         ← Gold icon, bold tabular nums
Earned:    🪙 +50           ← success color (#4CAF50)
Spent:     🪙 -100          ← error color (#E53935)
Toast:     🪙 +2 Coins!     ← Green pill, slides up, 2.5s
```

> **Number formatting**: Always use Indian locale formatting — `1,250` not `1250`. Use `Intl.NumberFormat('en-IN')`.

---

### 10.9 Input Fields

| Variant | Style | Notes |
|---------|-------|-------|
| Text | `border border-neutral-300 rounded-md px-4 py-3` | Standard inputs |
| Search | `bg-neutral-100 rounded-xl px-4 py-3 pl-10` | With magnifier icon |
| UPI ID | `border border-neutral-300 rounded-md px-4 py-3 font-mono` | Monospace font |
| TextArea | Same as Text, `min-h-[100px]`, `textAlignVertical: 'top'` | Comments, report |
| Picker / Select | Native iOS/Android picker component | Don't fake a select in RN |
| OTP Input | 6 boxes, `w-10 h-12 text-center border rounded-md` | — |

**Input states:**

| State | Border | Label | Helper |
|-------|--------|-------|--------|
| Default | `neutral-300` | `neutral-700` | `neutral-500` |
| Focused | `primary-500`, 2px | `primary-500` | — |
| Filled | `neutral-300` | `neutral-900` | — |
| Error | `error` | `error` | Error message below |
| Disabled | `neutral-200`, bg `neutral-100` | `neutral-400` | — |
| Success | `success` | `neutral-900` | ✓ green helper |

---

### 10.10 Bottom Sheet

| Property | Spec |
|----------|------|
| Library | `@gorhom/bottom-sheet` |
| Snap points | `['30%', '50%', '92%']` |
| Handle | 4×32px pill, `bg-neutral-300`, centered, 12px top margin |
| Background | `bg-white`, `rounded-xl` top corners |
| Backdrop | `rgba(0,0,0,0.5)`, tap to dismiss |
| Scroll | `BottomSheetScrollView` inside for long content |

**Use cases**: Share sheet, filter panel, comment input, withdrawal form, leaderboard

---

### 10.11 Pull to Refresh

| Property | Spec |
|----------|------|
| Component | `expo-modules` `RefreshControl` |
| Color | `primary-500` |
| Pull threshold | 80px |
| Loading text | "Khabar refresh ho rahi hai..." |
| Post-refresh | Re-fetch active React Query queries |

---

### 10.12 Skeleton Loaders

| Property | Spec |
|----------|------|
| Base color | `neutral-200` |
| Highlight | `neutral-100` (shimmer wave) |
| Animation | Linear gradient sweep, left-to-right, 1.5s ease-in-out infinite |
| Shapes | Match the real component's layout exactly |
| Count | Show 3 skeleton cards on initial feed load |

---

### 10.13 Toast / Snackbar

| Type | Background | Icon | Duration |
|------|-----------|------|----------|
| Coin earned | `success/90` green | 🪙 | 2.5s |
| Badge earned | — (use full modal) | — | — |
| Error | `error/90` | ⚠ | 4s |
| Info | `info/90` | ℹ | 3s |
| Share success | `success/90` | 📤 | 2s |

- Position: 80px above bottom nav bar
- Entry: Slide up + fade in (300ms)
- Exit: Fade out (200ms)
- Max 1 toast visible at a time; queue subsequent

---

### 10.14 Empty States

| Screen | Illustration | Headline | CTA |
|--------|-------------|----------|-----|
| No news | Empty newspaper | "Abhi koi khabar nahi" | "Refresh karein" |
| No notifications | Bell with zzz | "Koi suchna nahi" | — |
| No saved articles | Empty bookmark | "Koi saved khabar nahi" | "News padhein" |
| No coins | Empty wallet | "Abhi coins nahi" | "Khabar padho, kamao" |
| Offline | Cloud with cross | "Internet nahi hai" | "Dobara try karein" |

---

### 10.15 Polls

```
┌─ 📊 Aapka kya maanna hai? ──────────┐
│                                      │
│  Kya Buxar mein metro aana chahiye? │
│                                      │
│  [████████░░░░░] 62%  Haan          │
│  [███░░░░░░░░░░] 25%  Nahi          │
│  [░░░░░░░░░░░░░] 13%  Pata nahi     │
│                                      │
│  1,204 log maan chuke hain           │
│  Poll 2 din mein khatam hoga         │
└──────────────────────────────────────┘
```

- Bar fill: `primary-500`, user's choice gets `primary-700` border
- Vote state: Animate bar fill on selection (300ms ease-out)
- Locked (voted): Show percentages + total count
- Coins: `🪙 +1` on vote (shown as small badge)

---

## 11. Component States

Every interactive component must implement all 5 states:

| State | Visual Treatment |
|-------|-----------------|
| **Default** | Base design |
| **Hovered** *(web/tablet)* | 5% darker bg or `primary-50` highlight |
| **Pressed** | Scale 0.97, color darkened one step (e.g. `primary-600`) |
| **Focused** | 2px `primary-500` ring (accessibility) |
| **Disabled** | `opacity-40`, no interaction, cursor not-allowed |
| **Loading** | Spinner replaces icon/label, non-interactive |
| **Error** | Red border/icon, error helper text |
| **Success** | Green indicator, checkmark |

### Press Feedback (React Native)

```tsx
// Always use Pressable, not TouchableOpacity
<Pressable
  style={({ pressed }) => [
    styles.button,
    pressed && { opacity: 0.85, transform: [{ scale: 0.97 }] }
  ]}
  android_ripple={{ color: 'rgba(32,138,239,0.15)', borderless: false }}
>
  {children}
</Pressable>
```

---

## 12. Screen Layouts

### 12.1 Splash Screen

| Element | Spec |
|---------|------|
| Background | `primary-500` `#208AEF` |
| Logo | White, centered, 80×80px |
| App name | H2, white, 8px below logo |
| Tagline | Caption, `primary-100`, 4px below name |
| Animation | Logo scale-in 0→1 (500ms spring) → auto-navigate |
| Duration | 2.0s then proceed to Onboarding or Home |

---

### 12.2 Onboarding (3 Slides)

| Slide | Illustration | Headline | Sub-copy |
|-------|-------------|----------|----------|
| 1 | News reading illustration | "Buxar ki Taza Khabar" | "Roz ka samachaar, sirf aapke liye" |
| 2 | Coins / rewards graphic | "Padho aur Kamao" | "Har khabar padhne par coins milenge" |
| 3 | Friends sharing illustration | "Dosto ko Bulao" | "Refer karein aur ₹50 tak kamao" |

Controls: dot indicator + Skip (ghost, top-right) + Next / **Get Started** (primary CTA)

---

### 12.3 Login Screen

```
┌──────────────────────────────┐
│                              │
│         [Logo 64px]          │
│          BuxarLive           │
│      Buxar ki Dhadkan        │
│                              │
│  ┌────────────────────────┐  │
│  │  [G]  Google se Login  │  │  ← Primary, full-width
│  └────────────────────────┘  │
│                              │
│  ─────── ya ────────         │
│                              │
│  ┌────────────────────────┐  │
│  │ 📱  Phone se Login     │  │  ← Secondary (future)
│  └────────────────────────┘  │
│                              │
│  🔒 Aapki jaankari           │
│     surakshit hai            │  ← Privacy note, caption
│                              │
│  By logging in, you agree    │
│  to our Terms & Privacy      │  ← Tiny, hyperlinked
└──────────────────────────────┘
```

---

### 12.4 Home Feed

```
┌──[Status Bar]────────────────────────┐
├──[Sticky Header]─────────────────────┤
│  BuxarLive [logo]        🔍  🔔      │  ← Search + notif icons
├──[Breaking Banner]───────────────────┤
│  🔴 LIVE  Buxar me badi khabar...    │  ← Marquee
├──[Category Chips]────────────────────┤
│  All | Local | Crime | Politics | …  │  ← Horizontal scroll
├──[Content Area — ScrollView]─────────┤
│  🔥 Trending Today         See all → │
│  [Card] [Card] [Card] →             │  ← Horizontal scroll
│  ─────────────────────────────────  │
│  [Featured Hero Card — big]          │
│                                      │
│  [News Card]                         │
│  [News Card]                         │
│  ─── [AdMob Native Banner] ───       │
│  [News Card]                         │
│  [Poll Card]                         │
│  [News Card]                         │
│  [News Card]                         │
│  ─── [AdMob Native Banner] ───       │
│  [Infinite scroll trigger]           │
│  [Skeleton × 3 on load]              │
└──────────────────────────────────────┘
┌──[Bottom Tab Bar + Safe Area]────────┐
│  🏠 Home  📰 Cat  🔔 Notif  👤 Profile │
└──────────────────────────────────────┘
```

---

### 12.5 News Detail Screen

```
┌──[Navigation Bar — sticky]───────────┐
│  ← Back                    🔖  ⋮    │  ← Back, Bookmark, More
├──[Content — ScrollView]──────────────┤
│  [Hero Image — full width]           │
│  🔴 Breaking  ·  Crime               │
│                                      │
│  Headline (H1, max 3 lines)          │
│  📅 15 May 2026 · 👁 2.4k · 5 min   │
│                                      │
│  ┌─ 🤖 AI Saransh ────────────────┐  │
│  │ "Is khabar ka saransh..."      │  │
│  └────────────────────────────────┘  │
│                                      │
│  [▶ Audio sunein  2:30  1×]         │  ← TTS player
│                                      │
│  Article body (Body-LG)              │
│  …                                   │
│  [Inline image]                      │
│  …                                   │
│  [Video embed]                       │
│                                      │
│  🏷 #buxar  #crime  #politics        │
│  ✍ Ramesh Kumar, Patrakar            │
│                                      │
│  🪙 +2 coins earned for reading     │  ← Shown after 80% scroll
│                                      │
│  ── Sambandhi Khabar ──              │
│  [Card]  [Card]                      │
│                                      │
│  ── 48 Tippani ──                    │
│  [Comment]  [Reply ×2]               │
│  [Load more]                         │
└──────────────────────────────────────┘
┌──[Sticky Action Bar]─────────────────┐
│  ❤ 234  💬 48  🔖 Save  📤 Share    │
└──────────────────────────────────────┘
```

**Coin trigger**: Award `+2` coins after user has scrolled ≥80% of the article body, with a minimum dwell time of 30 seconds. Show toast confirmation.

---

### 12.6 Profile Screen

```
┌──────────────────────────────────────┐
│  [Cover gradient: primary-500 → 700] │
│  [Avatar 64px — bottom-left]         │
│          Aditya Kumar                │
│          @aditya_buxar               │
│                                      │
│  ┌── Level 4: Khabar Guru ─────────┐ │
│  │  ████████░░░░  1,250 / 2,000 pts│ │  ← XP bar
│  └──────────────────────────────── ┘ │
│                                      │
│  🏆 Badges (6 earned)           →   │
│  [🥇][🏅][⭐][🎖][🥈][🏆]  [+2 locked] │
│                                      │
│  🪙 1,250   📤 45 shared   🔥 12-day │
│                                      │
│  ─────────────────────────────────  │
│  📖 Saved       📚 History          │
│  📊 My Stats    ⚙️ Settings         │
│  👥 Refer       💰 Wallet           │
│  📸 Khabar Bhejo                    │
└──────────────────────────────────────┘
```

---

### 12.7 Refer & Earn Screen

```
┌──────────────────────────────────────┐
│  ← Refer & Earn                      │
│                                      │
│  [Referral hero illustration]        │
│  "Dosto ko bulao, coins kamao!"      │
│                                      │
│  Aapka referral code:                │
│  ┌──────────────────────────────┐    │
│  │  BUX3F9A2B            [📋]   │    │
│  └──────────────────────────────┘    │
│                                      │
│  [📤 WhatsApp par share karein]      │  ← Primary CTA
│  [🔗 Link copy karein]               │  ← Secondary
│                                      │
│  ┌──────┐  ┌──────┐  ┌──────┐       │
│  │  12  │  │  600 │  │  1st │       │
│  │ Refs │  │Coins │  │ Rank │       │
│  └──────┘  └──────┘  └──────┘       │
│                                      │
│  Progress: 5 / 25 referrals          │
│  [████░░░░░░░░░░░░░░]  20%           │  ← Progress bar
│  "20 more for Legendary badge!"      │
│                                      │
│  [🏆 Leaderboard dekhein]            │
└──────────────────────────────────────┘
```

---

### 12.8 Wallet / Withdraw Screen

```
┌──────────────────────────────────────┐
│  ← Wallet                            │
│                                      │
│        🪙                            │
│      1,250 Coins                     │
│      = ₹125.00                       │
│                                      │
│  [💳 Withdraw karein]                │  ← Enabled if ≥500 coins
│  (Min ₹50 · UPI ke zariye)           │
│                                      │
│  ── Haaliya Transactions ───         │
│  🟢 +50   Referral bonus             │
│  🟢 +2    Read: Buxar ghat khabar    │
│  🔴 -500  Withdrawal #W023           │
│  🟢 +5    Share: Crime news          │
│  🟢 +10   7-day streak bonus         │
└──────────────────────────────────────┘
```

---

## 13. Navigation Architecture

### 13.1 Stack Structure

```
RootStack
├── SplashScreen          (2s auto-navigate, no back)
├── OnboardingScreen      (3 slides, first-launch only)
├── LoginScreen
├── ReferralCodeScreen    (optional, from deep link)
├── LocationSetupScreen
├── InterestSelectionScreen
│
└── MainTabs (BottomTabNavigator)
    │
    ├── HomeStack
    │   ├── HomeFeed              (default)
    │   ├── NewsDetail
    │   ├── LiveBlog
    │   ├── CategoryBrowse
    │   ├── CategoryNews
    │   ├── TagPage
    │   ├── LocationPage
    │   ├── SearchScreen
    │   ├── PollScreen
    │   └── PollResults
    │
    ├── CategoriesStack
    │   └── CategoryGrid → CategoryNews → NewsDetail
    │
    ├── NotificationsStack
    │   ├── NotificationsList
    │   └── NotificationDetail
    │
    └── ProfileStack
        ├── MyProfile             (default)
        ├── EditProfile
        ├── MyBadges
        ├── Leaderboard
        ├── SavedNews → NewsDetail
        ├── ReadHistory → NewsDetail
        ├── MyStats
        ├── ReferAndEarn
        ├── Wallet
        ├── Withdraw
        ├── CitizenSubmit
        ├── MySubmissions
        ├── Settings
        └── HelpFAQ
```

### 13.2 Deep Link Routes

| URL | Target | Notes |
|-----|--------|-------|
| `buxarlive://auth/callback` | Home (with token) | Google OAuth return |
| `buxarlive://news/:id` | NewsDetail | Direct article open |
| `buxarlive://refer/:code` | Login → ReferralCode | Pre-fill referral |
| `buxarlive://category/:slug` | CategoryNews | Category landing |
| `https://buxarlive.in/news/:slug` | NewsDetail | Web → app universal link |

### 13.3 Back Navigation Rules

| Screen | Back behavior |
|--------|--------------|
| HomeFeed | No back (tab root) |
| NewsDetail | Back to previous list/feed |
| Modals / Bottom Sheet | Dismiss on swipe down or backdrop tap |
| Onboarding | No back (disable hardware back on Android) |
| Login | No back if unauthenticated |

---

## 14. Micro-interactions & Animations

### 14.1 Page Transitions

| Transition | Animation | Duration |
|-----------|-----------|----------|
| Push (stack) | Slide left | 300ms standard |
| Modal | Slide up | 350ms decelerate |
| Tab switch | Instant | 0ms |
| Bottom sheet open | Spring slide up | 400ms spring |

### 14.2 Like / Heart

1. User taps heart → scale `1.0 → 1.3 → 1.0` + fill color change
2. Duration: 300ms, spring easing
3. Haptic: `Haptics.impactAsync(ImpactFeedbackStyle.Light)`

### 14.3 Coin Earn Toast

- Toast slides up from 80px above bottom bar
- Coin icon bounces in (scale spring)
- "+N" count animates up (count-up, 500ms)
- Auto-dismiss after 2.5s with fade out

### 14.4 Badge Earn Modal

- Full-screen overlay (z-overlay), `rgba(0,0,0,0.85)` bg
- Badge icon: scale `0 → 1.2 → 1.0` (600ms spring)
- Legendary only: Confetti/particle burst using `react-native-confetti-cannon`
- "Badhai ho! 🎉" headline, badge name H2, rarity pill
- Buttons: "Share Badge" (primary) · "Continue" (ghost)
- Auto-dismiss after 5s if no interaction

### 14.5 Pull to Refresh

- Native `RefreshControl`, `tintColor: primary-500`
- Copy: "Khabar refresh ho rahi hai..."

### 14.6 Skeleton Shimmer

- Base: `neutral-200`; shimmer sweep: `rgba(255,255,255,0.6)`
- Duration: 1.5s ease-in-out, infinite loop
- Library: `react-native-skeleton-placeholder` or `Reanimated` gradient

### 14.7 Streak Fire

| Streak Days | Flame Color | Pulse |
|-------------|-------------|-------|
| 0–2 | `neutral-300` gray | None |
| 3–6 | `warning` `#FF9800` orange | Slow pulse (2s) |
| 7+ | `error` `#E53935` red | Fast pulse (1s) |

### 14.8 Breaking News Ticker

- Speed: 30px/s, seamless loop
- Pause on press-hold; resume on release

### 14.9 Count-Up Animation

- Library: `react-native-reanimated` with `useSharedValue` + `withTiming`
- Duration: 500ms (< 100), 1s (100–999), 1.5s (1000+)
- Easing: `Easing.out(Easing.cubic)`

### 14.10 Scroll-to-Top FAB

- Appears after scrolling 400px down in feed
- Circular, `primary-500`, `shadow-fab`
- Taps: scroll to top + hide
- Entry/exit: fade + scale (200ms)

---

## 15. Motion Tokens

```ts
// motion.ts
export const motion = {
  duration: {
    instant:  0,
    fast:     150,   // Micro feedback (ripples, highlights)
    normal:   300,   // Most transitions
    slow:     500,   // Count-ups, badge scale
    xslow:    800,   // Celebration, onboarding
  },
  easing: {
    standard:   [0.4, 0, 0.2, 1],   // Most UI transitions
    decelerate: [0, 0, 0.2, 1],     // Elements entering screen
    accelerate: [0.4, 0, 1, 1],     // Elements leaving screen
    sharp:      [0.4, 0, 0.6, 1],   // Quick snaps
  },
  spring: {
    default:    { damping: 20, stiffness: 200 },   // General spring
    bouncy:     { damping: 10, stiffness: 180 },   // Badge earn, coin
    snappy:     { damping: 30, stiffness: 300 },   // Bottom sheet
  },
};
```

**Rule**: All decorative animations respect `prefers-reduced-motion`. Use `useReduceMotion()` from `react-native-reanimated` and fall back to instant transitions when enabled.

---

## 16. Dark Mode

### Implementation

```ts
// Detect system preference
const colorScheme = useColorScheme(); // 'light' | 'dark'

// Manual override stored in Zustand + MMKV
const { theme, setTheme } = useThemeStore();
const activeTheme = theme === 'system' ? colorScheme : theme;
```

### Color Mapping

| Component | Light | Dark |
|-----------|-------|------|
| Screen background | `neutral-50` `#FAFAFA` | `#121212` |
| Card background | `white` `#FFFFFF` | `#1E1E1E` |
| Surface / input bg | `neutral-100` `#F5F5F5` | `#2C2C2C` |
| Tab bar background | `white` | `#1A1A1A` |
| Primary text | `neutral-900` | `neutral-50` |
| Secondary text | `neutral-500` | `#B0B0B0` |
| Border / divider | `neutral-200` | `#333333` |
| Shadow | `rgba(0,0,0,0.08)` | `rgba(0,0,0,0.4)` |
| Breaking banner | `error` (same) | `error` (same) |
| Primary button | `primary-500` (same) | `primary-500` (same) |

### Image Handling in Dark Mode

- News images: Apply `brightness(0.85)` (15% dim)
- Avatars: No dimming
- Badge icons: Maintain original rarity colors — no darkening
- Illustrations: Provide separate dark variants where possible

### Shadows in Dark Mode

Reduce box shadows; prefer `border: 1px solid #333` for card separation instead, as shadows are invisible on dark backgrounds.

---

## 17. Accessibility

### Minimum Standards

| Criteria | Requirement |
|----------|------------|
| Color contrast (text) | ≥ 4.5:1 (WCAG AA) for body text |
| Color contrast (large text) | ≥ 3:1 for H1–H3 |
| Touch target size | ≥ 44×44px for all interactive elements |
| Tap feedback | Every tap must have visual + optional haptic feedback |
| Screen reader | All interactive elements have `accessibilityLabel` |
| Focus order | Logical reading order (top-left → bottom-right) |

### React Native Accessibility Props

```tsx
// Required on every interactive element
<Pressable
  accessibilityRole="button"
  accessibilityLabel="Like this article"
  accessibilityState={{ selected: isLiked }}
  accessible={true}
>

// News cards
<Pressable
  accessibilityRole="link"
  accessibilityLabel={`${title}. ${category}. ${timeAgo}. ${viewCount} views.`}
>

// Images
<Image
  accessibilityLabel="Photo of Buxar Ghat at sunset"
  accessibilityRole="image"
/>

// Coin display
<Text accessibilityLabel={`You have ${coins} Buxar coins`}>
  🪙 {coins}
</Text>
```

### Font Scaling

- Support iOS Dynamic Type and Android font scaling up to **1.5×**
- Test all layouts at 1.0×, 1.3×, and 1.5× scale
- Never hard-code `fontSize` without `allowFontScaling` consideration
- Use `maxFontSizeMultiplier={1.3}` on truncated UI elements (tab labels, badges) to prevent layout break

### Hindi / Devanagari Accessibility

- Screen readers in Hindi work best with explicit `accessibilityLanguage="hi"` on Devanagari text blocks
- Provide English fallback labels for icon-only buttons

---

## 18. Platform-Specific Notes

### iOS

| Concern | Guidance |
|---------|----------|
| Safe area | Use `useSafeAreaInsets()` for notch/dynamic island padding |
| Bottom nav | Add `insets.bottom` to tab bar height |
| Haptics | `expo-haptics` — `impactAsync(Light)` for taps, `notificationAsync(Success)` for coins |
| Fonts | SF Pro auto-used in Inter slots via system font; test Devanagari with Noto |
| Scroll | Use `ScrollView` with `scrollIndicatorInsets` matching content insets |
| Share sheet | `expo-sharing` for native iOS share sheet |
| Back gesture | Full swipe-back gesture supported; ensure stack headers handle it |

### Android

| Concern | Guidance |
|---------|----------|
| Back button | Handle hardware back in modals and onboarding |
| Ripple | `android_ripple={{ color: 'rgba(32,138,239,0.15)' }}` on Pressable |
| Status bar | `StatusBar` component, `translucent` for immersive screens |
| Fonts | Bundle Noto Sans Devanagari; Android may not have it system-wide |
| Keyboard | `android:windowSoftInputMode="adjustResize"` for comment/input screens |
| Notification | Use `expo-notifications` with proper channel setup for Android 8+ |
| AdMob | Use `react-native-google-mobile-ads`, test banner density on smaller screens |

### Both Platforms

- Always test on low-end devices (1GB RAM) — avoid heavy animations in feeds
- Test in airplane mode — offline state must show gracefully
- Test RTL layout switches (even if app is LTR, system RTL users exist)

---

## 19. Design Assets

### Required Production Assets

| Asset | Size | Format | Notes |
|-------|------|--------|-------|
| App Icon | 1024×1024px | PNG (no transparency) | Play Store + iOS |
| Android Adaptive Icon (fg) | 432×432px | PNG | Centered subject, safe zone |
| Android Adaptive Icon (bg) | 432×432px | PNG | Solid color or pattern |
| Splash Logo | 128×128px | PNG | White on transparent |
| Logo (full wordmark) | 400×80px | PNG + SVG | Onboarding, login |
| Logo (icon mark) | 80×80px | PNG + SVG | Tab bar, in-article |
| Badge: Common frame | 64×64px | SVG | Gray ring |
| Badge: Rare frame | 64×64px | SVG | Blue ring + glow |
| Badge: Epic frame | 64×64px | SVG | Gold ring + shimmer |
| Badge: Legendary frame | 64×64px | SVG | Rainbow ring + pulse |
| Coin icon | 32×32px | SVG | `#FFD700` gold |
| Default avatar | 80×80px | PNG | Initials fallback |
| Empty state — No news | 240×160px | PNG (2×) | Light + dark variants |
| Empty state — Offline | 240×160px | PNG (2×) | — |
| Onboarding slide 1 | 300×300px | PNG (2×) | News illustration |
| Onboarding slide 2 | 300×300px | PNG (2×) | Coins/reward |
| Onboarding slide 3 | 300×300px | PNG (2×) | Friends/referral |
| Referral hero | 300×200px | PNG (2×) | Refer & Earn screen |
| Streak flame (3 variants) | 24×24px | SVG | Gray / Orange / Red |

> **Density**: Supply `@2x` and `@3x` PNG variants for all raster assets. SVG is preferred wherever animation or scaling is needed.

### Cloudinary Image Transformations

| Variant | Transformation URL params | Used In |
|---------|--------------------------|---------|
| Thumbnail (card) | `w_400,h_225,c_fill,f_webp,q_auto` | News feed card |
| Hero (detail) | `w_800,c_fill,f_webp,q_80` | News detail header |
| Gallery (full) | `w_1200,f_webp,q_auto` | Image gallery viewer |
| Blur placeholder | `w_20,e_blur:1000,q_1` | LQIP skeleton |
| Avatar | `w_80,h_80,c_fill,g_face,f_webp,q_auto` | Profile avatar |
| Cover | `w_400,h_150,c_fill,f_webp,q_auto` | Profile cover |

> **LQIP Pattern**: Preload blur-placeholder URI, display while full image loads via `onLoadEnd`, cross-fade in 300ms.

---

### Changelog

| Version | Date | Changes |
|---------|------|---------|
| 1.1 | May 2026 | Added: Design Tokens, Z-Index Scale, Component States, Motion Tokens, Accessibility, Platform Notes, Polls component, Toast spec, Empty States, Wallet screen enhancements, Hindi accessibility notes, Dark mode shadow guidance |
| 1.0 | May 2026 | Initial design system |

---

*BuxarLive Design System v1.1 — Prepared May 2026*
*"Buxar ki Dhadkan, Har Khabar Apna"*