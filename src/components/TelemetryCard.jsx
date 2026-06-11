import React, { useEffect, useRef, useState } from 'react';
import { ArrowUp, ArrowDown, Minus } from 'lucide-react';

export default function TelemetryCard({ 
  label, 
  value, 
  unit, 
  status = 'nominal', // 'nominal' | 'warning' | 'critical'
  icon: Icon,
  precision = 2
}) {
  const prevValRef = useRef(value);
  const [trend, setTrend] = useState('flat'); // 'up' | 'down' | 'flat'
  const [pulse, setPulse] = useState(false);

  useEffect(() => {
    if (value !== prevValRef.current) {
      // Determine trend
      if (value > prevValRef.current) {
        setTrend('up');
      } else if (value < prevValRef.current) {
        setTrend('down');
      } else {
        setTrend('flat');
      }
      
      // Pulse animation
      setPulse(true);
      const timer = setTimeout(() => setPulse(false), 300);
      
      prevValRef.current = value;
      return () => clearTimeout(timer);
    }
  }, [value]);

  const getStatusColor = () => {
    switch (status) {
      case 'warning': return 'border-aerospace-warning/30 text-aerospace-warning';
      case 'critical': return 'border-aerospace-critical/30 text-aerospace-critical';
      default: return 'border-aerospace-border text-aerospace-text';
    }
  };

  const formatValue = (val) => {
    if (typeof val === 'number') {
      return val.toFixed(precision);
    }
    return val;
  };

  return (
    <div className={`panel-border bg-aerospace-panel p-3 flex flex-col justify-between h-20 transition-all duration-300 relative select-none corner-decor ${getStatusColor()} ${
      pulse ? 'bg-aerospace-border/30' : 'hover:bg-aerospace-panelHeader'
    }`}>
      {/* Upper header */}
      <div className="flex justify-between items-center">
        <span className="text-[10px] text-aerospace-muted uppercase font-mono tracking-wider">
          {label}
        </span>
        <div className="flex items-center space-x-1.5">
          {trend === 'up' && <ArrowUp className="h-3 w-3 text-aerospace-accent" />}
          {trend === 'down' && <ArrowDown className="h-3 w-3 text-aerospace-warning" />}
          {trend === 'flat' && <Minus className="h-3 w-3 text-aerospace-muted opacity-50" />}
          {Icon && <Icon className="h-3.5 w-3.5 text-aerospace-muted" />}
        </div>
      </div>

      {/* Main Reading readout */}
      <div className="flex items-baseline justify-between mt-1">
        <span className="text-xl font-bold tracking-widest font-digital text-aerospace-text">
          {formatValue(value)}
        </span>
        <span className="text-[10px] text-aerospace-accent/80 font-mono font-medium ml-1">
          {unit}
        </span>
      </div>
    </div>
  );
}
