import { useQuery } from "@tanstack/react-query";
import { Metrics, SurveyResponse } from "@/lib/types";

interface SurveyFilters {
  unitId?: string;
  serviceId?: string;
  startDate?: string;
  endDate?: string;
}

export function useSurveyMetrics(filters: SurveyFilters) {
  return useQuery<Metrics>({
    queryKey: ["/api/dashboard/metrics", filters],
    enabled: Object.values(filters).some(v => v !== undefined && v !== ""),
  });
}

export function useSurveyResponses(filters: SurveyFilters & { page?: number; limit?: number }) {
  return useQuery<{
    responses: SurveyResponse[];
    total: number;
    page: number;
    totalPages: number;
  }>({
    queryKey: ["/api/dashboard/responses", filters],
    enabled: Object.values(filters).some(v => v !== undefined && v !== ""),
  });
}

export function useUnits() {
  return useQuery({
    queryKey: ["/api/units"],
  });
}

export function useLocations(unitId: string) {
  return useQuery({
    queryKey: ["/api/locations", unitId],
    enabled: !!unitId,
  });
}

export function useServices(locationId: string) {
  return useQuery({
    queryKey: ["/api/services", locationId],
    enabled: !!locationId,
  });
}

export function useService(serviceId: string) {
  return useQuery({
    queryKey: ["/api/service", serviceId],
    enabled: !!serviceId,
  });
}
