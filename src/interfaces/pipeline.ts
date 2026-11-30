export interface PipelineLive {
  validatorRate: number | null;
  detectorRate: number | null;
  validatorLag: number | null;
  detectorLag: number | null;
  dlqOffsets: number | null;
  alertsPerMinute: number | null;
  alertsTotal: number;
}