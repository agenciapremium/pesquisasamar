export interface User {
  id: string;
  name: string;
  email: string;
  role: "admin" | "manager" | "viewer";
  isActive: boolean;
  createdAt: string;
}

export interface Unit {
  id: string;
  name: string;
  code: string;
}

export interface Location {
  id: string;
  name: string;
  code: string;
  unitId: string;
}

export interface Service {
  id: string;
  name: string;
  code: string;
  locationId: string;
  unitId: string;
  questions: ServiceQuestion[];
}

export interface ServiceQuestion {
  id: string;
  text: string;
  type: "satisfaction" | "text";
  required: boolean;
}

export interface SurveyResponse {
  id: string;
  name: string;
  phone: string;
  email: string;
  serviceDate: string;
  unitId: string;
  locationId: string;
  serviceId: string;
  npsScore: number;
  npsComment?: string;
  satisfactionResponses: Record<string, string>;
  finalComments?: string;
  privacyAccepted: boolean;
  createdAt: string;
  unitName?: string;
  locationName?: string;
  serviceName?: string;
}

export interface PatientAnnotation {
  id: string;
  responseId: string;
  userId: string;
  annotation: string;
  createdAt: string;
  userName?: string;
}

export interface Metrics {
  totalResponses: number;
  npsScore: number;
  promoters: number;
  neutrals: number;
  detractors: number;
}
