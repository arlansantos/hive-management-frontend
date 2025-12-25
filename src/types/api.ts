export interface PaginationQueryDto {
  page?: number;
  limit?: number;
  orderBy?: string;
  orderDirection?: 'ASC' | 'DESC';
}

export interface PaginationMeta {
  itemCount: number;
  totalItems: number;
  itemsPerPage: number;
  totalPages: number;
  currentPage: number;
  hasNextPage: boolean;
  hasPreviousPage: boolean;
}

export interface PaginationResponseDto<T> {
  data: T[];
  meta: PaginationMeta;
}

export interface User {
  id: string;
  name: string;
  email: string;
  role: 'ADMIN' | 'USER' | 'admin' | 'user';
}

export interface Apiary {
  id: string;
  name: string;
  createdAt: string;
  updatedAt: string;
}

export interface Hive {
  id: string;
  apiaryId: string;
  name: string;
  status: string;
  lastRead?: string | null;
  createdAt: string;
  updatedAt: string;
}

export interface Harvest {
  id: string;
  apiaryId: string;
  userId: string;
  date: string;
  honeyWeight: string;
  waxWeight: string;
  notes?: string | null;
}

export interface Management {
  id: string;
  hiveId: string;
  userId: string;
  type: string;
  notes?: string | null;
  date: string;
}

export interface SensorReadingLatest {
  hiveId: string;
  timestamp: string;
  weight?: number;
  internalTemperature?: number;
  internalHumidity?: number;
  externalTemperature?: number;
}

export interface SensorReadingHistoryItem {
  time: string;
  weight?: number;
  internalTemperature?: number;
  internalHumidity?: number;
  externalTemperature?: number;
}

export interface CreateApiaryDto {
  name: string;
}

export interface UpdateApiaryDto {
  name: string;
}

export interface CreateHiveDto {
  apiaryId: string;
  name: string;
  status?: string;
}

export interface UpdateHiveDto {
  apiaryId?: string;
  name?: string;
  status?: string;
}

export interface CreateHarvestDto {
  apiaryId: string;
  date?: Date;
  honeyWeight?: number;
  waxWeight?: number;
  notes?: string;
}

export interface UpdateHarvestDto {
  date?: Date;
  honeyWeight?: number;
  waxWeight?: number;
  notes?: string;
}

export interface CreateManagementDto {
  hiveId: string;
  type: string;
  notes?: string;
  date?: Date;
}

export interface UpdateManagementDto {
  type?: string;
  notes?: string;
  date?: Date;
}

export interface AuthResponse {
  accessToken: string;
  refreshToken: string;
}

export interface LoginDto {
  email: string;
  password: string;
}

export interface DashboardStats {
  cardApiariesActive: number;
  cardHives: {
    total: number;
    offline: number;
    alertCount: number;
    healthy: number;
  };
  cardHarvests: {
    honey: number;
    wax: number;
  };
  cardAlertsActive: {
    total: number;
    critical: number;
    warning: number;
    info: number;
  };
  cardManagements: {
    countLastDays: number;
  };
}

export interface Alert {
  id: string;
  hiveId: string;
  type: string;
  severity: 'CRITICAL' | 'WARNING' | 'INFO';
  message: string;
  status: 'NEW' | 'ACKNOWLEDGED' | 'RESOLVED';
  createdAt: string;
  updatedAt: string;
}

export interface UpdateAlertStatusDto {
  status: 'ACKNOWLEDGED' | 'RESOLVED';
}
