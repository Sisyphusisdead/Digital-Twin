import { create } from "zustand";

export type Mode =
  | "explore"
  | "metro"
  | "traffic"
  | "events"
  | "sustainability"
  | "emergency";

export interface Road {
  id: string;
  name: string;
  highway: string;
  lanes: number;
  capacity: number;
  coordinates: [number, number][];
  isBlocked: boolean;
  trafficLevel: number; // 0-1
}

export interface MetroStation {
  id: string;
  name: string;
  coordinates: [number, number];
}

export interface MetroRoute {
  id: string;
  name: string;
  stations: MetroStation[];
  path: [number, number][];
  color: string;
}

export interface SimulationEvent {
  id: string;
  name: string;
  type: "festival" | "construction" | "emergency";
  affectedRoads: string[];
  startDate: Date;
  endDate: Date;
}

interface AppState {
  // Mode
  mode: Mode;
  setMode: (mode: Mode) => void;

  // Map
  mapCenter: [number, number];
  mapZoom: number;
  setMapView: (center: [number, number], zoom: number) => void;

  // Roads
  roads: Road[];
  setRoads: (roads: Road[]) => void;
  toggleRoadBlock: (roadId: string) => void;

  // Metro
  metroRoutes: MetroRoute[];
  activeMetroRoute: MetroRoute | null;
  addMetroRoute: (route: MetroRoute) => void;
  setActiveMetroRoute: (route: MetroRoute | null) => void;

  // Events
  events: SimulationEvent[];
  addEvent: (event: SimulationEvent) => void;

  // Simulation
  isSimulating: boolean;
  simulationSpeed: number;
  toggleSimulation: () => void;
  setSimulationSpeed: (speed: number) => void;

  // Analysis Panel
  showAnalysis: boolean;
  toggleAnalysis: () => void;

  // 3D Mode
  is3DMode: boolean;
  toggle3DMode: () => void;

  // Day/Night
  isNightMode: boolean;
  toggleNightMode: () => void;
}

export const useAppStore = create<AppState>((set) => ({
  // Mode
  mode: "explore",
  setMode: (mode) => set({ mode }),

  // Map - Meerut center
  mapCenter: [28.9845, 77.7064],
  mapZoom: 13,
  setMapView: (center, zoom) => set({ mapCenter: center, mapZoom: zoom }),

  // Roads
  roads: [],
  setRoads: (roads) => set({ roads }),
  toggleRoadBlock: (roadId) =>
    set((state) => ({
      roads: state.roads.map((road) =>
        road.id === roadId ? { ...road, isBlocked: !road.isBlocked } : road,
      ),
    })),

  // Metro
  metroRoutes: [],
  activeMetroRoute: null,
  addMetroRoute: (route) =>
    set((state) => ({ metroRoutes: [...state.metroRoutes, route] })),
  setActiveMetroRoute: (route) => set({ activeMetroRoute: route }),

  // Events
  events: [],
  addEvent: (event) => set((state) => ({ events: [...state.events, event] })),

  // Simulation
  isSimulating: false,
  simulationSpeed: 1,
  toggleSimulation: () =>
    set((state) => ({ isSimulating: !state.isSimulating })),
  setSimulationSpeed: (speed) => set({ simulationSpeed: speed }),

  // Analysis Panel
  showAnalysis: true,
  toggleAnalysis: () => set((state) => ({ showAnalysis: !state.showAnalysis })),

  // 3D Mode
  is3DMode: true,
  toggle3DMode: () => set((state) => ({ is3DMode: !state.is3DMode })),

  // Day/Night
  isNightMode: true,
  toggleNightMode: () => set((state) => ({ isNightMode: !state.isNightMode })),
}));
