import { randomUUID } from 'node:crypto';
import type { Clock, IdGenerator } from '../application/ports';

/** Clock backed by the computer's date (local time), as YYYY-MM-DD. */
export class SystemClock implements Clock {
  today(): string {
    return new Date().toLocaleDateString('sv-SE');
  }
}

/** Generates a random unique id for every new expense. */
export class UuidGenerator implements IdGenerator {
  next(): string {
    return randomUUID();
  }
}
