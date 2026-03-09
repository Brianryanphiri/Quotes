// pages/EditDocument.tsx
import { useState, useEffect } from 'react';
import { useNavigate, useParams } from 'react-router-dom';
import { Document, DocumentType, LineItem, Client } from '@/types/document';
import { getDocument, updateDocument, generateId } from '@/lib/storage';
import { ItemsTable } from '@/components/ItemsTable';
import { DocumentPreview } from '@/components/DocumentPreview';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Textarea } from '@/components/ui/textarea';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Tabs, TabsList, TabsTrigger, TabsContent } from '@/components/ui/tabs';
import { ArrowLeft, Save, Eye, Loader2, Calculator, Pencil } from 'lucide-react';
import { toast } from 'sonner';
import { Switch } from '@/components/ui/switch';

const EditDocument = () => {
  const { id } = useParams<{ id: string }>();
  const navigate = useNavigate();
  const [loading, setLoading] = useState(true);
  const [document, setDocument] = useState<Document | null>(null);
  const [activeTab, setActiveTab] = useState('edit');
  const [autoCalculate, setAutoCalculate] = useState(true);

  // Load document on mount
  useEffect(() => {
    if (id) {
      const doc = getDocument(id);
      if (doc) {
        setDocument(doc);
      } else {
        toast.error('Document not found');
        navigate('/');
      }
    }
    setLoading(false);
  }, [id, navigate]);

  // Manual calculation function
  const calculateTotals = () => {
    if (!document) return;
    
    const subtotal = document.items.reduce((sum, item) => sum + item.total, 0);
    const taxAmount = subtotal * (document.taxRate / 100);
    const total = subtotal + taxAmount;
    
    setDocument({
      ...document,
      subtotal,
      taxAmount,
      total
    });
    
    toast.success('Totals recalculated');
  };

  // Handle items change with conditional auto-calculation
  const handleItemsChange = (items: LineItem[]) => {
    if (!document) return;
    
    if (autoCalculate) {
      const subtotal = items.reduce((sum, item) => sum + item.total, 0);
      const taxAmount = subtotal * (document.taxRate / 100);
      const total = subtotal + taxAmount;
      
      setDocument({
        ...document,
        items,
        subtotal,
        taxAmount,
        total
      });
    } else {
      setDocument({
        ...document,
        items
      });
    }
  };

  // Handle tax rate change with conditional auto-calculation
  const handleTaxRateChange = (value: string) => {
    if (!document) return;
    
    const taxRate = Number(value);
    
    if (autoCalculate) {
      const taxAmount = document.subtotal * (taxRate / 100);
      const total = document.subtotal + taxAmount;
      
      setDocument({
        ...document,
        taxRate,
        taxAmount,
        total
      });
    } else {
      setDocument({
        ...document,
        taxRate
      });
    }
  };

  // Handle manual updates to subtotal, taxAmount, or total
  const handleManualValueChange = (field: 'subtotal' | 'taxAmount' | 'total', value: string) => {
    if (!document || autoCalculate) return;
    
    const numValue = parseFloat(value) || 0;
    
    if (field === 'subtotal') {
      const taxAmount = numValue * (document.taxRate / 100);
      const total = numValue + taxAmount;
      
      setDocument({
        ...document,
        subtotal: numValue,
        taxAmount,
        total
      });
    } else if (field === 'taxAmount') {
      const total = document.subtotal + numValue;
      
      setDocument({
        ...document,
        taxAmount: numValue,
        total
      });
    } else if (field === 'total') {
      const taxAmount = numValue - document.subtotal;
      
      setDocument({
        ...document,
        taxAmount: Math.max(0, taxAmount),
        total: numValue
      });
    }
  };

  const handleClientChange = (field: keyof Client, value: string) => {
    if (!document) return;
    setDocument({
      ...document,
      client: { ...document.client, [field]: value }
    });
  };

  // Handle date changes
  const handleDateChange = (field: 'createdAt' | 'dueDate', value: string) => {
    if (!document) return;
    
    if (field === 'createdAt') {
      if (document.createdAt.includes('T')) {
        setDocument({
          ...document,
          [field]: `${value}T00:00:00.000Z`
        });
      } else {
        setDocument({
          ...document,
          [field]: value
        });
      }
    } else {
      setDocument({
        ...document,
        [field]: value
      });
    }
  };

  const handleSave = () => {
    if (!document) return;
    
    if (!document.client.name.trim()) {
      toast.error('Please enter client name');
      return;
    }
    if (document.items.length === 0 || document.items.every(i => !i.description.trim())) {
      toast.error('Please add at least one item');
      return;
    }
    
    const documentToSave = { ...document };
    
    if (documentToSave.createdAt && !documentToSave.createdAt.includes('T')) {
      documentToSave.createdAt = `${documentToSave.createdAt}T00:00:00.000Z`;
    }
    
    updateDocument(document.id, documentToSave);
    toast.success('Document updated successfully');
    navigate('/');
  };

  // Format date for input
  const formatDateForInput = (dateString: string) => {
    if (!dateString) return '';
    
    try {
      if (dateString.includes('T')) {
        return dateString.split('T')[0];
      }
      return dateString;
    } catch (error) {
      console.error('Error formatting date:', error);
      return '';
    }
  };

  // Format currency
  const formatCurrency = (amount: number) => {
    return amount.toLocaleString('en-US', {
      minimumFractionDigits: 2,
      maximumFractionDigits: 2
    });
  };

  if (loading) {
    return (
      <div className="min-h-screen bg-background flex items-center justify-center">
        <Loader2 className="h-8 w-8 animate-spin text-primary" />
      </div>
    );
  }

  if (!document) {
    return null;
  }

  const docType = document.type;

  return (
    <div className="min-h-screen bg-background">
      <header className="border-b border-border bg-card sticky top-0 z-10 no-print">
        <div className="container flex items-center justify-between h-14 px-4 sm:px-6">
          <Button variant="ghost" size="sm" onClick={() => navigate('/')} className="px-2 sm:px-3">
            <ArrowLeft className="h-4 w-4 mr-1 sm:mr-2" /> 
            <span className="hidden sm:inline">Back</span>
          </Button>
          <h1 className="font-display text-sm sm:text-base md:text-lg font-bold capitalize truncate mx-2">
            Edit {docType}: {document.number}
          </h1>
          <Button onClick={handleSave} size="sm" className="px-2 sm:px-3">
            <Save className="h-4 w-4 mr-1 sm:mr-2" /> 
            <span className="hidden sm:inline">Update</span>
          </Button>
        </div>
      </header>

      <main className="container px-4 sm:px-6 py-4 sm:py-6">
        <Tabs value={activeTab} onValueChange={setActiveTab}>
          <TabsList className="mb-4 sm:mb-6 w-full sm:w-auto">
            <TabsTrigger value="edit" className="flex-1 sm:flex-none">Edit</TabsTrigger>
            <TabsTrigger value="preview" className="flex-1 sm:flex-none">
              <Eye className="h-4 w-4 mr-1" /> 
              <span className="hidden xs:inline">Preview</span>
            </TabsTrigger>
          </TabsList>

          <TabsContent value="edit">
            {/* Auto-calculate toggle - Responsive */}
            <div className="mb-4 sm:mb-6 flex flex-col sm:flex-row items-stretch sm:items-center justify-end gap-2 sm:space-x-2">
              <div className="flex items-center justify-between sm:justify-start space-x-2 bg-card p-2 rounded-lg border w-full sm:w-auto">
                <div className="flex items-center space-x-2">
                  <Pencil className={`h-4 w-4 ${!autoCalculate ? 'text-primary' : 'text-muted-foreground'}`} />
                  <Switch 
                    checked={autoCalculate}
                    onCheckedChange={setAutoCalculate}
                    id="auto-calc"
                  />
                  <Calculator className={`h-4 w-4 ${autoCalculate ? 'text-primary' : 'text-muted-foreground'}`} />
                </div>
                <Label htmlFor="auto-calc" className="text-xs sm:text-sm font-medium">
                  {autoCalculate ? 'Auto ON' : 'Manual'}
                </Label>
              </div>
              {!autoCalculate && (
                <Button variant="outline" size="sm" onClick={calculateTotals} className="w-full sm:w-auto">
                  <Calculator className="h-4 w-4 mr-2" /> Recalculate
                </Button>
              )}
            </div>

            <div className="grid lg:grid-cols-3 gap-4 sm:gap-6">
              <div className="lg:col-span-2 space-y-4 sm:space-y-6">
                {/* Client */}
                <Card>
                  <CardHeader className="px-4 py-3 sm:px-6">
                    <CardTitle className="text-sm sm:text-base">Client Details</CardTitle>
                  </CardHeader>
                  <CardContent className="px-4 py-3 sm:px-6">
                    <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 sm:gap-4">
                      <div className="sm:col-span-2">
                        <Label className="text-xs sm:text-sm">Client Name *</Label>
                        <Input 
                          value={document.client.name} 
                          onChange={e => handleClientChange('name', e.target.value)} 
                          placeholder="Company / Person name" 
                          className="text-sm"
                        />
                      </div>
                      <div>
                        <Label className="text-xs sm:text-sm">Email</Label>
                        <Input 
                          value={document.client.email} 
                          onChange={e => handleClientChange('email', e.target.value)} 
                          placeholder="email@example.com" 
                          type="email" 
                          className="text-sm"
                        />
                      </div>
                      <div>
                        <Label className="text-xs sm:text-sm">Phone</Label>
                        <Input 
                          value={document.client.phone} 
                          onChange={e => handleClientChange('phone', e.target.value)} 
                          placeholder="+1 234 567 890" 
                          className="text-sm"
                        />
                      </div>
                      <div className="sm:col-span-2">
                        <Label className="text-xs sm:text-sm">Address</Label>
                        <Input 
                          value={document.client.address} 
                          onChange={e => handleClientChange('address', e.target.value)} 
                          placeholder="Street, City, Country" 
                          className="text-sm"
                        />
                      </div>
                    </div>
                  </CardContent>
                </Card>

                {/* Items */}
                <Card>
                  <CardHeader className="px-4 py-3 sm:px-6">
                    <CardTitle className="text-sm sm:text-base">Line Items</CardTitle>
                  </CardHeader>
                  <CardContent className="px-4 py-3 sm:px-6">
                    <ItemsTable 
                      items={document.items} 
                      onChange={handleItemsChange}
                      autoCalculate={autoCalculate}
                    />
                    {!autoCalculate && (
                      <p className="text-xs text-muted-foreground mt-2">
                        Tip: Edit totals manually in each row
                      </p>
                    )}
                  </CardContent>
                </Card>

                {/* Notes */}
                <Card>
                  <CardHeader className="px-4 py-3 sm:px-6">
                    <CardTitle className="text-sm sm:text-base">Notes</CardTitle>
                  </CardHeader>
                  <CardContent className="px-4 py-3 sm:px-6">
                    <Textarea 
                      value={document.notes} 
                      onChange={e => setDocument({ ...document, notes: e.target.value })} 
                      placeholder="Payment terms, conditions, etc." 
                      rows={3} 
                      className="text-sm"
                    />
                  </CardContent>
                </Card>
              </div>

              {/* Sidebar */}
              <div className="space-y-4 sm:space-y-6">
                <Card>
                  <CardHeader className="px-4 py-3 sm:px-6">
                    <CardTitle className="text-sm sm:text-base">Settings</CardTitle>
                  </CardHeader>
                  <CardContent className="px-4 py-3 sm:px-6 space-y-3 sm:space-y-4">
                    <div>
                      <Label className="text-xs sm:text-sm">Status</Label>
                      <Select 
                        value={document.status} 
                        onValueChange={(v) => setDocument({ 
                          ...document, 
                          status: v as Document['status'] 
                        })}
                      >
                        <SelectTrigger className="text-sm">
                          <SelectValue />
                        </SelectTrigger>
                        <SelectContent>
                          <SelectItem value="draft">Draft</SelectItem>
                          <SelectItem value="sent">Sent</SelectItem>
                          {docType === 'quotation' && (
                            <>
                              <SelectItem value="accepted">Accepted</SelectItem>
                              <SelectItem value="rejected">Rejected</SelectItem>
                            </>
                          )}
                          {docType === 'invoice' && (
                            <>
                              <SelectItem value="paid">Paid</SelectItem>
                              <SelectItem value="overdue">Overdue</SelectItem>
                            </>
                          )}
                        </SelectContent>
                      </Select>
                    </div>
                    
                    {/* Document Date */}
                    <div>
                      <Label className="text-xs sm:text-sm">Document Date</Label>
                      <Input 
                        type="date" 
                        value={formatDateForInput(document.createdAt)} 
                        onChange={e => handleDateChange('createdAt', e.target.value)} 
                        className="text-sm"
                      />
                      <p className="text-xs text-muted-foreground mt-1">
                        Creation date
                      </p>
                    </div>

                    {/* Due Date */}
                    <div>
                      <Label className="text-xs sm:text-sm">Due Date</Label>
                      <Input 
                        type="date" 
                        value={formatDateForInput(document.dueDate)} 
                        onChange={e => handleDateChange('dueDate', e.target.value)} 
                        className="text-sm"
                      />
                    </div>

                    <div>
                      <Label className="text-xs sm:text-sm">Tax Rate (%)</Label>
                      <Input 
                        type="number" 
                        min={0} 
                        max={100} 
                        value={document.taxRate} 
                        onChange={e => handleTaxRateChange(e.target.value)} 
                        className="text-sm"
                      />
                    </div>
                  </CardContent>
                </Card>

                <Card className="bg-primary text-primary-foreground">
                  <CardContent className="p-4 sm:p-6 space-y-2">
                    <div className="flex flex-col sm:flex-row sm:justify-between sm:items-center gap-1 sm:gap-0 text-xs sm:text-sm opacity-80">
                      <span>Subtotal</span>
                      {autoCalculate ? (
                        <span className="font-medium">{formatCurrency(document.subtotal)}</span>
                      ) : (
                        <Input
                          type="number"
                          value={document.subtotal}
                          onChange={(e) => handleManualValueChange('subtotal', e.target.value)}
                          className="w-full sm:w-32 h-7 text-right bg-primary-foreground/10 border-primary-foreground/20 text-primary-foreground text-sm"
                          step="0.01"
                          min="0"
                        />
                      )}
                    </div>
                    <div className="flex flex-col sm:flex-row sm:justify-between sm:items-center gap-1 sm:gap-0 text-xs sm:text-sm opacity-80">
                      <span>Tax ({document.taxRate}%)</span>
                      {autoCalculate ? (
                        <span className="font-medium">{formatCurrency(document.taxAmount)}</span>
                      ) : (
                        <Input
                          type="number"
                          value={document.taxAmount}
                          onChange={(e) => handleManualValueChange('taxAmount', e.target.value)}
                          className="w-full sm:w-32 h-7 text-right bg-primary-foreground/10 border-primary-foreground/20 text-primary-foreground text-sm"
                          step="0.01"
                          min="0"
                        />
                      )}
                    </div>
                    <div className="flex flex-col sm:flex-row sm:justify-between sm:items-center gap-1 sm:gap-0 text-base sm:text-lg md:text-xl font-bold pt-2 border-t border-primary-foreground/20">
                      <span>Total</span>
                      {autoCalculate ? (
                        <span className="font-bold">{formatCurrency(document.total)}</span>
                      ) : (
                        <Input
                          type="number"
                          value={document.total}
                          onChange={(e) => handleManualValueChange('total', e.target.value)}
                          className="w-full sm:w-32 h-8 text-right bg-primary-foreground/10 border-primary-foreground/20 text-primary-foreground font-bold text-base"
                          step="0.01"
                          min="0"
                        />
                      )}
                    </div>
                  </CardContent>
                </Card>
              </div>
            </div>
          </TabsContent>

          <TabsContent value="preview">
            <DocumentPreview document={document} />
            <div className="flex justify-center mt-4 sm:mt-6 no-print">
              <Button onClick={() => window.print()} size="sm" className="w-full sm:w-auto">
                Print / Download PDF
              </Button>
            </div>
          </TabsContent>
        </Tabs>
      </main>
    </div>
  );
};

export default EditDocument;