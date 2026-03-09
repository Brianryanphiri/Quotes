// components/DocumentPreview.tsx
import { Document } from '@/types/document';
import kayvanLogo from '@/assets/kayvan-logo.jpg';

interface Props {
  document: Document;
}

export function DocumentPreview({ document: doc }: Props) {
  // Format number with commas and decimals
  const formatNumber = (amount: number, decimals: number = 2) => {
    return amount.toLocaleString('en-US', {
      minimumFractionDigits: decimals,
      maximumFractionDigits: decimals
    });
  };

  // Format quantity (no decimals)
  const formatQuantity = (qty: number) => {
    return qty.toLocaleString('en-US');
  };

  // Format date consistently
  const formatDate = (dateString: string) => {
    if (!dateString) return 'N/A';
    
    // Handle different date formats
    let date: Date;
    if (dateString.includes('T')) {
      // ISO format
      date = new Date(dateString);
    } else {
      // YYYY-MM-DD format
      const [year, month, day] = dateString.split('-').map(Number);
      date = new Date(year, month - 1, day);
    }
    
    return date.toLocaleDateString('en-US', {
      year: 'numeric',
      month: 'long',
      day: 'numeric'
    });
  };

  // Format date for display in the main document
  const formatShortDate = (dateString: string) => {
    if (!dateString) return 'N/A';
    
    // Handle different date formats
    let date: Date;
    if (dateString.includes('T')) {
      date = new Date(dateString);
    } else {
      const [year, month, day] = dateString.split('-').map(Number);
      date = new Date(year, month - 1, day);
    }
    
    return date.toLocaleDateString('en-US', {
      year: 'numeric',
      month: 'short',
      day: 'numeric'
    });
  };

  return (
    <>
      {/* Main Document */}
      <div className="bg-card border border-border rounded-lg p-8 shadow-sm max-w-[800px] mx-auto print:shadow-none print:border-0 print:rounded-none print:p-4">
        {/* Header */}
        <div className="flex justify-between items-start mb-8">
          <div className="flex items-center gap-4">
            <img src={kayvanLogo} alt="Kayvan Investments" className="h-16 w-16 rounded-full object-cover" />
            <div>
              <h2 className="font-display text-xl font-bold text-foreground">Kayvan Investments</h2>
              <p className="text-sm text-muted-foreground">Professional Investment Solutions</p>
            </div>
          </div>
          <div className="text-right">
            <h1 className="font-display text-2xl font-bold uppercase text-primary">
              {doc.type === 'quotation' ? 'Quotation' : 'Invoice'}
            </h1>
            <p className="text-sm font-semibold text-accent mt-1">{doc.number}</p>
            <p className="text-xs text-muted-foreground mt-1">
              Date: {formatShortDate(doc.createdAt)}
            </p>
            <p className="text-xs text-muted-foreground">
              Due: {formatShortDate(doc.dueDate)}
            </p>
          </div>
        </div>

        {/* Client */}
        <div className="mb-8 p-4 bg-muted/50 rounded-lg">
          <p className="text-xs uppercase tracking-wider text-muted-foreground font-semibold mb-1">To</p>
          <p className="font-semibold text-foreground">{doc.client.name}</p>
          <p className="text-sm text-muted-foreground">{doc.client.email}</p>
          <p className="text-sm text-muted-foreground">{doc.client.phone}</p>
          <p className="text-sm text-muted-foreground">{doc.client.address}</p>
        </div>

        {/* Items table */}
        <table className="w-full mb-6">
          <thead>
            <tr className="border-b-2 border-primary">
              <th className="text-left py-2 text-xs uppercase tracking-wider text-primary font-semibold">Description</th>
              <th className="text-right py-2 text-xs uppercase tracking-wider text-primary font-semibold">Qty</th>
              <th className="text-right py-2 text-xs uppercase tracking-wider text-primary font-semibold">Unit Price</th>
              <th className="text-right py-2 text-xs uppercase tracking-wider text-primary font-semibold">Total</th>
            </tr>
          </thead>
          <tbody>
            {doc.items.map(item => (
              <tr key={item.id} className="border-b border-border">
                <td className="py-3 text-sm">{item.description}</td>
                <td className="py-3 text-sm text-right">{formatQuantity(item.quantity)}</td>
                <td className="py-3 text-sm text-right">{formatNumber(item.unitPrice)}</td>
                <td className="py-3 text-sm text-right font-medium">{formatNumber(item.total)}</td>
              </tr>
            ))}
          </tbody>
        </table>

        {/* Totals */}
        <div className="flex justify-end">
          <div className="w-64 space-y-2">
            <div className="flex justify-between text-sm">
              <span className="text-muted-foreground">Subtotal</span>
              <span>{formatNumber(doc.subtotal)}</span>
            </div>
            <div className="flex justify-between text-sm">
              <span className="text-muted-foreground">Tax ({doc.taxRate}%)</span>
              <span>{formatNumber(doc.taxAmount)}</span>
            </div>
            <div className="flex justify-between text-lg font-bold border-t-2 border-primary pt-2">
              <span className="text-primary">Total</span>
              <span className="text-primary">{formatNumber(doc.total)}</span>
            </div>
          </div>
        </div>

        {/* Notes */}
        {doc.notes && (
          <div className="mt-8 p-4 bg-muted/30 rounded-lg">
            <p className="text-xs uppercase tracking-wider text-muted-foreground font-semibold mb-1">Notes</p>
            <p className="text-sm text-muted-foreground">{doc.notes}</p>
          </div>
        )}

        {/* Footer */}
        <div className="mt-8 pt-4 border-t border-border text-center">
          <p className="text-xs text-muted-foreground">Thank you for your business — Kayvan Investments</p>
        </div>
      </div>

      {/* Terms and Conditions Page - Only visible when printing */}
      <div className="print:block hidden">
        <div className="page-break-before-always bg-card p-8 max-w-[800px] mx-auto">
          <div className="text-center mb-8">
            <img src={kayvanLogo} alt="Kayvan Investments" className="h-20 w-20 rounded-full object-cover mx-auto mb-4" />
            <h1 className="font-display text-2xl font-bold text-primary">Kayvan Investments</h1>
            <p className="text-sm text-muted-foreground">Terms & Conditions and Account Details</p>
            <p className="text-xs text-muted-foreground mt-2">
              Document Date: {formatDate(doc.createdAt)}
            </p>
            <p className="text-xs text-muted-foreground">
              Document: {doc.number}
            </p>
            <p className="text-xs text-muted-foreground mt-4 font-semibold">
              Printed on: {new Date().toLocaleDateString('en-US', {
                year: 'numeric',
                month: 'long',
                day: 'numeric'
              })}
            </p>
          </div>

          {/* Account Details */}
          <div className="mb-8 p-4 bg-muted/30 rounded-lg">
            <h2 className="font-semibold text-primary mb-3 pb-2 border-b border-primary">Account Details</h2>
            <div className="grid grid-cols-2 gap-4 text-sm">
              <div>
                <p className="text-muted-foreground">Bank Name</p>
                <p className="font-medium">Centenary Bank Malawi</p>
              </div>
              <div>
                <p className="text-muted-foreground">Account Holder</p>
                <p className="font-medium">Kayvan Investments</p>
              </div>
              <div>
                <p className="text-muted-foreground">Account Number</p>
                <p className="font-medium">9045180780023</p>
              </div>
              <div>
                <p className="text-muted-foreground">Branch</p>
                <p className="font-medium">Old Town Branch</p>
              </div>
              <div>
                <p className="text-muted-foreground">SWIFT Code</p>
                <p className="font-medium">—</p>
              </div>
              <div>
                <p className="text-muted-foreground">Reference</p>
                <p className="font-medium">{doc.number}</p>
              </div>
            </div>
          </div>

          {/* Terms and Conditions */}
          <div className="mb-8">
            <h2 className="font-semibold text-primary mb-3 pb-2 border-b border-primary">Terms and Conditions</h2>
            <div className="space-y-4 text-sm">
              <div>
                <h3 className="font-medium mb-1">1. Payment Terms</h3>
                <p className="text-muted-foreground text-xs leading-relaxed">
                  A 50% deposit is required before work commences, with the remaining balance due upon project completion.
                </p>
              </div>
              
              <div>
                <h3 className="font-medium mb-1">2. Limitation of Liability</h3>
                <p className="text-muted-foreground text-xs leading-relaxed">
                  Kayvan Investments shall not be liable for any indirect, incidental, or consequential damages 
                  arising out of or in connection with the use of our products or services. Our total liability 
                  shall not exceed the amount paid by the client for the specific product or service.
                </p>
              </div>

              <div>
                <h3 className="font-medium mb-1">3. Investment Risks</h3>
                <p className="text-muted-foreground text-xs leading-relaxed">
                  All investments carry inherent risks. Past performance does not guarantee future returns. 
                  Kayvan Investments does not guarantee any specific returns on investments. Clients should 
                  consult with their financial advisor before making investment decisions.
                </p>
              </div>

              <div>
                <h3 className="font-medium mb-1">4. Compensation and Refunds</h3>
                <p className="text-muted-foreground text-xs leading-relaxed">
                  While we strive to provide accurate and reliable services, Kayvan Investments does not 
                  guarantee compensation for any losses incurred. Refunds, if applicable, will be processed 
                  within 14 business days and are subject to administrative fees. No compensation will be 
                  provided for market fluctuations or external factors beyond our control.
                </p>
              </div>

              <div>
                <h3 className="font-medium mb-1">5. Disclaimer of Warranties</h3>
                <p className="text-muted-foreground text-xs leading-relaxed">
                  Services and products are provided "as is" without any warranties, express or implied. 
                  Kayvan Investments does not warrant that the services will be uninterrupted, error-free, 
                  or meet specific requirements of the client.
                </p>
              </div>

              <div>
                <h3 className="font-medium mb-1">6. Governing Law</h3>
                <p className="text-muted-foreground text-xs leading-relaxed">
                  These terms shall be governed by and construed in accordance with the laws of the country 
                  in which Kayvan Investments operates, without regard to its conflict of law provisions.
                </p>
              </div>
            </div>
          </div>

          {/* Acceptance */}
          <div className="mt-8 p-4 bg-muted/30 rounded-lg">
            <p className="text-xs text-muted-foreground leading-relaxed">
              By accepting this {doc.type === 'quotation' ? 'quotation' : 'invoice'}, you acknowledge that you have 
              read, understood, and agree to be bound by these terms and conditions. This document serves as 
              a legally binding agreement between Kayvan Investments and the client named above.
            </p>
          </div>

          {/* Footer */}
          <div className="mt-8 pt-4 border-t border-border text-center text-xs text-muted-foreground">
            <p>Kayvan Investments - Professional Investment Solutions</p>
            <p className="mt-1">Lilongwe, Malawi | Tel: +265 995 89 06 31 | Email: info@kayvaninvestments.com</p>
          </div>
        </div>
      </div>

      {/* Print Styles */}
      <style>{`
        @media print {
          body { 
            background: white;
            -webkit-print-color-adjust: exact;
            print-color-adjust: exact;
          }
          .page-break-before-always {
            page-break-before: always;
          }
          button, .no-print {
            display: none !important;
          }
        }
      `}</style>
    </>
  );
}