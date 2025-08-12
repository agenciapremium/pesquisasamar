import { Label } from "@/components/ui/label";
import { RadioGroup, RadioGroupItem } from "@/components/ui/radio-group";

interface SatisfactionQuestionsProps {
  service: any;
  answers: Record<string, string>;
  onChange: (answers: Record<string, string>) => void;
}

const satisfactionOptions = [
  { value: "muito-satisfatorio", label: "Muito Satisfatório" },
  { value: "satisfeito", label: "Satisfeito" },
  { value: "indiferente", label: "Indiferente" },
  { value: "insatisfeito", label: "Insatisfeito" },
  { value: "muito-insatisfeito", label: "Muito Insatisfeito" },
];

export default function SatisfactionQuestions({
  service,
  answers,
  onChange,
}: SatisfactionQuestionsProps) {
  const handleAnswerChange = (questionId: string, value: string) => {
    onChange({
      ...answers,
      [questionId]: value,
    });
  };

  if (!service?.questions) {
    return (
      <div className="text-center py-8">
        <p className="text-gray-600">
          Selecione um serviço para ver as perguntas de satisfação
        </p>
      </div>
    );
  }

  return (
    <div className="space-y-8">
      <h2 className="text-xl font-semibold text-gray-900">Avaliação de Satisfação</h2>
      <p className="text-gray-600 mb-6">
        Responda com seu grau de satisfação quanto a cada item:
      </p>
      
      <div className="space-y-6">
        {service.questions.map((question: any, index: number) => (
          <div key={question.id || index}>
            <Label className="block text-sm font-medium text-gray-700 mb-3">
              {question.text} *
            </Label>
            <RadioGroup
              value={answers[question.id] || ""}
              onValueChange={(value) => handleAnswerChange(question.id, value)}
              className="flex flex-wrap gap-3"
            >
              {satisfactionOptions.map((option) => (
                <div key={option.value} className="flex items-center space-x-2">
                  <RadioGroupItem
                    value={option.value}
                    id={`${question.id}-${option.value}`}
                    data-testid={`radio-${question.id}-${option.value}`}
                  />
                  <Label
                    htmlFor={`${question.id}-${option.value}`}
                    className="text-sm text-gray-700 cursor-pointer"
                  >
                    {option.label}
                  </Label>
                </div>
              ))}
            </RadioGroup>
          </div>
        ))}
      </div>
    </div>
  );
}
