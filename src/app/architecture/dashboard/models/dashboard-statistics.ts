export interface DashboardSummary {
  readonly facturas: number;
  readonly total: number;
  readonly itbis: number;
}

export interface DailyStatistics {
  readonly periodo: string;
  readonly cantidad: number;
}

export interface DashboardStatistics {
  readonly resumen: DashboardSummary;
  readonly por_dia: readonly DailyStatistics[];
}
