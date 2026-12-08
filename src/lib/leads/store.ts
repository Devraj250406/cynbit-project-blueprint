import "server-only";
import { MemoryLeadStore } from "./memory-store";
import { PostgresLeadStore } from "./postgres-store";
import type { LeadStore } from "./types";

// Cache on globalThis so dev hot-reloads and warm serverless invocations
// reuse one connection pool / one in-memory map.
const globalForStore = globalThis as unknown as { __leadStore?: LeadStore };

export function getLeadStore(): LeadStore {
  if (!globalForStore.__leadStore) {
    const url = process.env.DATABASE_URL;
    globalForStore.__leadStore = url ? new PostgresLeadStore(url) : new MemoryLeadStore();
  }
  return globalForStore.__leadStore;
}
