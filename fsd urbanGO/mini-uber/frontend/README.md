# UrbanGO Frontend

A modern React-based frontend for the Mini-Uber simulation.

## Features
- **Rider Dashboard**: Book rides, track status, and view assigned drivers.
- **Driver Dashboard**: Go online/offline and simulate location updates.
- **Real-time Polling**: Automatically updates ride status.
- **Modern UI**: Sleek dark mode design with responsive components.

## Prerequisites
- Node.js (v16 or higher)
- Backend services running (API Gateway on 9000, Orchestrator on 7001)

## Setup

1. Navigate to the frontend directory:
   ```bash
   cd frontend
   ```

2. Install dependencies:
   ```bash
   npm install
   ```

3. Start the development server:
   ```bash
   npm run dev
   ```

4. Open [http://localhost:5173](http://localhost:5173) in your browser.

## Project Structure
- `src/pages`: Main application views (Home, Rider, Driver).
- `src/services`: API integration logic.
- `src/components`: Reusable UI components.
- `vite.config.js`: Proxy configuration for backend communication.
