import React from 'react';
import { 
  Play, 
  Square, 
  Download, 
  RefreshCw, 
  Clock, 
  Wifi, 
  WifiOff, 
  Compass,
  FileSpreadsheet,
  Image
} from 'lucide-react';
import { MISSION_PHASES } from '../services/TelemetrySimulator';

export default function TopBar({ 
  isRunning, 
  onStart, 
  onStop, 
  packetCount, 
  missionTime, 
  phase, 
  signalStrength, 
  onReset,
  onSyncTime,
  onExportCSV,
  onExportGraph
}) {
  // Format Mission Elapsed Time into HH:MM:SS
  const formatMET = (totalSeconds) => {
    const hrs = Math.floor(totalSeconds / 3600).toString().padStart(2, '0');
    const mins = Math.floor((totalSeconds % 3600) / 60).toString().padStart(2, '0');
    const secs = (totalSeconds % 60).toString().padStart(2, '0');
    return `${hrs}:${mins}:${secs}`;
  };

  // Signal state representation
  const getSignalLevel = (dbm) => {
    if (!isRunning) return 'DISCONNECTED';
    if (dbm > 85) return 'EXCELLENT';
    if (dbm > 70) return 'NOMINAL';
    if (dbm > 55) return 'DEGRADED';
    return 'CRITICAL';
  };

  const getSignalColor = (level) => {
    switch (level) {
      case 'EXCELLENT': return 'text-aerospace-success';
      case 'NOMINAL': return 'text-aerospace-accent';
      case 'DEGRADED': return 'text-aerospace-warning';
      case 'CRITICAL': return 'text-aerospace-critical animate-pulse';
      default: return 'text-aerospace-muted';
    }
  };

  const getPhaseLabel = (p) => {
    switch (p) {
      case MISSION_PHASES.PRE_LAUNCH: return 'PRE-LAUNCH';
      case MISSION_PHASES.ASCENT: return 'ASCENT';
      case MISSION_PHASES.DEPLOYMENT: return 'DEPLOYMENT (APOGEE)';
      case MISSION_PHASES.DESCENT: return 'POWERED DESCENT';
      case MISSION_PHASES.LANDING: return 'TOUCHDOWN / BEACON';
      default: return 'STANDBY';
    }
  };

  return (
    <header className="h-16 w-full panel-border bg-aerospace-panelHeader flex items-center justify-between px-6 select-none relative z-10">
      {/* 1. Logo & Mission Status */}
      <div className="flex items-center space-x-4">
        <div className="flex items-center space-x-2">
          <Compass className="h-6 w-6 text-aerospace-accent animate-spin-slow" style={{ animationDuration: '20s' }} />
          <div>
            <h1 className="text-sm font-semibold tracking-wider text-aerospace-text font-digital leading-none">
              CANSAT GROUND STATION
            </h1>
            <span className="text-[10px] text-aerospace-muted uppercase font-mono tracking-widest">
              OP-CENTER V1.0.4 // SDSC SITE
            </span>
          </div>
        </div>
        
        <div className="h-6 w-px bg-aerospace-border" />

        {/* Phase State Indicator */}
        <div className="flex items-center space-x-2">
          <span className="text-[10px] text-aerospace-muted font-mono uppercase">Phase:</span>
          <span className={`text-xs font-mono font-bold tracking-wide px-2.5 py-0.5 rounded-sm bg-aerospace-bg border border-aerospace-border ${
            phase === MISSION_PHASES.LANDING ? 'text-aerospace-success border-aerospace-success/40' :
            phase === MISSION_PHASES.DESCENT ? 'text-aerospace-accent border-aerospace-accent/40' :
            phase === MISSION_PHASES.ASCENT ? 'text-aerospace-warning border-aerospace-warning/40 animate-pulse' :
            phase === MISSION_PHASES.DEPLOYMENT ? 'text-aerospace-critical border-aerospace-critical/40 animate-pulse' :
            'text-aerospace-muted'
          }`}>
            {getPhaseLabel(phase)}
          </span>
        </div>
      </div>

      {/* 2. Operations Controller Buttons */}
      <div className="flex items-center space-x-2 bg-aerospace-bg/50 px-2 py-1 rounded border border-aerospace-border">
        {isRunning ? (
          <button 
            onClick={onStop} 
            className="flex items-center space-x-1.5 px-3 py-1.5 rounded text-xs font-mono bg-aerospace-critical/20 hover:bg-aerospace-critical/30 border border-aerospace-critical/40 text-aerospace-critical transition duration-150"
            title="Halt Telemetry Feed"
          >
            <Square className="h-3 w-3 fill-current" />
            <span>SUSPEND</span>
          </button>
        ) : (
          <button 
            onClick={onStart} 
            className="flex items-center space-x-1.5 px-3 py-1.5 rounded text-xs font-mono bg-aerospace-success/20 hover:bg-aerospace-success/30 border border-aerospace-success/40 text-aerospace-success transition duration-150"
            title="Establish Telemetry Connection"
          >
            <Play className="h-3 w-3 fill-current" />
            <span>ESTABLISH LINK</span>
          </button>
        )}

        <div className="h-4 w-px bg-aerospace-border" />

        <button 
          onClick={onSyncTime}
          className="flex items-center space-x-1.5 px-2.5 py-1.5 rounded text-xs font-mono hover:bg-aerospace-border text-aerospace-text border border-transparent transition"
          title="Synchronize GCS System Time"
        >
          <Clock className="h-3.5 w-3.5 text-aerospace-accent" />
          <span>SYNC TIME</span>
        </button>

        <button 
          onClick={onReset}
          className="flex items-center space-x-1.5 px-2.5 py-1.5 rounded text-xs font-mono hover:bg-aerospace-critical/15 hover:border-aerospace-critical/30 text-aerospace-muted hover:text-aerospace-critical border border-transparent transition"
          title="Reset Simulation Buffer & Logs"
        >
          <RefreshCw className="h-3.5 w-3.5" />
          <span>RESET PKT</span>
        </button>

        <div className="h-4 w-px bg-aerospace-border" />

        <button 
          onClick={onExportCSV}
          className="flex items-center space-x-1.5 px-2.5 py-1.5 rounded text-xs font-mono bg-aerospace-panel hover:bg-aerospace-panelHeader text-aerospace-text border border-aerospace-border transition"
          title="Download Telemetry Log File (CSV)"
        >
          <FileSpreadsheet className="h-3.5 w-3.5 text-aerospace-success" />
          <span>EXP CSV</span>
        </button>

        <button 
          onClick={onExportGraph}
          className="flex items-center space-x-1.5 px-2.5 py-1.5 rounded text-xs font-mono bg-aerospace-panel hover:bg-aerospace-panelHeader text-aerospace-text border border-aerospace-border transition"
          title="Export Graphs as Image snapshots"
        >
          <Image className="h-3.5 w-3.5 text-aerospace-accent" />
          <span>EXP GRPH</span>
        </button>
      </div>

      {/* 3. Live Mission Health and Time Metrics */}
      <div className="flex items-center space-x-6 font-digital">
        {/* Packet Count */}
        <div className="text-right">
          <div className="text-[10px] text-aerospace-muted uppercase tracking-wider leading-none">PACKETS</div>
          <div className="text-sm font-semibold tracking-widest text-aerospace-text mt-0.5">
            {packetCount.toString().padStart(5, '0')}
          </div>
        </div>

        {/* Mission Elapsed Time */}
        <div className="text-right border-l border-aerospace-border pl-6">
          <div className="text-[10px] text-aerospace-muted uppercase tracking-wider leading-none">MET (HH:MM:SS)</div>
          <div className="text-sm font-semibold tracking-widest text-aerospace-accent mt-0.5">
            {formatMET(missionTime)}
          </div>
        </div>

        {/* Connection Quality */}
        <div className="text-right border-l border-aerospace-border pl-6 flex items-center space-x-3">
          <div className="text-right">
            <div className="text-[10px] text-aerospace-muted uppercase tracking-wider leading-none">RF LINK</div>
            <div className={`text-xs font-bold tracking-wide mt-0.5 ${getSignalColor(getSignalLevel(signalStrength))}`}>
              {isRunning ? `${signalStrength} dBm` : 'OFFLINE'}
            </div>
          </div>
          <div className="flex items-center">
            {isRunning ? (
              <div className="relative flex h-5 w-5 items-center justify-center">
                <span className="animate-signal-ping absolute inline-flex h-3 w-3 rounded-full bg-aerospace-accent opacity-75"></span>
                <Wifi className="relative h-4 w-4 text-aerospace-accent" />
              </div>
            ) : (
              <WifiOff className="h-4 w-4 text-aerospace-critical" />
            )}
          </div>
        </div>
      </div>
    </header>
  );
}
