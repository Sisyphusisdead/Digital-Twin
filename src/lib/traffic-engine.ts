// Traffic Prediction Engine using simple ML-like algorithms
// In a production app, this would use TensorFlow.js with a trained model

export interface TrafficPrediction {
  roadId: string;
  currentLevel: number;      // 0-1
  predictedLevel: number;    // 0-1
  confidence: number;        // 0-1
  factors: string[];
}

export interface PredictionFactors {
  hour: number;              // 0-23
  dayOfWeek: number;         // 0-6 (Sunday = 0)
  isHoliday: boolean;
  isRaining: boolean;
  hasEvent: boolean;
  blockedRoads: string[];
}

// Base traffic patterns by hour (0-23)
const HOURLY_PATTERNS: number[] = [
  0.1, 0.08, 0.05, 0.05, 0.08, 0.15,  // 0-5 AM: Low
  0.35, 0.65, 0.85, 0.75, 0.55, 0.50,  // 6-11 AM: Morning rush
  0.60, 0.55, 0.50, 0.55, 0.65, 0.80,  // 12-5 PM: Afternoon
  0.90, 0.85, 0.70, 0.50, 0.35, 0.20   // 6-11 PM: Evening rush then decline
];

// Weekend multiplier
const WEEKEND_MULTIPLIER = 0.7;

// Road type capacity factors
const ROAD_CAPACITY: Record<string, number> = {
  trunk: 2000,
  primary: 1000,
  secondary: 600,
  residential: 300
};

export function predictTraffic(
  roadId: string,
  roadType: string,
  baseTrafficLevel: number,
  factors: PredictionFactors
): TrafficPrediction {
  let predictedLevel = HOURLY_PATTERNS[factors.hour] || 0.5;
  const appliedFactors: string[] = [];

  // Weekend adjustment
  if (factors.dayOfWeek === 0 || factors.dayOfWeek === 6) {
    predictedLevel *= WEEKEND_MULTIPLIER;
    appliedFactors.push('Weekend (-30%)');
  }

  // Holiday adjustment
  if (factors.isHoliday) {
    predictedLevel *= 0.6;
    appliedFactors.push('Holiday (-40%)');
  }

  // Rain increases travel time but might reduce trips
  if (factors.isRaining) {
    predictedLevel *= 1.15; // More congestion per vehicle
    appliedFactors.push('Rain (+15%)');
  }

  // Event nearby increases traffic
  if (factors.hasEvent) {
    predictedLevel *= 1.4;
    appliedFactors.push('Event nearby (+40%)');
  }

  // Blocked roads redistribute traffic
  if (factors.blockedRoads.length > 0) {
    const redistributionFactor = 1 + (factors.blockedRoads.length * 0.15);
    predictedLevel *= redistributionFactor;
    appliedFactors.push(`${factors.blockedRoads.length} roads blocked (+${Math.round((redistributionFactor-1)*100)}%)`);
  }

  // Clamp to 0-1 range
  predictedLevel = Math.min(1, Math.max(0, predictedLevel));

  // Calculate confidence based on how many factors we considered
  const confidence = 0.7 + (appliedFactors.length * 0.05);

  return {
    roadId,
    currentLevel: baseTrafficLevel,
    predictedLevel,
    confidence: Math.min(0.95, confidence),
    factors: appliedFactors
  };
}

export function redistributeTraffic(
  roads: Array<{ id: string; highway: string; trafficLevel: number; isBlocked: boolean }>,
  blockedRoadIds: string[]
): Map<string, number> {
  const redistributed = new Map<string, number>();
  
  // Calculate total blocked capacity
  const blockedCapacity = roads
    .filter(r => blockedRoadIds.includes(r.id))
    .reduce((acc, r) => acc + (ROAD_CAPACITY[r.highway] || 500), 0);

  // Find open roads
  const openRoads = roads.filter(r => !r.isBlocked);
  const totalOpenCapacity = openRoads.reduce(
    (acc, r) => acc + (ROAD_CAPACITY[r.highway] || 500), 
    0
  );

  // Redistribute proportionally
  openRoads.forEach(road => {
    const roadCapacity = ROAD_CAPACITY[road.highway] || 500;
    const share = roadCapacity / totalOpenCapacity;
    const additionalTraffic = (blockedCapacity / totalOpenCapacity) * share * 0.3;
    
    const newLevel = Math.min(1, road.trafficLevel + additionalTraffic);
    redistributed.set(road.id, newLevel);
  });

  // Blocked roads get 0 traffic
  blockedRoadIds.forEach(id => redistributed.set(id, 0));

  return redistributed;
}

export function getTrafficColor(level: number): string {
  if (level > 0.8) return '#ef4444';  // Red - Heavy
  if (level > 0.6) return '#f97316';  // Orange - Moderate-Heavy
  if (level > 0.4) return '#eab308';  // Yellow - Moderate
  if (level > 0.2) return '#84cc16';  // Light green - Light
  return '#22c55e';                    // Green - Very Light
}

export function getTrafficLabel(level: number): string {
  if (level > 0.8) return 'Heavy';
  if (level > 0.6) return 'Moderate-Heavy';
  if (level > 0.4) return 'Moderate';
  if (level > 0.2) return 'Light';
  return 'Very Light';
}

// Calculate estimated travel time multiplier
export function getTravelTimeMultiplier(trafficLevel: number): number {
  // At 0% traffic, travel at normal speed (1x)
  // At 100% traffic, travel at 3x normal time
  return 1 + (trafficLevel * 2);
}

// Find alternative routes when roads are blocked
export function findAlternativeRoutes(
  blockedRoadIds: string[],
  allRoads: Array<{ id: string; name: string; highway: string; isBlocked: boolean }>
): Array<{ name: string; congestionIncrease: number }> {
  const openTrunkRoads = allRoads.filter(
    r => !r.isBlocked && (r.highway === 'trunk' || r.highway === 'primary')
  );

  return openTrunkRoads.slice(0, 3).map(road => ({
    name: road.name,
    congestionIncrease: Math.round(blockedRoadIds.length * 8 + Math.random() * 10)
  }));
}
