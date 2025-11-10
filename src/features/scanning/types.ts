export type Scan = {
  id: string;
  value: string;
  timestamp: number;
  duplicate: boolean;
};

export type ScanSessionStats = {
  totalDuplicates: number;
  hasScans: boolean;
};

