import { clsx, type ClassValue } from "clsx"
import { twMerge } from "tailwind-merge"

export function cn(...inputs: ClassValue[]) {
  return twMerge(clsx(inputs))
}

export function sanitizeInput(input: string, maxLength: number = 1000): string {
  if (typeof input !== 'string') return '';
  return input
    .trim()
    .replace(/[<>]/g, '') // Basic tag stripping
    .replace(/javascript:/gi, '') // Block JS links
    .replace(/on\w+=/gi, '') // Block event handlers
    .slice(0, maxLength);
}

export function validateFile(file: File, options: { maxSizeMB?: number, allowedTypes?: string[] } = {}) {
  const { maxSizeMB = 5, allowedTypes = ['image/jpeg', 'image/png', 'image/webp', 'application/pdf'] } = options;
  
  if (file.size > maxSizeMB * 1024 * 1024) {
    return { valid: false, error: `File size exceeds ${maxSizeMB}MB limit` };
  }
  
  if (!allowedTypes.includes(file.type)) {
    return { valid: false, error: 'File type not authorized' };
  }
  
  return { valid: true };
}
