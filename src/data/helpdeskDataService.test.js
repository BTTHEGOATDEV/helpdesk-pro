import assert from 'node:assert/strict';
import test from 'node:test';
import {
  HELPDESK_STORAGE_KEY,
  loadHelpdeskData,
  resetHelpdeskData,
} from './helpdeskDataService.js';
import { createSampleData } from './sampleData.js';
import { validateHelpdeskData } from './validateHelpdeskData.js';

function createMemoryStorage(initialValue = null) {
  let savedValue = initialValue;
  return {
    getItem(key) {
      return key === HELPDESK_STORAGE_KEY ? savedValue : null;
    },
    setItem(key, value) {
      if (key === HELPDESK_STORAGE_KEY) savedValue = value;
    },
    get savedValue() {
      return savedValue;
    },
  };
}

test('sample data has the required counts, references, and ticket numbers', () => {
  const data = createSampleData();
  const validation = validateHelpdeskData(data);

  assert.equal(validation.valid, true, validation.errors.join('\n'));
  assert.equal(data.tickets.length, 30);
  assert.equal(data.customers.length, 12);
  assert.equal(data.agents.length, 5);
  assert.equal(data.categories.length, 6);
  assert.deepEqual(
    data.tickets.map((ticket) => ticket.ticketNumber),
    Array.from({ length: 30 }, (_, index) =>
      `HD-2026-${String(index + 1).padStart(4, '0')}`,
    ),
  );
  assert.ok(data.tickets.every((ticket) => ticket.messages.length > 0));
});

test('first load seeds and persists sample data under the versioned key', () => {
  const storage = createMemoryStorage();
  const loaded = loadHelpdeskData(storage);

  assert.equal(loaded.status, 'ready');
  assert.equal(loaded.source, 'seeded');
  assert.equal(loaded.storageAvailable, true);
  assert.deepEqual(JSON.parse(storage.savedValue), loaded.data);
});

test('valid saved data is loaded without replacing it', () => {
  const savedData = createSampleData();
  savedData.tickets[0].subject = 'Edited saved sample subject';
  const storage = createMemoryStorage(JSON.stringify(savedData));

  const loaded = loadHelpdeskData(storage);

  assert.equal(loaded.source, 'saved');
  assert.equal(loaded.data.tickets[0].subject, 'Edited saved sample subject');
  assert.equal(JSON.parse(storage.savedValue).tickets[0].subject, 'Edited saved sample subject');
});

test('malformed JSON is reported and left untouched', () => {
  const storage = createMemoryStorage('{invalid json');

  const loaded = loadHelpdeskData(storage);

  assert.equal(loaded.status, 'invalid');
  assert.equal(loaded.data, null);
  assert.match(loaded.message, /left untouched/i);
  assert.equal(storage.savedValue, '{invalid json');
});

test('invalid references are rejected without overwriting saved data', () => {
  const invalidData = createSampleData();
  invalidData.tickets[0].customerId = 'customer-missing';
  const savedValue = JSON.stringify(invalidData);
  const storage = createMemoryStorage(savedValue);

  const loaded = loadHelpdeskData(storage);

  assert.equal(loaded.status, 'invalid');
  assert.equal(loaded.data, null);
  assert.equal(storage.savedValue, savedValue);
});

test('malformed record shapes are rejected without throwing', () => {
  const invalidData = createSampleData();
  invalidData.tickets[0] = null;
  invalidData.customers[0] = null;
  const storage = createMemoryStorage(JSON.stringify(invalidData));

  const loaded = loadHelpdeskData(storage);

  assert.equal(loaded.status, 'invalid');
  assert.equal(loaded.data, null);
});

test('unavailable storage provides usable in-memory samples and a warning', () => {
  const loaded = loadHelpdeskData(null);

  assert.equal(loaded.status, 'unavailable');
  assert.equal(loaded.storageAvailable, false);
  assert.equal(loaded.data.tickets.length, 30);
  assert.match(loaded.message, /will not persist/i);
});

test('storage read and write failures fall back to in-memory samples', () => {
  const unreadableStorage = {
    getItem() {
      throw new Error('Storage access denied');
    },
    setItem() {},
  };
  const unwritableStorage = {
    getItem() {
      return null;
    },
    setItem() {
      throw new Error('Storage quota exceeded');
    },
  };

  for (const storage of [unreadableStorage, unwritableStorage]) {
    const loaded = loadHelpdeskData(storage);
    assert.equal(loaded.status, 'unavailable');
    assert.equal(loaded.data.tickets.length, 30);
  }
});

test('reset replaces saved data with a fresh sample dataset', () => {
  const storage = createMemoryStorage('{old or malformed data');

  const reset = resetHelpdeskData(storage);

  assert.equal(reset.status, 'ready');
  assert.equal(reset.source, 'seeded');
  assert.equal(reset.data.tickets.length, 30);
  assert.deepEqual(JSON.parse(storage.savedValue), reset.data);
});
