export interface Client {
  id: string;
  name: string;
  email: string;
  phone: string;
  address: string;
}

export interface LineItem {
  id: string;
  description: string;
  quantity: number;
  unitPrice: number;
  total: number;
}

export type DocumentStatus = 'draft' | 'sent' | 'accepted' | 'rejected' | 'paid' | 'overdue';
export type DocumentType = 'quotation' | 'invoice';

export interface Document {
  id: string;
  type: DocumentType;
  number: string;
  status: DocumentStatus;
  client: Client;
  items: LineItem[];
  subtotal: number;
  taxRate: number;
  taxAmount: number;
  total: number;
  notes: string;
  createdAt: string;
  dueDate: string;
}
