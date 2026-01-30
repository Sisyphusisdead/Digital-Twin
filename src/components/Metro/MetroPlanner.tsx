'use client';

import { useState, useCallback } from 'react';
import { motion } from 'framer-motion';
import { useAppStore, MetroRoute, MetroStation } from '@/store/appStore';
import { v4 as uuidv4 } from 'crypto';

const METRO_COLORS = ['#ef4444', '#3b82f6', '#22c55e', '#f59e0b', '#8b5cf6', '#ec4899'];

// AI-suggested optimal routes based on population density and traffic patterns
const AI_SUGGESTED_ROUTES = [
  {
    name: 'North-South Corridor',
    description: 'Connects Railway Station to Medical College via City Center',
    path: [[28.9950, 77.6900], [28.9900, 77.7000], [28.9845, 77.7064], [28.9750, 77.7100], [28.9650, 77.7150]] as [number, number][],
    stations: ['Railway Station', 'Shastri Nagar', 'City Center', 'Garh Road', 'Medical College'],
    impact: { trafficReduction: 25, carbonSaved: 12000, coverage: '45%' }
  },
  {
    name: 'Delhi Road Express',
    description: 'High-speed corridor along NH-58 connecting to Delhi Metro',
    path: [[28.9700, 77.6800], [28.9845, 77.7064], [29.0000, 77.7300]] as [number, number][],
    stations: ['Meerut South', 'City Center', 'Meerut North'],
    impact: { trafficReduction: 35, carbonSaved: 18000, coverage: '38%' }
  },
  {
    name: 'Circular Line',
    description: 'Ring route connecting all major areas of the city',
    path: [[28.9900, 77.7000], [28.9900, 77.7100], [28.9800, 77.7100], [28.9800, 77.7000], [28.9900, 77.7000]] as [number, number][],
    stations: ['Begum Bridge', 'Pallavpuram', 'Abu Lane', 'Lalkurti', 'Begum Bridge'],
    impact: { trafficReduction: 30, carbonSaved: 15000, coverage: '52%' }
  }
];

export default function MetroPlanner() {
  const { metroRoutes, addMetroRoute, activeMetroRoute, setActiveMetroRoute } = useAppStore();
  const [selectedSuggestion, setSelectedSuggestion] = useState<number | null>(null);
  const [isDrawing, setIsDrawing] = useState(false);
  const [customRouteName, setCustomRouteName] = useState('Custom Line 1');

  const handleAddSuggestedRoute = useCallback((index: number) => {
    const suggestion = AI_SUGGESTED_ROUTES[index];
    const colorIndex = metroRoutes.length % METRO_COLORS.length;
    
    const newRoute: MetroRoute = {
      id: `metro-${Date.now()}`,
      name: suggestion.name,
      color: METRO_COLORS[colorIndex],
      path: suggestion.path,
      stations: suggestion.stations.map((name, i) => ({
        id: `station-${Date.now()}-${i}`,
        name,
        coordinates: suggestion.path[i] || suggestion.path[0]
      }))
    };
    
    addMetroRoute(newRoute);
    setSelectedSuggestion(null);
  }, [metroRoutes.length, addMetroRoute]);

  const startDrawing = () => {
    setIsDrawing(true);
    const colorIndex = metroRoutes.length % METRO_COLORS.length;
    setActiveMetroRoute({
      id: `metro-${Date.now()}`,
      name: customRouteName,
      color: METRO_COLORS[colorIndex],
      path: [],
      stations: []
    });
  };

  const finishDrawing = () => {
    if (activeMetroRoute && activeMetroRoute.path.length >= 2) {
      addMetroRoute(activeMetroRoute);
    }
    setActiveMetroRoute(null);
    setIsDrawing(false);
    setCustomRouteName(`Custom Line ${metroRoutes.length + 2}`);
  };

  return (
    <div className="space-y-4">
      <h3 className="text-lg font-semibold text-purple-400 flex items-center gap-2">
        🚇 Metro Planning
        <span className="text-xs bg-purple-500/20 text-purple-300 px-2 py-0.5 rounded-full">AI-Powered</span>
      </h3>

      {/* AI Suggestions */}
      <div className="space-y-2">
        <div className="text-sm text-slate-400 mb-2">🤖 AI Suggested Routes:</div>
        {AI_SUGGESTED_ROUTES.map((route, index) => (
          <motion.div
            key={index}
            whileHover={{ scale: 1.02 }}
            className={`p-3 rounded-xl cursor-pointer transition-all border ${
              selectedSuggestion === index
                ? 'bg-purple-900/40 border-purple-500/50'
                : 'bg-slate-800/50 border-slate-700/30 hover:border-purple-500/30'
            }`}
            onClick={() => setSelectedSuggestion(selectedSuggestion === index ? null : index)}
          >
            <div className="flex items-center justify-between">
              <div className="font-medium text-white text-sm">{route.name}</div>
              <div 
                className="w-4 h-4 rounded-full" 
                style={{ backgroundColor: METRO_COLORS[index % METRO_COLORS.length] }}
              />
            </div>
            <div className="text-xs text-slate-400 mt-1">{route.description}</div>
            
            {selectedSuggestion === index && (
              <motion.div
                initial={{ height: 0, opacity: 0 }}
                animate={{ height: 'auto', opacity: 1 }}
                className="mt-3 pt-3 border-t border-slate-700"
              >
                <div className="grid grid-cols-3 gap-2 text-xs mb-3">
                  <div className="text-center p-2 bg-green-900/30 rounded-lg">
                    <div className="text-green-400 font-bold">{route.impact.trafficReduction}%</div>
                    <div className="text-slate-400">Traffic ↓</div>
                  </div>
                  <div className="text-center p-2 bg-cyan-900/30 rounded-lg">
                    <div className="text-cyan-400 font-bold">{(route.impact.carbonSaved/1000).toFixed(0)}k</div>
                    <div className="text-slate-400">CO₂ tons</div>
                  </div>
                  <div className="text-center p-2 bg-purple-900/30 rounded-lg">
                    <div className="text-purple-400 font-bold">{route.impact.coverage}</div>
                    <div className="text-slate-400">Coverage</div>
                  </div>
                </div>
                <button
                  onClick={() => handleAddSuggestedRoute(index)}
                  className="w-full py-2 bg-gradient-to-r from-purple-600 to-pink-600 rounded-lg text-white text-sm font-medium hover:from-purple-700 hover:to-pink-700 transition-all"
                >
                  ✨ Add This Route
                </button>
              </motion.div>
            )}
          </motion.div>
        ))}
      </div>

      {/* Custom Drawing */}
      <div className="pt-4 border-t border-slate-700">
        <div className="text-sm text-slate-400 mb-2">✏️ Custom Route:</div>
        {!isDrawing ? (
          <>
            <input
              type="text"
              value={customRouteName}
              onChange={(e) => setCustomRouteName(e.target.value)}
              className="w-full px-3 py-2 bg-slate-800 border border-slate-700 rounded-lg text-white text-sm mb-2 focus:outline-none focus:border-purple-500"
              placeholder="Route name..."
            />
            <button
              onClick={startDrawing}
              className="w-full py-2 bg-slate-700 hover:bg-slate-600 rounded-lg text-white text-sm transition-all"
            >
              🗺️ Start Drawing on Map
            </button>
          </>
        ) : (
          <div className="space-y-2">
            <div className="p-3 bg-purple-900/30 border border-purple-500/30 rounded-lg text-sm text-purple-300">
              Click on the map to add stations. Click "Finish" when done.
            </div>
            <button
              onClick={finishDrawing}
              className="w-full py-2 bg-gradient-to-r from-green-600 to-emerald-600 rounded-lg text-white text-sm font-medium"
            >
              ✅ Finish Drawing
            </button>
          </div>
        )}
      </div>

      {/* Existing Routes */}
      {metroRoutes.length > 0 && (
        <div className="pt-4 border-t border-slate-700">
          <div className="text-sm text-slate-400 mb-2">📍 Added Routes:</div>
          {metroRoutes.map((route) => (
            <div key={route.id} className="p-3 bg-slate-800/50 rounded-lg mb-2">
              <div className="flex items-center gap-2">
                <div 
                  className="w-4 h-4 rounded-full" 
                  style={{ backgroundColor: route.color }} 
                />
                <span className="font-medium text-white text-sm">{route.name}</span>
              </div>
              <div className="text-xs text-slate-400 mt-1">
                {route.stations.length} stations
              </div>
            </div>
          ))}
        </div>
      )}
    </div>
  );
}
