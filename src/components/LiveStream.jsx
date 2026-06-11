import React, { useEffect, useRef, useState } from 'react';
import { Camera, CameraOff, RefreshCw, Radio } from 'lucide-react';

export default function LiveStream() {
  const videoRef = useRef(null);
  const canvasRef = useRef(null);
  const streamRef = useRef(null);
  
  const [devices, setDevices] = useState([]);
  const [selectedDevice, setSelectedDevice] = useState('');
  const [isStreaming, setIsStreaming] = useState(false);
  const [fps, setFps] = useState(0);
  const [streamHealth, setStreamHealth] = useState('OFFLINE'); // 'OFFLINE' | 'NOMINAL' | 'DEGRADED'
  const [resolution, setResolution] = useState('N/A');
  const [latency, setLatency] = useState(0);
  
  const noiseAnimRef = useRef(null);

  // 1. Enumerate available camera devices
  const getCameras = async () => {
    try {
      // Prompt permission to get labels
      await navigator.mediaDevices.getUserMedia({ video: true });
      const deviceList = await navigator.mediaDevices.enumerateDevices();
      const videoDevices = deviceList.filter(device => device.kind === 'videoinput');
      setDevices(videoDevices);
      if (videoDevices.length > 0) {
        setSelectedDevice(videoDevices[0].deviceId);
      }
    } catch (e) {
      console.warn('MediaDevices access denied or camera not found:', e);
      setStreamHealth('OFFLINE');
    }
  };

  useEffect(() => {
    getCameras();
    return () => stopStream();
  }, []);

  // 2. Start Video Stream
  const startStream = async () => {
    stopStream();
    if (!selectedDevice && devices.length > 0) return;

    try {
      const constraints = {
        video: selectedDevice ? { deviceId: { exact: selectedDevice } } : true
      };
      
      const stream = await navigator.mediaDevices.getUserMedia(constraints);
      streamRef.current = stream;
      if (videoRef.current) {
        videoRef.current.srcObject = stream;
        videoRef.current.play();
      }
      
      setIsStreaming(true);
      setStreamHealth('NOMINAL');
      
      // Get actual video specs
      const videoTrack = stream.getVideoTracks()[0];
      const settings = videoTrack.getSettings();
      setResolution(`${settings.width || 1280}x${settings.height || 720}`);
      
      // Cancel noise simulation if running
      if (noiseAnimRef.current) {
        cancelAnimationFrame(noiseAnimRef.current);
        noiseAnimRef.current = null;
      }
    } catch (e) {
      console.error('Failed to start stream:', e);
      setStreamHealth('OFFLINE');
      setIsStreaming(false);
    }
  };

  // 3. Stop Video Stream
  const stopStream = () => {
    if (streamRef.current) {
      streamRef.current.getTracks().forEach(track => track.stop());
      streamRef.current = null;
    }
    if (videoRef.current) {
      videoRef.current.srcObject = null;
    }
    setIsStreaming(false);
    setStreamHealth('OFFLINE');
    setResolution('N/A');
    setFps(0);
    // Re-trigger static noise on stop
    startNoiseSimulation();
  };

  // 4. Simulated Camera Static (Fallback when webcam is offline)
  const startNoiseSimulation = () => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext('2d');
    
    const drawNoise = () => {
      if (isStreaming) return;
      
      const w = canvas.width;
      const h = canvas.height;
      const imgData = ctx.createImageData(w, h);
      const data = imgData.data;
      
      // Fill image data with random gray values
      for (let i = 0; i < data.length; i += 4) {
        const val = Math.floor(Math.random() * 255);
        data[i] = val;     // R
        data[i+1] = val;   // G
        data[i+2] = val;   // B
        data[i+3] = 255;   // A
      }
      
      ctx.putImageData(imgData, 0, 0);

      // Draw "NO SIGNAL SIGNAL STATUS" HUD
      ctx.fillStyle = 'rgba(10, 14, 23, 0.8)';
      ctx.fillRect(w / 2 - 120, h / 2 - 20, 240, 40);
      ctx.strokeStyle = '#ef4444';
      ctx.lineWidth = 1;
      ctx.strokeRect(w / 2 - 120, h / 2 - 20, 240, 40);

      ctx.fillStyle = '#ef4444';
      ctx.font = 'bold 10px "IBM Plex Mono", monospace';
      ctx.textAlign = 'center';
      ctx.fillText('CAM_01 TRANSMISSION INTERRUPT', w / 2, h / 2 + 5);

      noiseAnimRef.current = requestAnimationFrame(drawNoise);
    };

    if (noiseAnimRef.current) cancelAnimationFrame(noiseAnimRef.current);
    noiseAnimRef.current = requestAnimationFrame(drawNoise);
  };

  // Track FPS and Latency during streaming
  useEffect(() => {
    let lastTime = performance.now();
    let frames = 0;
    let animId;

    const measureFps = () => {
      if (isStreaming) {
        frames++;
        const now = performance.now();
        if (now >= lastTime + 1000) {
          setFps(Math.round((frames * 1000) / (now - lastTime)));
          frames = 0;
          lastTime = now;
          
          // Random fluctuations for operational realism
          setLatency(Math.floor(210 + Math.random() * 45)); // telemetry delay ms
        }
      }
      animId = requestAnimationFrame(measureFps);
    };

    animId = requestAnimationFrame(measureFps);

    return () => cancelAnimationFrame(animId);
  }, [isStreaming]);

  // Handle static initialization
  useEffect(() => {
    if (!isStreaming) {
      startNoiseSimulation();
    }
    return () => {
      if (noiseAnimRef.current) cancelAnimationFrame(noiseAnimRef.current);
    };
  }, [isStreaming]);

  return (
    <div id="video-stream-panel" className="panel-border bg-aerospace-panel flex flex-col h-full w-full select-none relative corner-decor">
      {/* 1. Header with Controls */}
      <div className="h-10 bg-aerospace-panelHeader border-b border-aerospace-border px-4 flex items-center justify-between z-10">
        <div className="flex items-center space-x-2">
          <Radio className="h-4 w-4 text-aerospace-accent animate-pulse" />
          <h2 className="text-xs font-bold tracking-wider text-aerospace-text panel-header-font">
            LIVE SURVEILLANCE FEED
          </h2>
        </div>

        {/* Camera device picker */}
        <div className="flex items-center space-x-2">
          {devices.length > 0 && (
            <select
              value={selectedDevice}
              onChange={(e) => setSelectedDevice(e.target.value)}
              className="bg-aerospace-bg border border-aerospace-border text-[10px] text-aerospace-text font-mono px-2 py-1 rounded outline-none"
              disabled={isStreaming}
            >
              {devices.map(d => (
                <option key={d.deviceId} value={d.deviceId}>
                  {d.label.slice(0, 18) || `Cam ${d.deviceId.slice(0,4)}`}
                </option>
              ))}
            </select>
          )}

          {isStreaming ? (
            <button
              onClick={stopStream}
              className="flex items-center space-x-1 px-2.5 py-1 text-[10px] font-mono bg-aerospace-critical/20 hover:bg-aerospace-critical/30 border border-aerospace-critical/40 text-aerospace-critical transition rounded"
            >
              <CameraOff className="h-3.5 w-3.5" />
              <span>TERMINATE</span>
            </button>
          ) : (
            <button
              onClick={startStream}
              className="flex items-center space-x-1 px-2.5 py-1 text-[10px] font-mono bg-aerospace-success/20 hover:bg-aerospace-success/30 border border-aerospace-success/40 text-aerospace-success transition rounded"
            >
              <Camera className="h-3.5 w-3.5" />
              <span>FEED ON</span>
            </button>
          )}
        </div>
      </div>

      {/* 2. Video Screen Viewport */}
      <div className="flex-1 w-full relative overflow-hidden min-h-0 bg-black flex items-center justify-center">
        {/* Video Canvas Element */}
        <video
          ref={videoRef}
          className={`w-full h-full object-cover ${isStreaming ? 'block' : 'hidden'}`}
          muted
          playsInline
        />

        {/* Fallback Noise Canvas */}
        <canvas
          ref={canvasRef}
          width="400"
          height="240"
          className={`w-full h-full object-cover ${isStreaming ? 'hidden' : 'block'}`}
        />

        {/* Tactical HUD Overlay (NASA/ESA telemetry surveillance layout) */}
        <div className="absolute inset-0 pointer-events-none flex flex-col justify-between p-3 font-mono text-[9px] text-[#00d2ff]">
          {/* Top Info overlay */}
          <div className="flex justify-between items-start bg-gradient-to-b from-[#0a0e17]/80 to-transparent p-1">
            <div className="space-y-0.5">
              <div>REC: [CAM_01_PAYLOAD]</div>
              <div>RATE: {isStreaming ? `${fps} FPS` : '0 FPS'}</div>
            </div>
            <div className="text-right space-y-0.5">
              <div>LATENCY: {isStreaming ? `${latency} ms` : '--'}</div>
              <div>RESOLUTION: {resolution}</div>
            </div>
          </div>

          {/* Camera Grid Overlay / Reticle */}
          <div className="absolute inset-0 flex items-center justify-center">
            {/* Camera crosshairs */}
            <div className="h-10 w-10 border border-dashed border-cyan-400/30 rounded-full flex items-center justify-center">
              <div className="h-1 w-1 bg-cyan-400/40 rounded-full"></div>
            </div>
            {/* Frame guides */}
            <div className="absolute top-8 left-8 w-4 h-4 border-t border-l border-cyan-400/30"></div>
            <div className="absolute top-8 right-8 w-4 h-4 border-t border-r border-cyan-400/30"></div>
            <div className="absolute bottom-8 left-8 w-4 h-4 border-b border-l border-cyan-400/30"></div>
            <div className="absolute bottom-8 right-8 w-4 h-4 border-b border-r border-cyan-400/30"></div>
          </div>

          {/* Bottom Overlay Info */}
          <div className="flex justify-between items-end bg-gradient-to-t from-[#0a0e17]/80 to-transparent p-1">
            <div className="flex items-center space-x-1">
              <span className={`w-2 h-2 rounded-full ${isStreaming ? 'bg-aerospace-success animate-pulse' : 'bg-aerospace-critical'}`} />
              <span className="uppercase text-[8px] font-bold">
                FEED STATUS: {streamHealth}
              </span>
            </div>
            <div className="text-right text-[8px] opacity-75 font-semibold text-aerospace-muted uppercase">
              REDUNDANT ANTENNA DOWNLINK
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
