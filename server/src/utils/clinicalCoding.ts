export const VALID_SEVERITIES = ['Mild', 'Moderate', 'Severe', 'Critical'] as const;
export const VALID_MODALITIES = ['X-Ray', 'MRI', 'CT Scan', 'Ultrasound'] as const;

const ICD10_RE = /^[A-TV-Z][0-9][0-9AB](?:\.[0-9A-TV-Z]{1,4})?$/i;

export function isValidIcd10Code(code: string): boolean {
  if (!code || typeof code !== 'string') return false;
  return ICD10_RE.test(code.trim());
}

export function isValidSeverity(severity: string): boolean {
  return (VALID_SEVERITIES as readonly string[]).includes(severity);
}

export function isValidRadiologyModality(modality: string): boolean {
  return (VALID_MODALITIES as readonly string[]).includes(modality);
}
