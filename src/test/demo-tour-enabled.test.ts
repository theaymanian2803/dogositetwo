// @vitest-environment node
import { afterEach, describe, expect, it, vi } from "vitest";
import type { Client } from "@libsql/client";

import { demoTourEnabled, setSetting } from "@/server/settings";
import { createDb, ensureDatabase } from "@/server/db";

const clients: Client[] = [];
const makeDb = async () => {
  const client = createDb(":memory:");
  clients.push(client);
  await ensureDatabase(client, { seed: false });
  return client;
};

afterEach(() => {
  vi.unstubAllEnvs();
  for (const client of clients.splice(0)) client.close();
});

describe("demoTourEnabled", () => {
  it("is enabled by default and follows the saved store setting", async () => {
    const db = await makeDb();

    await expect(demoTourEnabled(db)).resolves.toBe(true);
    await setSetting(db, "store_demo", { enabled: false });
    await expect(demoTourEnabled(db)).resolves.toBe(false);
  });

  it("can be disabled for the deployment with DEMO_TOUR=0", async () => {
    const db = await makeDb();
    vi.stubEnv("DEMO_TOUR", "0");

    await expect(demoTourEnabled(db)).resolves.toBe(false);
  });
});
