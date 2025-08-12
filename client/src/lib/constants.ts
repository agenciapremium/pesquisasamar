export const USER_ROLES = {
  ADMIN: "admin",
  MANAGER: "manager",
  VIEWER: "viewer",
} as const;

export const USER_ROLE_LABELS = {
  [USER_ROLES.ADMIN]: "Admin",
  [USER_ROLES.MANAGER]: "Gestor",
  [USER_ROLES.VIEWER]: "Visualizador",
} as const;

export const NPS_CATEGORIES = {
  PROMOTER: "promoter",
  NEUTRAL: "neutral",
  DETRACTOR: "detractor",
} as const;

export const SATISFACTION_LEVELS = {
  MUITO_SATISFATORIO: "muito-satisfatorio",
  SATISFEITO: "satisfeito",
  INDIFERENTE: "indiferente",
  INSATISFEITO: "insatisfeito",
  MUITO_INSATISFEITO: "muito-insatisfeito",
} as const;

export const SATISFACTION_LABELS = {
  [SATISFACTION_LEVELS.MUITO_SATISFATORIO]: "Muito Satisfatório",
  [SATISFACTION_LEVELS.SATISFEITO]: "Satisfeito",
  [SATISFACTION_LEVELS.INDIFERENTE]: "Indiferente",
  [SATISFACTION_LEVELS.INSATISFEITO]: "Insatisfeito",
  [SATISFACTION_LEVELS.MUITO_INSATISFEITO]: "Muito Insatisfeito",
} as const;

export const MEDICAL_COLORS = {
  PRIMARY: "#1565C0",
  LIGHT_BLUE: "#0277BD",
  SUCCESS: "#2E7D32",
  WARNING: "#F57C00",
  ERROR: "#D32F2F",
} as const;
