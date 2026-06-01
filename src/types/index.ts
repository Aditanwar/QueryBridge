export type UserRole = 'ADMIN' | 'ANALYST' | 'VIEWER';

export interface UserSession {
  id: string;
  name?: string | null;
  email: string;
  role: UserRole;
}

export type DataSourceType = 'POSTGRESQL' | 'MYSQL' | 'SQLITE';

export interface EncryptedConnectionConfig {
  host?: string;
  port?: number;
  username?: string;
  password?: string;
  database?: string;
  filepath?: string; // SQLite file path
}

export interface DataSourcePayload {
  id?: string;
  name: string;
  type: DataSourceType;
  config: EncryptedConnectionConfig;
}

export interface QueryResultColumn {
  name: string;
  type: string;
}

export interface QueryResult {
  columns: QueryResultColumn[];
  rows: Record<string, any>[];
  runtimeMs: number;
}

export type ChartType = 'BAR' | 'LINE' | 'PIE' | 'AREA' | 'SCATTER';

export interface ChartConfig {
  xAxisKey: string;
  yAxisKeys: string[];
  groupByKey?: string;
  aggregation?: 'SUM' | 'AVG' | 'COUNT' | 'MIN' | 'MAX' | 'NONE';
  legend?: boolean;
  colors?: string[];
}

export type WidgetType = 'KPI' | 'CHART' | 'TABLE';

export interface WidgetLayout {
  x: number;
  y: number;
  w: number;
  h: number;
}

export interface DashboardWidgetPayload {
  id: string;
  type: WidgetType;
  title: string;
  layoutConfig: WidgetLayout;
  chartId?: string | null;
  queryId?: string | null;
  config?: {
    kpiColumn?: string;
    kpiAggregation?: 'SUM' | 'AVG' | 'COUNT' | 'MIN' | 'MAX';
    limit?: number;
  } | null;
}
