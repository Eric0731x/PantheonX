import { v4 as uuidv4 } from 'uuid';

/** Generate a 32-char ID (UUID without dashes) */
export function genId(): string {
  return uuidv4().replace(/-/g, '');
}
