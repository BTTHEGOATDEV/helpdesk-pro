import { createSampleData } from './sampleData.js';
import { validateHelpdeskData } from './validateHelpdeskData.js';

export const HELPDESK_STORAGE_KEY = 'helpdesk-pro:v1';

const STORAGE_UNAVAILABLE_MESSAGE =
  'Browser storage is unavailable. Changes will not persist beyond this session.';

function getBrowserStorage() {
  try {
    if (typeof window === 'undefined') return null;
    return window.localStorage;
  } catch {
    return null;
  }
}

function result(data, status, storageAvailable, message = null, source = null) {
  return { data, status, storageAvailable, message, source };
}

function useMemoryData(data = createSampleData(), message = STORAGE_UNAVAILABLE_MESSAGE) {
  return result(data, 'unavailable', false, message, 'memory');
}

function isStorageLike(storage) {
  return (
    storage &&
    typeof storage.getItem === 'function' &&
    typeof storage.setItem === 'function'
  );
}

function defaultPhone(index) {
  return `+234 800 000 ${String(index + 1).padStart(4, '0')}`;
}

function migrateStoredData(data) {
  if (
    !data ||
    !Array.isArray(data.tickets) ||
    !Array.isArray(data.customers)
  ) {
    return data;
  }

  const preferences =
    data.preferences && typeof data.preferences === 'object'
      ? data.preferences
      : {};

  return {
    ...data,
    tickets: data.tickets.map((ticket) =>
      ticket && typeof ticket === 'object'
        ? {
            ...ticket,
            attachments: Array.isArray(ticket.attachments)
              ? ticket.attachments
              : [],
          }
        : ticket,
    ),
    customers: data.customers.map((customer, index) =>
      customer && typeof customer === 'object'
        ? {
            ...customer,
            phone: customer.phone || defaultPhone(index),
            status: customer.status || 'Active',
          }
        : customer,
    ),
    preferences: {
      ...preferences,
      demoRole: preferences.demoRole || 'Supervisor',
      currentAgentId:
        preferences.currentAgentId === undefined
          ? 'agent-001'
          : preferences.currentAgentId,
      reportRange: preferences.reportRange || '30d',
      nextTicketSequence:
        Number.isInteger(preferences.nextTicketSequence) &&
        preferences.nextTicketSequence > 0
          ? preferences.nextTicketSequence
          : Math.max(
              1,
              ...data.tickets.map((ticket) => {
                const match = /^HD-2026-(\d+)$/.exec(
                  ticket?.ticketNumber ?? '',
                );
                return match ? Number(match[1]) + 1 : 1;
              }),
            ),
      notifications: {
        emailUpdates: true,
        inAppUpdates: true,
        ...(preferences.notifications || {}),
      },
    },
  };
}

function serializeData(data) {
  return JSON.stringify(data);
}

export function persistHelpdeskData(data, storage = getBrowserStorage()) {
  if (!isStorageLike(storage)) return useMemoryData(data);

  const validation = validateHelpdeskData(data);
  if (!validation.valid) {
    return result(
      data,
      'invalid',
      true,
      'The change was not saved because the HelpDesk Pro data failed validation.',
      'invalid',
    );
  }

  try {
    storage.setItem(HELPDESK_STORAGE_KEY, serializeData(data));
    return result(data, 'ready', true, null, 'saved');
  } catch {
    return useMemoryData(
      data,
      'Browser storage could not save this change. It is available for this session only.',
    );
  }
}

function saveSampleData(storage) {
  const data = createSampleData();
  const saved = persistHelpdeskData(data, storage);
  return saved.status === 'ready'
    ? { ...saved, source: 'seeded' }
    : saved;
}

function invalidDataResult(message) {
  return result(null, 'invalid', true, message, 'invalid');
}

export function loadHelpdeskData(storage = getBrowserStorage()) {
  if (!isStorageLike(storage)) return useMemoryData();

  let savedValue;
  try {
    savedValue = storage.getItem(HELPDESK_STORAGE_KEY);
  } catch {
    return useMemoryData();
  }

  if (savedValue === null) return saveSampleData(storage);

  let parsedData;
  try {
    parsedData = JSON.parse(savedValue);
  } catch {
    return invalidDataResult(
      'Saved HelpDesk Pro data could not be read. It has been left untouched; restore sample data to replace it.',
    );
  }

  const migratedData = migrateStoredData(parsedData);
  const validation = validateHelpdeskData(migratedData);
  if (!validation.valid) {
    return invalidDataResult(
      'Saved HelpDesk Pro data is malformed or incompatible. It has been left untouched; restore sample data to replace it.',
    );
  }

  if (serializeData(migratedData) !== savedValue) {
    const migrated = persistHelpdeskData(migratedData, storage);
    return migrated.status === 'ready'
      ? { ...migrated, source: 'migrated' }
      : migrated;
  }

  return result(migratedData, 'ready', true, null, 'saved');
}

export function resetHelpdeskData(storage = getBrowserStorage()) {
  if (!isStorageLike(storage)) return useMemoryData();
  return saveSampleData(storage);
}
