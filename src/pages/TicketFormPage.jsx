import { Navigate, useNavigate, useParams } from 'react-router-dom';
import { useHelpdeskData } from '../context/HelpdeskDataProvider.jsx';
import { useToast } from '../context/ToastProvider.jsx';
import PageHeader from '../components/common/PageHeader.jsx';
import TicketForm from '../components/tickets/TicketForm.jsx';

export default function TicketFormPage({ mode }) {
  const { ticketId } = useParams();
  const navigate = useNavigate();
  const notify = useToast();
  const {
    data,
    createTicket,
    updateTicket,
  } = useHelpdeskData();
  const isEditing = mode === 'edit';
  const ticket = isEditing
    ? data?.tickets.find((item) => item.id === ticketId)
    : null;

  if (!data) {
    return (
      <div className="mx-auto max-w-3xl px-4 py-12 text-sm text-rose-800">
        Ticket data is unavailable. Check the data notice above.
      </div>
    );
  }
  if (data.preferences.demoRole === 'Read-only Manager') {
    return <Navigate to="/tickets" replace />;
  }
  if (isEditing && data.preferences.demoRole !== 'Supervisor') {
    return <Navigate to={`/tickets/${ticketId}`} replace />;
  }
  if (isEditing && !ticket) return <Navigate to="/tickets" replace />;

  const handleSubmit = (values) => {
    const result = isEditing
      ? updateTicket(ticket.id, values)
      : createTicket(values);

    if (!result.ok) {
      notify(result.error, 'error');
      return result;
    }

    notify(
      result.message
        ? 'Saved for this session only because browser storage is unavailable.'
        : isEditing
          ? 'Ticket changes saved.'
          : `Ticket ${result.ticket.ticketNumber} created.`,
      result.message ? 'warning' : 'success',
    );
    navigate(`/tickets/${result.ticket.id}`);
    return result;
  };

  return (
    <div className="mx-auto w-full max-w-5xl px-4 pb-12 pt-7 sm:px-6 sm:pt-9 lg:px-8">
      <PageHeader
        eyebrow={isEditing ? ticket.ticketNumber : 'Support inbox'}
        title={isEditing ? 'Edit ticket' : 'Create a ticket'}
        description={
          isEditing
            ? 'Update the request details while keeping its reference and conversation history intact.'
            : 'Capture the customer’s issue and give the team the context they need to respond.'
        }
      />
      <TicketForm
        key={ticket?.id ?? 'new'}
        ticket={ticket}
        customers={data.customers}
        agents={data.agents}
        categories={data.categories}
        onSubmit={handleSubmit}
        onCancel={() =>
          navigate(isEditing ? `/tickets/${ticket.id}` : '/tickets')
        }
        submitLabel={isEditing ? 'Save changes' : 'Create ticket'}
      />
    </div>
  );
}
