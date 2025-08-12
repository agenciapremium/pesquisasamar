import logoAzul from "@assets/Logo Azul_1755037055076.png";
import logoBranca from "@assets/Logo Branca_1755037055074.png";

interface SamarLogoProps {
  variant?: "blue" | "white";
  className?: string;
  size?: "sm" | "md" | "lg" | "xl";
}

const sizeClasses = {
  sm: "h-6",
  md: "h-8", 
  lg: "h-12",
  xl: "h-16"
};

export function SamarLogo({ variant = "blue", className = "", size = "md" }: SamarLogoProps) {
  const logoSrc = variant === "white" ? logoBranca : logoAzul;
  
  return (
    <img 
      src={logoSrc}
      alt="Rede Hospitalar Samar"
      className={`${sizeClasses[size]} w-auto ${className}`}
      data-testid="samar-logo"
    />
  );
}