export type LetterScope = "HIMAKOM" | "PANITIA";

export type LetterCategoryId =
  | "izin_kegiatan"
  | "peminjaman_ruangan"
  | "peminjaman_barang"
  | "undangan"
  | "pencairan_dana";

export type SignatoryRoleKey =
  | "ketua_himakom"
  | "sekretaris"
  | "ketua_prodi"
  | "dekan_fsti"
  | "ketua_panitia"
  | "sekretaris_panitia";

export interface SignatoryRecord {
  roleKey: SignatoryRoleKey;
  title: string;
  name: string;
  idLabel: string; // "NIM" atau "NIK"
  idNumber: string;
  sortOrder?: number;
}

export type SignatoryMap = Record<SignatoryRoleKey, SignatoryRecord>;

export interface LetterheadData {
  university: string;
  faculty: string;
  department: string;
  organization: string;
  committeeLine?: string; // Baris ke-5 khusus Kepanitiaan, mis. "PANITIA MAKRAB"
  email: string;
  city: string;
  appLogoDataUrl?: string | null;
}

export interface BorrowedItem {
  name: string;
  quantity: string;
}

export interface CustomAttachmentRow {
  col1: string;
  col2: string;
}

export interface CustomAttachmentData {
  enabled: boolean;
  title: string;
  description?: string;
  col1Label: string;
  col2Label: string;
  rows: CustomAttachmentRow[];
}

export interface BudgetExpenseItem {
  description: string;
  qty: number;
  unitPrice: number;
}

export interface BudgetExpenseSection {
  title: string;
  items: BudgetExpenseItem[];
}

export interface BudgetIncomeItem {
  description: string;
  total: number;
}

export interface BudgetPlanData {
  subtitle: string;
  requestedAmountText: string; // Misal: "Rp. 500.000,00,-"
  expenseSections: BudgetExpenseSection[];
  incomeItems: BudgetIncomeItem[];
}

export interface LetterPayload {
  roomName?: string;
  items?: BorrowedItem[];
  salutation?: string;
  invitationPurpose?: string;
  activityEndDate?: string; // YYYY-MM-DD opsional untuk kegiatan multi-hari
  signatureHeaderText?: string; // Title sebelum TTD yang bisa diedit (misal "Panitia MAKRAB\nHimpunan...")
  committeeOverrides?: {
    ketuaPanitiaName?: string;
    ketuaPanitiaNim?: string;
    sekretarisPanitiaName?: string;
    sekretarisPanitiaNim?: string;
  };
  letterheadOverrides?: {
    university?: string;
    faculty?: string;
    department?: string;
    organization?: string;
    committeeLine?: string;
    email?: string;
    city?: string;
  };
  customAttachment?: CustomAttachmentData;
  budgetPlan?: BudgetPlanData;
}

export interface LetterFormValues {
  id?: string;
  scope: LetterScope;
  category: LetterCategoryId;
  sequenceNumber: number;
  unitCode: string;
  letterNumber: string;
  letterDate: string; // YYYY-MM-DD
  attachment: string;
  subject: string;
  recipient: string;
  activityName: string;
  activityDate: string; // YYYY-MM-DD
  activityTime: string;
  activityPlace: string;
  payload: LetterPayload;
}

export interface LetterRecord extends LetterFormValues {
  id: string;
  createdById?: string | null;
  createdByName?: string | null;
  createdByUsername?: string | null;
  createdAt: string;
  updatedAt: string;
  signatoriesSnapshot?: SignatoryMap | null;
  letterheadSnapshot?: LetterheadData | null;
}
