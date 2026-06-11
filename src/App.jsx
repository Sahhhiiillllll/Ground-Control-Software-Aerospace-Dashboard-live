import React, { useState, useEffect } from 'react';
import TopBar from './components/TopBar';
import TelemetryDisplay from './components/TelemetryDisplay';
import TelemetryGraphs from './components/TelemetryGraphs';
import GPSMap from './components/GPSMap';
import OrientationViewer from './components/OrientationViewer';
import LiveStream from './components/LiveStream';
import MissionControlPanel from './components/MissionControlPanel';
import FaultMonitoring from './components/FaultMonitoring';

import TelemetrySimulator, { MISSION_PHASES } from './services/TelemetrySimulator';
import TelemetryLogger from './services/TelemetryLogger';

export default function App() {
  const [isRunning, setIsRunning] = useState(false);
  const [currentPacket, setCurrentPacket] = useState(null);
  const [history, setHistory] = useState([]);
  
  // Connect/Disconnect simulator subscription
  useEffect(() => {
    // Check for previous session logs on mount
    const loadedLogs = TelemetryLogger.loadSessionLogs();
    if (loadedLogs.length > 0) {
      setHistory(loadedLogs);
      setCurrentPacket(loadedLogs[loadedLogs.length - 1]);
    }

    const unsubscribe = TelemetrySimulator.registerCallback((packet) => {
      // 1. Log telemetry to database/CSV memory
      TelemetryLogger.log(packet);
      
      // 2. Set current state
      setCurrentPacket(packet);
      
      // 3. Append to graph history (limit to last 50 points to maintain 60 FPS rendering)
      setHistory((prev) => {
        const next = [...prev, packet];
        if (next.length > 50) next.shift();
        return next;
      });
    });

    return () => {
      unsubscribe();
      TelemetrySimulator.stop();
    };
  }, []);

  // Control Actions
  const handleStartTelemetry = () => {
    TelemetrySimulator.start();
    setIsRunning(true);
  };

  const handleStopTelemetry = () => {
    TelemetrySimulator.stop();
    setIsRunning(false);
  };

  const handleResetTelemetry = () => {
    const confirmReset = window.confirm("WARNING: Are you sure you want to clear telemetry buffers and reset the flight packet count?");
    if (!confirmReset) return;

    TelemetrySimulator.stop();
    TelemetrySimulator.reset();
    TelemetryLogger.clear();
    setHistory([]);
    setCurrentPacket(null);
    setIsRunning(false);
  };

  const handleSyncTime = () => {
    TelemetrySimulator.logCommand('SYS', 'GCS clock synchronized with payload clock.');
  };

  const handleExportCSV = () => {
    TelemetryLogger.exportToCSV();
  };

  const handleExportGraph = () => {
    // Exports the focused canvas if visible, else the first canvas of the grid
    const focusedCanvas = document.getElementById('focused-telemetry-canvas');
    if (focusedCanvas) {
      TelemetryLogger.exportGraphAsImage('#focused-telemetry-canvas', 'Selected_Telemetry');
    } else {
      TelemetryLogger.exportGraphAsImage('#telemetry-graphs-panel canvas', 'CanSat_Grid_Telemetry');
    }
  };

  // Critical Safety Triggers
  const handleSeparationTrigger = () => {
    TelemetrySimulator.triggerSeparation();
  };

  const handleParachuteTrigger = () => {
    TelemetrySimulator.triggerParachute();
  };

  const handleRedundantTrigger = () => {
    TelemetrySimulator.triggerRedundant();
  };

  // Safe variables for child components
  const cData = currentPacket?.container || null;
  const pData = currentPacket?.payload || null;
  const currentPhase = currentPacket?.phase || MISSION_PHASES.PRE_LAUNCH;
  const currentErrorCode = currentPacket?.errorCode || '0000';
  const packetCount = currentPacket?.packetNum || 0;
  const missionTime = currentPacket?.missionTime || 0;
  const signalStrength = currentPacket?.container?.signalStrength || 0;
  const commandLogs = currentPacket?.commandLogs || [];

  return (
    <div className="flex flex-col h-screen w-screen overflow-hidden bg-aerospace-bg text-aerospace-text font-sans">
      {/* 1. Header Control Bar */}
      <TopBar 
        isRunning={isRunning}
        onStart={handleStartTelemetry}
        onStop={handleStopTelemetry}
        packetCount={packetCount}
        missionTime={missionTime}
        phase={currentPhase}
        signalStrength={signalStrength}
        onReset={handleResetTelemetry}
        onSyncTime={handleSyncTime}
        onExportCSV={handleExportCSV}
        onExportGraph={handleExportGraph}
      />

      {/* 2. Main Dashboard Layout Grid */}
      <main className="flex-1 p-4 grid grid-cols-12 gap-4 overflow-hidden min-h-0">
        
        {/* LEFT COLUMN: Telemetry Displays (col-span-3) */}
        <section className="col-span-3 h-full overflow-hidden flex flex-col min-w-0">
          <TelemetryDisplay 
            containerData={cData}
            payloadData={pData}
          />
        </section>

        {/* CENTER COLUMN: Real-Time Graphs & GPS Map (col-span-5) */}
        <section className="col-span-5 h-full flex flex-col space-y-4 min-w-0 overflow-hidden">
          <div className="h-[55%] w-full min-h-0">
            <TelemetryGraphs history={history} />
          </div>
          <div className="h-[45%] w-full min-h-0">
            <GPSMap 
              lat={pData?.gpsLat || 0.0} 
              lng={pData?.gpsLng || 0.0} 
              isRunning={isRunning}
              gpsSats={pData?.gpsSats ?? 12}
            />
          </div>
        </section>

        {/* RIGHT COLUMN: Video, Attitude, Commands, Faults (col-span-4) */}
        <section className="col-span-4 h-full flex flex-col space-y-4 min-w-0 overflow-hidden">
          {/* Top: Video Stream */}
          <div className="h-[34%] w-full min-h-0">
            <LiveStream />
          </div>

          {/* Middle: 3D Orientation Viewer */}
          <div className="h-[33%] w-full min-h-0">
            <OrientationViewer 
              roll={pData?.roll || 0.0}
              pitch={pData?.pitch || 0.0}
              yaw={pData?.yaw || 0.0}
            />
          </div>

          {/* Bottom: Commands + Faults System (flex-row side-by-side) */}
          <div className="h-[33%] w-full flex space-x-4 min-h-0">
            <div className="flex-1 min-w-0 h-full">
              <MissionControlPanel 
                onSeparation={handleSeparationTrigger}
                onParachute={handleParachuteTrigger}
                onRedundant={handleRedundantTrigger}
                commandLogs={commandLogs}
                separated={pData?.separated || false}
                parachuteDeployed={pData?.parachuteDeployed || false}
              />
            </div>
            <div className="flex-1 min-w-0 h-full">
              <FaultMonitoring 
                errorCode={currentErrorCode}
                phase={currentPhase}
              />
            </div>
          </div>
        </section>

      </main>
    </div>
  );
}
