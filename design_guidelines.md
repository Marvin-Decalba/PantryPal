# EcoMeal AI - Design Guidelines

## Design Approach

**Selected System**: Material Design 3 (Material You) principles adapted for a mobile-first food management application, drawing inspiration from **MyFitnessPal's** data-focused UI and **Whisk's** recipe browsing patterns.

**Core Philosophy**: Create a clean, utility-focused interface that makes food management effortless while maintaining visual warmth through thoughtful use of food imagery and organic shapes.

---

## Typography System

**Font Family**: 
- Primary: Inter (via Google Fonts CDN)
- Headings: Inter 600-700 (Semi-bold to Bold)
- Body: Inter 400-500 (Regular to Medium)

**Scale** (mobile-first):
- Hero/Page Titles: text-2xl (24px) / md:text-3xl
- Section Headers: text-xl (20px) / md:text-2xl
- Card Titles: text-lg (18px)
- Body Text: text-base (16px)
- Captions/Meta: text-sm (14px)
- Small Labels: text-xs (12px)

**Hierarchy Rules**:
- Page titles use bold weight (font-bold)
- Section headers use semibold (font-semibold)
- Body content uses regular weight
- All-caps for category labels (uppercase tracking-wide text-xs)

---

## Layout & Spacing System

**Container Strategy**:
- Mobile: Full-width with px-4 padding
- Desktop: max-w-7xl mx-auto px-6

**Spacing Scale** (Tailwind units):
- Micro spacing: 1, 2 (gaps between related items)
- Standard spacing: 4, 6 (card padding, element separation)
- Section spacing: 8, 12 (vertical rhythm between sections)
- Page margins: 16, 20 (top/bottom page breathing room)

**Grid Systems**:
- Inventory/Recipe Cards: grid gap-4, single column mobile, grid-cols-2 on md:, grid-cols-3 on lg:
- Dashboard Widgets: Stacked mobile, 2-column md: layout
- Stat Cards: grid-cols-2 mobile, grid-cols-4 md: for metric displays

---

## Navigation Architecture

**Bottom Tab Bar** (fixed, always visible):
- 5 tabs: Home, Inventory, Planner, Tracker, Profile
- Icon + label combination
- Active state with filled icon and accent underline
- Height: h-16 with safe-area-inset-bottom for iOS
- Icons: Use Heroicons (outline for inactive, solid for active)

**Top App Bar** (per-screen):
- Height: h-14
- Page title (text-xl font-semibold)
- Action buttons (max 2) in top-right
- Back button when applicable (left side)

---

## Component Library

### Cards & Containers

**Recipe Cards**:
- Aspect ratio 4:3 image at top
- rounded-xl overflow-hidden
- p-4 content area below image
- Include: title, prep time icon + text, calorie count
- Shadow: shadow-md hover:shadow-lg transition

**Inventory Item Cards**:
- Horizontal layout: image (64x64) + content + status indicator
- rounded-lg border
- p-3 spacing
- Expiry badge: absolute top-2 right-2
- Status colors via border-l-4 accent stripe

**Stat/Metric Cards**:
- Compact square or wide rectangle
- p-6 padding
- Large number (text-3xl font-bold) + small label below
- Icon in top-right corner
- rounded-lg background treatment

**Dashboard Widgets**:
- Section header + "View All" link pattern
- Horizontal scroll for card lists (snap-x snap-mandatory)
- gap-4 between cards

### Forms & Inputs

**Input Fields**:
- Height: h-12 for text inputs
- rounded-lg borders
- px-4 py-3 internal padding
- Label above input (text-sm font-medium mb-2)
- Focus ring with offset

**Buttons**:
- Primary: h-12 rounded-lg px-6 font-medium
- Secondary: Same sizing, outlined variant
- Icon Buttons: w-10 h-10 rounded-full for actions
- Floating Action Button (FAB): Fixed bottom-right (except on bottom-nav pages), w-14 h-14 rounded-full shadow-lg

**Toggles & Switches**:
- Standard toggle height: h-6 w-11
- Radio buttons for dietary preferences in onboarding
- Checkboxes for shopping lists

### Data Visualization

**Progress Bars**:
- Height: h-2 for inline progress (calorie tracking)
- Height: h-3 for prominent progress (waste reduction streaks)
- rounded-full with gradient fills

**Charts** (for waste tracker):
- Bar charts for weekly/monthly comparisons
- Line charts for trend analysis
- Use recharts or similar library
- Height: h-64 for chart containers
- Axis labels: text-xs

**Status Indicators**:
- Dot indicators: w-2 h-2 rounded-full (inventory status)
- Badge pills: px-2 py-1 rounded-full text-xs (expiry warnings)
- Three-state system: Good (3+ days), Warning (1-2 days), Expired (red treatment)

### Lists & Scrollable Content

**Vertical Lists**:
- divide-y pattern for simple lists
- gap-3 for card-based lists
- Pull-to-refresh gesture area at top

**Horizontal Scrollers**:
- Today's meals, recipe suggestions
- flex gap-4 overflow-x-auto
- snap-x snap-mandatory for smooth scrolling
- px-4 with first/last item padding

---

## Page Layouts

### Home Dashboard
- Top stats row (calories today, items expiring, waste streak)
- "Today's Meals" horizontal scroller
- "Expiring Soon" alert section (if applicable)
- "Quick Actions" button grid (4 common tasks)
- Recent activity feed

### Inventory Management
- Search bar at top (sticky)
- Filter chips row (Fridge, Freezer, Pantry, All)
- Inventory grid/list view toggle
- FAB for adding items
- Empty state with illustration + CTA

### Meal Planner
- Week selector (horizontal date strip)
- Daily breakdown (Breakfast, Lunch, Dinner, Snacks)
- Each meal card with image thumbnail
- "Generate Plan" CTA button
- Nutrition summary footer (daily totals)

### Waste Tracker
- Header with current streak badge
- Add waste item CTA
- Chart/graph section (toggle week/month/year)
- Achievement badges carousel
- Recent waste log list

### Profile & Settings
- User avatar + name at top
- Settings sections with icons:
  - Dietary Preferences
  - Notification Settings
  - Connected Services
  - Dark Mode Toggle
  - About/Help
- List item pattern: icon + label + chevron

---

## Modal & Overlay Patterns

**Bottom Sheets** (primary modal pattern for mobile):
- Slide up from bottom
- Rounded top corners (rounded-t-2xl)
- Drag handle at top
- max-h-[90vh] with overflow-scroll

**Full-Screen Modals** (for complex flows):
- Onboarding wizard
- Add inventory item (with camera)
- Recipe detail view
- Close button: top-left X icon

**Notifications/Toasts**:
- Fixed top position with slide-down animation
- px-4 py-3 rounded-lg
- Auto-dismiss after 4 seconds
- Icon + message + close button

---

## Images & Media

**Hero/Featured Images**:
- Recipe detail pages: Full-width hero (aspect-ratio: 16/9)
- Onboarding screens: Illustration-based (not photo-based)
- Empty states: Simple SVG illustrations with eco theme

**Food Photography**:
- Recipe cards: Professional food photography (use placeholder services like Unsplash Food collection)
- Meal plan items: Square crop (1:1)
- Inventory items: Allow user photos or default icons

**Icons**:
- Use Heroicons throughout
- Food category icons: 24x24 size
- Navigation: 28x28 size
- Action buttons: 20x20 size

---

## Animations & Transitions

**Micro-interactions** (subtle only):
- Button press: scale-95 on active
- Card tap: subtle scale feedback
- Toggle switches: smooth slide
- Tab bar transitions: gentle fade + slide

**Page Transitions**:
- Bottom nav: fade transition (200ms)
- Modal/Sheet: slide-up with spring physics
- List items: stagger fade-in on load (delay increments of 50ms)

**Loading States**:
- Skeleton screens for content loading
- Spinner for button actions (inline, replaces text)
- Pull-to-refresh animation at list tops

**Avoid**: Excessive parallax, auto-playing animations, decorative motion

---

## Responsive Behavior

**Breakpoints**:
- Mobile: base (default, 375px+)
- Tablet: md: 768px+
- Desktop: lg: 1024px+

**Desktop Adaptations**:
- Bottom navigation converts to sidebar navigation
- Grid columns increase (2→3→4 cols)
- Modals become centered dialogs instead of bottom sheets
- Max content width: max-w-7xl

**Touch Targets**:
- Minimum: 44x44px (iOS guideline)
- Preferred: 48x48px for primary actions

---

## Accessibility

- Maintain 4.5:1 contrast ratios for text
- All interactive elements keyboard accessible
- Focus indicators: 2px ring with offset
- Screen reader labels for icon-only buttons
- Font scaling support (respect user text size settings)
- Reduced motion preference respected (prefers-reduced-motion)

---

## Special Considerations

**PWA-Specific**:
- Install prompt banner (dismissible)
- Offline indicator when disconnected
- Service worker update notification

**Camera Integration**:
- Receipt scanning: Full-screen camera view with guide overlay
- Crop/adjust controls after capture
- Retake option always available

**Gamification Elements**:
- Badge designs: Circular with illustration + label
- Streak counter: Flame icon + number, prominent placement
- Achievement unlock: Celebration modal with confetti animation

---

This system creates a professional, utility-focused mobile experience that balances data density with visual warmth through strategic use of food imagery and organic shapes.