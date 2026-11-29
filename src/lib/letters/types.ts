export type LetterCategoryId =
  | "izin_kegiatan"
  | "peminjaman_ruangan"
  | "peminjaman_barang"
  | "undangan";

export type SignatoryRoleKey =
  | "ketua_himakom"
  | "sekretaris"
  | "ketua_prodi"
  | "dekan_fsti";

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
  email: string;
  city: string;
}

export interface BorrowedItem {
  name: string;
  quantity: string;
}

export interface LetterPayload {
  roomName?: string;
  items?: BorrowedItem[];
  salutation?: string;
  invitationPurpose?: string;
}

export interface LetterFormValues {
  id?: string;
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
  createdAt: string;
  updatedAt: string;
  signatoriesSnapshot?: SignatoryMap | null;
}
