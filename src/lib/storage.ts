import { Document, DocumentType } from '@/types/document';

const STORAGE_KEY = 'kayvan_documents';

export function getDocuments(): Document[] {
  try {
    const data = localStorage.getItem(STORAGE_KEY);
    if (!data) return [];
    
    const docs = JSON.parse(data);
    // Validate that it's an array
    return Array.isArray(docs) ? docs : [];
  } catch (error) {
    console.error('Error reading documents from localStorage:', error);
    return [];
  }
}

export function getDocument(id: string): Document | undefined {
  try {
    const docs = getDocuments();
    return docs.find(d => d.id === id);
  } catch (error) {
    console.error('Error getting document:', error);
    return undefined;
  }
}

export function saveDocument(doc: Document): void {
  try {
    const docs = getDocuments();
    const idx = docs.findIndex(d => d.id === doc.id);
    
    if (idx >= 0) {
      // Update existing document
      docs[idx] = { ...doc, updatedAt: new Date().toISOString() };
    } else {
      // Add new document with timestamps
      docs.push({ 
        ...doc, 
        createdAt: doc.createdAt || new Date().toISOString(),
        updatedAt: new Date().toISOString() 
      });
    }
    
    localStorage.setItem(STORAGE_KEY, JSON.stringify(docs));
  } catch (error) {
    console.error('Error saving document:', error);
    throw new Error('Failed to save document');
  }
}

export function updateDocument(id: string, updatedDoc: Document): void {
  try {
    const docs = getDocuments();
    const index = docs.findIndex(doc => doc.id === id);
    
    if (index !== -1) {
      // Preserve the original ID and createdAt, update the rest
      docs[index] = {
        ...updatedDoc,
        id, // Ensure ID doesn't change
        createdAt: docs[index].createdAt, // Preserve original creation date
        updatedAt: new Date().toISOString() // Add update timestamp
      };
      localStorage.setItem(STORAGE_KEY, JSON.stringify(docs));
    } else {
      throw new Error(`Document with id ${id} not found`);
    }
  } catch (error) {
    console.error('Error updating document:', error);
    throw new Error('Failed to update document');
  }
}

export function deleteDocument(id: string): void {
  try {
    const docs = getDocuments().filter(d => d.id !== id);
    localStorage.setItem(STORAGE_KEY, JSON.stringify(docs));
  } catch (error) {
    console.error('Error deleting document:', error);
    throw new Error('Failed to delete document');
  }
}

export function generateNumber(type: DocumentType): string {
  try {
    const docs = getDocuments().filter(d => d.type === type);
    const prefix = type === 'quotation' ? 'QT' : 'INV';
    const year = new Date().getFullYear().toString().slice(-2);
    const month = (new Date().getMonth() + 1).toString().padStart(2, '0');
    
    // Count documents created this month for sequential numbering
    const thisMonth = docs.filter(d => {
      const docDate = new Date(d.createdAt);
      return docDate.getMonth() === new Date().getMonth() && 
             docDate.getFullYear() === new Date().getFullYear();
    }).length;
    
    const num = (thisMonth + 1).toString().padStart(4, '0');
    return `${prefix}-${year}${month}-${num}`;
  } catch (error) {
    console.error('Error generating document number:', error);
    // Fallback to simple numbering
    const docs = getDocuments().filter(d => d.type === type);
    const prefix = type === 'quotation' ? 'QT' : 'INV';
    const num = (docs.length + 1).toString().padStart(4, '0');
    return `${prefix}-${num}`;
  }
}

export function generateId(): string {
  return crypto.randomUUID ? crypto.randomUUID() : 
         `${Date.now()}-${Math.random().toString(36).substr(2, 9)}`;
}

export function getDocumentsByClient(clientName: string): Document[] {
  try {
    const docs = getDocuments();
    return docs.filter(d => 
      d.client.name.toLowerCase().includes(clientName.toLowerCase())
    );
  } catch (error) {
    console.error('Error filtering documents by client:', error);
    return [];
  }
}

export function getDocumentsByStatus(status: Document['status']): Document[] {
  try {
    const docs = getDocuments();
    return docs.filter(d => d.status === status);
  } catch (error) {
    console.error('Error filtering documents by status:', error);
    return [];
  }
}

export function getDocumentsByDateRange(startDate: Date, endDate: Date): Document[] {
  try {
    const docs = getDocuments();
    return docs.filter(d => {
      const docDate = new Date(d.createdAt);
      return docDate >= startDate && docDate <= endDate;
    });
  } catch (error) {
    console.error('Error filtering documents by date range:', error);
    return [];
  }
}

export function getDocumentStats() {
  try {
    const docs = getDocuments();
    
    const stats = {
      totalQuotations: docs.filter(d => d.type === 'quotation').length,
      totalInvoices: docs.filter(d => d.type === 'invoice').length,
      paidInvoices: docs.filter(d => d.type === 'invoice' && d.status === 'paid').length,
      overdueInvoices: docs.filter(d => d.type === 'invoice' && d.status === 'overdue').length,
      acceptedQuotations: docs.filter(d => d.type === 'quotation' && d.status === 'accepted').length,
      rejectedQuotations: docs.filter(d => d.type === 'quotation' && d.status === 'rejected').length,
      totalRevenue: docs
        .filter(d => d.type === 'invoice' && d.status === 'paid')
        .reduce((sum, d) => sum + d.total, 0),
      pendingRevenue: docs
        .filter(d => d.type === 'invoice' && (d.status === 'sent' || d.status === 'overdue'))
        .reduce((sum, d) => sum + d.total, 0),
      averageInvoiceValue: (() => {
        const invoices = docs.filter(d => d.type === 'invoice');
        if (invoices.length === 0) return 0;
        const total = invoices.reduce((sum, d) => sum + d.total, 0);
        return total / invoices.length;
      })(),
    };
    
    return stats;
  } catch (error) {
    console.error('Error calculating document stats:', error);
    return {
      totalQuotations: 0,
      totalInvoices: 0,
      paidInvoices: 0,
      overdueInvoices: 0,
      acceptedQuotations: 0,
      rejectedQuotations: 0,
      totalRevenue: 0,
      pendingRevenue: 0,
      averageInvoiceValue: 0,
    };
  }
}

export function duplicateDocument(id: string): Document | null {
  try {
    const doc = getDocument(id);
    if (!doc) return null;
    
    // Create a copy with new ID and updated timestamps
    const newDoc: Document = {
      ...doc,
      id: generateId(),
      number: generateNumber(doc.type),
      status: 'draft',
      createdAt: new Date().toISOString(),
      updatedAt: new Date().toISOString(),
    };
    
    saveDocument(newDoc);
    return newDoc;
  } catch (error) {
    console.error('Error duplicating document:', error);
    return null;
  }
}

export function clearAllDocuments(): void {
  try {
    if (window.confirm('Are you sure you want to delete all documents? This action cannot be undone.')) {
      localStorage.removeItem(STORAGE_KEY);
    }
  } catch (error) {
    console.error('Error clearing documents:', error);
    throw new Error('Failed to clear documents');
  }
}

// Export data as JSON file
export function exportDocuments(): void {
  try {
    const docs = getDocuments();
    const dataStr = JSON.stringify(docs, null, 2);
    const dataUri = 'data:application/json;charset=utf-8,'+ encodeURIComponent(dataStr);
    
    const exportFileDefaultName = `kayvan-documents-${new Date().toISOString().split('T')[0]}.json`;
    
    const linkElement = document.createElement('a');
    linkElement.setAttribute('href', dataUri);
    linkElement.setAttribute('download', exportFileDefaultName);
    linkElement.click();
  } catch (error) {
    console.error('Error exporting documents:', error);
    throw new Error('Failed to export documents');
  }
}

// Import data from JSON file
export function importDocuments(jsonData: string): boolean {
  try {
    const docs = JSON.parse(jsonData) as Document[];
    if (!Array.isArray(docs)) throw new Error('Invalid data format');
    
    // Validate each document has required fields
    docs.forEach(doc => {
      if (!doc.id || !doc.type || !doc.number) {
        throw new Error('Invalid document format');
      }
    });
    
    localStorage.setItem(STORAGE_KEY, JSON.stringify(docs));
    return true;
  } catch (error) {
    console.error('Error importing documents:', error);
    return false;
  }
}