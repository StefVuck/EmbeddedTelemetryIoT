# App Flow

1. User opens the application
2. Login component is rendered
   - User enters password to access the dashboard
3. Dashboard component is rendered
   - Initial widget layout is set
   - Dock with available widgets is displayed
4. User can interact with the dashboard:
   - Open hamburger menu by clicking the menu icon
   - Drag and drop widgets between dashboard and dock
   - Interact with individual widget components
   - Flip widgets to view additional information or charts
5. Hamburger menu interactions:
   - Reset dashboard to default layout
   - Simulate data for 60 seconds
6. Data flow:
   - When connected or simulating, app generates/fetches data
   - Widget components update with real-time data
   - Map widget shows vehicle location with connected points
7. Export functionality:
   - User can export all data as CSV

