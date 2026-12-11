import {
  createContext,
  useCallback,
  useContext,
  useMemo,
  useState,
} from 'react';
import {
  loadHelpdeskData,
  persistHelpdeskData,
  resetHelpdeskData,
} from '../data/helpdeskDataService.js';
import {
  addTicketMessage as addTicketMessageRecord,
  createTicketRecord,
  deleteTicketRecord,
  renameCategory as renameCategoryRecord,
  updateHelpdeskPreferences,
  updateTicketRecord,
} from '../data/ticketOperations.js';

const HelpdeskDataContext = createContext(null);

export function HelpdeskDataProvider({ children }) {
  const [loadState, setLoadState] = useState(() => loadHelpdeskData());

  const commitData = useCallback((nextData) => {
    const nextState = persistHelpdeskData(nextData);
    if (nextState.status !== 'invalid') setLoadState(nextState);
    return nextState;
  }, []);

  const restoreSampleData = useCallback(() => {
    const nextState = resetHelpdeskData();
    setLoadState(nextState);
    return nextState;
  }, []);

  const createTicket = useCallback(
    (input) => {
      if (!loadState.data) return { ok: false, error: 'Ticket data is unavailable.' };
      try {
        const { data, ticket } = createTicketRecord(loadState.data, input);
        const saved = commitData(data);
        return {
          ok: saved.status !== 'invalid',
          ticket,
          data: saved.data,
          message: saved.message,
          error: saved.status === 'invalid' ? saved.message : null,
        };
      } catch (error) {
        return { ok: false, error: error.message };
      }
    },
    [commitData, loadState.data],
  );

  const updateTicket = useCallback(
    (ticketId, updates) => {
      if (!loadState.data) return { ok: false, error: 'Ticket data is unavailable.' };
      try {
        const { data, ticket } = updateTicketRecord(
          loadState.data,
          ticketId,
          updates,
        );
        const saved = commitData(data);
        return {
          ok: saved.status !== 'invalid',
          ticket,
          data: saved.data,
          message: saved.message,
          error: saved.status === 'invalid' ? saved.message : null,
        };
      } catch (error) {
        return { ok: false, error: error.message };
      }
    },
    [commitData, loadState.data],
  );

  const addMessage = useCallback(
    (ticketId, messageInput) => {
      if (!loadState.data) return { ok: false, error: 'Ticket data is unavailable.' };
      try {
        const { data, ticket } = addTicketMessageRecord(
          loadState.data,
          ticketId,
          messageInput,
        );
        const saved = commitData(data);
        return {
          ok: saved.status !== 'invalid',
          ticket,
          data: saved.data,
          message: saved.message,
          error: saved.status === 'invalid' ? saved.message : null,
        };
      } catch (error) {
        return { ok: false, error: error.message };
      }
    },
    [commitData, loadState.data],
  );

  const deleteTicket = useCallback(
    (ticketId) => {
      if (!loadState.data) return { ok: false, error: 'Ticket data is unavailable.' };
      try {
        const { data, ticket } = deleteTicketRecord(loadState.data, ticketId);
        const saved = commitData(data);
        return {
          ok: saved.status !== 'invalid',
          ticket,
          data: saved.data,
          message: saved.message,
          error: saved.status === 'invalid' ? saved.message : null,
        };
      } catch (error) {
        return { ok: false, error: error.message };
      }
    },
    [commitData, loadState.data],
  );

  const updatePreferences = useCallback(
    (updates) => {
      if (!loadState.data) {
        return { ok: false, error: 'Workspace data is unavailable.' };
      }
      const saved = commitData(
        updateHelpdeskPreferences(loadState.data, updates),
      );
      return {
        ok: saved.status !== 'invalid',
        data: saved.data,
        message: saved.message,
        error: saved.status === 'invalid' ? saved.message : null,
      };
    },
    [commitData, loadState.data],
  );

  const renameCategory = useCallback(
    (categoryId, name) => {
      if (!loadState.data) {
        return { ok: false, error: 'Workspace data is unavailable.' };
      }
      try {
        const saved = commitData(
          renameCategoryRecord(loadState.data, categoryId, name),
        );
        return {
          ok: saved.status !== 'invalid',
          data: saved.data,
          message: saved.message,
          error: saved.status === 'invalid' ? saved.message : null,
        };
      } catch (error) {
        return { ok: false, error: error.message };
      }
    },
    [commitData, loadState.data],
  );

  const contextValue = useMemo(
    () => ({
      ...loadState,
      createTicket,
      updateTicket,
      addMessage,
      deleteTicket,
      updatePreferences,
      renameCategory,
      restoreSampleData,
    }),
    [
      loadState,
      createTicket,
      updateTicket,
      addMessage,
      deleteTicket,
      updatePreferences,
      renameCategory,
      restoreSampleData,
    ],
  );

  return (
    <HelpdeskDataContext.Provider value={contextValue}>
      {children}
    </HelpdeskDataContext.Provider>
  );
}

export function useHelpdeskData() {
  const context = useContext(HelpdeskDataContext);
  if (!context) {
    throw new Error(
      'useHelpdeskData must be used within a HelpdeskDataProvider.',
    );
  }
  return context;
}
