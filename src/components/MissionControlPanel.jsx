import React, { useState, useEffect, useRef } from 'react';
import { ShieldAlert, AlertTriangle, ShieldCheck, HelpCircle } from 'lucide-react';

export default function MissionControlPanel({ 
  onSeparation, 
  onParachute, 
  onRedundant, 
  commandLogs = [],
  separated,
  parachuteDeployed
}) {
  // Safety Lock states
  const [sepLock, setSepLock] = useState(true);
  const [paraCoverOpen, setParaCoverOpen] = useState(false);
  const [redundantArmed, setRedundantArmed] = useState(false);
  
  // Confirmation Modals
  const [showModal, setShowModal] = useState(false);
  const [modalType, setModalType] = useState(''); // 'sep' | 'para'
  
  const consoleRef = useRef(null);

  // Auto-scroll the terminal logs
  useEffect(() => {
    if (consoleRef.current) {
      consoleRef.current.scrollTop = consoleRef.current.scrollHeight;
    }
  }, [commandLogs]);

  const handleActionClick = (type) => {
    setModalType(type);
    setShowModal(true);
  };

  const confirmAction = () => {
    setShowModal(false);
    if (modalType === 'sep') {
      onSeparation();
      setSepLock(true); // Re-engage lock
    } else if (modalType === 'para') {
      onParachute();
      setParaCoverOpen(false); // Close cover
    }
  };

  return (
    <div id="mission-control-panel" className="panel-border bg-aerospace-panel flex flex-col h-full w-full select-none relative corner-decor">
      {/* Panel Header */}
      <div className="h-10 bg-aerospace-panelHeader border-b border-aerospace-border px-4 flex items-center justify-between z-10">
        <div className="flex items-center space-x-2">
          <ShieldAlert className="h-4 w-4 text-aerospace-critical animate-pulse" />
          <h2 className="text-xs font-bold tracking-wider text-aerospace-text panel-header-font">
            CRITICAL MISSION COMMANDS
          </h2>
        </div>
      </div>

      {/* Control Buttons Grid */}
      <div className="p-4 flex-1 flex flex-col space-y-4 overflow-y-auto min-h-0">
        
        {/* Command 1: Payload Separation */}
        <div className="panel-border bg-aerospace-bg/40 p-3 rounded flex flex-col space-y-3">
          <div className="flex justify-between items-center">
            <span className="text-[10px] font-mono font-bold text-aerospace-text uppercase tracking-wider">
              01. Payload Ejection / Sep
            </span>
            <span className={`text-[9px] font-mono px-1.5 py-0.5 rounded ${
              separated ? 'bg-aerospace-success/20 text-aerospace-success' : 'bg-aerospace-warning/20 text-aerospace-warning'
            }`}>
              {separated ? 'DETACHED' : 'LOCKED'}
            </span>
          </div>

          <div className="flex items-center space-x-4">
            {/* Safety Lock Switch */}
            <div className="flex flex-col items-center">
              <label className="text-[8px] text-aerospace-muted uppercase tracking-widest font-mono mb-1">
                Safety Arm
              </label>
              <button 
                onClick={() => !separated && setSepLock(!sepLock)}
                disabled={separated}
                className={`relative inline-flex h-6 w-11 items-center rounded-full transition-colors ${
                  separated ? 'bg-aerospace-border opacity-50 cursor-not-allowed' :
                  !sepLock ? 'bg-aerospace-critical' : 'bg-[#1f293d]'
                }`}
              >
                <span className={`inline-block h-4 w-4 transform rounded-full bg-white transition-transform ${
                  !sepLock ? 'translate-x-6' : 'translate-x-1'
                }`} />
              </button>
            </div>

            {/* Fire Button */}
            <button
              onClick={() => handleActionClick('sep')}
              disabled={sepLock || separated}
              className={`flex-1 py-3 text-xs font-mono font-bold tracking-widest rounded border transition ${
                separated ? 'bg-aerospace-border text-aerospace-muted border-transparent cursor-not-allowed' :
                !sepLock 
                  ? 'bg-aerospace-critical/20 hover:bg-aerospace-critical/30 border-aerospace-critical text-aerospace-critical animate-pulse' 
                  : 'bg-aerospace-panelHeader text-aerospace-muted border-aerospace-border cursor-not-allowed'
              }`}
            >
              TRIGGER SEPARATION
            </button>
          </div>
        </div>

        {/* Command 2: Emergency Parachute */}
        <div className="panel-border bg-aerospace-bg/40 p-3 rounded flex flex-col space-y-3">
          <div className="flex justify-between items-center">
            <span className="text-[10px] font-mono font-bold text-aerospace-text uppercase tracking-wider">
              02. Emergency Parachute
            </span>
            <span className={`text-[9px] font-mono px-1.5 py-0.5 rounded ${
              parachuteDeployed ? 'bg-aerospace-success/20 text-aerospace-success' : 'bg-aerospace-warning/20 text-aerospace-warning'
            }`}>
              {parachuteDeployed ? 'DEPLOYED' : 'SECURE'}
            </span>
          </div>

          <div className="flex items-center space-x-4">
            {/* Safety Cover Switch */}
            <div className="flex flex-col items-center">
              <label className="text-[8px] text-aerospace-muted uppercase tracking-widest font-mono mb-1">
                Guard Cap
              </label>
              <button 
                onClick={() => !parachuteDeployed && setParaCoverOpen(!paraCoverOpen)}
                disabled={parachuteDeployed}
                className={`text-[9px] font-mono font-bold px-2 py-1 border transition-all ${
                  parachuteDeployed ? 'bg-aerospace-border border-transparent text-aerospace-muted cursor-not-allowed' :
                  paraCoverOpen ? 'bg-aerospace-warning/25 border-aerospace-warning text-aerospace-warning' : 'bg-aerospace-panelHeader border-aerospace-border text-aerospace-muted'
                }`}
              >
                {paraCoverOpen ? 'ARMED' : 'SAFE'}
              </button>
            </div>

            {/* Deploy Button */}
            <button
              onClick={() => handleActionClick('para')}
              disabled={!paraCoverOpen || parachuteDeployed}
              className={`flex-1 py-3 text-xs font-mono font-bold tracking-widest rounded border transition ${
                parachuteDeployed ? 'bg-aerospace-border text-aerospace-muted border-transparent cursor-not-allowed' :
                paraCoverOpen 
                  ? 'bg-aerospace-warning/20 hover:bg-aerospace-warning/30 border-aerospace-warning text-aerospace-warning animate-pulse' 
                  : 'bg-aerospace-panelHeader text-aerospace-muted border-aerospace-border cursor-not-allowed'
              }`}
            >
              DEPLOY PARACHUTE
            </button>
          </div>
        </div>

        {/* Command 3: Redundant Transmitter Activation */}
        <div className="panel-border bg-aerospace-bg/40 p-3 rounded flex flex-col space-y-2">
          <div className="flex justify-between items-center">
            <span className="text-[10px] font-mono font-bold text-aerospace-text uppercase tracking-wider">
              03. Redundant Transmitter
            </span>
            <span className="text-[9px] font-mono text-aerospace-accent">
              BACKUP-TX
            </span>
          </div>

          <button
            onMouseDown={() => setRedundantArmed(true)}
            onMouseUp={() => {
              if (redundantArmed) {
                onRedundant();
                setRedundantArmed(false);
              }
            }}
            onMouseLeave={() => setRedundantArmed(false)}
            className={`w-full py-3.5 text-xs font-mono font-bold tracking-widest rounded border transition ${
              redundantArmed 
                ? 'bg-aerospace-accent/30 border-aerospace-accent text-aerospace-accent' 
                : 'bg-aerospace-panelHeader border-aerospace-border text-aerospace-text hover:bg-aerospace-panelHeader/80'
            }`}
          >
            {redundantArmed ? 'DISPATCHING COMMAND...' : 'HOLD TO ACTIVATE BACKUP'}
          </button>
        </div>

        {/* Command Terminal Log Screen */}
        <div className="flex-1 flex flex-col min-h-[90px] border border-aerospace-border rounded">
          <div className="bg-aerospace-panelHeader px-3 py-1 border-b border-aerospace-border text-[8px] font-mono text-aerospace-muted flex justify-between">
            <span>GCS COMMAND TERMINAL (OUTPUT_LOG)</span>
            <span className="animate-pulse">● FEED ACTIVE</span>
          </div>
          <div 
            ref={consoleRef}
            className="flex-1 bg-[#05070c] p-2 font-mono text-[9px] text-green-400 overflow-y-auto leading-relaxed select-text select-all"
          >
            {commandLogs.length === 0 ? (
              <div className="opacity-50 font-mono italic">
                No commands executed. Waiting for uplink transmission...
              </div>
            ) : (
              commandLogs.map((log, index) => (
                <div key={index} className="flex space-x-2">
                  <span className="text-gray-500 font-mono">[{log.timestamp}]</span>
                  <span className={`${
                    log.sender === 'CMD' ? 'text-cyan-400 font-bold' : 'text-green-400'
                  }`}>
                    {log.sender}: {log.message}
                  </span>
                </div>
              ))
            )}
          </div>
        </div>
      </div>

      {/* Confirmation Modal */}
      {showModal && (
        <div className="absolute inset-0 bg-aerospace-bg/95 flex items-center justify-center p-4 z-50 animate-fade-in border border-aerospace-critical/20">
          <div className="panel-border bg-aerospace-panel p-5 max-w-sm rounded-lg flex flex-col space-y-4 border-aerospace-critical">
            <div className="flex items-center space-x-3 text-aerospace-critical">
              <AlertTriangle className="h-6 w-6 shrink-0" />
              <h3 className="text-xs font-bold tracking-wider uppercase font-sans">
                CRITICAL CONFIRMATION REQUIRED
              </h3>
            </div>
            
            <p className="text-[10px] text-aerospace-text leading-relaxed font-mono">
              {modalType === 'sep' 
                ? 'WARNING: You are triggering payload separation. This will disconnect the physical recovery hook and deploy primary components. Action is irreversible.' 
                : 'WARNING: Deploying the secondary emergency recovery parachute will limit descent velocity. This command will execute on backup RF relays.'
              }
            </p>

            <div className="flex space-x-2 justify-end">
              <button
                onClick={() => setShowModal(false)}
                className="px-3 py-1.5 text-[10px] font-mono border border-aerospace-border text-aerospace-muted hover:text-aerospace-text rounded"
              >
                ABORT_CMD
              </button>
              <button
                onClick={confirmAction}
                className="px-3 py-1.5 text-[10px] font-mono bg-aerospace-critical/25 border border-aerospace-critical hover:bg-aerospace-critical/45 text-aerospace-critical rounded"
              >
                CONFIRM_EXECUTE
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
