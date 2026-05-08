import { useEffect, useState, useCallback } from 'react';
import { MapContainer, TileLayer, Marker, Polyline } from 'react-leaflet';
import L from 'leaflet';
import 'leaflet/dist/leaflet.css';
import { fetchISSLocation, fetchAstros, fetchLocationName } from '../../services/iss';
import type { AstrosResponse } from '../../services/iss';
import { calculateDistance, calculateSpeed } from '../../utils/haversine';
import toast from 'react-hot-toast';

const issIcon = new L.Icon({
  iconUrl: 'https://upload.wikimedia.org/wikipedia/commons/d/d0/International_Space_Station.svg',
  iconSize: [40, 40],
  iconAnchor: [20, 20],
});

interface TrajectoryPoint {
  lat: number;
  lng: number;
  timestamp: number;
}

export default function ISSMap() {
  const [trajectory, setTrajectory] = useState<TrajectoryPoint[]>([]);
  const [speed, setSpeed] = useState<number>(0);
  const [astros, setAstros] = useState<AstrosResponse | null>(null);
  const [locationName, setLocationName] = useState<string>('Over ocean / remote area');
  const [isRefreshing, setIsRefreshing] = useState(false);
  


  const pollLocation = useCallback(async (isManual = false) => {
    if (isManual) setIsRefreshing(true);
    try {
      const data = await fetchISSLocation();
      const newPoint: TrajectoryPoint = {
        lat: parseFloat(data.iss_position.latitude),
        lng: parseFloat(data.iss_position.longitude),
        timestamp: data.timestamp,
      };

      const name = await fetchLocationName(newPoint.lat, newPoint.lng);
      setLocationName(name);

      setTrajectory(prev => {
        const currentTrajectory = [...prev];
        if (currentTrajectory.length > 0) {
          const lastPoint = currentTrajectory[currentTrajectory.length - 1];
          const distance = calculateDistance(lastPoint.lat, lastPoint.lng, newPoint.lat, newPoint.lng);
          const timeDiff = newPoint.timestamp - lastPoint.timestamp;
          if (timeDiff > 0) {
            const currentSpeed = calculateSpeed(distance, timeDiff);
            setSpeed(currentSpeed);
            window.dispatchEvent(new CustomEvent('iss-speed-update', { 
              detail: { speed: currentSpeed, timestamp: newPoint.timestamp } 
            }));
            localStorage.setItem('iss_context', JSON.stringify({
              speed: `${currentSpeed.toFixed(2)} km/h`,
              location: `${newPoint.lat.toFixed(3)}, ${newPoint.lng.toFixed(3)}`,
              astros: astros?.number || 0
            }));
          }
        }
        return [...currentTrajectory, newPoint].slice(-50); // Match "50 tracked positions" in screenshot
      });

      if (isManual) toast.success('ISS Location Updated');
    } catch (error) {
      if (isManual) toast.error('Failed to update ISS location');
    } finally {
      setIsRefreshing(false);
    }
  }, [astros]);

  useEffect(() => {
    fetchAstros().then(setAstros).catch(console.error);
    pollLocation();
    const interval = setInterval(pollLocation, 15000);
    return () => clearInterval(interval);
  }, [pollLocation]);

  const latestPoint = trajectory[trajectory.length - 1];

  return (
    <div className="dashboard-card p-6 space-y-6">
      {/* Header with Buttons */}
      <div className="flex items-center justify-between">
        <h2 className="text-xl font-extrabold">ISS Live Tracking</h2>
        <div className="flex gap-2">
          <button 
            onClick={() => pollLocation(true)}
            className="accent-button flex items-center gap-2"
            disabled={isRefreshing}
          >
            {isRefreshing ? 'Refreshing...' : 'Refresh Now'}
          </button>
          <div className="accent-button bg-white dark:bg-slate-800 text-[10px] flex items-center transition-colors duration-300">
            Auto-Refresh: <span className="text-blue-500 ml-1 font-black">ON</span>
          </div>
        </div>
      </div>

      {/* Info Tiles Grid */}
      <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
        <div className="info-tile">
          <h4 className="text-[10px] uppercase font-bold text-slate-400 mb-2">Latitude / Longitude</h4>
          <p className="text-sm font-black">
            {latestPoint ? `${latestPoint.lat.toFixed(3)}, ${latestPoint.lng.toFixed(3)}` : '--'}
          </p>
        </div>
        <div className="info-tile">
          <h4 className="text-[10px] uppercase font-bold text-slate-400 mb-2">Speed</h4>
          <p className="text-sm font-black">
            {speed > 0 ? `${speed.toFixed(2)} km/h` : 'Calculating...'}
          </p>
        </div>
        <div className="info-tile">
          <h4 className="text-[10px] uppercase font-bold text-slate-400 mb-2">Nearest Place</h4>
          <p className="text-sm font-black line-clamp-1">{locationName}</p>
        </div>
        <div className="info-tile">
          <h4 className="text-[10px] uppercase font-bold text-slate-400 mb-2">Tracked Positions</h4>
          <p className="text-sm font-black">{trajectory.length}</p>
        </div>
      </div>

      {/* Map Container */}
      <div className="h-[450px] w-full rounded-xl overflow-hidden border border-[#EBE3D5] dark:border-slate-800 relative z-0 transition-colors duration-300">
        {latestPoint ? (
          <MapContainer 
            center={[latestPoint.lat, latestPoint.lng]} 
            zoom={2} 
            scrollWheelZoom={false}
            className="h-full w-full"
          >
            <TileLayer url="https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png" />
            <Marker position={[latestPoint.lat, latestPoint.lng]} icon={issIcon} />
            <Polyline positions={trajectory.map(p => [p.lat, p.lng])} color="#EF4444" weight={2} opacity={0.6} />
          </MapContainer>
        ) : (
          <div className="h-full w-full bg-slate-100 dark:bg-slate-800 animate-pulse flex items-center justify-center">
            Loading Map...
          </div>
        )}
      </div>
    </div>
  );
}
