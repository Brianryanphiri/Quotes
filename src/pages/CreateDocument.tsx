import { useState } from 'react';
import { useNavigate, useParams } from 'react-router-dom';
import { Document, DocumentType, LineItem, Client } from '@/types/document';
import { saveDocument, generateNumber, generateId } from '@/lib/storage';
import { ItemsTable } from '@/components/ItemsTable';
import { DocumentPreview } from '@/components/DocumentPreview';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Textarea } from '@/components/ui/textarea';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Tabs, TabsList, TabsTrigger, TabsContent } from '@/components/ui/tabs';
import { ArrowLeft, Save, Eye } from 'lucide-react';
import { toast } from 'sonner';

const emptyClient: Client = { id: '', name: '', email: '', phone: '', address: '' };

const CreateDocument = () => {
  const { type } = useParams<{ type: DocumentType }>();
  const navigate = useNavigate();
  const docType = type === 'invoice' ? 'invoice' : 'quotation';

  const [client, setClient] = useState<Client>({ ...emptyClient, id: generateId() });
  const [items, setItems] = useState<LineItem[]>([
    { id: generateId(), description: '', quantity: 1, unitPrice: 0, total: 0 }
  ]);
  const [taxRate, setTaxRate] = useState(15);
  const [notes, setNotes] = useState('');
  const [status, setStatus] = useState<Document['status']>('draft');
  const [dueDate, setDueDate] = useState(
    new Date(Date.now() + 30 * 24 * 60 * 60 * 1000).toISOString().split('T')[0]
  );
  const [activeTab, setActiveTab] = useState('edit');

  const subtotal = items.reduce((s, i) => s + i.total, 0);
  const taxAmount = subtotal * (taxRate / 100);
  const total = subtotal + taxAmount;

  // Format currency with commas
  const formatCurrency = (amount: number) => {
    return amount.toLocaleString('en-US', {
      minimumFractionDigits: 2,
      maximumFractionDigits: 2
    });
  };

  const buildDocument = (): Document => ({
    id: generateId(),
    type: docType,
    number: generateNumber(docType),
    status,
    client,
    items,
    subtotal,
    taxRate,
    taxAmount,
    total,
    notes,
    createdAt: new Date().toISOString(),
    dueDate,
  });

  const handleSave = () => {
    if (!client.name.trim()) {
      toast.error('Please enter client name');
      return;
    }
    if (items.length === 0 || items.every(i => !i.description.trim())) {
      toast.error('Please add at least one item');
      return;
    }
    const doc = buildDocument();
    saveDocument(doc);
    toast.success(`${docType === 'quotation' ? 'Quotation' : 'Invoice'} saved successfully`);
    navigate('/');
  };

  const handlePrint = () => {
    window.print();
  };

  return (
    <div className="min-h-screen bg-background">
      <header className="border-b border-border bg-card no-print">
        <div className="container flex items-center justify-between h-14">
          <Button variant="ghost" onClick={() => navigate('/')}>
            <ArrowLeft className="h-4 w-4 mr-2" /> Back
          </Button>
          <h1 className="font-display text-lg font-bold capitalize">New {docType}</h1>
          <Button onClick={handleSave}>
            <Save className="h-4 w-4 mr-2" /> Save
          </Button>
        </div>
      </header>

      <main className="container py-6">
        <Tabs value={activeTab} onValueChange={setActiveTab}>
          <TabsList className="mb-6 no-print">
            <TabsTrigger value="edit">Edit</TabsTrigger>
            <TabsTrigger value="preview"><Eye className="h-4 w-4 mr-1" /> Preview</TabsTrigger>
          </TabsList>

          <TabsContent value="edit">
            <div className="grid lg:grid-cols-3 gap-6">
              <div className="lg:col-span-2 space-y-6">
                {/* Client */}
                <Card>
                  <CardHeader><CardTitle className="text-base">Client Details</CardTitle></CardHeader>
                  <CardContent className="grid sm:grid-cols-2 gap-4">
                    <div>
                      <Label>Client Name *</Label>
                      <Input value={client.name} onChange={e => setClient({ ...client, name: e.target.value })} placeholder="Company / Person name" />
                    </div>
                    <div>
                      <Label>Email</Label>
                      <Input value={client.email} onChange={e => setClient({ ...client, email: e.target.value })} placeholder="email@example.com" type="email" />
                    </div>
                    <div>
                      <Label>Phone</Label>
                      <Input value={client.phone} onChange={e => setClient({ ...client, phone: e.target.value })} placeholder="+1 234 567 890" />
                    </div>
                    <div>
                      <Label>Address</Label>
                      <Input value={client.address} onChange={e => setClient({ ...client, address: e.target.value })} placeholder="Street, City, Country" />
                    </div>
                  </CardContent>
                </Card>

                {/* Items */}
                <Card>
                  <CardHeader><CardTitle className="text-base">Line Items</CardTitle></CardHeader>
                  <CardContent>
                    <ItemsTable items={items} onChange={setItems} />
                  </CardContent>
                </Card>

                {/* Notes */}
                <Card>
                  <CardHeader><CardTitle className="text-base">Notes</CardTitle></CardHeader>
                  <CardContent>
                    <Textarea value={notes} onChange={e => setNotes(e.target.value)} placeholder="Payment terms, conditions, etc." rows={3} />
                  </CardContent>
                </Card>
              </div>

              {/* Sidebar */}
              <div className="space-y-6">
                <Card>
                  <CardHeader><CardTitle className="text-base">Settings</CardTitle></CardHeader>
                  <CardContent className="space-y-4">
                    <div>
                      <Label>Status</Label>
                      <Select value={status} onValueChange={(v) => setStatus(v as Document['status'])}>
                        <SelectTrigger><SelectValue /></SelectTrigger>
                        <SelectContent>
                          <SelectItem value="draft">Draft</SelectItem>
                          <SelectItem value="sent">Sent</SelectItem>
                          {docType === 'quotation' && <SelectItem value="accepted">Accepted</SelectItem>}
                          {docType === 'quotation' && <SelectItem value="rejected">Rejected</SelectItem>}
                          {docType === 'invoice' && <SelectItem value="paid">Paid</SelectItem>}
                          {docType === 'invoice' && <SelectItem value="overdue">Overdue</SelectItem>}
                        </SelectContent>
                      </Select>
                    </div>
                    <div>
                      <Label>Due Date</Label>
                      <Input type="date" value={dueDate} onChange={e => setDueDate(e.target.value)} />
                    </div>
                    <div>
                      <Label>Tax Rate (%)</Label>
                      <Input type="number" min={0} max={100} value={taxRate} onChange={e => setTaxRate(Number(e.target.value))} />
                    </div>
                  </CardContent>
                </Card>

                <Card className="bg-primary text-primary-foreground">
                  <CardContent className="pt-6 space-y-2">
                    <div className="flex justify-between text-sm opacity-80">
                      <span>Subtotal</span>
                      <span>{formatCurrency(subtotal)}</span>
                    </div>
                    <div className="flex justify-between text-sm opacity-80">
                      <span>Tax ({taxRate}%)</span>
                      <span>{formatCurrency(taxAmount)}</span>
                    </div>
                    <div className="flex justify-between text-xl font-bold pt-2 border-t border-primary-foreground/20">
                      <span>Total</span>
                      <span>{formatCurrency(total)}</span>
                    </div>
                  </CardContent>
                </Card>
              </div>
            </div>
          </TabsContent>

          <TabsContent value="preview">
            <DocumentPreview document={buildDocument()} />
            <div className="flex justify-center mt-6 no-print">
              <Button onClick={handlePrint}>
                Print / Download PDF
              </Button>
            </div>
          </TabsContent>
        </Tabs>
      </main>

      {/* Global print styles */}
      <style>{`
        @media print {
          body { 
            background: white;
            -webkit-print-color-adjust: exact;
            print-color-adjust: exact;
          }
          .no-print {
            display: none !important;
          }
          @page {
            margin: 1.5cm;
          }
        }
      `}</style>
    </div>
  );
};

export default CreateDocument;