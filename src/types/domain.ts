export type UserRole = 'USER' | 'ADMIN' | 'SUPERADMIN';

export type RaffleSelectionMode = 'RANDOM' | 'MANUAL' | 'BOTH';

export type RaffleStatus = 'DRAFT' | 'ACTIVE' | 'PAUSED' | 'CLOSED' | 'DRAWN';

export type DrawMethod = 'LIVE_LOCK' | 'OFFICIAL_LOTTERY' | 'PROVABLY_FAIR';

export type OrderStatus =
  | 'AWAITING_PROOF'
  | 'PENDING_REVIEW'
  | 'CONFIRMED'
  | 'REJECTED'
  | 'EXPIRED';

export type TicketStatus = 'RESERVED' | 'CONFIRMED';

export interface UserRecord {
  id: string;
  name: string;
  email: string;
  phone: string;
  rut: string | null;
  passwordHash: string;
  role: UserRole;
  emailVerifiedAt?: string | null;
  createdAt: string;
}

export interface SafeUser {
  id: string;
  name: string;
  email: string;
  phone: string;
  rut: string | null;
  role: UserRole;
  emailVerifiedAt?: string | null;
  createdAt: string;
}

export interface BankAccountRecord {
  id: string;
  bankName: string;
  accountType: string;
  accountNumber: string;
  holderName: string;
  holderRut: string;
  email: string;
  isActive: boolean;
  createdAt: string;
}

export interface RafflePackRecord {
  id: string;
  raffleId: string;
  label: string;
  quantity: number;
  price: number;
  isFeatured: boolean;
}

export interface RaffleRecord {
  id: string;
  slug: string;
  title: string;
  subtitle: string;
  description: string;
  prizeImageUrl: string | null;
  galleryImages?: string[];
  ticketPrice: number;
  totalTickets: number;
  numberPadding: number;
  selectionMode: RaffleSelectionMode;
  reservationMinutes: number;
  status: RaffleStatus;
  startsAt?: string | null;
  drawDate: string;
  bankAccountId: string | null;
  drawMethod: DrawMethod;
  commitHash: string | null;
  serverSeed: string | null;
  serverSeedRevealed: string | null;
  externalSeed: string | null;
  externalSource: string | null;
  rosterHash: string | null;
  winnerNumber: string | null;
  winnerUserId: string | null;
  drawnAt: string | null;
  isFeatured: boolean;
  createdAt: string;
}

export interface OrderRecord {
  id: string;
  orderCode: string;
  userId: string;
  raffleId: string;
  ticketCount: number;
  totalAmount: number;
  status: OrderStatus;
  receiptUrl: string | null;
  transferReference: string | null;
  adminNote: string | null;
  expiresAt: string | null;
  confirmedAt: string | null;
  confirmedById: string | null;
  createdAt: string;
}

export interface TicketRecord {
  id: string;
  raffleId: string;
  orderId: string;
  userId: string;
  number: string;
  status: TicketStatus;
  createdAt: string;
}

export interface RafflePublicSummary extends Omit<RaffleRecord, 'serverSeed'> {
  packs: RafflePackRecord[];
  bankAccount: BankAccountRecord | null;
  confirmedCount: number;
  reservedCount: number;
  availableCount: number;
  winnerMaskedName: string | null;
}

export interface OrderWithDetails extends OrderRecord {
  user: SafeUser;
  raffle: Pick<RaffleRecord, 'id' | 'slug' | 'title' | 'ticketPrice' | 'status'>;
  bankAccount: BankAccountRecord | null;
  tickets: TicketRecord[];
}

export interface PublicRosterEntry {
  number: string;
  maskedName: string;
  maskedContact: string;
  status: TicketStatus;
}

export interface RaffleReminderRecord {
  id: string;
  raffleId: string;
  email: string;
  name: string | null;
  startingNotifiedAt?: string | null;
  notifiedAt: string | null;
  createdAt: string;
}

export interface NewsletterSubscriberRecord {
  id: string;
  email: string;
  name: string | null;
  isActive: boolean;
  unsubscribeToken: string;
  createdAt: string;
}
