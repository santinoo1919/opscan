import type { Scan } from "../types";

export const CSV_HEADER = "bundle_id,timestamp,duplicate";

export const buildCsv = (scans: Scan[]): string => {
  if (!scans.length) {
    return CSV_HEADER;
  }

  const rows = scans.map((scan) => {
    const needsQuotes = /[",\n]/.test(scan.value);
    const escapedValue = needsQuotes
      ? `"${scan.value.replace(/"/g, '""')}"`
      : scan.value;

    return `${escapedValue},${new Date(scan.timestamp).toISOString()},${
      scan.duplicate ? "yes" : "no"
    }`;
  });

  return [CSV_HEADER, ...rows].join("\n");
};

