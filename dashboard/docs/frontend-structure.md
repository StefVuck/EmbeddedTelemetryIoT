# Frontend Structure

- /app
  - layout.tsx
  - page.tsx
- /components
  - dashboard.tsx
  - hamburger-menu.tsx
  - login.tsx
  - state-of-charge.tsx
  - cell-temperature.tsx
  - motor-stats.tsx
  - map-widget.tsx
  - widget-card.tsx
  - export-menu.tsx
  - ui/
    - button.tsx
    - card.tsx
    - input.tsx
    - label.tsx
    - sheet.tsx
    - dropdown-menu.tsx
- /lib
  - utils.ts
  - api.ts
  - simulateData.ts

Key components:
- Login: Handles user authentication
- Dashboard: Main container, manages widget layout and data simulation
- HamburgerMenu: Sidebar menu for app options
- Widget components: Display specific vehicle data (StateOfCharge, CellTemperature, MotorStats, MapWidget)
- WidgetCard: Reusable component for creating flippable widget cards
- ExportMenu: Handles data export functionality
- UI components: Reusable UI elements from shadcn/ui

