import { useState, useEffect } from 'react';
import { 
  LineChart, Line, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer, Legend
} from 'recharts';
import { useTheme } from '../../hooks/useTheme';

interface SpeedData {
  time: string;
  speed: number;
}

export default function DashboardCharts() {
  const [speedHistory, setSpeedHistory] = useState<SpeedData[]>([]);
  const { theme } = useTheme();

  useEffect(() => {
    const handleSpeedUpdate = (event: any) => {
      const { speed, timestamp } = event.detail;
      const newEntry = {
        time: new Date(timestamp * 1000).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit', second: '2-digit', hour12: false }),
        speed: parseFloat(speed.toFixed(2)),
      };

      setSpeedHistory(prev => {
        const updated = [...prev, newEntry];
        return updated.slice(-30);
      });
    };

    window.addEventListener('iss-speed-update' as any, handleSpeedUpdate);
    return () => window.removeEventListener('iss-speed-update' as any, handleSpeedUpdate);
  }, []);

  return (
    <div className="dashboard-card p-6 flex flex-col h-full min-h-[500px]">
      <div className="mb-8">
        <h2 className="text-xl font-extrabold">ISS Speed Trend</h2>
      </div>

      <div className="flex-1 w-full">
        <ResponsiveContainer width="100%" height="100%">
          <LineChart data={speedHistory} margin={{ top: 5, right: 10, left: -20, bottom: 40 }}>
            <CartesianGrid strokeDasharray="3 3" vertical={false} stroke={theme === 'dark' ? '#334155' : '#EBE3D5'} />
            <XAxis 
              dataKey="time" 
              fontSize={10} 
              tick={{ fill: '#94a3b8' }} 
              angle={-45} 
              textAnchor="end"
              interval="preserveStartEnd"
            />
            <YAxis 
              fontSize={10} 
              tick={{ fill: '#94a3b8' }}
              domain={['auto', 'auto']}
              tickCount={6}
            />
            <Tooltip 
              contentStyle={{ 
                borderRadius: '12px', 
                border: `1px solid ${theme === 'dark' ? '#334155' : '#EBE3D5'}`, 
                fontSize: '12px',
                backgroundColor: theme === 'dark' ? '#0f172a' : '#ffffff',
                color: theme === 'dark' ? '#f8fafc' : '#0f172a'
              }}
            />
            <Legend verticalAlign="top" align="center" wrapperStyle={{ paddingBottom: '20px' }} />
            <Line 
              name="ISS Speed (km/h)"
              type="monotone" 
              dataKey="speed" 
              stroke="#EF4444" 
              strokeWidth={2} 
              dot={{ fill: '#EF4444', r: 2 }}
              activeDot={{ r: 4 }}
              animationDuration={800}
            />
          </LineChart>
        </ResponsiveContainer>
      </div>
    </div>
  );
}
