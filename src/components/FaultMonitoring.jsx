import React, { useEffect, useState } from 'react';
import { AlertCircle, CheckCircle, ShieldAlert, FileText } from 'lucide-react';

export default function FaultMonitoring({ errorCode, phase }) {
  const [faultLogs, setFaultLogs] = useState([]);

  // Parse digits
  const descentFault = errorCode[0] === '1';
  const gpsFault = errorCode[1] === '1';
  const sepFault = errorCode[2] === '1';
  const parachuteActive = errorCode[3] === '1';

  // Determine overall severity
  const isCritical = descentFault || sepFault;
  const isWarning = gpsFault || (parachuteActive && phase !== 'DESCENT' && phase !== 'LANDING');
  const isNominal = errorCode === '0000';

  // Log new faults when they occur
  useEffect(() => {
    const timestamp = new Date().toISOString().split('T')[1].slice(0, 8);
    const newLogs = [];

    if (descentFault) {
      newLogs.push({ type: 'CRITICAL', text: 'DESCENT RATE OUT OF NOMINAL BOUNDS' });
    }
    if (gpsFault) {
      newLogs.push({ type: 'WARNING', text: 'GPS SIGNAL STRENGTH DEGRADED / DROPOUT' });
    }
    if (sepFault) {
      newLogs.push({ type: 'CRITICAL', text: 'PAYLOAD APOGEE SEPARATION TIMEOUT' });
    }
    if (parachuteActive) {
      newLogs.push({ type: 'INFO', text: 'EMERGENCY RECOVERY PARACHUTE DEPLOYED' });
    }

    if (newLogs.length > 0) {
      setFaultLogs(prev => {
        // filter duplicates already reported in last 2 seconds
        const filtered = newLogs.filter(n => !prev.some(p => p.text === n.text && p.timestamp === timestamp));
        if (filtered.length === 0) return prev;
        
        const timestamped = filtered.map(f => ({ ...f, timestamp }));
        const updated = [...timestamped, ...prev];
        return updated.slice(0, 30); // Cap logs at 30 entries
      });
    }
  }, [errorCode]);

  // Overall status banner properties
  const getBannerConfig = () => {
    if (isCritical) {
      return {
        bg: 'bg-aerospace-critical/10 border-aerospace-critical text-aerospace-critical animate-critical-alert',
        icon: ShieldAlert,
        text: 'CRITICAL PAYLOAD / RECOVERY SYSTEM FAULT'
      };
    }
    if (isWarning) {
      return {
        bg: 'bg-aerospace-warning/10 border-aerospace-warning text-aerospace-warning animate-warning-alert',
        icon: AlertCircle,
        text: 'SYSTEM TELEMETRY DEGRADATION WARNING'
      };
    }
    return {
      bg: 'bg-aerospace-success/15 border-aerospace-success text-aerospace-success',
      icon: CheckCircle,
      text: 'ALL VEHICLE SUBSYSTEMS NOMINAL'
    };
  };

  const Banner = getBannerConfig();

  return (
    <div id="fault-monitoring-panel" className="panel-border bg-aerospace-panel flex flex-col h-full w-full select-none relative corner-decor">
      {/* Header */}
      <div className="h-10 bg-aerospace-panelHeader border-b border-aerospace-border px-4 flex items-center justify-between z-10">
        <div className="flex items-center space-x-2">
          <AlertCircle className="h-4 w-4 text-aerospace-warning animate-pulse" />
          <h2 className="text-xs font-bold tracking-wider text-aerospace-text panel-header-font">
            AEROSPACE FAULT MONITORING
          </h2>
        </div>
      </div>

      {/* Main Container */}
      <div className="p-4 flex-1 flex flex-col space-y-3.5 overflow-hidden min-h-0">
        
        {/* 1. Health Status Banner */}
        <div className={`p-2.5 border rounded flex items-center space-x-2.5 transition-all duration-300 ${Banner.bg}`}>
          <Banner.icon className="h-5 w-5 shrink-0" />
          <span className="text-[10px] font-mono font-bold tracking-wider uppercase leading-snug">
            {Banner.text}
          </span>
        </div>

        {/* 2. Visual Binary Digit Display */}
        <div className="grid grid-cols-4 gap-2 text-center">
          {/* Digit 1 */}
          <div className={`panel-border p-2 rounded flex flex-col items-center ${descentFault ? 'border-aerospace-critical bg-aerospace-critical/10 text-aerospace-critical animate-pulse' : 'bg-aerospace-bg/40 text-aerospace-muted'}`}>
            <span className="text-base font-digital font-bold">{errorCode[0]}</span>
            <span className="text-[7.5px] font-mono uppercase tracking-widest mt-1">VELOCITY</span>
          </div>
          {/* Digit 2 */}
          <div className={`panel-border p-2 rounded flex flex-col items-center ${gpsFault ? 'border-aerospace-warning bg-aerospace-warning/10 text-aerospace-warning animate-pulse' : 'bg-aerospace-bg/40 text-aerospace-muted'}`}>
            <span className="text-base font-digital font-bold">{errorCode[1]}</span>
            <span className="text-[7.5px] font-mono uppercase tracking-widest mt-1">GPS_SAT</span>
          </div>
          {/* Digit 3 */}
          <div className={`panel-border p-2 rounded flex flex-col items-center ${sepFault ? 'border-aerospace-critical bg-aerospace-critical/10 text-aerospace-critical animate-pulse' : 'bg-aerospace-bg/40 text-aerospace-muted'}`}>
            <span className="text-base font-digital font-bold">{errorCode[2]}</span>
            <span className="text-[7.5px] font-mono uppercase tracking-widest mt-1">EJECTION</span>
          </div>
          {/* Digit 4 */}
          <div className={`panel-border p-2 rounded flex flex-col items-center ${parachuteActive ? 'border-aerospace-accent bg-aerospace-accent/15 text-aerospace-accent' : 'bg-aerospace-bg/40 text-aerospace-muted'}`}>
            <span className="text-base font-digital font-bold">{errorCode[3]}</span>
            <span className="text-[7.5px] font-mono uppercase tracking-widest mt-1">RECOVERY</span>
          </div>
        </div>

        {/* 3. Bit code label info */}
        <div className="text-[9px] font-mono bg-aerospace-bg/40 p-2 rounded border border-aerospace-border flex justify-between text-aerospace-muted leading-tight">
          <span>CODE: <strong className="text-aerospace-text">{errorCode}</strong></span>
          <span>SYSTEMS REGISTERED: 4/4</span>
        </div>

        {/* 4. Fault Event Log Table */}
        <div className="flex-1 flex flex-col overflow-hidden border border-aerospace-border rounded">
          <div className="bg-aerospace-panelHeader px-3 py-1.5 border-b border-aerospace-border text-[8px] font-mono text-aerospace-muted flex items-center space-x-1.5">
            <FileText className="h-3 w-3" />
            <span>CRITICAL FAULT EVENT BUFFER</span>
          </div>

          <div className="flex-1 overflow-y-auto bg-[#05070c]/60 p-2 font-mono text-[9px] space-y-1.5 select-text">
            {faultLogs.length === 0 ? (
              <div className="text-aerospace-success/80 opacity-60 text-center py-4 italic">
                NO FAULT ENCOUNTERED. STATUS NOMINAL.
              </div>
            ) : (
              faultLogs.map((log, i) => (
                <div key={i} className={`flex items-start space-x-1.5 p-1 rounded-sm border ${
                  log.type === 'CRITICAL' ? 'bg-aerospace-critical/5 border-aerospace-critical/15 text-aerospace-critical' :
                  log.type === 'WARNING' ? 'bg-aerospace-warning/5 border-aerospace-warning/15 text-aerospace-warning' :
                  'bg-aerospace-accent/5 border-aerospace-accent/15 text-aerospace-accent'
                }`}>
                  <span className="text-gray-500 font-normal shrink-0">[{log.timestamp}]</span>
                  <span className="font-bold shrink-0">{log.type} // </span>
                  <span className="text-aerospace-text leading-tight">{log.text}</span>
                </div>
              ))
            )}
          </div>
        </div>

      </div>
    </div>
  );
}
