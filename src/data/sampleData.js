export const TICKET_STATUSES = [
  'New',
  'In Progress',
  'Waiting on Customer',
  'Resolved',
  'Closed',
];

export const TICKET_PRIORITIES = ['Low', 'Normal', 'High', 'Urgent'];

export const TICKET_CHANNELS = ['Email', 'Web', 'Phone', 'WhatsApp'];

const CUSTOMERS = [
  {
    id: 'customer-001',
    name: 'Ayo Balogun',
    email: 'ayo@astergrain.example',
    company: 'Aster & Grain Foods',
    location: 'Lagos',
    phone: '+234 800 000 0101',
    status: 'Active',
  },
  {
    id: 'customer-002',
    name: 'Zainab Musa',
    email: 'zainab@northstar-market.example',
    company: 'Northstar Market',
    location: 'Kano',
    phone: '+234 800 000 0102',
    status: 'Active',
  },
  {
    id: 'customer-003',
    name: 'Emeka Nwosu',
    email: 'emeka@copperline.example',
    company: 'Copperline Office Supply',
    location: 'Enugu',
    phone: '+234 800 000 0103',
    status: 'At Risk',
  },
  {
    id: 'customer-004',
    name: 'Tomi Adeyemi',
    email: 'tomi@brightpath.example',
    company: 'BrightPath Learning',
    location: 'Abuja',
    phone: '+234 800 000 0104',
    status: 'Active',
  },
  {
    id: 'customer-005',
    name: 'Hauwa Ibrahim',
    email: 'hauwa@riverbend.example',
    company: 'Riverbend Pharmacy',
    location: 'Kaduna',
    phone: '+234 800 000 0105',
    status: 'Active',
  },
  {
    id: 'customer-006',
    name: 'Chinedu Okeke',
    email: 'chinedu@harbourandhome.example',
    company: 'Harbour & Home',
    location: 'Port Harcourt',
    phone: '+234 800 000 0106',
    status: 'Active',
  },
  {
    id: 'customer-007',
    name: 'Bisi Akinola',
    email: 'bisi@cedarworks.example',
    company: 'CedarWorks Studio',
    location: 'Ibadan',
    phone: '+234 800 000 0107',
    status: 'At Risk',
  },
  {
    id: 'customer-008',
    name: 'Musa Abdullahi',
    email: 'musa@fieldstone.example',
    company: 'Fieldstone Agro',
    location: 'Ilorin',
    phone: '+234 800 000 0108',
    status: 'Active',
  },
  {
    id: 'customer-009',
    name: 'Nneka Eze',
    email: 'nneka@daybreak-logistics.example',
    company: 'Daybreak Logistics',
    location: 'Lagos',
    phone: '+234 800 000 0109',
    status: 'Active',
  },
  {
    id: 'customer-010',
    name: 'Faruq Bello',
    email: 'faruq@mapleline.example',
    company: 'Mapleline Services',
    location: 'Abeokuta',
    phone: '+234 800 000 0110',
    status: 'Inactive',
  },
  {
    id: 'customer-011',
    name: 'Ifeoma Umeh',
    email: 'ifeoma@willowandloom.example',
    company: 'Willow & Loom',
    location: 'Benin City',
    phone: '+234 800 000 0111',
    status: 'Active',
  },
  {
    id: 'customer-012',
    name: 'Sadiq Garba',
    email: 'sadiq@clearwater.example',
    company: 'Clearwater Equipment',
    location: 'Jos',
    phone: '+234 800 000 0112',
    status: 'Active',
  },
];

const AGENTS = [
  {
    id: 'agent-001',
    name: 'Chika Nwosu',
    email: 'chika@helpdeskpro.example',
    role: 'Customer Support',
    initials: 'CN',
  },
  {
    id: 'agent-002',
    name: 'Tunde Adebayo',
    email: 'tunde@helpdeskpro.example',
    role: 'Billing Support',
    initials: 'TA',
  },
  {
    id: 'agent-003',
    name: 'Mariam Yusuf',
    email: 'mariam@helpdeskpro.example',
    role: 'Technical Support',
    initials: 'MY',
  },
  {
    id: 'agent-004',
    name: 'Kelechi Okafor',
    email: 'kelechi@helpdeskpro.example',
    role: 'Customer Support',
    initials: 'KO',
  },
  {
    id: 'agent-005',
    name: 'Seyi Adekunle',
    email: 'seyi@helpdeskpro.example',
    role: 'Team Lead',
    initials: 'SA',
  },
];

const CATEGORIES = [
  {
    id: 'category-billing',
    name: 'Billing & Payments',
  },
  {
    id: 'category-access',
    name: 'Account Access',
  },
  {
    id: 'category-technical',
    name: 'Technical Issue',
  },
  {
    id: 'category-orders',
    name: 'Orders & Delivery',
  },
  {
    id: 'category-product',
    name: 'Product Guidance',
  },
  {
    id: 'category-general',
    name: 'General Enquiry',
  },
];

const TICKET_SEEDS = [
  {
    customerId: 'customer-001',
    subject: 'Transfer completed but order still shows unpaid',
    description:
      'A bank transfer was completed for a wholesale order, but the order page still shows an outstanding balance.',
    status: 'In Progress',
    priority: 'Urgent',
    categoryId: 'category-billing',
    assigneeId: 'agent-002',
    channel: 'WhatsApp',
    tags: ['payment', 'order-check'],
    createdHoursAgo: 3,
    updatedHoursAgo: 0.5,
    openingMessage:
      'We completed the transfer this morning. Could you help confirm it against order AG-4821?',
    agentReply:
      'I have matched the transfer reference and am checking the order ledger before confirming the balance.',
  },
  {
    customerId: 'customer-002',
    subject: 'Unable to invite a new store supervisor',
    description:
      'The team invitation form returns an unclear message after entering a new supervisor email address.',
    status: 'Waiting on Customer',
    priority: 'High',
    categoryId: 'category-access',
    assigneeId: 'agent-003',
    channel: 'Email',
    tags: ['team-access', 'invitation'],
    createdHoursAgo: 9,
    updatedHoursAgo: 2,
    openingMessage:
      'I am adding a supervisor to our Kano branch, but the invitation does not seem to go through.',
    agentReply:
      'Please share the exact message shown after you submit the invitation so I can narrow down the cause.',
  },
  {
    customerId: 'customer-003',
    subject: 'Product list takes a long time to load',
    description:
      'The product list is noticeably slower than usual when staff open it from the office connection.',
    status: 'New',
    priority: 'Normal',
    categoryId: 'category-technical',
    assigneeId: null,
    channel: 'Web',
    tags: ['performance'],
    createdHoursAgo: 0.4,
    updatedHoursAgo: 0.4,
    openingMessage:
      'The product page has been taking a while to open for our team this afternoon.',
  },
  {
    customerId: 'customer-004',
    subject: 'Delivery marked complete before it arrived',
    description:
      'A school supply order was marked delivered in the portal, though the receiving office had not received it.',
    status: 'Resolved',
    priority: 'High',
    categoryId: 'category-orders',
    assigneeId: 'agent-004',
    channel: 'Phone',
    tags: ['delivery-status', 'order'],
    createdHoursAgo: 31,
    updatedHoursAgo: 4,
    openingMessage:
      'The portal says the cartons arrived, but our receiving desk has not signed for them.',
    agentReply:
      'We checked the handover record with the dispatch team and corrected the delivery status for your order.',
  },
  {
    customerId: 'customer-005',
    subject: 'Need help updating the branch contact details',
    description:
      'The pharmacy has moved its customer service desk and wants to update the contact details on the account.',
    status: 'In Progress',
    priority: 'Normal',
    categoryId: 'category-product',
    assigneeId: 'agent-001',
    channel: 'Email',
    tags: ['profile', 'branch'],
    createdHoursAgo: 7,
    updatedHoursAgo: 1,
    openingMessage:
      'Our Kaduna branch now has a new service desk number. Where should we update it?',
    agentReply:
      'I can guide you through the profile settings. I am checking which contact field is shown on your customer page.',
  },
  {
    customerId: 'customer-006',
    subject: 'Request for a copy of last month’s statement',
    description:
      'The customer needs a copy of the previous month’s account statement for internal reconciliation.',
    status: 'Waiting on Customer',
    priority: 'Normal',
    categoryId: 'category-general',
    assigneeId: 'agent-004',
    channel: 'WhatsApp',
    tags: ['statement', 'account'],
    createdHoursAgo: 16,
    updatedHoursAgo: 3,
    openingMessage:
      'Could you send a statement for November? Our accounts team is reconciling the branch records.',
    agentReply:
      'I can help locate the right statement. Please confirm whether you need the Harbour & Home main account or a branch account.',
  },
  {
    customerId: 'customer-007',
    subject: 'Duplicate charge shown on card receipt',
    description:
      'A card receipt appears to show two charges for the same workshop materials order.',
    status: 'New',
    priority: 'High',
    categoryId: 'category-billing',
    assigneeId: null,
    channel: 'Phone',
    tags: ['card-payment', 'review'],
    createdHoursAgo: 0.7,
    updatedHoursAgo: 0.7,
    openingMessage:
      'Our receipt has two entries for the same order. Can someone check whether both were charged?',
  },
  {
    customerId: 'customer-008',
    subject: 'How to export a seasonal stock summary',
    description:
      'The customer needed help locating the stock summary export for a seasonal review.',
    status: 'Resolved',
    priority: 'Normal',
    categoryId: 'category-product',
    assigneeId: 'agent-003',
    channel: 'Web',
    tags: ['how-to', 'export'],
    createdHoursAgo: 44,
    updatedHoursAgo: 10,
    openingMessage:
      'We are preparing for the next planting season. How can we export a stock summary?',
    agentReply:
      'I shared the steps to download the stock summary and confirmed the selected date range with the team.',
  },
  {
    customerId: 'customer-009',
    subject: 'Account access request for a new operations lead',
    description:
      'A new operations lead needs access to review dispatch records for the Lagos office.',
    status: 'In Progress',
    priority: 'Urgent',
    categoryId: 'category-access',
    assigneeId: 'agent-003',
    channel: 'WhatsApp',
    tags: ['access', 'operations'],
    createdHoursAgo: 4,
    updatedHoursAgo: 0.3,
    openingMessage:
      'Our new operations lead needs to review today’s dispatch records. What information is needed to set up access?',
    agentReply:
      'I am checking the account setup steps and will follow up with the information needed for the request.',
    internalNote:
      'Confirm the requested access scope with the account contact before advising on setup.',
  },
  {
    customerId: 'customer-010',
    subject: 'Courier collection window for service equipment',
    description:
      'The customer wanted to confirm the collection window for equipment booked for inspection.',
    status: 'Closed',
    priority: 'Normal',
    categoryId: 'category-orders',
    assigneeId: 'agent-004',
    channel: 'Email',
    tags: ['collection', 'service'],
    createdHoursAgo: 82,
    updatedHoursAgo: 30,
    openingMessage:
      'Please confirm the collection window for the equipment we booked for inspection.',
    agentReply:
      'The collection window was confirmed with the service desk and shared with your team.',
  },
  {
    customerId: 'customer-011',
    subject: 'Where can I find the service request form?',
    description:
      'A customer asked where to find the service request form for a new furniture installation.',
    status: 'In Progress',
    priority: 'Low',
    categoryId: 'category-general',
    assigneeId: 'agent-001',
    channel: 'Web',
    tags: ['service-request'],
    createdHoursAgo: 14,
    updatedHoursAgo: 4,
    openingMessage:
      'I need to arrange an installation for one of our new showroom displays. Where is the form?',
    agentReply:
      'I am checking the correct form for showroom installations and will send the relevant steps.',
  },
  {
    customerId: 'customer-012',
    subject: 'Invoice total differs from the accepted quotation',
    description:
      'The invoice total differs from the quotation the customer approved for a pump equipment order.',
    status: 'Waiting on Customer',
    priority: 'High',
    categoryId: 'category-billing',
    assigneeId: 'agent-002',
    channel: 'WhatsApp',
    tags: ['invoice', 'quotation'],
    createdHoursAgo: 21,
    updatedHoursAgo: 5,
    openingMessage:
      'The invoice is higher than the quotation we accepted. Please help us understand the difference.',
    agentReply:
      'Please share the quotation reference so I can compare the approved items with the invoice.',
  },
  {
    customerId: 'customer-001',
    subject: 'Order confirmation email did not arrive',
    description:
      'The customer placed an order but cannot find the confirmation in the inbox or spam folder.',
    status: 'In Progress',
    priority: 'High',
    categoryId: 'category-technical',
    assigneeId: 'agent-003',
    channel: 'Email',
    tags: ['notifications', 'order'],
    createdHoursAgo: 11,
    updatedHoursAgo: 2,
    openingMessage:
      'We placed an order earlier but have not received its confirmation email.',
    agentReply:
      'I am checking the notification record and will confirm the order details with you.',
  },
  {
    customerId: 'customer-002',
    subject: 'Can an order be split across two Kano branches?',
    description:
      'The customer asked whether a single order can be allocated to two separate branch deliveries.',
    status: 'New',
    priority: 'Normal',
    categoryId: 'category-orders',
    assigneeId: null,
    channel: 'Web',
    tags: ['branch-delivery', 'order'],
    createdHoursAgo: 1.2,
    updatedHoursAgo: 1.2,
    openingMessage:
      'We need this order sent to two branches in Kano. Is that possible from one order?',
  },
  {
    customerId: 'customer-003',
    subject: 'Help understanding a low-stock notification',
    description:
      'The customer asked how a low-stock notification threshold is calculated for office supplies.',
    status: 'Resolved',
    priority: 'Low',
    categoryId: 'category-product',
    assigneeId: 'agent-001',
    channel: 'Email',
    tags: ['inventory', 'how-to'],
    createdHoursAgo: 67,
    updatedHoursAgo: 18,
    openingMessage:
      'Could you explain what triggers the low-stock notification on our supply list?',
    agentReply:
      'We reviewed the notification settings together and confirmed where the threshold is displayed.',
  },
  {
    customerId: 'customer-004',
    subject: 'Reset link expires before it can be used',
    description:
      'The account contact reports that password reset links are already expired when opened.',
    status: 'In Progress',
    priority: 'Normal',
    categoryId: 'category-access',
    assigneeId: 'agent-003',
    channel: 'Phone',
    tags: ['account-access', 'reset-link'],
    createdHoursAgo: 8,
    updatedHoursAgo: 1.5,
    openingMessage:
      'The reset link seems to have expired each time I open it. Could you help me regain access?',
    agentReply:
      'I am reviewing the link timing with you. Please let me know approximately how long it takes to open the latest message.',
  },
  {
    customerId: 'customer-005',
    subject: 'Delivery address needs a small correction',
    description:
      'A medicine restock order has the correct street but is missing the receiving entrance instruction.',
    status: 'Closed',
    priority: 'Low',
    categoryId: 'category-orders',
    assigneeId: 'agent-005',
    channel: 'Phone',
    tags: ['delivery-address'],
    createdHoursAgo: 130,
    updatedHoursAgo: 58,
    openingMessage:
      'The address is correct, but the driver should use the receiving entrance at the rear.',
    agentReply:
      'The receiving instruction was added to the delivery note and confirmed with the branch.',
  },
  {
    customerId: 'customer-006',
    subject: 'Two product entries appear to be the same item',
    description:
      'The customer sees two similar homeware product entries and wants help identifying the current listing.',
    status: 'New',
    priority: 'Urgent',
    categoryId: 'category-product',
    assigneeId: null,
    channel: 'Email',
    tags: ['catalog', 'duplicate-listing'],
    createdHoursAgo: 0.2,
    updatedHoursAgo: 0.2,
    openingMessage:
      'Two listings look identical in our catalogue. Could you check which one we should use?',
  },
  {
    customerId: 'customer-007',
    subject: 'Payment receipt is missing the business name',
    description:
      'The receipt downloaded after a studio materials payment does not show the customer’s business name.',
    status: 'Waiting on Customer',
    priority: 'Normal',
    categoryId: 'category-billing',
    assigneeId: 'agent-002',
    channel: 'WhatsApp',
    tags: ['receipt', 'business-details'],
    createdHoursAgo: 18,
    updatedHoursAgo: 4,
    openingMessage:
      'Our receipt is missing CedarWorks Studio. Can the business name be included?',
    agentReply:
      'Please confirm which account profile was used for the payment so I can check the receipt details.',
  },
  {
    customerId: 'customer-008',
    subject: 'Mobile page returns to the top after saving notes',
    description:
      'The customer reports that the page jumps to the top after saving a note on a mobile browser.',
    status: 'In Progress',
    priority: 'Urgent',
    categoryId: 'category-technical',
    assigneeId: 'agent-003',
    channel: 'Web',
    tags: ['mobile', 'usability'],
    createdHoursAgo: 3,
    updatedHoursAgo: 0.25,
    openingMessage:
      'When I save a note on my phone, the page jumps back to the top and I lose my place.',
    agentReply:
      'I am documenting the mobile browser and screen size so the behavior can be checked consistently.',
  },
  {
    customerId: 'customer-009',
    subject: 'Please update the delivery contact for tomorrow',
    description:
      'The delivery contact for an upcoming logistics collection needs to be updated before dispatch.',
    status: 'New',
    priority: 'Normal',
    categoryId: 'category-orders',
    assigneeId: null,
    channel: 'Email',
    tags: ['delivery-contact', 'dispatch'],
    createdHoursAgo: 1.8,
    updatedHoursAgo: 1.8,
    openingMessage:
      'Could we change the contact person for tomorrow’s collection at our Lagos office?',
  },
  {
    customerId: 'customer-010',
    subject: 'Need a second team member on the service account',
    description:
      'The customer wants another staff member to receive service updates for the same account.',
    status: 'Resolved',
    priority: 'High',
    categoryId: 'category-access',
    assigneeId: 'agent-003',
    channel: 'WhatsApp',
    tags: ['team-access', 'notifications'],
    createdHoursAgo: 35,
    updatedHoursAgo: 9,
    openingMessage:
      'Can service updates be sent to another member of our team as well?',
    agentReply:
      'We reviewed the available notification settings and confirmed how the additional contact can be added.',
  },
  {
    customerId: 'customer-011',
    subject: 'Clarification on a revised supplier invoice',
    description:
      'The customer wants clarification about a revised invoice attached to a recent fabric order.',
    status: 'In Progress',
    priority: 'Normal',
    categoryId: 'category-billing',
    assigneeId: 'agent-002',
    channel: 'Web',
    tags: ['invoice', 'supplier'],
    createdHoursAgo: 15,
    updatedHoursAgo: 3,
    openingMessage:
      'We received a revised invoice for the fabric order. Could you explain what changed?',
    agentReply:
      'I am comparing the revised line items with the original order details before I respond.',
  },
  {
    customerId: 'customer-012',
    subject: 'Collection confirmation for the pump inspection',
    description:
      'The customer requested confirmation that an equipment collection was recorded after inspection.',
    status: 'Closed',
    priority: 'Normal',
    categoryId: 'category-general',
    assigneeId: 'agent-004',
    channel: 'Phone',
    tags: ['equipment', 'inspection'],
    createdHoursAgo: 105,
    updatedHoursAgo: 36,
    openingMessage:
      'Could you confirm that the pump inspection collection was recorded on our account?',
    agentReply:
      'The collection record was confirmed and the service reference was shared with your contact.',
  },
  {
    customerId: 'customer-001',
    subject: 'Seasonal delivery date changed without a notice',
    description:
      'A seasonal food supply delivery date changed in the order view and the customer wants to understand why.',
    status: 'Waiting on Customer',
    priority: 'High',
    categoryId: 'category-orders',
    assigneeId: 'agent-001',
    channel: 'Email',
    tags: ['delivery-date', 'seasonal-order'],
    createdHoursAgo: 10,
    updatedHoursAgo: 2,
    openingMessage:
      'The delivery date changed in our order view, but we did not receive an update.',
    agentReply:
      'Please share the order number so I can compare the original schedule with the latest status.',
  },
  {
    customerId: 'customer-002',
    subject: 'Page displays a blank panel after applying a filter',
    description:
      'Applying a date filter on the market summary page sometimes leaves the results panel blank.',
    status: 'In Progress',
    priority: 'Normal',
    categoryId: 'category-technical',
    assigneeId: 'agent-003',
    channel: 'Web',
    tags: ['filter', 'market-summary'],
    createdHoursAgo: 12,
    updatedHoursAgo: 4,
    openingMessage:
      'The summary panel goes blank when I apply a date filter. It does not happen every time.',
    agentReply:
      'I am checking the selected date range and browser details to reproduce the blank panel.',
  },
  {
    customerId: 'customer-003',
    subject: 'Request to review a locked user profile',
    description:
      'A staff member cannot access a profile after several unsuccessful sign-in attempts.',
    status: 'New',
    priority: 'Urgent',
    categoryId: 'category-access',
    assigneeId: null,
    channel: 'WhatsApp',
    tags: ['profile-access', 'staff'],
    createdHoursAgo: 0.15,
    updatedHoursAgo: 0.15,
    openingMessage:
      'One of our staff profiles is locked after repeated sign-in attempts. Please advise on the next step.',
  },
  {
    customerId: 'customer-004',
    subject: 'A payment reversal is not reflected in the account',
    description:
      'The customer’s bank confirmed a reversal, but the account balance has not yet changed.',
    status: 'Resolved',
    priority: 'High',
    categoryId: 'category-billing',
    assigneeId: 'agent-002',
    channel: 'Email',
    tags: ['reversal', 'account-balance'],
    createdHoursAgo: 55,
    updatedHoursAgo: 12,
    openingMessage:
      'Our bank confirmed the reversal. Could you check when it will show in the account?',
    agentReply:
      'The reversal entry is now visible in the account history. I have shared the reference for your records.',
  },
  {
    customerId: 'customer-005',
    subject: 'Product guide for recording a branch stock count',
    description:
      'The pharmacy team asked for guidance on recording a periodic stock count for a branch.',
    status: 'In Progress',
    priority: 'Low',
    categoryId: 'category-product',
    assigneeId: 'agent-001',
    channel: 'Web',
    tags: ['stock-count', 'guide'],
    createdHoursAgo: 27,
    updatedHoursAgo: 5,
    openingMessage:
      'Could you point our team to the steps for recording a branch stock count?',
    agentReply:
      'I am preparing the relevant guide and checking that it matches the current stock-count workflow.',
  },
  {
    customerId: 'customer-006',
    subject: 'Confirming receipt of returned homeware items',
    description:
      'The customer has sent back two homeware items and wants confirmation that the return was recorded.',
    status: 'Waiting on Customer',
    priority: 'High',
    categoryId: 'category-orders',
    assigneeId: 'agent-004',
    channel: 'WhatsApp',
    tags: ['return', 'order'],
    createdHoursAgo: 22,
    updatedHoursAgo: 4,
    openingMessage:
      'We returned two items this week. Can you confirm the return is linked to our order?',
    agentReply:
      'Please share the return reference or original order number so I can locate the correct record.',
  },
];

const REFERENCE_TIME = Date.parse('2026-12-08T13:00:00.000Z');

function hoursAgo(hours) {
  return new Date(REFERENCE_TIME - hours * 60 * 60 * 1000).toISOString();
}

function midpoint(start, end) {
  return new Date((Date.parse(start) + Date.parse(end)) / 2).toISOString();
}

function createTicket(seed, index) {
  const sequence = String(index + 1).padStart(4, '0');
  const id = `ticket-2026-${sequence}`;
  const createdAt = hoursAgo(seed.createdHoursAgo);
  const updatedAt = hoursAgo(seed.updatedHoursAgo);
  const messages = [
    {
      id: `message-${sequence}-customer`,
      type: 'publicReply',
      authorType: 'customer',
      authorId: seed.customerId,
      body: seed.openingMessage,
      createdAt,
    },
  ];

  if (seed.internalNote) {
    messages.push({
      id: `message-${sequence}-note`,
      type: 'internalNote',
      authorType: 'agent',
      authorId: seed.assigneeId,
      body: seed.internalNote,
      createdAt: midpoint(createdAt, updatedAt),
    });
  }

  if (seed.agentReply) {
    messages.push({
      id: `message-${sequence}-agent`,
      type: 'publicReply',
      authorType: 'agent',
      authorId: seed.assigneeId,
      body: seed.agentReply,
      createdAt: midpoint(createdAt, updatedAt),
    });
  }

  if (seed.status === 'Resolved' || seed.status === 'Closed') {
    messages.push({
      id: `message-${sequence}-status`,
      type: 'system',
      authorType: 'system',
      authorId: null,
      body: `Ticket marked ${seed.status}.`,
      createdAt: updatedAt,
    });
  }

  return {
    id,
    ticketNumber: `HD-2026-${sequence}`,
    subject: seed.subject,
    description: seed.description,
    customerId: seed.customerId,
    status: seed.status,
    priority: seed.priority,
    categoryId: seed.categoryId,
    assigneeId: seed.assigneeId,
    createdAt,
    updatedAt,
    messages,
    tags: [...seed.tags],
    channel: seed.channel,
    attachments: [],
  };
}

export function createSampleData() {
  return {
    schemaVersion: 1,
    tickets: TICKET_SEEDS.map(createTicket),
    customers: CUSTOMERS.map((customer) => ({ ...customer })),
    agents: AGENTS.map((agent) => ({ ...agent })),
    categories: CATEGORIES.map((category) => ({ ...category })),
    preferences: {
      demoRole: 'Supervisor',
      currentAgentId: 'agent-001',
      reportRange: '30d',
      nextTicketSequence: 31,
      notifications: {
        emailUpdates: true,
        inAppUpdates: true,
      },
    },
  };
}
