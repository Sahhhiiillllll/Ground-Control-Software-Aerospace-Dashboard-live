/**
 * Telemetry Logger & Export System for CanSat GCS
 * Accumulates packets in memory and exports them to standard formats.
 */

class TelemetryLogger {
  constructor() {
    this.logs = [];
  }

  log(packet) {
    this.logs.push(packet);
    
    // Also store in sessionStorage for recovery, capped at 1000 packets to avoid crash
    try {
      const stored = sessionStorage.getItem('cansat_telemetry_logs');
      const parsed = stored ? JSON.parse(stored) : [];
      parsed.push(packet);
      if (parsed.length > 1000) parsed.shift();
      sessionStorage.setItem('cansat_telemetry_logs', JSON.stringify(parsed));
    } catch (e) {
      console.error('SessionStorage logging failed:', e);
    }
  }

  loadSessionLogs() {
    try {
      const stored = sessionStorage.getItem('cansat_telemetry_logs');
      if (stored) {
        this.logs = JSON.parse(stored);
        return this.logs;
      }
    } catch (e) {
      console.error('Failed to load session logs:', e);
    }
    return [];
  }

  clear() {
    this.logs = [];
    try {
      sessionStorage.removeItem('cansat_telemetry_logs');
    } catch (e) {
      console.error(e);
    }
  }

  exportToCSV() {
    if (this.logs.length === 0) {
      alert('Operational warning: No telemetry packets recorded in buffer.');
      return;
    }

    const headers = [
      'Timestamp',
      'Packet_No',
      'MET_Sec',
      'Flight_Phase',
      'Error_Code',
      'Container_Alt_m',
      'Container_Pres_Pa',
      'Container_Temp_C',
      'Container_Volt_V',
      'Container_Lat',
      'Container_Lng',
      'Container_Descent_ms',
      'Payload_Alt_m',
      'Payload_Pres_Pa',
      'Payload_Temp_C',
      'Payload_Volt_V',
      'Payload_Lat',
      'Payload_Lng',
      'Payload_Descent_ms',
      'Payload_Roll_deg',
      'Payload_Pitch_deg',
      'Payload_Yaw_deg'
    ];

    const rows = this.logs.map(pkt => {
      const c = pkt.container;
      const p = pkt.payload;
      return [
        pkt.timestamp,
        pkt.packetNum,
        pkt.missionTime,
        pkt.phase,
        pkt.errorCode,
        c.altitude,
        c.pressure,
        c.temperature,
        c.voltage,
        c.gpsLat,
        c.gpsLng,
        c.descentRate,
        p.altitude,
        p.pressure,
        p.temperature,
        p.voltage,
        p.gpsLat,
        p.gpsLng,
        p.descentRate,
        p.roll,
        p.pitch,
        p.yaw
      ];
    });

    const csvContent = [
      headers.join(','),
      ...rows.map(row => row.map(val => typeof val === 'string' ? `"${val}"` : val).join(','))
    ].join('\r\n');

    const blob = new Blob([csvContent], { type: 'text/csv;charset=utf-8;' });
    const url = URL.createObjectURL(blob);
    const link = document.createElement('a');
    
    const missionName = 'CANSAT_SIM_MISSION';
    const dateStr = new Date().toISOString().slice(0, 10);
    const timeStr = new Date().toISOString().split('T')[1].slice(0, 8).replace(/:/g, '');
    
    link.setAttribute('href', url);
    link.setAttribute('download', `${missionName}_TLog_${dateStr}_${timeStr}.csv`);
    link.style.visibility = 'hidden';
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
  }

  exportGraphAsImage(canvasSelector, chartName = 'Telemetry_Chart') {
    const canvas = document.querySelector(canvasSelector);
    if (!canvas) {
      console.warn(`Chart canvas not found for selector: ${canvasSelector}`);
      return;
    }
    
    try {
      const url = canvas.toDataURL('image/png');
      const link = document.createElement('a');
      link.download = `${chartName}_Export_${Date.now()}.png`;
      link.href = url;
      link.click();
    } catch (e) {
      console.error('Failed to export graph image:', e);
      alert('Graph export failed due to browser security restrictions on WebGL/Canvas.');
    }
  }
}

export default new TelemetryLogger();
