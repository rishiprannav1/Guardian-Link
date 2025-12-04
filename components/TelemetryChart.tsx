import React from 'react';
import {
  AreaChart,
  Area,
  XAxis,
  YAxis,
  CartesianGrid,
  Tooltip,
  ResponsiveContainer
} from 'recharts';
import { TelemetryData } from '../types';

interface Props {
  data: TelemetryData[];
}

const TelemetryChart: React.FC<Props> = ({ data }) => {
  // Format data for Recharts
  const chartData = data.map((d) => ({
    time: new Date(d.timestamp).toLocaleTimeString([], { hour12: false, hour: '2-digit', minute:'2-digit', second: '2-digit' }),
    gForce: Math.max(Math.abs(d.gForceX), Math.abs(d.gForceY), Math.abs(d.gForceZ)),
    speed: d.speed
  }));

  return (
    <div className="h-64 w-full">
      <ResponsiveContainer width="100%" height="100%">
        <AreaChart
          data={chartData}
          margin={{
            top: 10,
            right: 30,
            left: 0,
            bottom: 0,
          }}
        >
          <defs>
            <linearGradient id="colorSpeed" x1="0" y1="0" x2="0" y2="1">
              <stop offset="5%" stopColor="#3b82f6" stopOpacity={0.3} />
              <stop offset="95%" stopColor="#3b82f6" stopOpacity={0} />
            </linearGradient>
            <linearGradient id="colorGForce" x1="0" y1="0" x2="0" y2="1">
              <stop offset="5%" stopColor="#ef4444" stopOpacity={0.3} />
              <stop offset="95%" stopColor="#ef4444" stopOpacity={0} />
            </linearGradient>
          </defs>
          <CartesianGrid strokeDasharray="3 3" stroke="#1e293b" />
          <XAxis 
            dataKey="time" 
            stroke="#64748b" 
            tick={{fontSize: 12}}
            tickMargin={10}
          />
          <YAxis 
            yAxisId="left" 
            stroke="#64748b" 
            label={{ value: 'Speed (km/h)', angle: -90, position: 'insideLeft', style: { fill: '#3b82f6' } }}
            tick={{fontSize: 12}}
          />
          <YAxis 
            yAxisId="right" 
            orientation="right" 
            stroke="#64748b"
            label={{ value: 'G-Force (g)', angle: 90, position: 'insideRight', style: { fill: '#ef4444' } }}
            tick={{fontSize: 12}}
          />
          <Tooltip 
            contentStyle={{ backgroundColor: '#0f172a', borderColor: '#334155', color: '#f1f5f9' }}
            itemStyle={{ fontSize: 12 }}
          />
          <Area
            yAxisId="left"
            type="monotone"
            dataKey="speed"
            stroke="#3b82f6"
            fillOpacity={1}
            fill="url(#colorSpeed)"
            strokeWidth={2}
            isAnimationActive={false}
          />
          <Area
            yAxisId="right"
            type="monotone"
            dataKey="gForce"
            stroke="#ef4444"
            fillOpacity={1}
            fill="url(#colorGForce)"
            strokeWidth={2}
            isAnimationActive={false}
          />
        </AreaChart>
      </ResponsiveContainer>
    </div>
  );
};

export default TelemetryChart;