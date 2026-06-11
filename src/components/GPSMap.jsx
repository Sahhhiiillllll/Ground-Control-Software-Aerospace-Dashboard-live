import React, { useEffect, useRef, useState } from 'react';
import L from 'leaflet';
import { MapPin, Navigation, Eye, EyeOff, Satellite } from 'lucide-react';

export default function GPSMap({ lat, lng, isRunning, gpsSats }) {
  const mapContainerRef = useRef(null);
  const mapInstanceRef = useRef(null);
  const markerRef = useRef(null);
  const polylineRef = useRef(null);
  const pathCoordinatesRef = useRef([]);

  const [autoFocus, setAutoFocus] = useState(true);

  // Initialize Map
  useEffect(() => {
    if (!mapContainerRef.current) return;

    // Start centered at Sriharikota, India launchpad
    const startLat = lat !== 0 ? lat : 13.7196;
    const startLng = lng !== 0 ? lng : 80.2304;

    const map = L.map(mapContainerRef.current, {
      center: [startLat, startLng],
      zoom: 14,
      zoomControl: false,
      attributionControl: false
    });

    // Dark-themed satellite/operations style tiles
    L.tileLayer('https://{s}.basemaps.cartocdn.com/dark_all/{z}/{x}/{y}{r}.png', {
      maxZoom: 19,
      subdomains: 'abcd'
    }).addTo(map);

    // Zoom controls at top right
    L.control.zoom({ position: 'topright' }).addTo(map);

    // Custom SVG Crosshair / Probe Icon
    const customIcon = L.divIcon({
      html: `
        <div class="relative flex items-center justify-center h-8 w-8">
          <span class="absolute inline-flex h-full w-full rounded-full bg-cyan-400 opacity-20 animate-ping"></span>
          <div class="h-3 w-3 rounded-full bg-[#00d2ff] border border-[#0a0e17] flex items-center justify-center">
            <div class="h-1 w-1 bg-white rounded-full"></div>
          </div>
          <svg class="absolute h-8 w-8 text-cyan-400 animate-spin-slow" viewBox="0 0 100 100" fill="none" stroke="currentColor" stroke-width="2" style="animation-duration: 10s">
            <circle cx="50" cy="50" r="30" stroke-dasharray="8,8" />
            <line x1="50" y1="10" x2="50" y2="90" stroke-dasharray="2,2"/>
            <line x1="10" y1="50" x2="90" y2="50" stroke-dasharray="2,2"/>
          </svg>
        </div>
      `,
      className: 'custom-gps-icon',
      iconSize: [32, 32],
      iconAnchor: [16, 16]
    });

    // Add Marker
    const marker = L.marker([startLat, startLng], { icon: customIcon }).addTo(map);

    // Trail Line
    const polyline = L.polyline([], {
      color: '#00d2ff',
      weight: 3,
      opacity: 0.85,
      dashArray: '5, 5'
    }).addTo(map);

    mapInstanceRef.current = map;
    markerRef.current = marker;
    polylineRef.current = polyline;

    // Reset path array
    pathCoordinatesRef.current = [];

    // Cleanup
    return () => {
      map.remove();
      mapInstanceRef.current = null;
      markerRef.current = null;
      polylineRef.current = null;
    };
  }, []);

  // Update position
  useEffect(() => {
    const map = mapInstanceRef.current;
    const marker = markerRef.current;
    const polyline = polylineRef.current;

    // Reject invalid GPS (dropout or disconnected state)
    if (!map || !marker || !polyline || lat === 0 || lng === 0) return;

    const newPos = [lat, lng];

    // Update marker location
    marker.setLatLng(newPos);

    // Add position to trail if it's different from the last point
    const lastPoint = pathCoordinatesRef.current[pathCoordinatesRef.current.length - 1];
    if (!lastPoint || lastPoint[0] !== lat || lastPoint[1] !== lng) {
      pathCoordinatesRef.current.push(newPos);
      polyline.setLatLngs(pathCoordinatesRef.current);
    }

    // Auto focus center map
    if (autoFocus) {
      map.panTo(newPos);
    }
  }, [lat, lng, autoFocus]);

  // Clean map track on simulation reset
  useEffect(() => {
    if (!isRunning && lat === 13.7196 && lng === 80.2304) {
      pathCoordinatesRef.current = [];
      polylineRef.current?.setLatLngs([]);
      mapInstanceRef.current?.setView([13.7196, 80.2304], 14);
    }
  }, [isRunning, lat, lng]);

  return (
    <div id="gps-tracking-panel" className="panel-border bg-aerospace-panel flex flex-col h-full w-full select-none relative corner-decor">
      {/* Map Header Overlay */}
      <div className="absolute top-3 left-3 z-[1000] flex items-center space-x-2 bg-aerospace-panelHeader/90 border border-aerospace-border px-3 py-1.5 rounded backdrop-blur-sm">
        <Navigation className="h-4 w-4 text-aerospace-accent animate-pulse" />
        <span className="text-[10px] font-bold tracking-wider text-aerospace-text panel-header-font uppercase">
          GPS TRACKING MAP
        </span>
      </div>

      {/* Control Overlays */}
      <div className="absolute bottom-3 left-3 z-[1000] flex flex-col space-y-2">
        {/* Coordinates Display */}
        <div className="bg-aerospace-panelHeader/90 border border-aerospace-border px-3 py-2 rounded text-[10px] font-mono leading-relaxed backdrop-blur-sm shadow-md">
          <div className="text-aerospace-muted uppercase text-[9px] tracking-widest font-semibold border-b border-aerospace-border pb-1 mb-1">
            RECEIVER COORDINATES
          </div>
          <div className="flex items-center space-x-2">
            <span className="text-aerospace-muted w-8">LAT:</span>
            <span className="font-bold text-aerospace-text tracking-wider">
              {lat !== 0 ? `${lat.toFixed(6)}° N` : 'SIGNAL ACQUISITION WAITING...'}
            </span>
          </div>
          <div className="flex items-center space-x-2">
            <span className="text-aerospace-muted w-8">LNG:</span>
            <span className="font-bold text-aerospace-text tracking-wider">
              {lng !== 0 ? `${lng.toFixed(6)}° E` : 'GPS OFFLINE / DISCONNECTED'}
            </span>
          </div>
        </div>

        {/* Focus Toggle */}
        <button
          onClick={() => setAutoFocus(prev => !prev)}
          className={`flex items-center justify-center space-x-1.5 px-3 py-1.5 rounded text-xs font-mono border backdrop-blur-sm shadow-md transition ${
            autoFocus 
              ? 'bg-aerospace-accent/25 border-aerospace-accent text-aerospace-text' 
              : 'bg-aerospace-panelHeader/90 border-aerospace-border text-aerospace-muted hover:text-aerospace-text'
          }`}
        >
          {autoFocus ? <Eye className="h-3.5 w-3.5" /> : <EyeOff className="h-3.5 w-3.5" />}
          <span>{autoFocus ? 'LOCK ACTIVE' : 'LOCK DISABLE'}</span>
        </button>
      </div>

      {/* GPS Info top right */}
      <div className="absolute top-3 right-12 z-[1000] flex items-center space-x-1.5 bg-aerospace-panelHeader/90 border border-aerospace-border px-2.5 py-1 rounded backdrop-blur-sm">
        <Satellite className="h-3.5 w-3.5 text-aerospace-accent" />
        <span className="text-[10px] font-mono text-aerospace-text font-bold">
          {gpsSats} SVs
        </span>
      </div>

      {/* Map Target Canvas */}
      <div ref={mapContainerRef} className="w-full h-full flex-1 z-0" />
    </div>
  );
}
