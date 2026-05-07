import test from 'node:test';
import assert from 'node:assert/strict';
import { mapShipmentToUi, STATUS_CFG } from '../src/features/shipments/utils/shipmentMapper.js';

const shipment = {
  id: 42,
  trackingNumber: 'WLF-123',
  senderAddress: { fullName: 'Jan Kowalski', city: 'Warszawa' },
  receiverAddress: { fullName: 'Anna Nowak', city: 'Kraków' },
  size: 'L',
  status: 'DELIVERED',
  createdAt: '2026-04-03T10:00:00.000Z',
  deliveredAt: '2026-04-05T15:30:00.000Z',
};

test('maps shipment to UI model', () => {
  const result = mapShipmentToUi(shipment);

  assert.deepEqual(result, {
    id: 42,
    tracking: 'WLF-123',
    sender: 'Jan Kowalski',
    recipient: 'Anna Nowak',
    origin: 'Warszawa',
    destination: 'Kraków',
    weight: 6,
    size: 'L',
    status: 'delivered',
    created: '2026-04-03',
    eta: '2026-04-05',
    raw: { ...shipment, labelDownloadUrl: null },
  });
});

test('falls back to unknown status and defaults', () => {
  const result = mapShipmentToUi({ id: 1, trackingNumber: 'X', size: 'UNKNOWN' });

  assert.equal(result.status, 'unknown');
  assert.equal(result.weight, 0);
  assert.equal(result.sender, '-');
  assert.equal(result.recipient, '-');
  assert.equal(result.origin, '-');
  assert.equal(result.destination, '-');
});

test('status config exposes labels and classes', () => {
  assert.equal(STATUS_CFG.delivered.label, 'Dostarczona');
  assert.match(STATUS_CFG.cancelled.cls, /badge-cancelled/);
});
