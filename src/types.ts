export interface MediaSpot {
  id: string;
  name: string;
  city: string;
  district: string;
  type: 'gate' | 'door_lightbox' | 'app_popup' | 'square_led';
  lat: number;
  lng: number;
  v1: number; // 人口属性 (Demographics)
  v2: number; // 消费偏好 (Consumption)
  v3: number; // 社区属性 (Community)
  v4: number; // 门禁动作 (Access Control - Key differentiator!)
  v5: number; // 线上行为 (Digital Behavior)
  dailyTraffic: number;
  pricePerDay: number;
  status: 'active' | 'maintenance' | 'offline';
  description?: string;
}

export interface AccessLog {
  id: string;
  spotId: string;
  spotName: string;
  residentId: string;
  timestamp: string;
  method: 'qrcode' | 'face' | 'app';
}

export interface Campaign {
  id: string;
  name: string;
  brand: string;
  budget: number;
  startDate: string;
  endDate: string;
  spots: string[]; // Spot IDs
  creativeText: string;
  status: 'draft' | 'active' | 'completed';
}

export interface GraphNode {
  id: string;
  name: string;
  x: number; // 0 - 100 for SVG plotting
  y: number; // 0 - 100
  type: 'entrance' | 'platform' | 'junction' | 'exit';
  spotId?: string; // Screen placed here
}

export interface GraphEdge {
  from: string;
  to: string;
  weight: number; // for Dijkstra shortest path
  trafficRatio: number; // Flow percentage
  name?: string;
  spotId?: string; // Screen placed along this edge
}

export interface SimulationResult {
  path: string[]; // List of Node IDs
  distance: number;
  flowPercentage: number;
  spotsHit: MediaSpot[];
  expectedOtc: number;
  expectedImpressions: number;
}
