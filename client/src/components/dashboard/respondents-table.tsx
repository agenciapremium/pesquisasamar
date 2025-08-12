import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@/components/ui/table";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { StickyNote, Eye } from "lucide-react";
import { Skeleton } from "@/components/ui/skeleton";

interface RespondentsTableProps {
  data?: {
    responses: any[];
    total: number;
    page: number;
    totalPages: number;
  };
  isLoading: boolean;
  onOpenPatientNotes: (patient: any) => void;
}

export default function RespondentsTable({
  data,
  isLoading,
  onOpenPatientNotes,
}: RespondentsTableProps) {
  const getNPSCategory = (score: number) => {
    if (score >= 9) return { label: `Promotor (${score})`, variant: "bg-green-100 text-green-800" };
    if (score >= 7) return { label: `Neutro (${score})`, variant: "bg-yellow-100 text-yellow-800" };
    return { label: `Detrator (${score})`, variant: "bg-red-100 text-red-800" };
  };

  const formatDate = (dateString: string) => {
    return new Date(dateString).toLocaleDateString("pt-BR");
  };

  return (
    <Card className="shadow-sm">
      <CardHeader>
        <CardTitle>Dados dos Respondentes</CardTitle>
      </CardHeader>
      <CardContent className="p-0">
        <Table>
          <TableHeader>
            <TableRow>
              <TableHead>Data</TableHead>
              <TableHead>Nome</TableHead>
              <TableHead>Telefone</TableHead>
              <TableHead>E-mail</TableHead>
              <TableHead>NPS</TableHead>
              <TableHead>Ações</TableHead>
            </TableRow>
          </TableHeader>
          <TableBody>
            {isLoading ? (
              Array.from({ length: 5 }).map((_, index) => (
                <TableRow key={index}>
                  <TableCell><Skeleton className="h-4 w-20" /></TableCell>
                  <TableCell><Skeleton className="h-4 w-32" /></TableCell>
                  <TableCell><Skeleton className="h-4 w-28" /></TableCell>
                  <TableCell><Skeleton className="h-4 w-40" /></TableCell>
                  <TableCell><Skeleton className="h-6 w-24" /></TableCell>
                  <TableCell><Skeleton className="h-8 w-16" /></TableCell>
                </TableRow>
              ))
            ) : data?.responses?.length === 0 ? (
              <TableRow>
                <TableCell colSpan={6} className="text-center py-8">
                  Nenhum respondente encontrado
                </TableCell>
              </TableRow>
            ) : (
              data?.responses?.map((response: any) => {
                const npsCategory = getNPSCategory(response.npsScore);
                
                return (
                  <TableRow key={response.id} className="hover:bg-gray-50">
                    <TableCell className="text-sm text-gray-900">
                      {formatDate(response.createdAt)}
                    </TableCell>
                    <TableCell className="text-sm font-medium text-gray-900">
                      {response.name}
                    </TableCell>
                    <TableCell className="text-sm text-gray-900">
                      {response.phone}
                    </TableCell>
                    <TableCell className="text-sm text-gray-900">
                      {response.email}
                    </TableCell>
                    <TableCell>
                      <Badge className={npsCategory.variant}>
                        {npsCategory.label}
                      </Badge>
                    </TableCell>
                    <TableCell>
                      <div className="flex space-x-2">
                        <Button
                          variant="ghost"
                          size="sm"
                          onClick={() => onOpenPatientNotes(response)}
                          data-testid={`button-notes-${response.id}`}
                        >
                          <StickyNote className="h-4 w-4 text-medical-blue" />
                        </Button>
                        <Button
                          variant="ghost"
                          size="sm"
                          data-testid={`button-view-${response.id}`}
                        >
                          <Eye className="h-4 w-4 text-gray-400" />
                        </Button>
                      </div>
                    </TableCell>
                  </TableRow>
                );
              })
            )}
          </TableBody>
        </Table>
        
        {data && data.responses?.length > 0 && (
          <div className="px-6 py-4 border-t border-gray-200 flex items-center justify-between">
            <div className="text-sm text-gray-500">
              Mostrando {((data.page - 1) * 10) + 1} a {Math.min(data.page * 10, data.total)} de {data.total} resultados
            </div>
            <div className="flex space-x-2">
              <Button
                variant="outline"
                size="sm"
                disabled={data.page === 1}
                data-testid="button-previous"
              >
                Anterior
              </Button>
              <Button
                variant="outline"
                size="sm"
                className="bg-medical-blue text-white border-medical-blue"
                data-testid="button-current-page"
              >
                {data.page}
              </Button>
              <Button
                variant="outline"
                size="sm"
                disabled={data.page >= data.totalPages}
                data-testid="button-next"
              >
                Próximo
              </Button>
            </div>
          </div>
        )}
      </CardContent>
    </Card>
  );
}
