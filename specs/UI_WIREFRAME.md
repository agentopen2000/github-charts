# GitHub Charts - UI Wireframe & Design

## Layout Structure

```
┌─────────────────────────────────────────────────────────────┐
│  Header                                                      │
│  [Logo] GitHub Charts        [Search] [Theme] [Refresh]     │
└─────────────────────────────────────────────────────────────┘
┌─────────────────────────────────────────────────────────────┐
│  Ecosystem Stats Banner                                      │
│  [Total Stars] [7D Growth] [30D Growth] [Last Updated]      │
└─────────────────────────────────────────────────────────────┘
┌────────────────────┬────────────────────────────────────────┐
│  Sidebar           │  Main Content                          │
│                    │                                        │
│  Filters:          │  Leaderboard Table                     │
│  □ JavaScript      │  ┌───────────────────────────────┐    │
│  □ TypeScript      │  │ Rank | Repo | Metrics | ...  │    │
│  □ Python          │  └───────────────────────────────┘    │
│  □ Rust            │                                        │
│  □ Go              │                                        │
│                    │                                        │
│  Contributors:     │                                        │
│  Top 10 (7D)       │                                        │
│  [Avatar Grid]     │                                        │
└────────────────────┴────────────────────────────────────────┘
```

## Header Design

**Components:**
- **Logo:** GitHub Charts wordmark with chart icon
- **Search bar:** Full-width on mobile, ~400px on desktop
  - Placeholder: "Search repositories..."
  - Debounced input (300ms)
  - Clear button (X icon)
- **Theme toggle:** Sun/Moon icon button
- **Refresh button:** Circular arrow icon
  - Shows spinner during fetch
  - Disabled during refresh
- **Last updated:** Small text "Updated 2m ago"

**Height:** 64px (desktop), 56px (mobile)

**Colors:**
- Background: `bg-white dark:bg-gray-900`
- Border: `border-b border-gray-200 dark:border-gray-800`

## Ecosystem Stats Banner

**Layout:** 4-column grid (responsive: 2x2 on mobile)

**Stat Card Design:**
```
┌─────────────────────┐
│ Total Stars         │
│ 12,450,892          │ (Large, bold)
│ Across 100 repos    │ (Small, muted)
└─────────────────────┘
```

**Cards:**
1. **Total Stars**
   - Large number with comma separators
   - Subtitle: "Across 100 repos"

2. **7D Growth**
   - Number: "+45,123"
   - Percentage: "+3.6%" (green badge)
   - Up arrow icon

3. **30D Growth**
   - Number: "+123,456"
   - Percentage: "+10.2%" (green badge)
   - Up arrow icon

4. **Last Updated**
   - Relative time: "2 minutes ago"
   - Countdown: "Next update in 3m"
   - Pulse animation dot

**Styling:**
- Background: `bg-gradient-to-r from-blue-50 to-purple-50 dark:from-gray-800 dark:to-gray-900`
- Padding: `p-6`
- Shadow: `shadow-sm`

## Sidebar

### Language Filters (Collapsible Section)

**Desktop:** Fixed left sidebar (280px width)
**Mobile:** Drawer (slide from left)

**Filter Design:**
```
Languages (24)                    [Clear All]

□ JavaScript        42 repos
□ TypeScript        28 repos
□ Python            18 repos
□ Rust              12 repos
...
```

**Features:**
- Checkboxes for multi-select
- Count badge showing # of repos
- Language color dot (GitHub's official colors)
- Alphabetical sort
- "Show more" link (initially show top 10)

### Top Contributors Panel

**Layout:**
```
Top Contributors (7D)
364 active · 3,373 commits

┌─────────────────────────────┐
│ #1 [Avatar] johndoe         │
│    1,195 commits · Active 1d│
├─────────────────────────────┤
│ #2 [Avatar] janedoe         │
│    343 commits · Active now │
├─────────────────────────────┤
...
└─────────────────────────────┘

[View All →]
```

**Card Design (per contributor):**
- Avatar: 40px circle
- Username: GitHub link (external icon)
- Commits: Bold number
- Last active: Relative time with status dot
  - Green: active today
  - Yellow: 1-2 days ago
  - Gray: 3+ days ago

## Leaderboard Table

### Desktop Layout (Full)

**Columns:**
```
| Rank | Repository              | 7D Stars  | 7D Contrib | 7D Commits | Total Stars |
|------|-------------------------|-----------|------------|------------|-------------|
| #1   | [Trend] owner/repo      | +12.5%    | +8.3%      | +15.2%     | 240,225     |
|      | [Language Badge] Desc   | [Chart]   | [Chart]    | [Chart]    |             |
```

**Column Details:**

1. **Rank**
   - Position number (#1, #2, etc.)
   - Fixed width: 60px
   - Background: gradient based on position
     - #1-3: Gold/silver/bronze tint
     - #4-10: Light blue tint

2. **Repository**
   - **Row 1:** Trend badge + Repo name (clickable link)
     - Trend: 🔥 Rising / ⚡ Stable / ❄️ Cooling
   - **Row 2:** Language badge + Description (truncated to 60 chars)
   - Width: 320px (flexible)

3. **7D Stars**
   - **Row 1:** Percentage change (badge)
     - Green: positive, Red: negative
   - **Row 2:** Mini sparkline chart (7 data points)
   - Width: 120px

4. **7D Contributors**
   - Same layout as 7D Stars
   - Width: 120px

5. **7D Commits**
   - Same layout as 7D Stars
   - Width: 120px

6. **Total Stars**
   - Large bold number
   - Formatted with commas (240,225)
   - Width: 120px

### Mobile Layout (Compact)

**Card-based design:**
```
┌───────────────────────────────────────┐
│ #1 🔥 Rising                          │
│ owner/repository                      │
│ [TypeScript] AI-powered coding agent  │
│                                       │
│ ★ 240,225                             │
│ 7D: +18.0% | Contribs: +7.1%         │
│ [■■■■■□□□□□] Growth trend             │
└───────────────────────────────────────┘
```

**Features:**
- Swipeable cards (horizontal scroll)
- Tap to expand for full details
- Bottom sheet modal for metrics

### Table Row Hover State

**Desktop:**
- Background: `bg-gray-50 dark:bg-gray-800`
- Border-left: 4px accent color (blue)
- Slightly elevated shadow
- Cursor: pointer

**Click Action:**
- Expand inline to show:
  - Full description
  - 30-day metrics
  - Top 3 contributors
  - Link to GitHub repo

## Sparkline Charts

**Implementation:** Recharts `<Sparkline>` or custom SVG

**Design:**
- Width: 80px
- Height: 20px
- Line color: Based on trend (green/yellow/blue)
- Stroke width: 2px
- No axes or labels
- Tooltip on hover showing value

**Data Points:** 7 values (one per day)

## Growth Badges

**Percentage Display:**
```css
/* Positive growth */
.badge-positive {
  background: linear-gradient(135deg, #10b981, #059669);
  color: white;
  padding: 2px 8px;
  border-radius: 12px;
  font-size: 12px;
  font-weight: 600;
}

/* Negative growth */
.badge-negative {
  background: linear-gradient(135deg, #ef4444, #dc2626);
  /* ... */
}

/* Neutral */
.badge-neutral {
  background: linear-gradient(135deg, #6b7280, #4b5563);
  /* ... */
}
```

**Icons:**
- ↑ Arrow up (green)
- → Arrow right (gray)
- ↓ Arrow down (red)

## Trend Indicators

**Visual Design:**

1. **Rising** 🔥
   - Color: Orange/red gradient
   - Animation: Subtle pulse
   - Badge: "Rising"

2. **Stable** ⚡
   - Color: Yellow gradient
   - Animation: None
   - Badge: "Stable"

3. **Cooling** ❄️
   - Color: Blue gradient
   - Animation: None
   - Badge: "Cooling"

## Language Badges

**Style:** Match GitHub's design
```html
<span class="language-badge" style="--lang-color: #3178c6;">
  <span class="dot"></span>
  TypeScript
</span>
```

**CSS:**
```css
.language-badge {
  display: inline-flex;
  align-items: center;
  gap: 4px;
  padding: 2px 8px;
  background: rgba(var(--lang-color), 0.1);
  border-radius: 12px;
  font-size: 12px;
  color: var(--lang-color);
}

.language-badge .dot {
  width: 8px;
  height: 8px;
  border-radius: 50%;
  background: var(--lang-color);
}
```

**Language Colors:** Use GitHub's official palette
- TypeScript: `#3178c6`
- JavaScript: `#f1e05a`
- Python: `#3572A5`
- Rust: `#dea584`
- Go: `#00ADD8`

## Search & Filters

### Search Bar

**Desktop:**
```
┌────────────────────────────────────────────┐
│ 🔍  Search repositories...            [×]  │
└────────────────────────────────────────────┘
```

**Features:**
- Magnifying glass icon (left)
- Clear button (right, appears on input)
- Debounced search (300ms)
- Keyboard shortcuts: `/` to focus

**Search Results:**
- Highlight matching text (yellow background)
- Show match count: "3 results for 'claw'"
- Reset button: "Clear search"

### Filter Pills (Active Filters)

**When filters active:**
```
Active: [TypeScript ×] [Rust ×] [Clear all]
```

**Pill Design:**
- Language color dot
- Filter name
- X button to remove
- Hover: darken background

## Responsive Breakpoints

### Desktop (> 1024px)
- Sidebar: Fixed left (280px)
- Table: Full columns (6 columns)
- Max width: 1400px
- Center aligned

### Tablet (768px - 1024px)
- Sidebar: Collapsible drawer
- Table: 4 columns (hide contributor/commit metrics)
- Full width layout

### Mobile (< 768px)
- Sidebar: Bottom sheet
- Table: Card-based layout
- Stats banner: 2x2 grid
- Single column layout

## Color Scheme & Typography

### Light Mode Palette
```css
:root {
  --color-bg-primary: #ffffff;
  --color-bg-secondary: #f9fafb;
  --color-text-primary: #111827;
  --color-text-secondary: #6b7280;
  --color-border: #e5e7eb;
  --color-accent: #3b82f6;
  --color-success: #10b981;
  --color-warning: #f59e0b;
  --color-error: #ef4444;
}
```

### Dark Mode Palette
```css
.dark {
  --color-bg-primary: #111827;
  --color-bg-secondary: #1f2937;
  --color-text-primary: #f9fafb;
  --color-text-secondary: #9ca3af;
  --color-border: #374151;
  /* accent colors stay same */
}
```

### Typography
```css
/* Headings */
.heading-1 { font-size: 32px; font-weight: 700; line-height: 1.2; }
.heading-2 { font-size: 24px; font-weight: 600; line-height: 1.3; }
.heading-3 { font-size: 18px; font-weight: 600; line-height: 1.4; }

/* Body */
.body-lg { font-size: 16px; line-height: 1.5; }
.body-md { font-size: 14px; line-height: 1.5; }
.body-sm { font-size: 12px; line-height: 1.4; }

/* Mono (for numbers) */
.mono { font-family: 'JetBrains Mono', 'Fira Code', monospace; }
```

**Font Stack:**
- Sans: `'Inter', -apple-system, BlinkMacSystemFont, 'Segoe UI', sans-serif`
- Mono: `'JetBrains Mono', 'Fira Code', monospace`

## Loading States

### Skeleton Loaders

**Table Row Skeleton:**
```
┌────────────────────────────────────────────┐
│ ░░░░ ░░░░░░░░░░░ ░░░░░░ ░░░░░░ ░░░░░░░░   │
│ ░░░░░░░░░░░░░░░░░░░░░░░░░░░░░░░░░░░░░░░░  │
└────────────────────────────────────────────┘
```

**Features:**
- Animated gradient pulse
- Match table layout
- Show 10 skeleton rows initially

### Loading Spinner

**Design:** Minimal, no "loading..." text
```html
<svg class="spinner" viewBox="0 0 24 24">
  <circle cx="12" cy="12" r="10" stroke-dasharray="60" />
</svg>
```

**Animation:** Rotate 360° in 1s, ease-in-out

## Error States

**No Results:**
```
┌──────────────────────────────┐
│        🔍                    │
│   No repositories found      │
│   Try adjusting your filters │
│   [Clear filters]            │
└──────────────────────────────┘
```

**API Error:**
```
┌──────────────────────────────┐
│        ⚠️                    │
│   Failed to load data        │
│   We'll retry shortly        │
│   [Retry now]                │
└──────────────────────────────┘
```

**Rate Limit:**
```
┌──────────────────────────────┐
│        ⏱️                     │
│   Rate limit reached         │
│   Next update in 42m         │
│   Showing cached data        │
└──────────────────────────────┘
```

## Animations

**Page Transitions:**
- Fade in: 200ms ease-out
- Slide up: 300ms ease-out (for modals)

**Hover Effects:**
- Scale: 1.02 (subtle)
- Transition: 150ms ease

**Data Updates:**
- Flash highlight: Yellow background fade (500ms)
- Number increment: Count-up animation (1s)

**Micro-interactions:**
- Button click: Scale down to 0.95 (100ms)
- Checkbox: Checkmark slide-in (200ms)
- Toggle: Slide transition (250ms)

## Accessibility Annotations

**ARIA Labels:**
```html
<table aria-label="GitHub repository leaderboard">
<button aria-label="Refresh leaderboard">
<input aria-label="Search repositories" role="searchbox">
```

**Focus States:**
- Visible outline: 2px solid blue
- Offset: 2px
- Border radius: match element

**Keyboard Navigation:**
- Tab: Move through interactive elements
- Enter: Activate buttons/links
- Space: Toggle checkboxes
- Escape: Close modals/drawers
- Arrow keys: Navigate table rows (optional)

## Design Polish Details

1. **Smooth Scrolling:** `scroll-behavior: smooth`
2. **Momentum Scrolling (iOS):** `-webkit-overflow-scrolling: touch`
3. **Text Rendering:** `text-rendering: optimizeLegibility`
4. **Font Smoothing:** `-webkit-font-smoothing: antialiased`
5. **Transform Hardware Acceleration:** `transform: translateZ(0)`
6. **Backdrop Blur (modals):** `backdrop-filter: blur(8px)`
7. **Shadow Layers:**
   - sm: `0 1px 2px rgba(0,0,0,0.05)`
   - md: `0 4px 6px rgba(0,0,0,0.1)`
   - lg: `0 10px 15px rgba(0,0,0,0.1)`
