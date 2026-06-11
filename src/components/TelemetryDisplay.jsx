import React from 'react';
import TelemetryCard from './TelemetryCard';
import { 
  Compass, 
  Thermometer, 
  Activity, 
  Cpu, 
  Battery, 
  MapPin, 
  Navigation,
  Satellite,
  Gauge
} from 'lucide-react';

export default function TelemetryDisplay({ containerData, payloadData }) {
  // Determine if battery is running low
  const getBatteryStatus = (volt) => {
    if (volt < 3.4) return 'critical';
    if (volt < 3.6) return 'warning';
    return 'nominal';
  };

  // Determine if temperature is outside safe operating range
  const getTempStatus = (temp) => {
    if (temp > 60 || temp < -20) return 'critical';
    if (temp > 45 || temp < -5) return 'warning';
    return 'nominal';
  };

  // Determine if descent rate is unsafe
  const getDescentStatus = (rate, phase) => {
    if (phase === 'DESCENT' && rate > 12.0) return 'critical';
    if (phase === 'DESCENT' && rate > 8.0) return 'warning';
    return 'nominal';
  };

  return (
    <div className="w-full flex flex-col space-y-4 select-none h-full overflow-y-auto pr-1">
      {/* 1. CONTAINER SECTION */}
      <div>
        <div className="flex items-center space-x-2 mb-2 px-1">
          <Cpu className="h-4 w-4 text-aerospace-accent" />
          <h2 className="text-xs font-bold tracking-wider text-aerospace-text panel-header-font">
            CONTAINER TELEMETRY
          </h2>
          <span className="h-0.5 flex-1 bg-aerospace-border" />
        </div>
        
        <div className="grid grid-cols-2 gap-2">
          <TelemetryCard 
            label="Altitude" 
            value={containerData?.altitude || 0.0} 
            unit="m" 
            icon={Gauge}
          />
          <TelemetryCard 
            label="Pressure" 
            value={containerData?.pressure || 0.0} 
            unit="Pa" 
            precision={1}
          />
          <TelemetryCard 
            label="Temperature" 
            value={containerData?.temperature || 0.0} 
            unit="°C" 
            status={getTempStatus(containerData?.temperature)}
            icon={Thermometer}
          />
          <TelemetryCard 
            label="Voltage" 
            value={containerData?.voltage || 0.0} 
            unit="V" 
            status={getBatteryStatus(containerData?.voltage)}
            icon={Battery}
          />
          <TelemetryCard 
            label="Descent Rate" 
            value={containerData?.descentRate || 0.0} 
            unit="m/s" 
            status={getDescentStatus(containerData?.descentRate, containerData?.phase)}
            icon={Activity}
          />
          <TelemetryCard 
            label="GPS Sats" 
            value={containerData?.gpsSats ?? 12} 
            unit="SV" 
            precision={0}
            status={containerData?.gpsSats < 4 ? 'critical' : 'nominal'}
            icon={Satellite}
          />
          <TelemetryCard 
            label="Latitude" 
            value={containerData?.gpsLat || 0.0} 
            unit="°N" 
            precision={6}
            icon={MapPin}
          />
          <TelemetryCard 
            label="Longitude" 
            value={containerData?.gpsLng || 0.0} 
            unit="°E" 
            precision={6}
            icon={MapPin}
          />
        </div>
      </div>

      {/* 2. PAYLOAD SECTION */}
      <div>
        <div className="flex items-center space-x-2 mb-2 px-1">
          <Compass className="h-4 w-4 text-aerospace-accent animate-pulse" />
          <h2 className="text-xs font-bold tracking-wider text-aerospace-text panel-header-font">
            PAYLOAD TELEMETRY
          </h2>
          <span className="h-0.5 flex-1 bg-aerospace-border" />
        </div>

        <div className="grid grid-cols-2 gap-2">
          <TelemetryCard 
            label="Altitude" 
            value={payloadData?.altitude || 0.0} 
            unit="m" 
            icon={Gauge}
          />
          <TelemetryCard 
            label="Temperature" 
            value={payloadData?.temperature || 0.0} 
            unit="°C" 
            status={getTempStatus(payloadData?.temperature)}
            icon={Thermometer}
          />
          <TelemetryCard 
            label="Voltage" 
            value={payloadData?.voltage || 0.0} 
            unit="V" 
            status={getBatteryStatus(payloadData?.voltage)}
            icon={Battery}
          />
          <TelemetryCard 
            label="Descent Rate" 
            value={payloadData?.descentRate || 0.0} 
            unit="m/s" 
            status={getDescentStatus(payloadData?.descentRate, payloadData?.phase)}
            icon={Activity}
          />
          <TelemetryCard 
            label="Roll" 
            value={payloadData?.roll || 0.0} 
            unit="°" 
            precision={1}
            icon={Navigation}
          />
          <TelemetryCard 
            label="Pitch" 
            value={payloadData?.pitch || 0.0} 
            unit="°" 
            precision={1}
            icon={Navigation}
          />
          <TelemetryCard 
            label="Yaw" 
            value={payloadData?.yaw || 0.0} 
            unit="°" 
            precision={1}
            icon={Navigation}
          />
          <TelemetryCard 
            label="Link Quality" 
            value={payloadData?.signalStrength || 0.0} 
            unit="dBm" 
            precision={0}
            status={payloadData?.signalStrength < 65 ? 'warning' : 'nominal'}
          />
        </div>
      </div>
    </div>
  );
}
