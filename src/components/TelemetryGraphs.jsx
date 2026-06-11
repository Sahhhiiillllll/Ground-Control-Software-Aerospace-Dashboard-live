import React, { useEffect, useRef, useState } from 'react';
import Chart from 'chart.js/auto';
import { LayoutGrid, Maximize2, Activity } from 'lucide-react';

const CHART_CONFIGS = {
  altitude: {
    label: 'Altitude',
    unit: 'm',
    color: '#00d2ff',
    bg: 'rgba(0, 210, 255, 0.05)',
    precision: 1
  },
  pressure: {
    label: 'Pressure',
    unit: 'Pa',
    color: '#f59e0b',
    bg: 'rgba(245, 158, 11, 0.05)',
    precision: 0
  },
  temperature: {
    label: 'Temperature',
    unit: '°C',
    color: '#ef4444',
    bg: 'rgba(239, 68, 68, 0.05)',
    precision: 2
  },
  voltage: {
    label: 'Battery Voltage',
    unit: 'V',
    color: '#10b981',
    bg: 'rgba(16, 185, 129, 0.05)',
    precision: 2
  },
  descentRate: {
    label: 'Descent Rate',
    unit: 'm/s',
    color: '#a855f7',
    bg: 'rgba(168, 85, 247, 0.05)',
    precision: 2
  }
};

export default function TelemetryGraphs({ history }) {
  const [viewMode, setViewMode] = useState('grid'); // 'grid' | 'focused'
  const [focusedKey, setFocusedKey] = useState('altitude');
  
  // Keep references to chart instances to update them directly
  const chartRefs = useRef({});
  const canvasRefs = useRef({});

  // Helper to get array of values from history
  const getDataset = (key) => {
    return history.map(h => {
      // container vs payload check
      if (key === 'altitude' || key === 'temperature' || key === 'pressure' || key === 'voltage' || key === 'descentRate') {
        return h.payload[key];
      }
      return 0;
    });
  };

  const getLabels = () => {
    return history.map(h => `${h.missionTime}s`);
  };

  // Setup single chart config
  const createChartConfig = (key) => {
    const cfg = CHART_CONFIGS[key];
    const data = getDataset(key);
    const labels = getLabels();

    return {
      type: 'line',
      data: {
        labels: labels,
        datasets: [{
          label: cfg.label,
          data: data,
          borderColor: cfg.color,
          backgroundColor: cfg.bg,
          borderWidth: 1.5,
          pointRadius: history.length > 30 ? 0 : 2,
          pointHoverRadius: 4,
          pointBackgroundColor: cfg.color,
          fill: true,
          tension: 0.15
        }]
      },
      options: {
        responsive: true,
        maintainAspectRatio: false,
        animation: false, // Performance optimize
        plugins: {
          legend: { display: false },
          tooltip: {
            enabled: true,
            mode: 'index',
            intersect: false,
            backgroundColor: '#111622',
            titleColor: '#94a3b8',
            bodyColor: '#f1f5f9',
            borderColor: '#1f293d',
            borderWidth: 1,
            titleFont: { family: 'IBM Plex Mono', size: 10 },
            bodyFont: { family: 'IBM Plex Mono', size: 11 },
            callbacks: {
              label: (context) => ` ${context.dataset.label}: ${context.raw.toFixed(cfg.precision)} ${cfg.unit}`
            }
          }
        },
        scales: {
          x: {
            grid: { color: '#171e2e' },
            ticks: {
              color: '#64748b',
              font: { family: 'IBM Plex Mono', size: 8 },
              maxTicksLimit: 6
            }
          },
          y: {
            grid: { color: '#171e2e' },
            ticks: {
              color: '#94a3b8',
              font: { family: 'IBM Plex Mono', size: 9 },
              callback: (val) => `${val}${cfg.unit}`
            }
          }
        }
      }
    };
  };

  // Re-create or update all charts whenever history updates
  useEffect(() => {
    const activeKeys = viewMode === 'grid' 
      ? Object.keys(CHART_CONFIGS) 
      : [focusedKey];

    // Destroy chart instances that are no longer active
    Object.keys(chartRefs.current).forEach(key => {
      if (!activeKeys.includes(key)) {
        chartRefs.current[key]?.destroy();
        delete chartRefs.current[key];
      }
    });

    // Initialize or update active charts
    activeKeys.forEach(key => {
      const canvas = canvasRefs.current[key];
      if (!canvas) return;

      const labels = getLabels();
      const dataset = getDataset(key);

      if (!chartRefs.current[key]) {
        // Create new chart instance
        const ctx = canvas.getContext('2d');
        chartRefs.current[key] = new Chart(ctx, createChartConfig(key));
      } else {
        // Direct update for high performance
        const chart = chartRefs.current[key];
        chart.data.labels = labels;
        chart.data.datasets[0].data = dataset;
        // Adjust dot display based on length
        chart.data.datasets[0].pointRadius = history.length > 30 ? 0 : 2;
        chart.update('none'); // Update without default heavy redraw transition
      }
    });

    // Cleanup on unmount
    return () => {
      Object.keys(chartRefs.current).forEach(key => {
        chartRefs.current[key]?.destroy();
      });
      chartRefs.current = {};
    };
  }, [history, viewMode, focusedKey]);

  return (
    <div id="telemetry-graphs-panel" className="panel-border bg-aerospace-panel flex flex-col h-full w-full select-none relative corner-decor">
      {/* 1. Header Toolbar */}
      <div className="h-10 bg-aerospace-panelHeader border-b border-aerospace-border px-4 flex items-center justify-between">
        <div className="flex items-center space-x-2">
          <Activity className="h-4 w-4 text-aerospace-accent animate-pulse" />
          <h2 className="text-xs font-bold tracking-wider text-aerospace-text panel-header-font">
            REAL-TIME DATA STREAM
          </h2>
        </div>

        {/* View Mode Selectors */}
        <div className="flex items-center space-x-1.5">
          <button 
            onClick={() => setViewMode('grid')}
            className={`p-1.5 rounded transition ${viewMode === 'grid' ? 'bg-aerospace-border text-aerospace-accent' : 'text-aerospace-muted hover:text-aerospace-text'}`}
            title="Grid Dashboard View"
          >
            <LayoutGrid className="h-3.5 w-3.5" />
          </button>
          <button 
            onClick={() => setViewMode('focused')}
            className={`p-1.5 rounded transition ${viewMode === 'focused' ? 'bg-aerospace-border text-aerospace-accent' : 'text-aerospace-muted hover:text-aerospace-text'}`}
            title="Focused Detailed View"
          >
            <Maximize2 className="h-3.5 w-3.5" />
          </button>
        </div>
      </div>

      {/* 2. Grid Dashboard Layout */}
      {viewMode === 'grid' && (
        <div className="grid grid-cols-2 gap-3 p-3 flex-1 overflow-hidden min-h-0">
          {Object.entries(CHART_CONFIGS).map(([key, cfg]) => (
            <div 
              key={key} 
              onClick={() => {
                setFocusedKey(key);
                setViewMode('focused');
              }}
              className="panel-border bg-aerospace-panelHeader/40 p-2 flex flex-col h-full hover:border-aerospace-accent/40 cursor-pointer transition relative group"
            >
              <div className="flex justify-between items-center mb-1 px-1">
                <span className="text-[10px] text-aerospace-muted uppercase font-mono tracking-wider font-semibold">
                  {cfg.label}
                </span>
                <span className="text-[10px] font-digital font-semibold" style={{ color: cfg.color }}>
                  {history[history.length - 1]?.payload[key]?.toFixed(cfg.precision) || '0.0'} {cfg.unit}
                </span>
              </div>
              <div className="flex-1 relative min-h-0 w-full">
                <canvas 
                  ref={el => canvasRefs.current[key] = el}
                  className="w-full h-full"
                />
              </div>
            </div>
          ))}
        </div>
      )}

      {/* 3. Focused Focus Layout */}
      {viewMode === 'focused' && (
        <div className="flex flex-1 p-3 space-x-3 overflow-hidden min-h-0">
          {/* Main Focused Graph */}
          <div className="flex-1 panel-border bg-aerospace-panelHeader/30 p-3 flex flex-col h-full">
            <div className="flex justify-between items-center mb-2">
              <div className="flex items-center space-x-2">
                <span className="w-2 h-2 rounded-full" style={{ backgroundColor: CHART_CONFIGS[focusedKey].color }} />
                <span className="text-xs text-aerospace-text uppercase font-mono tracking-wider font-bold">
                  {CHART_CONFIGS[focusedKey].label} TELEMETRY FLOW
                </span>
              </div>
              <span className="text-xs font-digital font-bold text-aerospace-text">
                {history[history.length - 1]?.payload[focusedKey]?.toFixed(CHART_CONFIGS[focusedKey].precision) || '0.0'} {CHART_CONFIGS[focusedKey].unit}
              </span>
            </div>
            
            <div className="flex-1 relative min-h-0 w-full">
              <canvas 
                ref={el => canvasRefs.current[focusedKey] = el}
                id="focused-telemetry-canvas"
                className="w-full h-full"
              />
            </div>
          </div>

          {/* Right Selector Panel */}
          <div className="w-40 flex flex-col space-y-1.5 overflow-y-auto">
            <span className="text-[9px] text-aerospace-muted uppercase font-mono tracking-widest px-1">
              Select Telemetry
            </span>
            {Object.entries(CHART_CONFIGS).map(([key, cfg]) => (
              <button
                key={key}
                onClick={() => setFocusedKey(key)}
                className={`panel-border p-2 text-left rounded-sm font-mono flex flex-col justify-between transition-all ${
                  focusedKey === key 
                    ? 'bg-aerospace-accent/10 border-aerospace-accent text-aerospace-text font-bold' 
                    : 'bg-aerospace-panelHeader/60 border-aerospace-border text-aerospace-muted hover:bg-aerospace-panelHeader hover:text-aerospace-text'
                }`}
              >
                <span className="text-[10px] uppercase tracking-wider">{cfg.label}</span>
                <span className="text-xs font-digital mt-0.5" style={{ color: focusedKey === key ? '#f1f5f9' : cfg.color }}>
                  {history[history.length - 1]?.payload[key]?.toFixed(cfg.precision) || '0.0'} {cfg.unit}
                </span>
              </button>
            ))}
          </div>
        </div>
      )}
    </div>
  );
}
