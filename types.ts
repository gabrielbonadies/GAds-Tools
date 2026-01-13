export interface FileState {
  id: string; // Unique ID for React keys
  file: File;
  content: string | null;
}

export interface AuditData {
  clientName: string;
  additionalInfo: string;
  files: FileState[];
}

export interface GenerationState {
  isLoading: boolean;
  result: string | null;
  error: string | null;
}
