// Mapeamento de ENUMs para português

export enum AlertSeverity {
  CRITICAL = 'CRITICAL',
  WARNING = 'WARNING',
  INFO = 'INFO',
}

export enum HiveStatus {
  ACTIVE = 'ACTIVE',
  OFFLINE = 'OFFLINE',
  INACTIVE = 'INACTIVE',
  MAINTENANCE = 'MAINTENANCE',
}

export enum ManagementType {
  // --- Ações Comuns ---
  INSPECTION = 'INSPECTION',
  FEEDING = 'FEEDING',

  // --- Ações de Manejo ---
  TREATMENT = 'TREATMENT',
  QUEEN_MANAGEMENT = 'QUEEN_MANAGEMENT',
  HIVE_MANAGEMENT = 'HIVE_MANAGEMENT',

  // --- Produção ---
  HARVEST_PREPARATION = 'HARVEST_PREPARATION',

  // --- Outros ---
  OTHER = 'OTHER',
}

// Mapear AlertSeverity para português
export const alertSeverityMap: Record<AlertSeverity, string> = {
  [AlertSeverity.CRITICAL]: 'Crítico',
  [AlertSeverity.WARNING]: 'Aviso',
  [AlertSeverity.INFO]: 'Informativo',
};

// Mapear HiveStatus para português
export const hiveStatusMap: Record<HiveStatus, string> = {
  [HiveStatus.ACTIVE]: 'Ativa',
  [HiveStatus.OFFLINE]: 'Offline',
  [HiveStatus.INACTIVE]: 'Inativa',
  [HiveStatus.MAINTENANCE]: 'Manutenção',
};

// Mapear ManagementType para português
export const managementTypeMap: Record<ManagementType, string> = {
  [ManagementType.INSPECTION]: 'Inspeção',
  [ManagementType.FEEDING]: 'Alimentação',
  [ManagementType.TREATMENT]: 'Tratamento',
  [ManagementType.QUEEN_MANAGEMENT]: 'Manejo de Rainha',
  [ManagementType.HIVE_MANAGEMENT]: 'Manejo de Colmeia',
  [ManagementType.HARVEST_PREPARATION]: 'Preparação de Colheita',
  [ManagementType.OTHER]: 'Outro',
};

// Funções auxiliares para obter labels em português
export const getAlertSeverityLabel = (severity: string): string => {
  return alertSeverityMap[severity as AlertSeverity] || severity;
};

export const getHiveStatusLabel = (status: string): string => {
  return hiveStatusMap[status as HiveStatus] || status;
};

export const getManagementTypeLabel = (type: string): string => {
  return managementTypeMap[type as ManagementType] || type;
};

// Obter opções para selects
export const getManagementTypeOptions = () => {
  return Object.entries(managementTypeMap).map(([value, label]) => ({
    value,
    label,
  }));
};

export const getHiveStatusOptions = () => {
  return Object.entries(hiveStatusMap).map(([value, label]) => ({
    value,
    label,
  }));
};
