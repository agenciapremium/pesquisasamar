import { useState, useEffect } from "react";
import { SamarLogo } from "@/components/ui/samar-logo";
import { useLocation } from "wouter";
import { useMutation, useQuery } from "@tanstack/react-query";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { z } from "zod";
import { apiRequest } from "@/lib/queryClient";
import { Card, CardContent } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Textarea } from "@/components/ui/textarea";
import { Label } from "@/components/ui/label";
import { Checkbox } from "@/components/ui/checkbox";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Form, FormControl, FormField, FormItem, FormLabel, FormMessage } from "@/components/ui/form";
import SatisfactionQuestions from "@/components/survey/satisfaction-questions";
import { useToast } from "@/hooks/use-toast";

const satisfactionSchema = z.object({
  name: z.string().min(1, "Nome é obrigatório"),
  phone: z.string().min(1, "WhatsApp é obrigatório"),
  email: z.string().email("Email inválido"),
  serviceDate: z.string().min(1, "Data de atendimento é obrigatória"),
  unitId: z.string().min(1, "Unidade é obrigatória"),
  locationId: z.string().min(1, "Local de atendimento é obrigatório"),
  serviceId: z.string().min(1, "Serviço é obrigatório"),
  privacyAccepted: z.boolean().refine(val => val === true, "Aceitar políticas de privacidade é obrigatório"),
  finalComments: z.string().optional(),
});

type SatisfactionFormData = z.infer<typeof satisfactionSchema>;

export default function SurveySatisfaction() {
  const [, setLocation] = useLocation();
  const { toast } = useToast();
  const [satisfactionAnswers, setSatisfactionAnswers] = useState<Record<string, string>>({});
  const [selectedUnit, setSelectedUnit] = useState("");
  const [selectedLocation, setSelectedLocation] = useState("");

  const form = useForm<SatisfactionFormData>({
    resolver: zodResolver(satisfactionSchema),
    defaultValues: {
      name: "",
      phone: "",
      email: "",
      serviceDate: "",
      unitId: "",
      locationId: "",
      serviceId: "",
      privacyAccepted: false,
      finalComments: "",
    },
  });

  const { data: units } = useQuery({
    queryKey: ["/api/units"],
  });

  const { data: locations } = useQuery({
    queryKey: ["/api/locations", selectedUnit],
    enabled: !!selectedUnit,
  });

  const { data: services } = useQuery({
    queryKey: ["/api/services", selectedLocation],
    enabled: !!selectedLocation,
  });

  const { data: selectedService } = useQuery({
    queryKey: ["/api/service", form.watch("serviceId")],
    enabled: !!form.watch("serviceId"),
  });

  const submitSurvey = useMutation({
    mutationFn: async (data: any) => {
      const response = await apiRequest("POST", "/api/survey/satisfaction", data);
      return response.json();
    },
    onSuccess: () => {
      toast({
        title: "Pesquisa enviada!",
        description: "Obrigado pela sua participação. Suas respostas nos ajudam a melhorar.",
      });
      
      // Clear session storage
      sessionStorage.removeItem("npsData");
      
      // Redirect to a thank you page or home
      setLocation("/");
    },
    onError: (error) => {
      toast({
        title: "Erro",
        description: "Falha ao enviar pesquisa. Tente novamente.",
        variant: "destructive",
      });
    },
  });

  const onSubmit = (data: SatisfactionFormData) => {
    // Get NPS data from session storage
    const npsData = sessionStorage.getItem("npsData");
    let npsScore = 0;
    let npsComment = "";
    
    if (npsData) {
      const parsed = JSON.parse(npsData);
      npsScore = parsed.npsScore || 0;
      npsComment = parsed.npsComment || "";
    }

    const submissionData = {
      ...data,
      npsScore,
      npsComment,
      satisfactionResponses: satisfactionAnswers,
      serviceDate: new Date(data.serviceDate),
    };

    submitSurvey.mutate(submissionData);
  };

  const handleUnitChange = (unitId: string) => {
    setSelectedUnit(unitId);
    form.setValue("unitId", unitId);
    form.setValue("locationId", "");
    form.setValue("serviceId", "");
    setSelectedLocation("");
  };

  const handleLocationChange = (locationId: string) => {
    setSelectedLocation(locationId);
    form.setValue("locationId", locationId);
    form.setValue("serviceId", "");
  };

  const handleBack = () => {
    setLocation("/survey/nps");
  };

  return (
    <div className="min-h-screen bg-gradient-to-br from-samar-cyan/5 to-samar-navy/5 p-6">
      <div className="max-w-4xl mx-auto">
        <Card className="shadow-lg border-0">
          <CardContent className="p-8">
            <div className="mb-8">
              <div className="flex justify-center mb-6">
                <SamarLogo size="lg" />
              </div>
              <h1 className="text-2xl font-bold text-samar-navy mb-2 text-center">
                Pesquisa de Satisfação
              </h1>
              <p className="text-samar-gray-dark text-center">
                Ajude-nos a melhorar nossos serviços com suas informações detalhadas
              </p>
            </div>
            
            <Form {...form}>
              <form onSubmit={form.handleSubmit(onSubmit)} className="space-y-8">
                {/* Dados Básicos */}
                <div className="border-b border-gray-200 pb-8">
                  <h2 className="text-xl font-semibold text-samar-navy mb-6">
                    Dados Básicos
                  </h2>
                  <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                    <FormField
                      control={form.control}
                      name="name"
                      render={({ field }) => (
                        <FormItem>
                          <FormLabel>Nome *</FormLabel>
                          <FormControl>
                            <Input {...field} data-testid="input-name" />
                          </FormControl>
                          <FormMessage />
                        </FormItem>
                      )}
                    />
                    
                    <FormField
                      control={form.control}
                      name="phone"
                      render={({ field }) => (
                        <FormItem>
                          <FormLabel>WhatsApp *</FormLabel>
                          <FormControl>
                            <Input {...field} type="tel" data-testid="input-phone" />
                          </FormControl>
                          <FormMessage />
                        </FormItem>
                      )}
                    />
                    
                    <FormField
                      control={form.control}
                      name="email"
                      render={({ field }) => (
                        <FormItem>
                          <FormLabel>E-mail *</FormLabel>
                          <FormControl>
                            <Input {...field} type="email" data-testid="input-email" />
                          </FormControl>
                          <FormMessage />
                        </FormItem>
                      )}
                    />
                    
                    <FormField
                      control={form.control}
                      name="serviceDate"
                      render={({ field }) => (
                        <FormItem>
                          <FormLabel>Data de atendimento *</FormLabel>
                          <FormControl>
                            <Input {...field} type="date" data-testid="input-service-date" />
                          </FormControl>
                          <FormMessage />
                        </FormItem>
                      )}
                    />
                  </div>
                  
                  <div className="mt-6">
                    <FormField
                      control={form.control}
                      name="privacyAccepted"
                      render={({ field }) => (
                        <FormItem className="flex flex-row items-start space-x-3 space-y-0">
                          <FormControl>
                            <Checkbox
                              checked={field.value}
                              onCheckedChange={field.onChange}
                              data-testid="checkbox-privacy"
                            />
                          </FormControl>
                          <div className="space-y-1 leading-none">
                            <FormLabel className="text-sm text-gray-700">
                              Eu li e aceito as{" "}
                              <a href="#" className="text-medical-blue hover:underline">
                                Políticas de Privacidade
                              </a>{" "}
                              da Rede Hospitalar Samar *
                            </FormLabel>
                            <FormMessage />
                          </div>
                        </FormItem>
                      )}
                    />
                  </div>
                </div>
                
                {/* Seleção de Unidade e Serviço */}
                <div className="border-b border-gray-200 pb-8">
                  <h2 className="text-xl font-semibold text-gray-900 mb-6">
                    Local de Atendimento
                  </h2>
                  <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                    <FormField
                      control={form.control}
                      name="unitId"
                      render={({ field }) => (
                        <FormItem>
                          <FormLabel>Unidade *</FormLabel>
                          <Select
                            value={field.value}
                            onValueChange={handleUnitChange}
                          >
                            <FormControl>
                              <SelectTrigger data-testid="select-unit">
                                <SelectValue placeholder="Selecione a unidade" />
                              </SelectTrigger>
                            </FormControl>
                            <SelectContent>
                              {Array.isArray(units) ? units.map((unit: any) => (
                                <SelectItem key={unit.id} value={unit.id}>
                                  {unit.name}
                                </SelectItem>
                              )) : null}
                            </SelectContent>
                          </Select>
                          <FormMessage />
                        </FormItem>
                      )}
                    />
                    
                    <FormField
                      control={form.control}
                      name="locationId"
                      render={({ field }) => (
                        <FormItem>
                          <FormLabel>Local de atendimento *</FormLabel>
                          <Select
                            value={field.value}
                            onValueChange={handleLocationChange}
                            disabled={!selectedUnit}
                          >
                            <FormControl>
                              <SelectTrigger data-testid="select-location">
                                <SelectValue placeholder="Selecione o local" />
                              </SelectTrigger>
                            </FormControl>
                            <SelectContent>
                              {Array.isArray(locations) ? locations.map((location: any) => (
                                <SelectItem key={location.id} value={location.id}>
                                  {location.name}
                                </SelectItem>
                              )) : null}
                            </SelectContent>
                          </Select>
                          <FormMessage />
                        </FormItem>
                      )}
                    />
                  </div>
                  
                  <div className="mt-6">
                    <FormField
                      control={form.control}
                      name="serviceId"
                      render={({ field }) => (
                        <FormItem>
                          <FormLabel>Serviço *</FormLabel>
                          <Select
                            value={field.value}
                            onValueChange={field.onChange}
                            disabled={!selectedLocation}
                          >
                            <FormControl>
                              <SelectTrigger data-testid="select-service">
                                <SelectValue placeholder="Selecione o serviço" />
                              </SelectTrigger>
                            </FormControl>
                            <SelectContent>
                              {Array.isArray(services) ? services.map((service: any) => (
                                <SelectItem key={service.id} value={service.id}>
                                  {service.name}
                                </SelectItem>
                              )) : null}
                            </SelectContent>
                          </Select>
                          <FormMessage />
                        </FormItem>
                      )}
                    />
                  </div>
                </div>
                
                {/* Avaliação de Satisfação */}
                {selectedService && (
                  <SatisfactionQuestions
                    service={selectedService}
                    answers={satisfactionAnswers}
                    onChange={setSatisfactionAnswers}
                  />
                )}
                
                {/* Feedback Final */}
                <div>
                  <h2 className="text-xl font-semibold text-gray-900 mb-6">
                    Feedback Final
                  </h2>
                  <FormField
                    control={form.control}
                    name="finalComments"
                    render={({ field }) => (
                      <FormItem>
                        <FormLabel>Comentários adicionais ou sugestões</FormLabel>
                        <FormControl>
                          <Textarea
                            {...field}
                            rows={4}
                            placeholder="Conte-nos como podemos melhorar..."
                            data-testid="textarea-final-comments"
                          />
                        </FormControl>
                        <FormMessage />
                      </FormItem>
                    )}
                  />
                </div>
                
                <div className="flex justify-between pt-6">
                  <Button
                    type="button"
                    variant="outline"
                    onClick={handleBack}
                    data-testid="button-back"
                  >
                    Voltar
                  </Button>
                  <Button
                    type="submit"
                    className="bg-medical-blue hover:bg-blue-700"
                    disabled={submitSurvey.isPending}
                    data-testid="button-submit"
                  >
                    {submitSurvey.isPending ? "Enviando..." : "Enviar Pesquisa"}
                  </Button>
                </div>
              </form>
            </Form>
          </CardContent>
        </Card>
      </div>
    </div>
  );
}
