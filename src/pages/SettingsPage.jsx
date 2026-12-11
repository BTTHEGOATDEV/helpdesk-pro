import { useState } from 'react';
import {
  BellRing,
  Database,
  RotateCcw,
  Save,
  ShieldCheck,
  Tag,
  UserRoundCog,
} from 'lucide-react';
import PageHeader from '../components/common/PageHeader.jsx';
import { useHelpdeskData } from '../context/HelpdeskDataProvider.jsx';
import { useToast } from '../context/ToastProvider.jsx';
import { demoPersonas } from '../data/navigation.js';

const cardClass =
  'rounded-2xl border border-warm-200 bg-white p-5 shadow-sm shadow-ink-950/[0.025] sm:p-6';
const selectClass =
  'h-10 w-full rounded-xl border border-warm-200 bg-white px-3 text-sm text-ink-700 outline-none focus:border-teal-700 focus:ring-2 focus:ring-teal-700/15';

export default function SettingsPage() {
  const { data, updatePreferences, renameCategory, restoreSampleData } =
    useHelpdeskData();
  const notify = useToast();
  const [categoryDrafts, setCategoryDrafts] = useState({});

  if (!data) {
    return (
      <p className="p-8 text-sm text-rose-800">
        Workspace settings are unavailable. Check the data notice above.
      </p>
    );
  }

  const isSupervisor = data.preferences.demoRole === 'Supervisor';
  const isReadOnly = data.preferences.demoRole === 'Read-only Manager';

  const savePreference = (updates, successMessage) => {
    const result = updatePreferences(updates);
    if (!result.ok) {
      notify(result.error ?? 'Preference could not be saved.', 'error');
    } else {
      notify(
        result.message
          ? 'Preference changed for this session only.'
          : successMessage,
        result.message ? 'warning' : 'success',
      );
    }
  };

  const saveCategory = (category) => {
    const nextName = categoryDrafts[category.id] ?? category.name;
    const result = renameCategory(category.id, nextName);
    if (result.ok) {
      setCategoryDrafts((current) => {
        const next = { ...current };
        delete next[category.id];
        return next;
      });
      notify(
        result.message
          ? 'Category updated for this session only.'
          : 'Category name updated.',
        result.message ? 'warning' : 'success',
      );
    } else {
      notify(result.error ?? 'Category name could not be updated.', 'error');
    }
  };

  const handleReset = () => {
    if (
      !window.confirm(
        'Restore the original 30 sample tickets, customers, agents and categories? This replaces saved demo changes in this browser.',
      )
    ) {
      return;
    }
    const result = restoreSampleData();
    if (result.status === 'invalid') {
      notify(result.message ?? 'Sample data could not be restored.', 'error');
    } else {
      setCategoryDrafts({});
      notify('Sample HelpDesk Pro data restored.', 'success');
    }
  };

  return (
    <div className="mx-auto w-full max-w-[1300px] px-4 pb-12 pt-7 sm:px-6 sm:pt-9 lg:px-8">
      <PageHeader
        eyebrow="Workspace controls"
        title="Settings"
        description="Manage the demo workspace experience, support categories and local sample data."
      />

      <div className="grid items-start gap-5 xl:grid-cols-2">
        <section className={cardClass}>
          <div className="flex items-start gap-3">
            <span className="flex size-10 shrink-0 items-center justify-center rounded-xl bg-teal-50 text-teal-900">
              <UserRoundCog aria-hidden="true" size={19} />
            </span>
            <div>
              <h2 className="text-base font-semibold text-ink-950">Demo workspace</h2>
              <p className="mt-1 text-sm leading-5 text-ink-500">
                Choose which interface permissions to preview. This is not authentication.
              </p>
            </div>
          </div>
          <div className="mt-5 grid gap-4 sm:grid-cols-2">
            <label>
              <span className="mb-1.5 block text-xs font-medium text-ink-600">
                Demo persona
              </span>
              <select
                aria-label="Settings demo persona"
                value={data.preferences.demoRole}
                onChange={(event) =>
                  savePreference(
                    { demoRole: event.target.value },
                    'Demo persona updated.',
                  )
                }
                className={selectClass}
              >
                {demoPersonas.map((persona) => (
                  <option key={persona} value={persona}>{persona}</option>
                ))}
              </select>
            </label>
            <label>
              <span className="mb-1.5 block text-xs font-medium text-ink-600">
                Acting support agent
              </span>
              <select
                aria-label="Acting support agent"
                value={data.preferences.currentAgentId ?? ''}
                disabled={isReadOnly}
                onChange={(event) =>
                  savePreference(
                    { currentAgentId: event.target.value },
                    'Acting support agent updated.',
                  )
                }
                className={`${selectClass} disabled:cursor-not-allowed disabled:bg-warm-100 disabled:text-ink-400`}
              >
                {data.agents.map((agent) => (
                  <option key={agent.id} value={agent.id}>{agent.name}</option>
                ))}
              </select>
            </label>
          </div>
          <div className="mt-4 flex gap-2 rounded-xl border border-teal-100 bg-teal-50/60 p-3">
            <ShieldCheck aria-hidden="true" size={16} className="mt-0.5 shrink-0 text-teal-800" />
            <p className="text-xs leading-5 text-teal-950">
              Persona selection changes the demo interface only. There are no user accounts,
              secure permissions or real authentication.
            </p>
          </div>
        </section>

        <section className={cardClass}>
          <div className="flex items-start gap-3">
            <span className="flex size-10 shrink-0 items-center justify-center rounded-xl bg-amber-50 text-amber-900">
              <BellRing aria-hidden="true" size={18} />
            </span>
            <div>
              <h2 className="text-base font-semibold text-ink-950">Notifications</h2>
              <p className="mt-1 text-sm leading-5 text-ink-500">
                Preview notification preferences. Nothing is sent outside this browser.
              </p>
            </div>
          </div>
          <div className="mt-5 divide-y divide-warm-100">
            {[
              {
                key: 'emailUpdates',
                label: 'Email update preferences',
                description: 'Simulated updates when a ticket receives a reply.',
              },
              {
                key: 'inAppUpdates',
                label: 'In-app activity updates',
                description: 'Show demo activity and workspace status notices.',
              },
            ].map((item) => (
              <label
                key={item.key}
                className="flex items-center justify-between gap-4 py-4 first:pt-0 last:pb-0"
              >
                <span>
                  <span className="block text-sm font-medium text-ink-800">{item.label}</span>
                  <span className="mt-1 block text-xs leading-5 text-ink-500">{item.description}</span>
                </span>
                <input
                  type="checkbox"
                  aria-label={item.label}
                  checked={data.preferences.notifications[item.key]}
                  disabled={isReadOnly}
                  onChange={(event) =>
                    savePreference(
                      {
                        notifications: {
                          [item.key]: event.target.checked,
                        },
                      },
                      'Notification preference updated.',
                    )
                  }
                  className="size-4 shrink-0 rounded border-warm-300 accent-teal-800 focus-visible:ring-2 focus-visible:ring-teal-700/30 disabled:cursor-not-allowed"
                />
              </label>
            ))}
          </div>
        </section>

        <section className={`${cardClass} xl:col-span-2`}>
          <div className="flex items-start gap-3">
            <span className="flex size-10 shrink-0 items-center justify-center rounded-xl bg-violet-50 text-violet-900">
              <Tag aria-hidden="true" size={18} />
            </span>
            <div>
              <h2 className="text-base font-semibold text-ink-950">Ticket categories</h2>
              <p className="mt-1 text-sm leading-5 text-ink-500">
                Keep ticket classification names useful for your support operation.
              </p>
            </div>
          </div>
          <div className="mt-5 grid gap-3 sm:grid-cols-2 lg:grid-cols-3">
            {data.categories.map((category) => {
              const draft = categoryDrafts[category.id] ?? category.name;
              const changed = draft.trim() !== category.name;
              return (
                <div
                  key={category.id}
                  className="flex min-w-0 items-center gap-2 rounded-xl border border-warm-200 p-3"
                >
                  <input
                    aria-label={`${category.name} category name`}
                    value={draft}
                    disabled={!isSupervisor}
                    maxLength={50}
                    onChange={(event) =>
                      setCategoryDrafts((current) => ({
                        ...current,
                        [category.id]: event.target.value,
                      }))
                    }
                    className="h-10 min-w-0 flex-1 rounded-lg border border-warm-200 px-3 text-sm text-ink-800 outline-none focus:border-teal-700 focus:ring-2 focus:ring-teal-700/15 disabled:border-transparent disabled:bg-transparent disabled:px-0 disabled:font-medium disabled:text-ink-700"
                  />
                  {isSupervisor && (
                    <button
                      type="button"
                      onClick={() => saveCategory(category)}
                      disabled={!changed || !draft.trim()}
                      aria-label={`Save ${category.name} category`}
                      className="flex size-9 shrink-0 items-center justify-center rounded-lg border border-warm-200 text-ink-600 outline-none transition hover:bg-teal-50 hover:text-teal-900 focus-visible:ring-2 focus-visible:ring-teal-700/30 disabled:cursor-not-allowed disabled:opacity-40"
                    >
                      <Save aria-hidden="true" size={15} />
                    </button>
                  )}
                </div>
              );
            })}
          </div>
          {!isSupervisor && (
            <p className="mt-3 text-xs text-ink-500">
              Switch to Supervisor to rename ticket categories.
            </p>
          )}
        </section>

        <section className={`${cardClass} border-rose-200 xl:col-span-2`}>
          <div className="flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
            <div className="flex items-start gap-3">
              <span className="flex size-10 shrink-0 items-center justify-center rounded-xl bg-rose-50 text-rose-800">
                <Database aria-hidden="true" size={18} />
              </span>
              <div>
                <h2 className="text-base font-semibold text-ink-950">Demo data</h2>
                <p className="mt-1 max-w-2xl text-sm leading-5 text-ink-500">
                  Data is stored in this browser under a versioned LocalStorage key. Restore the
                  original fictional records to discard local demo changes.
                </p>
              </div>
            </div>
            {isSupervisor && (
              <button
                type="button"
                onClick={handleReset}
                className="inline-flex h-10 shrink-0 items-center justify-center gap-2 rounded-xl border border-rose-200 bg-white px-4 text-sm font-semibold text-rose-800 outline-none transition hover:bg-rose-50 focus-visible:ring-2 focus-visible:ring-rose-700/30 disabled:opacity-50"
              >
                <RotateCcw aria-hidden="true" size={15} />
                Restore sample data
              </button>
            )}
          </div>
          <p className="mt-4 border-t border-warm-100 pt-4 text-xs leading-5 text-ink-500">
            LocalStorage is suitable for demonstration records only. Do not enter real customer
            data, passwords or sensitive information. Browser storage can be cleared at any time.
          </p>
        </section>
      </div>
    </div>
  );
}
