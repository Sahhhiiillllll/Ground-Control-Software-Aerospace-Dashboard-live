# CanSat / CubeSat Ground Control Software (GCS) Dashboard

A professional, aerospace-grade, single-page Ground Control Software (GCS) dashboard web application designed for CanSat and CubeSat mission operations simulations.

The interface replicates operational telemetry views seen in spaceflight mission operations centers (e.g., NASA, ESA, ISRO) prioritizing precision alignment, dark tactical aesthetics, and high-performance real-time data streaming.

---

## Technical Architecture

The dashboard is built on a modern frontend stack designed to handle telemetry updates at high frequencies without dropping frames:

- **Framework**: [React (Vite)](https://react.dev/) for a component-driven engineering architecture.
- **Styling**: [Tailwind CSS](https://tailwindcss.com/) for layout constraints and dark tactical command aesthetics.
- **Real-Time Graphs**: [Chart.js](https://www.chartjs.org/) using low-level canvas modifications to avoid state rendering lags.
- **3D Attitude Viewer**: [Three.js](https://threejs.org/) for rendering Euler-controlled CanSat pitch, roll, and yaw in a CAD-style viewport.
- **GPS Trajectory Map**: [Leaflet.js](https://leafletjs.com/) centered on CartoDB dark tiles to map trailing flight paths.
- **Live Stream Overlay**: HTML5 MediaDevices API to capture real-time webcam inputs, backed by an automated analog static noise simulator when feeds are offline.

```
cansat-gcs/
├── tailwind.config.js      # Custom aerospace color palettes (deep navy, amber, red)
├── index.html              # Custom fonts (Inter, Space Grotesk, IBM Plex Mono)
├── src/
│   ├── main.jsx            # Entry point
│   ├── App.jsx             # Layout grid and global state machine coordinator
│   ├── index.css           # Styling rules, scrollbar modifications, and LED warning animations
│   ├── components/
│   │   ├── TopBar.jsx              # Time elapsed, signal meters, link controls, exports
│   │   ├── TelemetryDisplay.jsx    # Card collections grouping container/payload values
│   │   ├── TelemetryCard.jsx       # Individual numeric sensor units and trend arrows
│   │   ├── TelemetryGraphs.jsx     # Performant Chart.js streaming grids & focus selectors
│   │   ├── GPSMap.jsx              # Leaflet dynamic marker trailing line map
│   │   ├── OrientationViewer.jsx   # Three.js 3D mechanical model orientation
│   │   ├── LiveStream.jsx          # Media camera links and backup signal snow static
│   │   ├── MissionControlPanel.jsx # Armed covered switches and confirmation command consoles
│   │   └── FaultMonitoring.jsx     # 4-digit aerospace binary status indicators and log grids
│   └── services/
│       ├── TelemetrySimulator.js   # Flight states, sensor noise, phase transitions, cmd receivers
│       └── TelemetryLogger.js      # Session log management and CSV table/graph exporters
```

---

## Features

### 1. Operations Header Bar
- **Uplink Connection Toggle**: Starts and suspends the telemetry simulation loop.
- **PC Time Sync**: Logs clock alignment events.
- **Download Managers**: Compiles recorded telemetry into standard CSV data formats and exports Chart.js canvas snapshots as PNG images.
- **Counters**: Tracks Mission Elapsed Time (MET) and total incoming packets.
- **Radio Quality (RF Link)**: Displays signal strength in dBm, signal-to-noise index levels, and connection state.

### 2. Physical Sensor Data
- Altitude ($m$), Atmospheric Pressure ($Pa$), Temperature ($^\circ C$), Battery Voltage ($V$).
- Descent Speed ($m/s$), Satellites in View (SV), GPS Coordinates ($^\circ N$, $^\circ E$).
- Real-time Trend Indicators: Tracks values dynamically and renders Arrow Up, Arrow Down, or Flat status symbols on update pulses.

### 3. Real-Time Graphs
- Supports **Grid View** (all five graphs visible) and **Focused Detail View** (one large chart + side selector).
- Renders altitude curves, ambient pressure drops, thermal gradients, battery depletion rates, and descent rates.
- High-performance Direct Canvas updates prevent DOM memory leaks.

### 4. Leaflet Trajectory Plotting
- Dark-themed geographic map with custom vector reticles.
- Automatically draws dashed trajectory paths tracking drift coordinates.
- **Focus Lock Switch**: Allows operators to toggle automatic centering or manually drag/zoom to examine coordinates.

### 5. 3D Attitude Indicator
- Displays pitch, roll, and yaw angles applied to a detailed CAD model.
- Features axes indicators, rings, and alignment crosshairs.

### 6. Command Center Safety Interlocks
- **Ejection Separation**: Blocked by a toggle lock. Requires unlocking before triggers arm.
- **Emergency Parachute**: Protected by a safety cap cover.
- Dual confirmation safety modals ensure critical commands are never sent by mistake.
- Interactive terminal console logs all command responses with timestamp verification codes.

### 7. 4-Digit Hex/Binary Fault Panel
- Displays binary health flags mapping:
  - `Digit 1`: Descent velocity bounds warning (`1000`)
  - `Digit 2`: GPS satellite drop warning (`0100`)
  - `Digit 3`: Separation timeout fault (`0010`)
  - `Digit 4`: Emergency recover parachute active (`0001`)
- Renders pulsing alarm indicators and logs warnings in a dedicated scrolling history list.

---

## Setup & Running Instructions

### Prerequisites
Make sure you have [Node.js](https://nodejs.org/) installed (version 18+ is recommended).

### 1. Installation
Navigate into the project directory and install the package dependencies:
```bash
cd cansat-gcs
npm install
```

### 2. Running in Development Mode
Launch the local dev server:
```bash
npm run dev
```
Open [http://localhost:3000](http://localhost:3000) in your web browser.

### 3. Building for Production
Create the compiled production bundle:
```bash
npm run build
```
The optimized bundle will be compiled into the `dist/` directory, ready to deploy.
