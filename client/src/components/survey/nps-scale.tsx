import { Label } from "@/components/ui/label";

interface NPSScaleProps {
  value: number | null;
  onChange: (value: number) => void;
}

export default function NPSScale({ value, onChange }: NPSScaleProps) {
  return (
    <div>
      <div className="flex justify-between items-center mb-4 gap-2">
        {Array.from({ length: 11 }).map((_, index) => (
          <div key={index} className="flex flex-col items-center">
            <input
              type="radio"
              name="nps-score"
              value={index}
              checked={value === index}
              onChange={() => onChange(index)}
              className="w-8 h-8 md:w-12 md:h-12 text-medical-blue border-2 border-gray-300 focus:ring-medical-blue focus:ring-2 rounded-full cursor-pointer"
              data-testid={`nps-score-${index}`}
            />
            <span className="text-sm text-gray-600 mt-2">{index}</span>
          </div>
        ))}
      </div>
      
      <div className="flex justify-between text-sm text-gray-500 mt-4">
        <span>Pouco provável</span>
        <span>Muito provável</span>
      </div>
    </div>
  );
}
