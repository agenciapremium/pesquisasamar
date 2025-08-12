import { Card, CardContent } from "@/components/ui/card";
import { ClipboardList, Star, ThumbsUp, Minus, ThumbsDown } from "lucide-react";
import { Skeleton } from "@/components/ui/skeleton";

interface MetricsCardsProps {
  metrics?: {
    totalResponses: number;
    npsScore: number;
    promoters: number;
    neutrals: number;
    detractors: number;
  };
  isLoading: boolean;
}

export default function MetricsCards({ metrics, isLoading }: MetricsCardsProps) {
  const cards = [
    {
      title: "Total de Respostas",
      value: metrics?.totalResponses || 0,
      icon: ClipboardList,
      color: "bg-blue-100 text-medical-blue",
      testId: "metric-total-responses",
    },
    {
      title: "NPS",
      value: metrics?.npsScore ? `+${metrics.npsScore}` : "0",
      icon: Star,
      color: "bg-green-100 text-medical-success",
      testId: "metric-nps",
    },
    {
      title: "Promotores",
      value: metrics?.promoters || 0,
      icon: ThumbsUp,
      color: "bg-green-100 text-medical-success",
      testId: "metric-promoters",
    },
    {
      title: "Neutros",
      value: metrics?.neutrals || 0,
      icon: Minus,
      color: "bg-yellow-100 text-medical-warning",
      testId: "metric-neutrals",
    },
    {
      title: "Detratores",
      value: metrics?.detractors || 0,
      icon: ThumbsDown,
      color: "bg-red-100 text-medical-error",
      testId: "metric-detractors",
    },
  ];

  return (
    <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-5 gap-6 mb-8">
      {cards.map((card) => {
        const Icon = card.icon;
        
        return (
          <Card key={card.title} className="shadow-sm">
            <CardContent className="p-6">
              <div className="flex items-center">
                <div className="flex-shrink-0">
                  <div className={`w-8 h-8 rounded-lg flex items-center justify-center ${card.color}`}>
                    <Icon className="h-5 w-5" />
                  </div>
                </div>
                <div className="ml-4">
                  <h3 className="text-sm font-medium text-gray-500">{card.title}</h3>
                  {isLoading ? (
                    <Skeleton className="h-8 w-16 mt-1" />
                  ) : (
                    <p
                      className="text-2xl font-bold text-gray-900"
                      data-testid={card.testId}
                    >
                      {card.value}
                    </p>
                  )}
                </div>
              </div>
            </CardContent>
          </Card>
        );
      })}
    </div>
  );
}
