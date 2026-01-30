'use client';

import dynamic from 'next/dynamic';
import Sidebar from '@/components/UI/Sidebar';
import AnalysisPanel from '@/components/UI/AnalysisPanel';
import { motion } from 'framer-motion';
import { useAppStore } from '@/store/appStore';

// Dynamically import CityMap to avoid SSR issues with Leaflet
const CityMap = dynamic(() => import('@/components/Map/CityMap'), {
  ssr: false,
  loading: () => (
    <div className="w-full h-full flex items-center justify-center bg-slate-900">
      <motion.div
        initial={{ opacity: 0, scale: 0.8 }}
        animate={{ opacity: 1, scale: 1 }}
        className="text-center"
      >
        <div className="text-6xl mb-4">🏙️</div>
        <div className="text-2xl font-bold text-white mb-2">Meerut Digital Twin</div>
        <div className="text-slate-400">Loading city data...</div>
        <motion.div
          className="mt-4 w-48 h-1 bg-slate-700 rounded-full overflow-hidden mx-auto"
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
        >
          <motion.div
            className="h-full bg-gradient-to-r from-cyan-500 to-blue-600 rounded-full"
            initial={{ width: 0 }}
            animate={{ width: '100%' }}
            transition={{ duration: 2, ease: 'easeInOut' }}
          />
        </motion.div>
      </motion.div>
    </div>
  ),
});

export default function Home() {
  const { mode } = useAppStore();

  const getModeTitle = () => {
    switch (mode) {
      case 'metro': return '🚇 Metro Planning Mode';
      case 'traffic': return '🚗 Traffic Simulation';
      case 'events': return '📅 Event Management';
      case 'sustainability': return '🌱 Sustainability Dashboard';
      case 'emergency': return '🚨 Emergency Response';
      default: return '🏙️ Explore Meerut';
    }
  };

  return (
    <div className="relative w-screen h-screen overflow-hidden bg-slate-900">
      {/* Sidebar Navigation */}
      <Sidebar />

      {/* Main Map Area */}
      <main className="ml-20 h-full relative">
        {/* Top Bar */}
        <motion.header
          initial={{ y: -50, opacity: 0 }}
          animate={{ y: 0, opacity: 1 }}
          className="absolute top-0 left-0 right-0 z-30 p-4"
        >
          <div className="flex items-center justify-between">
            <div className="bg-slate-900/80 backdrop-blur-xl px-6 py-3 rounded-2xl border border-slate-700/50">
              <h1 className="text-lg font-bold text-white">{getModeTitle()}</h1>
            </div>

            <div className="flex gap-3">
              <div className="bg-slate-900/80 backdrop-blur-xl px-4 py-2 rounded-xl border border-slate-700/50 text-sm text-slate-300">
                📍 Meerut, Uttar Pradesh
              </div>
              <div className="bg-slate-900/80 backdrop-blur-xl px-4 py-2 rounded-xl border border-slate-700/50 text-sm text-slate-300">
                🌡️ 28°C
              </div>
            </div>
          </div>
        </motion.header>

        {/* Map Container */}
        <div className="w-full h-full">
          <CityMap />
        </div>

        {/* Mode Instructions */}
        <motion.div
          key={mode}
          initial={{ y: 50, opacity: 0 }}
          animate={{ y: 0, opacity: 1 }}
          className="absolute bottom-6 left-6 right-96 z-30"
        >
          <div className="bg-slate-900/80 backdrop-blur-xl px-6 py-4 rounded-2xl border border-slate-700/50">
            {mode === 'explore' && (
              <p className="text-slate-300">🗺️ Explore the digital twin of Meerut. Use the sidebar to switch modes.</p>
            )}
            {mode === 'metro' && (
              <p className="text-slate-300">🚇 Click on the map to plan metro stations. The AI will suggest optimal routes.</p>
            )}
            {mode === 'traffic' && (
              <p className="text-slate-300">🚗 Click on roads to block them and see how traffic redistributes. Use this for event planning.</p>
            )}
            {mode === 'events' && (
              <p className="text-slate-300">📅 Select roads to block for festivals like Nauchandi Mela. View traffic impact in the analysis panel.</p>
            )}
            {mode === 'sustainability' && (
              <p className="text-slate-300">🌱 View carbon savings from metro, air quality impact, and green space recommendations.</p>
            )}
            {mode === 'emergency' && (
              <p className="text-slate-300">🚨 Simulate emergency vehicle routing. See how blocked roads affect response times.</p>
            )}
          </div>
        </motion.div>
      </main>

      {/* Analysis Panel */}
      <AnalysisPanel />
    </div>
  );
}
