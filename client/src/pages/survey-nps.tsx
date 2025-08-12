import { useState } from "react";
import { SamarLogo } from "@/components/ui/samar-logo";
import { useLocation } from "wouter";
import { useMutation } from "@tanstack/react-query";
import { apiRequest } from "@/lib/queryClient";
import { Card, CardContent } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Textarea } from "@/components/ui/textarea";
import { Label } from "@/components/ui/label";
import { Hospital } from "lucide-react";
import NPSScale from "@/components/survey/nps-scale";
import { useToast } from "@/hooks/use-toast";

export default function SurveyNPS() {
  const [, setLocation] = useLocation();
  const { toast } = useToast();
  const [npsScore, setNpsScore] = useState<number | null>(null);
  const [comment, setComment] = useState("");

  const submitNPS = useMutation({
    mutationFn: async (data: { npsScore: number; npsComment?: string }) => {
      const response = await apiRequest("POST", "/api/survey/nps", data);
      return response.json();
    },
    onSuccess: (data) => {
      // Store NPS data in sessionStorage for the satisfaction survey
      sessionStorage.setItem("npsData", JSON.stringify({
        npsScore,
        npsComment: comment,
      }));
      
      toast({
        title: "NPS enviado!",
        description: "Obrigado pela sua avaliação. Continue para a pesquisa completa.",
      });
      
      setLocation("/survey/satisfaction");
    },
    onError: (error) => {
      toast({
        title: "Erro",
        description: "Falha ao enviar NPS. Tente novamente.",
        variant: "destructive",
      });
    },
  });

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (npsScore === null) {
      toast({
        title: "Avaliação obrigatória",
        description: "Por favor, selecione uma nota de 0 a 10.",
        variant: "destructive",
      });
      return;
    }
    
    submitNPS.mutate({
      npsScore,
      npsComment: comment || undefined,
    });
  };

  const handleSkip = () => {
    setLocation("/survey/satisfaction");
  };

  return (
    <div className="min-h-screen bg-gradient-to-br from-samar-cyan/10 to-samar-navy/10 flex items-center justify-center p-6">
      <div className="max-w-2xl w-full">
        <Card className="shadow-lg border-0">
          <CardContent className="p-8">
            <div className="text-center mb-8">
              <div className="flex justify-center mb-6">
                <SamarLogo size="xl" />
              </div>
              <h1 className="text-2xl font-bold text-samar-navy mb-2">
                Sistema de Pesquisa NPS
              </h1>
              <p className="text-samar-gray-dark">Crescemos com a sua opinião</p>
            </div>
            
            <form onSubmit={handleSubmit} className="space-y-8">
              <div>
                <Label className="block text-lg font-medium text-samar-navy mb-6 text-center">
                  Em uma escala de 0 a 10, o quanto você recomendaria a Rede Hospitalar Samar para um amigo ou familiar?
                </Label>
                
                <NPSScale
                  value={npsScore}
                  onChange={setNpsScore}
                />
              </div>
              
              <div>
                <Label htmlFor="nps-comment" className="block text-sm font-medium text-gray-700 mb-2">
                  Comentário adicional (opcional)
                </Label>
                <Textarea
                  id="nps-comment"
                  value={comment}
                  onChange={(e) => setComment(e.target.value)}
                  rows={4}
                  placeholder="Conte-nos mais sobre sua experiência..."
                  data-testid="textarea-nps-comment"
                />
              </div>
              
              <div className="flex justify-between">
                <Button
                  type="button"
                  variant="outline"
                  onClick={handleSkip}
                  data-testid="button-skip"
                >
                  Pular
                </Button>
                <Button
                  type="submit"
                  className="bg-medical-blue hover:bg-blue-700"
                  disabled={submitNPS.isPending}
                  data-testid="button-continue"
                >
                  {submitNPS.isPending ? "Enviando..." : "Continuar"}
                </Button>
              </div>
            </form>
          </CardContent>
        </Card>
      </div>
    </div>
  );
}
