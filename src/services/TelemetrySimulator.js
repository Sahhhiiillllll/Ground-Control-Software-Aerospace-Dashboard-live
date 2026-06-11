/**
 * Telemetry Simulation Engine for CanSat GCS
 * Simulates physics-based flight dynamics and telemetry packets.
 */

export const MISSION_PHASES = {
  PRE_LAUNCH: 'PRE_LAUNCH',
  ASCENT: 'ASCENT',
  DEPLOYMENT: 'DEPLOYMENT',
  DESCENT: 'DESCENT',
  LANDING: 'LANDING'
};

class TelemetrySimulator {
  constructor() {
    this.intervalId = null;
    this.isRunning = false;
    this.callbacks = new Set();
    this.reset();
  }

  reset() {
    this.packetNum = 0;
    this.startTime = null;
    this.elapsedTime = 0; // seconds
    this.phase = MISSION_PHASES.PRE_LAUNCH;
    
    // Physical state
    this.altitude = 0.0;
    this.maxAltitude = 720.0;
    this.ascentRate = 18.5; // m/s
    this.descentRate = 0.0; // m/s
    this.targetDescentRate = 6.2; // m/s nominal under main parachute
    this.pressure = 101325; // Pa
    this.temperature = 24.6; // °C
    this.batteryVoltage = 4.20; // V (fully charged)
    
    // GPS Launchpad - Sriharikota, India (SDSC Spaceport)
    this.launchLat = 13.7196;
    this.launchLng = 80.2304;
    this.gpsLat = this.launchLat;
    this.gpsLng = this.launchLng;
    this.gpsSats = 12;
    
    // Attitude
    this.roll = 0.0;
    this.pitch = 0.0;
    this.yaw = 0.0;
    
    // System Status
    this.separated = false;
    this.parachuteDeployed = false;
    this.redundantActive = false;
    this.gpsFault = false;
    this.signalStrength = 98; // dBm
    
    // Event Logs
    this.commandLogs = [];
  }

  start(onPacketCallback) {
    if (this.isRunning) return;
    this.isRunning = true;
    this.startTime = Date.now() - (this.elapsedTime * 1000);
    
    if (onPacketCallback) {
      this.callbacks.add(onPacketCallback);
    }

    this.intervalId = setInterval(() => {
      this.tick();
    }, 1000);
    
    this.logCommand('SYS', 'Telemetry transmission initiated.');
  }

  stop() {
    if (!this.isRunning) return;
    this.isRunning = false;
    if (this.intervalId) {
      clearInterval(this.intervalId);
      this.intervalId = null;
    }
    this.logCommand('SYS', 'Telemetry transmission suspended.');
  }

  registerCallback(callback) {
    this.callbacks.add(callback);
    return () => this.callbacks.delete(callback);
  }

  logCommand(sender, message) {
    const timestamp = new Date().toISOString().split('T')[1].slice(0, 8);
    const entry = { timestamp, sender, message };
    this.commandLogs.push(entry);
    // Limit log size
    if (this.commandLogs.length > 50) this.commandLogs.shift();
  }

  // Triggered by User Mission Control Panel
  triggerSeparation() {
    if (this.phase === MISSION_PHASES.PRE_LAUNCH) {
      this.logCommand('CMD', 'separation rejected: vehicle pre-launch.');
      return false;
    }
    if (this.separated) {
      this.logCommand('CMD', 'separation warning: already separated.');
      return true;
    }
    this.separated = true;
    this.logCommand('CMD', 'separation command executed successfully.');
    
    if (this.phase === MISSION_PHASES.DEPLOYMENT) {
      this.phase = MISSION_PHASES.DESCENT;
      this.parachuteDeployed = true;
      this.descentRate = this.targetDescentRate;
      this.logCommand('SYS', 'Payload detached. Main parachute deployed.');
    }
    return true;
  }

  triggerParachute() {
    if (!this.separated) {
      this.logCommand('CMD', 'parachute deployment failed: payload not separated.');
      return false;
    }
    this.parachuteDeployed = true;
    // Secondary emergency chute slows it down further
    this.targetDescentRate = 3.6; 
    this.descentRate = this.targetDescentRate;
    this.logCommand('CMD', 'emergency parachute active. descent velocity limited.');
    return true;
  }

  triggerRedundant() {
    this.redundantActive = true;
    this.signalStrength = Math.min(100, this.signalStrength + 5);
    this.logCommand('CMD', 'redundant telemetry transmitter activated.');
    setTimeout(() => {
      this.redundantActive = false;
    }, 5000);
    return true;
  }

  // Generate noise
  getNoise(magnitude) {
    return (Math.random() - 0.5) * 2 * magnitude;
  }

  tick() {
    this.packetNum++;
    this.elapsedTime = Math.floor((Date.now() - this.startTime) / 1000);
    
    // 1. Simulate Mission Phase Transitions
    if (this.phase === MISSION_PHASES.PRE_LAUNCH) {
      // Stay at launchpad
      this.altitude = 0.0;
      this.descentRate = 0.0;
      this.roll = this.getNoise(0.2);
      this.pitch = this.getNoise(0.2);
      this.yaw = 180.0 + this.getNoise(0.5); // pointing south-ish at launchpad
      
      // Gradually heat up/cool down around ambient
      this.temperature = 24.6 + this.getNoise(0.1);
      this.pressure = 101325 + this.getNoise(5);
      
      // Auto launch after 10 packets (for simulator autonomy, or user can start)
      if (this.packetNum > 5) {
        this.phase = MISSION_PHASES.ASCENT;
        this.logCommand('SYS', 'Launch detected. Thruster ignition.');
      }
    } 
    else if (this.phase === MISSION_PHASES.ASCENT) {
      // Ascending
      this.altitude += this.ascentRate + this.getNoise(1.5);
      this.descentRate = -this.ascentRate;
      
      // Shaking attitude
      this.roll += 15.0 + this.getNoise(5.0);
      this.pitch += 5.0 + this.getNoise(5.0);
      this.yaw += 2.0 + this.getNoise(1.0);
      
      // Temperature decreases with altitude (~6.5°C per 1000m)
      this.temperature = 24.6 - (this.altitude * 0.0065) + this.getNoise(0.15);
      
      // Pressure barometric drop
      this.pressure = 101325 * Math.pow(1 - 2.25577e-5 * this.altitude, 5.25588);
      
      // Slow battery drain
      this.batteryVoltage -= 0.001;
      
      // GPS moves slightly along flight path (launch trajectory)
      this.gpsLat += 0.00003 + this.getNoise(0.000005);
      this.gpsLng += 0.00005 + this.getNoise(0.000005);

      // Peak altitude transition
      if (this.altitude >= this.maxAltitude) {
        this.altitude = this.maxAltitude;
        this.phase = MISSION_PHASES.DEPLOYMENT;
        this.logCommand('SYS', 'Apogee reached. Initiating payload ejection sequence.');
      }
    } 
    else if (this.phase === MISSION_PHASES.DEPLOYMENT) {
      // Hovering at apogee momentarily, waiting for separation
      this.altitude += this.getNoise(1.0);
      this.descentRate = this.getNoise(0.5);
      
      // High spin rate
      this.roll += 45.0 + this.getNoise(10.0);
      this.pitch = this.getNoise(5.0);
      
      // After 3 seconds, auto-separate if not manually separated already
      if (this.packetNum % 4 === 0 && !this.separated) {
        this.triggerSeparation();
      }
    } 
    else if (this.phase === MISSION_PHASES.DESCENT) {
      // Descending under parachute
      this.altitude -= (this.descentRate + this.getNoise(0.2));
      
      // Stabilizing attitude
      this.roll = (this.roll * 0.8) + this.getNoise(2.0);
      this.pitch = (this.pitch * 0.8) + this.getNoise(2.0);
      this.yaw += 1.5 + this.getNoise(0.5);
      
      // Temp increases as altitude drops
      this.temperature = 24.6 - (this.altitude * 0.0065) + this.getNoise(0.1);
      
      // Pressure increases
      this.pressure = 101325 * Math.pow(1 - 2.25577e-5 * this.altitude, 5.25588);
      
      // Battery drain continues
      this.batteryVoltage -= 0.0015;
      
      // GPS drifts with winds
      this.gpsLat += 0.000015 + this.getNoise(0.000003);
      this.gpsLng += 0.000025 + this.getNoise(0.000003);

      // Landing transition
      if (this.altitude <= 0.5) {
        this.altitude = 0.0;
        this.descentRate = 0.0;
        this.phase = MISSION_PHASES.LANDING;
        this.logCommand('SYS', 'Touchdown confirmed. Switched to transmitter recovery beacon mode.');
      }
    } 
    else if (this.phase === MISSION_PHASES.LANDING) {
      // Landed
      this.altitude = 0.0;
      this.descentRate = 0.0;
      this.roll = this.getNoise(0.05);
      this.pitch = this.getNoise(0.05);
      
      this.temperature = 25.1 + this.getNoise(0.1);
      this.pressure = 101325 + this.getNoise(3);
      
      // Slow battery drop to mimic stand-by
      this.batteryVoltage -= 0.0005;
      
      // Signal strength fluctuates on ground
      this.signalStrength = Math.max(40, Math.min(75, this.signalStrength + Math.round(this.getNoise(2))));
    }

    // 2. Wrap angles between 0 - 360
    this.roll = (this.roll % 360 + 360) % 360;
    this.pitch = (this.pitch % 360 + 360) % 360;
    this.yaw = (this.yaw % 360 + 360) % 360;

    // 3. Simulate occasional GPS signal dropout (Transient Fault)
    if (this.phase !== MISSION_PHASES.PRE_LAUNCH && this.phase !== MISSION_PHASES.LANDING) {
      // 5% chance of GPS dropout
      if (Math.random() < 0.05) {
        this.gpsFault = true;
        this.gpsSats = Math.floor(Math.random() * 4); // < 4 means unreliable
      } else if (this.gpsFault && Math.random() < 0.4) {
        this.gpsFault = false;
        this.gpsSats = 8 + Math.floor(Math.random() * 5);
      }
    } else {
      this.gpsFault = false;
      this.gpsSats = 12;
    }

    // Signal strength drops based on altitude/distance from transmitter
    if (this.phase !== MISSION_PHASES.PRE_LAUNCH && this.phase !== MISSION_PHASES.LANDING) {
      const distanceFactor = this.altitude / this.maxAltitude;
      this.signalStrength = Math.round(98 - (distanceFactor * 25) + this.getNoise(2));
    }

    // 4. Construct the 4-digit Fault Code
    // Digit 1: Descent Rate Fault (Descent phase, rate > 12m/s or < 2m/s)
    const descentFaultDigit = (this.phase === MISSION_PHASES.DESCENT && (this.descentRate > 10.0 || this.descentRate < 3.0)) ? '1' : '0';
    // Digit 2: GPS Fault (GPS Sats < 4 or gpsFault active)
    const gpsFaultDigit = (this.gpsFault || this.gpsSats < 4) ? '1' : '0';
    // Digit 3: Payload Separation Failure (Deployment phase, not separated after elapsed time)
    const sepFaultDigit = (this.phase === MISSION_PHASES.DEPLOYMENT && !this.separated) ? '1' : '0';
    // Digit 4: Emergency Parachute Active
    const emergencyParachuteDigit = (this.separated && this.parachuteDeployed && this.targetDescentRate < 4.0) ? '1' : '0';
    
    const errorCode = `${descentFaultDigit}${gpsFaultDigit}${sepFaultDigit}${emergencyParachuteDigit}`;

    // 5. Construct Packet Data (Container vs Payload)
    // Container handles primary barometer and GPS
    const containerData = {
      altitude: Number((this.altitude * 1.05 + this.getNoise(0.5)).toFixed(2)), // container has slightly different sensor
      pressure: Number((this.pressure + this.getNoise(10)).toFixed(1)),
      temperature: Number((this.temperature - 0.8 + this.getNoise(0.05)).toFixed(2)),
      voltage: Number((this.batteryVoltage + 0.05).toFixed(2)),
      gpsLat: this.gpsFault ? 0.0 : Number((this.gpsLat + this.getNoise(0.000001)).toFixed(6)),
      gpsLng: this.gpsFault ? 0.0 : Number((this.gpsLng + this.getNoise(0.000001)).toFixed(6)),
      descentRate: Number((this.descentRate * 1.05).toFixed(2)),
      packetNum: this.packetNum,
      missionTime: this.elapsedTime,
      signalStrength: this.signalStrength,
      gpsSats: this.gpsFault ? 0 : this.gpsSats,
      phase: this.phase,
      errorCode
    };

    // Payload handles orientation and secondary sensors
    const payloadData = {
      altitude: Number(this.altitude.toFixed(2)),
      pressure: Number(this.pressure.toFixed(1)),
      temperature: Number(this.temperature.toFixed(2)),
      voltage: Number(this.batteryVoltage.toFixed(2)),
      gpsLat: this.gpsFault ? 0.0 : Number(this.gpsLat.toFixed(6)),
      gpsLng: this.gpsFault ? 0.0 : Number(this.gpsLng.toFixed(6)),
      descentRate: Number(this.descentRate.toFixed(2)),
      roll: Number(this.roll.toFixed(1)),
      pitch: Number(this.pitch.toFixed(1)),
      yaw: Number(this.yaw.toFixed(1)),
      packetNum: this.packetNum,
      missionTime: this.elapsedTime,
      signalStrength: Math.max(40, this.signalStrength - 4), // Payload transmitter slightly weaker
      gpsSats: this.gpsFault ? 0 : this.gpsSats,
      phase: this.phase,
      errorCode,
      separated: this.separated,
      parachuteDeployed: this.parachuteDeployed
    };

    const finalPacket = {
      timestamp: new Date().toISOString().split('T')[1].slice(0, 8),
      packetNum: this.packetNum,
      missionTime: this.elapsedTime,
      phase: this.phase,
      errorCode,
      container: containerData,
      payload: payloadData,
      commandLogs: [...this.commandLogs]
    };

    // Notify listeners
    this.callbacks.forEach(callback => callback(finalPacket));
  }
}

export default new TelemetrySimulator();
