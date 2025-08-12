import { Button } from "@/components/ui/button";
import { Download, Plus } from "lucide-react";

interface HeaderProps {
  title: string;
  description: string;
}

export default function Header({ title, description }: HeaderProps) {
  return (
    <header className="bg-white border-b border-samar-gray px-6 py-4">
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-2xl font-semibold text-samar-navy">{title}</h1>
          <p className="mt-1 text-sm text-samar-gray-dark">{description}</p>
        </div>
        <div className="flex items-center space-x-4">
          <Button
            variant="outline"
            className="border-gray-300 text-gray-700 hover:bg-gray-50"
            data-testid="button-export"
          >
            <Download className="mr-2 h-4 w-4" />
            Exportar
          </Button>
          <Button
            className="bg-samar-cyan hover:bg-samar-cyan-dark text-white"
            data-testid="button-new-survey"
          >
            <Plus className="mr-2 h-4 w-4" />
            Nova Pesquisa
          </Button>
        </div>
      </div>
    </header>
  );
}
