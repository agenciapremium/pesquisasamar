import { useState } from "react";
import { useQuery, useMutation } from "@tanstack/react-query";
import { apiRequest, queryClient } from "@/lib/queryClient";
import { Dialog, DialogContent, DialogHeader, DialogTitle } from "@/components/ui/dialog";
import { Button } from "@/components/ui/button";
import { Textarea } from "@/components/ui/textarea";
import { Label } from "@/components/ui/label";
import { Skeleton } from "@/components/ui/skeleton";
import { useToast } from "@/hooks/use-toast";

interface PatientNotesModalProps {
  isOpen: boolean;
  onClose: () => void;
  patient: any;
}

export default function PatientNotesModal({
  isOpen,
  onClose,
  patient,
}: PatientNotesModalProps) {
  const { toast } = useToast();
  const [newNote, setNewNote] = useState("");

  const { data: annotations, isLoading } = useQuery({
    queryKey: ["/api/patient-annotations", patient?.id],
    enabled: !!patient?.id && isOpen,
  });

  const addNoteMutation = useMutation({
    mutationFn: async (note: string) => {
      const response = await apiRequest("POST", "/api/patient-annotations", {
        responseId: patient.id,
        annotation: note,
      });
      return response.json();
    },
    onSuccess: () => {
      queryClient.invalidateQueries({
        queryKey: ["/api/patient-annotations", patient?.id],
      });
      setNewNote("");
      toast({
        title: "Anotação salva",
        description: "A anotação foi adicionada com sucesso.",
      });
    },
    onError: () => {
      toast({
        title: "Erro",
        description: "Falha ao salvar anotação.",
        variant: "destructive",
      });
    },
  });

  const handleSaveNote = () => {
    if (!newNote.trim()) {
      toast({
        title: "Anotação vazia",
        description: "Por favor, digite uma anotação antes de salvar.",
        variant: "destructive",
      });
      return;
    }
    
    addNoteMutation.mutate(newNote);
  };

  const formatDate = (dateString: string) => {
    return new Date(dateString).toLocaleString("pt-BR");
  };

  return (
    <Dialog open={isOpen} onOpenChange={onClose}>
      <DialogContent className="max-w-2xl max-h-96 overflow-y-auto">
        <DialogHeader>
          <DialogTitle>Anotações do Paciente</DialogTitle>
          {patient && (
            <p className="text-sm text-gray-500">
              {patient.name} - {patient.phone}
            </p>
          )}
        </DialogHeader>
        
        <div className="space-y-6">
          <div>
            <Label htmlFor="patient-note" className="text-sm font-medium text-gray-700 mb-2 block">
              Nova Anotação
            </Label>
            <Textarea
              id="patient-note"
              value={newNote}
              onChange={(e) => setNewNote(e.target.value)}
              rows={4}
              placeholder="Adicione uma anotação sobre o contato com este paciente..."
              data-testid="textarea-new-note"
            />
          </div>
          
          {/* Existing Notes */}
          <div className="space-y-3">
            <h4 className="text-sm font-medium text-gray-900">Anotações Anteriores</h4>
            
            {isLoading ? (
              Array.from({ length: 2 }).map((_, index) => (
                <div key={index} className="border-l-4 border-medical-blue bg-blue-50 p-4 rounded-r-md">
                  <div className="flex justify-between items-start mb-2">
                    <Skeleton className="h-4 w-24" />
                    <Skeleton className="h-3 w-32" />
                  </div>
                  <Skeleton className="h-4 w-full" />
                </div>
              ))
            ) : Array.isArray(annotations) && annotations.length === 0 ? (
              <p className="text-sm text-gray-500 py-4">
                Nenhuma anotação encontrada para este paciente.
              </p>
            ) : (
              Array.isArray(annotations) ? annotations.map((annotation: any) => (
                <div
                  key={annotation.id}
                  className="border-l-4 border-medical-blue bg-blue-50 p-4 rounded-r-md"
                  data-testid={`annotation-${annotation.id}`}
                >
                  <div className="flex justify-between items-start mb-2">
                    <span className="text-sm font-medium text-gray-900">
                      {annotation.userName || "Usuário"}
                    </span>
                    <span className="text-xs text-gray-500">
                      {formatDate(annotation.createdAt)}
                    </span>
                  </div>
                  <p className="text-sm text-gray-700">{annotation.annotation}</p>
                </div>
              )) : null
            )}
          </div>
        </div>
        
        <div className="flex justify-end space-x-3 pt-4 border-t">
          <Button
            variant="outline"
            onClick={onClose}
            data-testid="button-cancel"
          >
            Cancelar
          </Button>
          <Button
            onClick={handleSaveNote}
            disabled={addNoteMutation.isPending}
            className="bg-medical-blue hover:bg-blue-700"
            data-testid="button-save-note"
          >
            {addNoteMutation.isPending ? "Salvando..." : "Salvar Anotação"}
          </Button>
        </div>
      </DialogContent>
    </Dialog>
  );
}
