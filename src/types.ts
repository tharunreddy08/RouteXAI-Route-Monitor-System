export type RouteStatus = 'CLEAR' | 'BLOCKED';

export interface RouteStatusData {
  status: RouteStatus;
  timestamp: string;
}

export interface DistanceData {
  distance: number;
  timestamp: string;
}

export interface ConnectionStatus {
  connected: boolean;
  port: string;
}

export interface RouteCoordinates {
  lat: number;
  lng: number;
}
