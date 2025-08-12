import { useState } from "react";
import { useQuery } from "@tanstack/react-query";
import Sidebar from "@/components/dashboard/sidebar";
import Header from "@/components/dashboard/header";
import MetricsCards from "@/components/dashboard/metrics-cards";
import RespondentsTable from "@/components/dashboard/respondents-table";
import PatientNotesModal from "@/components/modals/patient-notes-modal";
import { Card, CardContent } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Button } from "@/components/ui/button";
import { Filter } from "lucide-react";
import { SamarLogo } from "@/components/ui/samar-logo";

export default function Dashboard() {
  const [activeTab, setActiveTab] = useState("dashboard-geral");
  const [selectedPatient, setSelectedPatient] = useState<any>(null);
  const [filters, setFilters] = useState({
    startDate: "",
    endDate: "",
    unitId: "",
    serviceId: "",
  });

  const { data: units } = useQuery({
    queryKey: ["/api/units"],
  });

  const { data: metrics, isLoading: metricsLoading } = useQuery({
    queryKey: ["/api/dashboard/metrics", filters],
    enabled: Object.values(filters).some(v => v !== ""),
  });

  const { data: responsesData, isLoading: responsesLoading } = useQuery({
    queryKey: ["/api/dashboard/responses", filters],
    enabled: Object.values(filters).some(v => v !== ""),
  });

  const handleFilterChange = (key: string, value: string) => {
    const filterValue = value === "all" ? "" : value;
    setFilters(prev => ({ ...prev, [key]: filterValue }));
  };

  const openPatientNotes = (patient: any) => {
    setSelectedPatient(patient);
  };

  const closePatientNotes = () => {
    setSelectedPatient(null);
  };

  return (
    <div className="min-h-screen flex bg-samar-gray-light">
      <Sidebar activeTab={activeTab} onTabChange={setActiveTab} />
      
      <div className="flex-1 overflow-auto">
        <Header
          title={getTabTitle(activeTab)}
          description={getTabDescription(activeTab)}
        />
        
        <div className="p-6">
          {activeTab === "dashboard-geral" && (
            <>
              {/* Filters */}
              <Card className="mb-6">
                <CardContent className="p-4">
                  <div className="flex flex-wrap gap-4">
                    <div className="flex-1 min-w-64">
                      <Label className="text-sm font-medium text-gray-700 mb-2 block">
                        Período
                      </Label>
                      <div className="flex space-x-2">
                        <Input
                          type="date"
                          value={filters.startDate}
                          onChange={(e) => handleFilterChange("startDate", e.target.value)}
                          className="flex-1"
                          data-testid="input-start-date"
                        />
                        <span className="self-center text-gray-500">até</span>
                        <Input
                          type="date"
                          value={filters.endDate}
                          onChange={(e) => handleFilterChange("endDate", e.target.value)}
                          className="flex-1"
                          data-testid="input-end-date"
                        />
                      </div>
                    </div>
                    <div className="flex-1 min-w-64">
                      <Label className="text-sm font-medium text-gray-700 mb-2 block">
                        Unidade
                      </Label>
                      <Select
                        value={filters.unitId}
                        onValueChange={(value) => handleFilterChange("unitId", value)}
                      >
                        <SelectTrigger data-testid="select-unit">
                          <SelectValue placeholder="Todas as unidades" />
                        </SelectTrigger>
                        <SelectContent>
                          <SelectItem value="all">Todas as unidades</SelectItem>
                          {Array.isArray(units) ? units.map((unit: any) => (
                            <SelectItem key={unit.id} value={unit.id}>
                              {unit.name}
                            </SelectItem>
                          )) : null}
                        </SelectContent>
                      </Select>
                    </div>
                    <div className="flex items-end">
                      <Button className="bg-medical-blue hover:bg-blue-700" data-testid="button-filter">
                        <Filter className="mr-2 h-4 w-4" />
                        Filtrar
                      </Button>
                    </div>
                  </div>
                </CardContent>
              </Card>

              <MetricsCards
                metrics={metrics as any}
                isLoading={metricsLoading}
              />

              <RespondentsTable
                data={responsesData as any}
                isLoading={responsesLoading}
                onOpenPatientNotes={openPatientNotes}
              />
            </>
          )}

          {activeTab === "dashboard-nps" && (
            <div className="text-center py-12">
              <h3 className="text-lg font-medium text-gray-900 mb-2">Dashboard NPS</h3>
              <p className="text-gray-600">
                Visualize métricas de NPS separadas por serviços
              </p>
            </div>
          )}

          {activeTab === "dashboard-unidades" && (
            <div className="text-center py-12">
              <h3 className="text-lg font-medium text-gray-900 mb-2">Dashboard por Unidades</h3>
              <p className="text-gray-600">
                Analise métricas separadas por unidades e serviços
              </p>
            </div>
          )}
        </div>
      </div>

      <PatientNotesModal
        isOpen={!!selectedPatient}
        onClose={closePatientNotes}
        patient={selectedPatient}
      />
    </div>
  );
}

function getTabTitle(tab: string): string {
  const titles = {
    "dashboard-geral": "Visão Geral",
    "dashboard-nps": "Dashboard NPS",
    "dashboard-unidades": "Dashboard por Unidades",
  };
  return titles[tab as keyof typeof titles] || "Dashboard";
}

function getTabDescription(tab: string): string {
  const descriptions = {
    "dashboard-geral": "Acompanhe métricas gerais de satisfação",
    "dashboard-nps": "Análise detalhada do Net Promoter Score",
    "dashboard-unidades": "Métricas por unidade e serviço",
  };
  return descriptions[tab as keyof typeof descriptions] || "";
}
