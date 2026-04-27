import test from "node:test";
import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
import path from "node:path";

const SRC_ROOT = path.resolve(process.cwd(), "src");

function readSrc(relativePath) {
  return readFileSync(path.join(SRC_ROOT, relativePath), "utf8");
}

test("frontend uses expected auth endpoints", () => {
  const content = readSrc("features/auth/hooks/useAuth.js");

  assert.match(content, /apiRequest\("\/auth\/login",\s*\{\s*method:\s*"POST"/);
  assert.match(content, /apiRequest\("\/auth\/register",\s*\{\s*method:\s*"POST"/);
  assert.match(content, /apiRequest\("\/auth\/refresh",\s*\{\s*method:\s*"POST"/);
  assert.match(content, /authorizedRequest\("\/auth\/logout",\s*\{\s*method:\s*"POST"/);
  assert.match(content, /authorizedRequest\("\/auth\/change-password",\s*\{\s*method:\s*"POST"/);
});

test("frontend uses expected shipments and tracking endpoints", () => {
  const shipmentsHook = readSrc("features/shipments/hooks/useShipments.js");
  const trackingView = readSrc("features/shipments/components/TrackingView.jsx");

  assert.match(shipmentsHook, /authorizedRequest\("\/shipments"\)/);
  assert.match(shipmentsHook, /authorizedRequest\("\/shipments",\s*\{\s*method:\s*"POST"/);
  assert.match(shipmentsHook, /authorizedRequest\(`\/shipments\/\$\{tracking\}`,\s*\{\s*method:\s*"DELETE"/);

  assert.match(trackingView, /request\(`\/shipments\/\$\{query\.trim\(\)\}`\)/);
  assert.match(trackingView, /request\(`\/shipments\/\$\{result\.tracking\}\/label`/);
  assert.match(trackingView, /request\(`\/tracking\/\$\{query\.trim\(\)\}\/history`\)/);
  assert.match(trackingView, /request\(`\/routing\/shipments\/\$\{shipment\.id\}\/route`\)/);
});

test("frontend uses expected users and operations endpoints", () => {
  const usersHook = readSrc("features/users/hooks/useUsers.js");
  const operationsHook = readSrc("features/operations/hooks/useOperations.js");

  assert.match(usersHook, /authorizedRequest\("\/users"\)/);
  assert.match(usersHook, /authorizedRequest\("\/users",\s*\{\s*method:\s*"POST"/);
  assert.match(usersHook, /authorizedRequest\(`\/users\/\$\{id\}`,\s*\{\s*method:\s*"PUT"/);
  assert.match(usersHook, /authorizedRequest\(`\/users\/\$\{id\}`,\s*\{\s*method:\s*"DELETE"/);
  assert.match(usersHook, /authorizedRequest\(`\/users\/\$\{id\}`\)/);

  assert.match(operationsHook, /authorizedRequest\("\/operations\/my-tasks"\)/);
  assert.match(operationsHook, /authorizedRequest\("\/operations\/unassigned-tasks"\)/);
  assert.match(operationsHook, /authorizedRequest\("\/operations\/scan",\s*\{\s*method:\s*"POST"/);
  assert.match(operationsHook, /authorizedRequest\("\/operations\/couriers",\s*\{\s*method:\s*"POST"/);
  assert.match(operationsHook, /authorizedRequest\(`\/operations\/couriers\/\$\{courierId\}`\)/);
});

test("api client applies versioned API prefix", async () => {
  const constants = await import("../src/utils/constants.js");
  const apiClient = readSrc("services/apiClient.js");

  assert.equal(constants.API_PREFIX, "/api/v1");
  assert.match(apiClient, /fetch\(`\$\{API_PREFIX\}\$\{path\}`/);
});
