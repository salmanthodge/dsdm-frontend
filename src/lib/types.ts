export type Role = 'USER' | 'ADMIN';
export type DocumentStatus = 'UPLOADED' | 'IN_PROGRESS' | 'SIGNED' | 'ARCHIVED';
export type SignatureType = 'DRAWN' | 'TYPED' | 'UPLOADED';

export interface User {
  id: string;
  name: string;
  email: string;
  role: Role;
}

export interface DocumentItem {
  id: string;
  title: string;
  originalFilename: string;
  sizeBytes: number;
  status: DocumentStatus;
  originalHash: string;
  signedHash?: string | null;
  createdAt: string;
  updatedAt: string;
  completedAt?: string | null;
  verification?: { verificationId: string } | null;
  _count?: { placements: number };
}

export interface SavedSignature {
  id: string;
  name: string;
  type: SignatureType;
  dataUrl: string;
  createdAt: string;
}

export interface Placement {
  page: number;
  x: number;
  y: number;
  width: number;
  height: number;
  imageDataUrl: string;
  signatureId?: string;
}

export interface VerificationResult {
  valid: boolean;
  reason: string;
  verificationId?: string;
  document?: { title: string; originalFilename: string };
  signer?: { name: string; email: string };
  signedAt?: string;
  documentHash?: string;
  uploadedHash?: string;
  message: string;
}
