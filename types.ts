export interface Coordinates {
  lat: number;
  lng: number;
}

export interface TelemetryData {
  timestamp: number;
  speed: number; // km/h
  gForceX: number;
  gForceY: number;
  gForceZ: number;
  impactDetected: boolean;
  location: Coordinates;
}

export interface AccidentReport {
  severity: string;
  advice: string;
  nearbyHospitals: Array<{
    name: string;
    address: string;
    distance?: string;
  }>;
}

export enum ConnectionStatus {
  DISCONNECTED = 'DISCONNECTED',
  CONNECTING = 'CONNECTING',
  CONNECTED = 'CONNECTED',
  ERROR = 'ERROR'
}

export interface EmergencyContact {
  name: string;
  phone: string;
  relation: string;
}