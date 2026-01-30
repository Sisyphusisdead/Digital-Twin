'use client';

import { motion, AnimatePresence } from 'framer-motion';
import { useAppStore } from '@/store/appStore';
import MetroPlanner from '@/components/Metro/MetroPlanner';
import TrafficSimulator from '@/components/Traffic/TrafficSimulator';

export default function AnalysisPanel() {
  const { 
    mode, 
    showAnalysis, 
    roads, 
    metroRoutes, 
    events,
  } = useAppStore();

  const blockedRoads = roads.filter(r => r.isBlocked);
  const avgTraffic = roads.length > 0 
    ? roads.reduce((acc, r) => acc + r.trafficLevel, 0) / roads.length 
    : 0;

  // Calculate sustainability metrics
  const calculateCarbonSaved = () => {
    if (metroRoutes.length === 0) return 0;
    const totalMetroKm = metroRoutes.reduce((acc, route) => acc + route.path.length * 0.5, 0);
    return Math.round(totalMetroKm * 1000);
  };

  const renderModeContent = () => {
    switch (mode) {
      case 'explore':
        return (
          <div className="space-y-4">
            <h3 className="text-lg font-semibold text-cyan-400">City Overview</h3>
            <div className="grid grid-cols-2 gap-3">
              <StatCard label="Total Roads" value={roads.length} icon="🛣️" />
              <StatCard label="Metro Lines" value={metroRoutes.length} icon="🚇" />
              <StatCard label="Avg Traffic" value={`${Math.round(avgTraffic * 100)}%`} icon="🚗" />
              <StatCard label="Events" value={events.length} icon="📅" />
            </div>
            <div className="p-4 bg-gradient-to-br from-cyan-900/30 to-blue-900/30 rounded-xl border border-cyan-500/20">
              <div className="text-cyan-400 font-semibold mb-2">Quick Start</div>
              <div className="text-sm text-slate-300 space-y-2">
                <p>🚇 <strong>Metro Mode:</strong> Plan new metro routes</p>
                <p>🚗 <strong>Traffic Mode:</strong> Block roads & simulate</p>
                <p>📅 <strong>Events Mode:</strong> Plan for festivals</p>
              </div>
            </div>
          </div>
        );

      case 'metro':
        return <MetroPlanner />;

      case 'traffic':
        return <TrafficSimulator />;

      case 'events':
        return (
          <div className="space-y-4">
            <h3 className="text-lg font-semibold text-pink-400">📅 Event Management</h3>
            
            <div className="p-4 bg-slate-800/50 rounded-xl">
              <div className="text-slate-300 font-medium mb-3">Popular Events:</div>
              <div className="space-y-2">
                <EventButton name="Nauchandi Mela" description="Annual fair at Nauchandi grounds" duration="10 days" />
                <EventButton name="Ganesh Chaturthi" description="Procession through main roads" duration="1 day" />
                <EventButton name="Independence Day" description="Parade on Delhi Road" duration="4 hours" />
                <EventButton name="Diwali Mela" description="Market areas congestion" duration="7 days" />
              </div>
            </div>

            <p className="text-slate-400 text-sm">
              Switch to Traffic mode and click roads to block them for events.
            </p>

            {blockedRoads.length > 0 && (
              <div className="p-4 bg-amber-900/30 border border-amber-500/30 rounded-xl">
                <div className="text-amber-400 font-semibold">Impact Analysis</div>
                <div className="mt-2 text-sm text-slate-300 space-y-1">
                  <div>Roads blocked: <span className="text-white font-medium">{blockedRoads.length}</span></div>
                  <div>Expected congestion: <span className="text-orange-400 font-medium">+{blockedRoads.length * 15}%</span></div>
                  <div>Affected vehicles: <span className="text-white font-medium">~{blockedRoads.length * 2500}/hr</span></div>
                  <div>Alt. routes needed: <span className="text-cyan-400 font-medium">{blockedRoads.length * 2}</span></div>
                </div>
              </div>
            )}
          </div>
        );

      case 'sustainability':
        return (
          <div className="space-y-4">
            <h3 className="text-lg font-semibold text-green-400">🌱 Sustainability Dashboard</h3>
            
            <div className="grid gap-3">
              <div className="p-4 bg-gradient-to-br from-green-900/40 to-emerald-900/40 rounded-xl border border-green-500/20">
                <div className="text-green-300 text-sm">Carbon Reduction</div>
                <div className="text-3xl font-bold text-white mt-1">
                  {calculateCarbonSaved().toLocaleString()}
                </div>
                <div className="text-green-400 text-sm">tons CO₂/year with metro</div>
              </div>

              <div className="p-4 bg-gradient-to-br from-blue-900/40 to-cyan-900/40 rounded-xl border border-blue-500/20">
                <div className="text-blue-300 text-sm">Traffic Reduction</div>
                <div className="text-3xl font-bold text-white mt-1">
                  {metroRoutes.length * 12}%
                </div>
                <div className="text-blue-400 text-sm">less vehicles on road</div>
              </div>

              <div className="p-4 bg-gradient-to-br from-purple-900/40 to-pink-900/40 rounded-xl border border-purple-500/20">
                <div className="text-purple-300 text-sm">Equivalent to Planting</div>
                <div className="text-3xl font-bold text-white mt-1">
                  {Math.round(calculateCarbonSaved() * 45).toLocaleString()}
                </div>
                <div className="text-purple-400 text-sm">trees per year</div>
              </div>

              <div className="p-4 bg-gradient-to-br from-amber-900/40 to-orange-900/40 rounded-xl border border-amber-500/20">
                <div className="text-amber-300 text-sm">Air Quality Improvement</div>
                <div className="text-3xl font-bold text-white mt-1">
                  {metroRoutes.length * 8}%
                </div>
                <div className="text-amber-400 text-sm">reduction in PM2.5</div>
              </div>
            </div>

            <div className="p-4 bg-slate-800/50 rounded-xl">
              <div className="text-slate-300 font-medium mb-2">💡 Recommendations</div>
              <div className="text-sm text-slate-400 space-y-2">
                <p>• Add more metro lines to increase impact</p>
                <p>• Focus on high-traffic corridors</p>
                <p>• Consider cycle lanes along metro routes</p>
              </div>
            </div>
          </div>
        );

      case 'emergency':
        return (
          <div className="space-y-4">
            <h3 className="text-lg font-semibold text-red-400">🚨 Emergency Response</h3>
            
            <div className="p-4 bg-slate-800/50 rounded-xl">
              <div className="text-slate-300 font-medium mb-3">Simulate Emergency:</div>
              <div className="space-y-2">
                <button className="w-full py-3 px-4 bg-red-600/30 hover:bg-red-600/50 text-red-300 rounded-lg text-left transition-all flex items-center gap-3">
                  <span className="text-2xl">🚑</span>
                  <div>
                    <div className="font-medium">Ambulance Route</div>
                    <div className="text-xs text-slate-400">Find fastest path to hospital</div>
                  </div>
                </button>
                <button className="w-full py-3 px-4 bg-orange-600/30 hover:bg-orange-600/50 text-orange-300 rounded-lg text-left transition-all flex items-center gap-3">
                  <span className="text-2xl">🚒</span>
                  <div>
                    <div className="font-medium">Fire Truck Route</div>
                    <div className="text-xs text-slate-400">Emergency access paths</div>
                  </div>
                </button>
                <button className="w-full py-3 px-4 bg-blue-600/30 hover:bg-blue-600/50 text-blue-300 rounded-lg text-left transition-all flex items-center gap-3">
                  <span className="text-2xl">🏃</span>
                  <div>
                    <div className="font-medium">Evacuation Plan</div>
                    <div className="text-xs text-slate-400">Mass evacuation routes</div>
                  </div>
                </button>
              </div>
            </div>

            {blockedRoads.length > 0 && (
              <div className="p-4 bg-red-900/30 border border-red-500/30 rounded-xl">
                <div className="text-red-400 font-semibold flex items-center gap-2">
                  ⚠️ Warning: Blocked Roads
                </div>
                <div className="mt-2 text-sm text-slate-300 space-y-1">
                  <div>{blockedRoads.length} roads blocked</div>
                  <div className="text-red-300">Response time increased by ~{blockedRoads.length * 2} min</div>
                </div>
                <div className="mt-3 text-xs text-slate-400">
                  Blocked: {blockedRoads.map(r => r.name).join(', ')}
                </div>
              </div>
            )}

            <div className="grid grid-cols-2 gap-3">
              <div className="p-3 bg-slate-800/50 rounded-xl text-center">
                <div className="text-2xl font-bold text-green-400">
                  {blockedRoads.length === 0 ? '8' : 8 + blockedRoads.length * 2}
                </div>
                <div className="text-xs text-slate-400">Avg Response (min)</div>
              </div>
              <div className="p-3 bg-slate-800/50 rounded-xl text-center">
                <div className="text-2xl font-bold text-cyan-400">
                  {roads.filter(r => !r.isBlocked && r.highway === 'trunk').length}
                </div>
                <div className="text-xs text-slate-400">Open Main Routes</div>
              </div>
            </div>
          </div>
        );

      default:
        return null;
    }
  };

  return (
    <AnimatePresence>
      {showAnalysis && (
        <motion.div
          initial={{ x: 100, opacity: 0 }}
          animate={{ x: 0, opacity: 1 }}
          exit={{ x: 100, opacity: 0 }}
          className="fixed right-0 top-0 h-full w-80 bg-slate-900/95 backdrop-blur-xl border-l border-slate-700/50 z-40 p-6 overflow-y-auto"
        >
          <div className="mb-6">
            <h2 className="text-2xl font-bold text-white">Meerut</h2>
            <p className="text-slate-400 text-sm">Digital Twin Dashboard</p>
          </div>

          {renderModeContent()}
        </motion.div>
      )}
    </AnimatePresence>
  );
}

function StatCard({ label, value, icon }: { label: string; value: string | number; icon: string }) {
  return (
    <div className="p-3 bg-slate-800/50 rounded-xl">
      <div className="text-2xl mb-1">{icon}</div>
      <div className="text-xl font-bold text-white">{value}</div>
      <div className="text-xs text-slate-400">{label}</div>
    </div>
  );
}

function EventButton({ name, description, duration }: { name: string; description: string; duration: string }) {
  return (
    <button className="w-full py-3 px-3 bg-slate-700/50 hover:bg-slate-600/50 rounded-lg text-left transition-all">
      <div className="flex justify-between items-start">
        <div className="font-medium text-white text-sm">{name}</div>
        <span className="text-xs text-pink-400 bg-pink-500/20 px-2 py-0.5 rounded">{duration}</span>
      </div>
      <div className="text-xs text-slate-400 mt-1">{description}</div>
    </button>
  );
}
