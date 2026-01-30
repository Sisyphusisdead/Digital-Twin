'use client';

import { useState, useEffect } from 'react';
import { motion } from 'framer-motion';
import { useAppStore } from '@/store/appStore';
import { 
  predictTraffic, 
  redistributeTraffic, 
  getTrafficColor, 
  getTrafficLabel,
  findAlternativeRoutes,
  PredictionFactors 
} from '@/lib/traffic-engine';

export default function TrafficSimulator() {
  const { 
    roads, 
    setRoads, 
    isSimulating, 
    toggleSimulation,
    toggleRoadBlock 
  } = useAppStore();

  const [predictionFactors, setPredictionFactors] = useState<PredictionFactors>({
    hour: new Date().getHours(),
    dayOfWeek: new Date().getDay(),
    isHoliday: false,
    isRaining: false,
    hasEvent: false,
    blockedRoads: []
  });

  const blockedRoads = roads.filter(r => r.isBlocked);
  const avgTraffic = roads.length > 0 
    ? roads.reduce((acc, r) => acc + r.trafficLevel, 0) / roads.length 
    : 0;

  // Update blocked roads in factors
  useEffect(() => {
    setPredictionFactors(prev => ({
      ...prev,
      blockedRoads: blockedRoads.map(r => r.id)
    }));
  }, [blockedRoads.length]);

  // Simulate traffic when running
  useEffect(() => {
    if (!isSimulating) return;

    const interval = setInterval(() => {
      // Redistribute traffic based on blocked roads
      const redistribution = redistributeTraffic(roads, blockedRoads.map(r => r.id));
      
      const updatedRoads = roads.map(road => {
        if (road.isBlocked) {
          return { ...road, trafficLevel: 0 };
        }
        
        const newLevel = redistribution.get(road.id) ?? road.trafficLevel;
        // Add some random fluctuation
        const fluctuation = (Math.random() - 0.5) * 0.1;
        return {
          ...road,
          trafficLevel: Math.min(1, Math.max(0, newLevel + fluctuation))
        };
      });

      setRoads(updatedRoads);
    }, 2000);

    return () => clearInterval(interval);
  }, [isSimulating, roads, blockedRoads, setRoads]);

  const runPrediction = () => {
    const predictions = roads.map(road => 
      predictTraffic(road.id, road.highway, road.trafficLevel, predictionFactors)
    );

    const updatedRoads = roads.map(road => {
      const prediction = predictions.find(p => p.roadId === road.id);
      return prediction 
        ? { ...road, trafficLevel: prediction.predictedLevel }
        : road;
    });

    setRoads(updatedRoads);
  };

  const alternatives = findAlternativeRoutes(
    blockedRoads.map(r => r.id),
    roads.map(r => ({ id: r.id, name: r.name, highway: r.highway, isBlocked: r.isBlocked }))
  );

  return (
    <div className="space-y-4">
      <h3 className="text-lg font-semibold text-orange-400 flex items-center gap-2">
        🚗 Traffic Simulation
        <span className="text-xs bg-orange-500/20 text-orange-300 px-2 py-0.5 rounded-full">AI</span>
      </h3>

      {/* Simulation Controls */}
      <button
        onClick={toggleSimulation}
        className={`w-full py-3 rounded-xl font-semibold transition-all ${
          isSimulating
            ? 'bg-red-600 hover:bg-red-700'
            : 'bg-gradient-to-r from-orange-500 to-amber-600 hover:from-orange-600 hover:to-amber-700'
        }`}
      >
        {isSimulating ? '⏹️ Stop Simulation' : '▶️ Start Live Simulation'}
      </button>

      {/* AI Prediction Controls */}
      <div className="p-4 bg-slate-800/50 rounded-xl space-y-3">
        <div className="text-sm text-slate-300 font-medium">🤖 AI Prediction Factors:</div>
        
        <div className="grid grid-cols-2 gap-2">
          <label className="flex items-center gap-2 text-sm text-slate-400">
            <input
              type="checkbox"
              checked={predictionFactors.isRaining}
              onChange={(e) => setPredictionFactors(p => ({ ...p, isRaining: e.target.checked }))}
              className="rounded bg-slate-700 border-slate-600"
            />
            🌧️ Rain
          </label>
          <label className="flex items-center gap-2 text-sm text-slate-400">
            <input
              type="checkbox"
              checked={predictionFactors.hasEvent}
              onChange={(e) => setPredictionFactors(p => ({ ...p, hasEvent: e.target.checked }))}
              className="rounded bg-slate-700 border-slate-600"
            />
            🎉 Event
          </label>
          <label className="flex items-center gap-2 text-sm text-slate-400">
            <input
              type="checkbox"
              checked={predictionFactors.isHoliday}
              onChange={(e) => setPredictionFactors(p => ({ ...p, isHoliday: e.target.checked }))}
              className="rounded bg-slate-700 border-slate-600"
            />
            🏖️ Holiday
          </label>
        </div>

        <div className="flex items-center gap-2">
          <span className="text-sm text-slate-400">🕐 Hour:</span>
          <input
            type="range"
            min="0"
            max="23"
            value={predictionFactors.hour}
            onChange={(e) => setPredictionFactors(p => ({ ...p, hour: parseInt(e.target.value) }))}
            className="flex-1"
          />
          <span className="text-sm text-white w-12">{predictionFactors.hour}:00</span>
        </div>

        <button
          onClick={runPrediction}
          className="w-full py-2 bg-gradient-to-r from-blue-600 to-cyan-600 rounded-lg text-white text-sm font-medium hover:from-blue-700 hover:to-cyan-700 transition-all"
        >
          🔮 Predict Traffic
        </button>
      </div>

      {/* Traffic Stats */}
      <div className="grid grid-cols-2 gap-3">
        <div className="p-3 bg-slate-800/50 rounded-xl text-center">
          <div className="text-2xl font-bold" style={{ color: getTrafficColor(avgTraffic) }}>
            {Math.round(avgTraffic * 100)}%
          </div>
          <div className="text-xs text-slate-400">Avg Traffic</div>
        </div>
        <div className="p-3 bg-slate-800/50 rounded-xl text-center">
          <div className="text-2xl font-bold text-red-400">{blockedRoads.length}</div>
          <div className="text-xs text-slate-400">Blocked Roads</div>
        </div>
      </div>

      {/* Legend */}
      <div className="space-y-2">
        <div className="text-sm text-slate-400">Traffic Legend:</div>
        <div className="flex flex-wrap gap-2 text-xs">
          <span className="px-2 py-1 bg-green-600/30 text-green-400 rounded">Light</span>
          <span className="px-2 py-1 bg-yellow-600/30 text-yellow-400 rounded">Moderate</span>
          <span className="px-2 py-1 bg-orange-600/30 text-orange-400 rounded">Heavy</span>
          <span className="px-2 py-1 bg-red-600/30 text-red-400 rounded">Blocked</span>
        </div>
      </div>

      {/* Blocked Roads */}
      {blockedRoads.length > 0 && (
        <div className="p-4 bg-red-900/30 border border-red-500/30 rounded-xl">
          <div className="text-red-400 font-semibold mb-2">🚧 Blocked Roads</div>
          {blockedRoads.map((road) => (
            <div key={road.id} className="flex items-center justify-between text-sm py-1">
              <span className="text-slate-300">{road.name}</span>
              <button
                onClick={() => toggleRoadBlock(road.id)}
                className="text-xs text-red-400 hover:text-red-300"
              >
                Unblock
              </button>
            </div>
          ))}
        </div>
      )}

      {/* Alternative Routes */}
      {blockedRoads.length > 0 && alternatives.length > 0 && (
        <div className="p-4 bg-blue-900/30 border border-blue-500/30 rounded-xl">
          <div className="text-blue-400 font-semibold mb-2">🔀 Alternative Routes</div>
          {alternatives.map((alt, i) => (
            <div key={i} className="flex items-center justify-between text-sm py-1">
              <span className="text-slate-300">{alt.name}</span>
              <span className="text-amber-400 text-xs">+{alt.congestionIncrease}%</span>
            </div>
          ))}
        </div>
      )}

      <p className="text-xs text-slate-500 text-center">
        Click on roads on the map to block/unblock them
      </p>
    </div>
  );
}
