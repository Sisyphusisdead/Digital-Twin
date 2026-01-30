'use client';

import { motion } from 'framer-motion';
import { useAppStore, Mode } from '@/store/appStore';

const modes: { id: Mode; icon: string; label: string; description: string }[] = [
  { id: 'explore', icon: '🗺️', label: 'Explore', description: 'View the city' },
  { id: 'metro', icon: '🚇', label: 'Metro', description: 'Plan metro routes' },
  { id: 'traffic', icon: '🚗', label: 'Traffic', description: 'Simulate traffic' },
  { id: 'events', icon: '📅', label: 'Events', description: 'Manage festivals' },
  { id: 'sustainability', icon: '🌱', label: 'Green', description: 'Sustainability' },
  { id: 'emergency', icon: '🚨', label: 'Emergency', description: 'Response routes' },
];

export default function Sidebar() {
  const { mode, setMode, isNightMode, toggleNightMode, is3DMode, toggle3DMode, showAnalysis, toggleAnalysis } = useAppStore();

  return (
    <motion.aside
      initial={{ x: -100, opacity: 0 }}
      animate={{ x: 0, opacity: 1 }}
      className="fixed left-0 top-0 h-full w-20 bg-slate-900/90 backdrop-blur-xl border-r border-slate-700/50 z-50 flex flex-col items-center py-6"
    >
      {/* Logo */}
      <div className="mb-8">
        <div className="w-12 h-12 rounded-xl bg-gradient-to-br from-cyan-500 to-blue-600 flex items-center justify-center text-2xl shadow-lg shadow-cyan-500/30">
          🏙️
        </div>
      </div>

      {/* Mode Buttons */}
      <nav className="flex-1 flex flex-col gap-2">
        {modes.map((m) => (
          <motion.button
            key={m.id}
            onClick={() => setMode(m.id)}
            whileHover={{ scale: 1.1 }}
            whileTap={{ scale: 0.95 }}
            className={`relative w-12 h-12 rounded-xl flex items-center justify-center text-xl transition-all duration-300 group ${
              mode === m.id
                ? 'bg-gradient-to-br from-cyan-500 to-blue-600 shadow-lg shadow-cyan-500/30'
                : 'bg-slate-800/50 hover:bg-slate-700/50'
            }`}
          >
            {m.icon}
            
            {/* Tooltip */}
            <div className="absolute left-full ml-3 px-3 py-2 bg-slate-800 rounded-lg opacity-0 group-hover:opacity-100 transition-opacity pointer-events-none whitespace-nowrap">
              <div className="font-semibold text-white text-sm">{m.label}</div>
              <div className="text-slate-400 text-xs">{m.description}</div>
            </div>
          </motion.button>
        ))}
      </nav>

      {/* Bottom Controls */}
      <div className="flex flex-col gap-2 mt-auto">
        {/* Day/Night Toggle */}
        <motion.button
          onClick={toggleNightMode}
          whileHover={{ scale: 1.1 }}
          whileTap={{ scale: 0.95 }}
          className="w-12 h-12 rounded-xl bg-slate-800/50 hover:bg-slate-700/50 flex items-center justify-center text-xl"
        >
          {isNightMode ? '🌙' : '☀️'}
        </motion.button>

        {/* 3D Toggle */}
        <motion.button
          onClick={toggle3DMode}
          whileHover={{ scale: 1.1 }}
          whileTap={{ scale: 0.95 }}
          className={`w-12 h-12 rounded-xl flex items-center justify-center text-sm font-bold transition-all ${
            is3DMode 
              ? 'bg-gradient-to-br from-purple-500 to-pink-600' 
              : 'bg-slate-800/50 hover:bg-slate-700/50'
          }`}
        >
          3D
        </motion.button>

        {/* Analysis Panel Toggle */}
        <motion.button
          onClick={toggleAnalysis}
          whileHover={{ scale: 1.1 }}
          whileTap={{ scale: 0.95 }}
          className={`w-12 h-12 rounded-xl flex items-center justify-center text-xl ${
            showAnalysis 
              ? 'bg-gradient-to-br from-emerald-500 to-teal-600' 
              : 'bg-slate-800/50 hover:bg-slate-700/50'
          }`}
        >
          📊
        </motion.button>
      </div>
    </motion.aside>
  );
}
