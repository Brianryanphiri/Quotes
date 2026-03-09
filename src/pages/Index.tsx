// pages/Dashboard.tsx
import { useState, useMemo } from 'react';
import { Link } from 'react-router-dom';
import { getDocuments, deleteDocument } from '@/lib/storage';
import { Document, DocumentType } from '@/types/document';
import { StatusBadge } from '@/components/StatusBadge';
import { Button } from '@/components/ui/button';
import { Card, CardContent } from '@/components/ui/card';
import { Tabs, TabsList, TabsTrigger, TabsContent } from '@/components/ui/tabs';
import { 
  Plus, 
  FileText, 
  Receipt, 
  Trash2, 
  Eye, 
  Edit, 
  DollarSign, 
  Clock, 
  CheckCircle,
  Menu,
  X,
  Filter
} from 'lucide-react';
import kayvanLogo from '@/assets/kayvan-logo.jpg';
import { Sheet, SheetContent, SheetTrigger } from '@/components/ui/sheet';
import { Input } from '@/components/ui/input';
import { Search } from 'lucide-react';

const Dashboard = () => {
  const [docs, setDocs] = useState<Document[]>(getDocuments());
  const [tab, setTab] = useState<'all' | DocumentType>('all');
  const [searchTerm, setSearchTerm] = useState('');
  const [isMobileMenuOpen, setIsMobileMenuOpen] = useState(false);

  const filtered = useMemo(() => {
    let filtered = docs;
    
    // Filter by type
    if (tab !== 'all') {
      filtered = filtered.filter(d => d.type === tab);
    }
    
    // Filter by search
    if (searchTerm) {
      const term = searchTerm.toLowerCase();
      filtered = filtered.filter(d => 
        d.number.toLowerCase().includes(term) ||
        d.client.name.toLowerCase().includes(term) ||
        d.client.email?.toLowerCase().includes(term)
      );
    }
    
    return filtered;
  }, [docs, tab, searchTerm]);

  const stats = useMemo(() => {
    const quotes = docs.filter(d => d.type === 'quotation');
    const invoices = docs.filter(d => d.type === 'invoice');
    const totalRevenue = invoices.filter(d => d.status === 'paid').reduce((s, d) => s + d.total, 0);
    const pending = invoices.filter(d => d.status === 'sent' || d.status === 'overdue').reduce((s, d) => s + d.total, 0);
    return { 
      quotes: quotes.length, 
      invoices: invoices.length, 
      totalRevenue, 
      pending 
    };
  }, [docs]);

  const handleDelete = (id: string) => {
    if (window.confirm('Are you sure you want to delete this document?')) {
      deleteDocument(id);
      setDocs(getDocuments());
    }
  };

  // Format currency
  const formatCurrency = (amount: number) => {
    return amount.toLocaleString('en-US', {
      minimumFractionDigits: 2,
      maximumFractionDigits: 2
    });
  };

  // Format date consistently
  const formatDate = (dateString: string) => {
    if (!dateString) return 'N/A';
    
    try {
      let date: Date;
      
      if (dateString.includes('T')) {
        date = new Date(dateString);
      } else if (dateString.includes('-')) {
        const [year, month, day] = dateString.split('-').map(Number);
        date = new Date(year, month - 1, day);
      } else {
        date = new Date(dateString);
      }
      
      if (isNaN(date.getTime())) {
        return 'Invalid date';
      }
      
      return date.toLocaleDateString('en-US', {
        year: 'numeric',
        month: 'short',
        day: 'numeric'
      });
    } catch (error) {
      console.error('Error formatting date:', error);
      return 'Invalid date';
    }
  };

  // Get relative time
  const getRelativeTime = (dateString: string) => {
    if (!dateString) return '';
    
    try {
      let date: Date;
      
      if (dateString.includes('T')) {
        date = new Date(dateString);
      } else {
        const [year, month, day] = dateString.split('-').map(Number);
        date = new Date(year, month - 1, day);
      }
      
      const now = new Date();
      const diffTime = now.getTime() - date.getTime();
      const diffDays = Math.round(diffTime / (1000 * 60 * 60 * 24));
      
      if (diffDays === 0) return 'Today';
      if (diffDays === 1) return 'Yesterday';
      if (diffDays < 7) return `${diffDays} days ago`;
      if (diffDays < 30) return `${Math.floor(diffDays / 7)} weeks ago`;
      if (diffDays < 365) return `${Math.floor(diffDays / 30)} months ago`;
      return `${Math.floor(diffDays / 365)} years ago`;
    } catch (error) {
      return '';
    }
  };

  return (
    <div className="min-h-screen bg-background">
      {/* Header */}
      <header className="border-b border-border bg-card sticky top-0 z-10">
        <div className="container px-4 sm:px-6">
          {/* Top Row */}
          <div className="flex items-center justify-between h-16">
            <div className="flex items-center gap-2 sm:gap-3">
              <img 
                src={kayvanLogo} 
                alt="Kayvan Investments" 
                className="h-8 w-8 sm:h-10 sm:w-10 rounded-full object-cover border-2 border-primary/20" 
              />
              <span className="font-display text-base sm:text-lg font-bold text-foreground truncate max-w-[150px] sm:max-w-none">
                Kayvan Investments
              </span>
            </div>
            
            {/* Desktop Actions */}
            <div className="hidden sm:flex gap-2">
              <Button asChild size="sm">
                <Link to="/create/quotation">
                  <FileText className="h-4 w-4 mr-2" /> New Quotation
                </Link>
              </Button>
              <Button asChild variant="outline" size="sm" className="border-accent text-accent hover:bg-accent hover:text-accent-foreground">
                <Link to="/create/invoice">
                  <Receipt className="h-4 w-4 mr-2" /> New Invoice
                </Link>
              </Button>
            </div>

            {/* Mobile Menu Button */}
            <div className="flex sm:hidden">
              <Sheet open={isMobileMenuOpen} onOpenChange={setIsMobileMenuOpen}>
                <SheetTrigger asChild>
                  <Button variant="ghost" size="icon">
                    <Menu className="h-5 w-5" />
                  </Button>
                </SheetTrigger>
                <SheetContent side="right" className="w-[300px] sm:hidden">
                  <div className="flex flex-col h-full">
                    <div className="flex items-center justify-between mb-6">
                      <span className="font-display font-bold">Menu</span>
                      <Button variant="ghost" size="icon" onClick={() => setIsMobileMenuOpen(false)}>
                        <X className="h-4 w-4" />
                      </Button>
                    </div>
                    <div className="space-y-4">
                      <Button asChild className="w-full" onClick={() => setIsMobileMenuOpen(false)}>
                        <Link to="/create/quotation">
                          <FileText className="h-4 w-4 mr-2" /> New Quotation
                        </Link>
                      </Button>
                      <Button asChild variant="outline" className="w-full border-accent text-accent" onClick={() => setIsMobileMenuOpen(false)}>
                        <Link to="/create/invoice">
                          <Receipt className="h-4 w-4 mr-2" /> New Invoice
                        </Link>
                      </Button>
                    </div>
                  </div>
                </SheetContent>
              </Sheet>
            </div>
          </div>

          {/* Search Bar */}
          <div className="pb-3 sm:pb-4">
            <div className="relative">
              <Search className="absolute left-3 top-1/2 transform -translate-y-1/2 h-4 w-4 text-muted-foreground" />
              <Input
                placeholder="Search documents..."
                value={searchTerm}
                onChange={(e) => setSearchTerm(e.target.value)}
                className="pl-9 w-full text-sm"
              />
            </div>
          </div>
        </div>
      </header>

      <main className="container px-4 sm:px-6 py-4 sm:py-8">
        {/* Stats - Responsive Grid */}
        <div className="grid grid-cols-2 lg:grid-cols-4 gap-3 sm:gap-4 mb-6 sm:mb-8">
          <Card className="hover:shadow-md transition-shadow">
            <CardContent className="p-3 sm:p-6 flex items-center gap-2 sm:gap-4">
              <div className="h-8 w-8 sm:h-12 sm:w-12 rounded-lg bg-primary/10 flex items-center justify-center shrink-0">
                <FileText className="h-4 w-4 sm:h-6 sm:w-6 text-primary" />
              </div>
              <div className="min-w-0">
                <p className="text-lg sm:text-2xl font-bold">{stats.quotes}</p>
                <p className="text-xs sm:text-sm text-muted-foreground truncate">Quotations</p>
              </div>
            </CardContent>
          </Card>
          <Card className="hover:shadow-md transition-shadow">
            <CardContent className="p-3 sm:p-6 flex items-center gap-2 sm:gap-4">
              <div className="h-8 w-8 sm:h-12 sm:w-12 rounded-lg bg-accent/10 flex items-center justify-center shrink-0">
                <Receipt className="h-4 w-4 sm:h-6 sm:w-6 text-accent" />
              </div>
              <div className="min-w-0">
                <p className="text-lg sm:text-2xl font-bold">{stats.invoices}</p>
                <p className="text-xs sm:text-sm text-muted-foreground truncate">Invoices</p>
              </div>
            </CardContent>
          </Card>
          <Card className="hover:shadow-md transition-shadow">
            <CardContent className="p-3 sm:p-6 flex items-center gap-2 sm:gap-4">
              <div className="h-8 w-8 sm:h-12 sm:w-12 rounded-lg bg-green-500/10 flex items-center justify-center shrink-0">
                <DollarSign className="h-4 w-4 sm:h-6 sm:w-6 text-green-600" />
              </div>
              <div className="min-w-0">
                <p className="text-lg sm:text-2xl font-bold truncate">{formatCurrency(stats.totalRevenue)}</p>
                <p className="text-xs sm:text-sm text-muted-foreground truncate">Revenue</p>
              </div>
            </CardContent>
          </Card>
          <Card className="hover:shadow-md transition-shadow">
            <CardContent className="p-3 sm:p-6 flex items-center gap-2 sm:gap-4">
              <div className="h-8 w-8 sm:h-12 sm:w-12 rounded-lg bg-yellow-500/10 flex items-center justify-center shrink-0">
                <Clock className="h-4 w-4 sm:h-6 sm:w-6 text-yellow-600" />
              </div>
              <div className="min-w-0">
                <p className="text-lg sm:text-2xl font-bold truncate">{formatCurrency(stats.pending)}</p>
                <p className="text-xs sm:text-sm text-muted-foreground truncate">Pending</p>
              </div>
            </CardContent>
          </Card>
        </div>

        {/* Tabs & List */}
        <div className="mb-4 sm:mb-6">
          <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 sm:gap-4 mb-4">
            <h2 className="font-display text-xl sm:text-2xl font-bold">Documents</h2>
            
            {/* Mobile Filter */}
            <div className="flex sm:hidden items-center gap-2">
              <Button 
                variant="outline" 
                size="sm" 
                className="flex-1"
                onClick={() => {
                  const tabs = ['all', 'quotation', 'invoice'];
                  const currentIndex = tabs.indexOf(tab);
                  const nextTab = tabs[(currentIndex + 1) % tabs.length] as typeof tab;
                  setTab(nextTab);
                }}
              >
                <Filter className="h-4 w-4 mr-2" />
                Filter: {tab === 'all' ? 'All' : tab === 'quotation' ? 'Quotations' : 'Invoices'}
              </Button>
            </div>

            {/* Desktop Tabs */}
            <Tabs value={tab} onValueChange={(v) => setTab(v as typeof tab)} className="hidden sm:block">
              <TabsList>
                <TabsTrigger value="all">All ({docs.length})</TabsTrigger>
                <TabsTrigger value="quotation">Quotations ({stats.quotes})</TabsTrigger>
                <TabsTrigger value="invoice">Invoices ({stats.invoices})</TabsTrigger>
              </TabsList>
            </Tabs>
          </div>

          {/* Mobile Tabs Indicator */}
          <div className="sm:hidden text-xs text-muted-foreground mb-2">
            Showing {filtered.length} {tab === 'all' ? 'documents' : tab === 'quotation' ? 'quotations' : 'invoices'}
          </div>

          {/* Documents List */}
          {filtered.length === 0 ? (
            <Card>
              <CardContent className="py-12 sm:py-16 text-center">
                <CheckCircle className="h-10 w-10 sm:h-12 sm:w-12 mx-auto text-muted-foreground/30 mb-4" />
                <p className="text-sm sm:text-base text-muted-foreground font-medium">No documents found</p>
                <p className="text-xs sm:text-sm text-muted-foreground mt-1 px-4">
                  {searchTerm 
                    ? "Try adjusting your search" 
                    : `Create your first ${tab === 'all' ? 'document' : tab} to get started.`}
                </p>
                {!searchTerm && (
                  <div className="flex flex-col sm:flex-row gap-2 justify-center mt-4 px-4">
                    {tab !== 'invoice' && (
                      <Button asChild size="sm" className="w-full sm:w-auto">
                        <Link to="/create/quotation">
                          <FileText className="h-4 w-4 mr-2" /> New Quotation
                        </Link>
                      </Button>
                    )}
                    {tab !== 'quotation' && (
                      <Button asChild variant="outline" size="sm" className="w-full sm:w-auto">
                        <Link to="/create/invoice">
                          <Receipt className="h-4 w-4 mr-2" /> New Invoice
                        </Link>
                      </Button>
                    )}
                  </div>
                )}
              </CardContent>
            </Card>
          ) : (
            <div className="space-y-3">
              {filtered
                .sort((a, b) => {
                  const dateA = a.createdAt.includes('T') ? new Date(a.createdAt) : new Date(a.createdAt + 'T00:00:00');
                  const dateB = b.createdAt.includes('T') ? new Date(b.createdAt) : new Date(b.createdAt + 'T00:00:00');
                  return dateB.getTime() - dateA.getTime();
                })
                .map(doc => (
                  <Card key={doc.id} className="hover:shadow-md transition-shadow group">
                    <CardContent className="p-3 sm:p-4">
                      <div className="flex items-start gap-3 sm:gap-4">
                        {/* Icon */}
                        <div className={`h-10 w-10 sm:h-12 sm:w-12 rounded-lg flex items-center justify-center shrink-0 ${
                          doc.type === 'quotation' ? 'bg-primary/10' : 'bg-accent/10'
                        }`}>
                          {doc.type === 'quotation' ? 
                            <FileText className="h-5 w-5 sm:h-6 sm:w-6 text-primary" /> : 
                            <Receipt className="h-5 w-5 sm:h-6 sm:w-6 text-accent" />
                          }
                        </div>

                        {/* Content - Takes remaining space */}
                        <div className="flex-1 min-w-0">
                          {/* Top Row */}
                          <div className="flex flex-wrap items-start justify-between gap-2">
                            <div className="min-w-0 flex-1">
                              <div className="flex flex-wrap items-center gap-2">
                                <span className="font-semibold text-xs sm:text-sm truncate max-w-[120px] sm:max-w-none">
                                  {doc.number}
                                </span>
                                <StatusBadge status={doc.status} />
                              </div>
                              <p className="text-xs sm:text-sm text-muted-foreground truncate mt-0.5">
                                {doc.client.name}
                              </p>
                            </div>
                            <span className="font-bold text-base sm:text-lg whitespace-nowrap">
                              {formatCurrency(doc.total)}
                            </span>
                          </div>

                          {/* Bottom Row - Date and Actions */}
                          <div className="flex items-center justify-between mt-2">
                            <div className="flex flex-col xs:flex-row xs:items-center gap-1 xs:gap-2">
                              <span className="text-xs text-muted-foreground">
                                {formatDate(doc.createdAt)}
                              </span>
                              <span className="hidden xs:inline text-xs text-muted-foreground/50">•</span>
                              <span className="text-xs text-muted-foreground/70 italic">
                                {getRelativeTime(doc.createdAt)}
                              </span>
                            </div>
                            
                            {/* Actions - Always visible on mobile */}
                            <div className="flex gap-1">
                              <Button variant="ghost" size="icon" asChild className="h-8 w-8 sm:h-9 sm:w-9" title="View">
                                <Link to={`/view/${doc.id}`}>
                                  <Eye className="h-3.5 w-3.5 sm:h-4 sm:w-4" />
                                </Link>
                              </Button>
                              <Button variant="ghost" size="icon" asChild className="h-8 w-8 sm:h-9 sm:w-9" title="Edit">
                                <Link to={`/edit/${doc.id}`}>
                                  <Edit className="h-3.5 w-3.5 sm:h-4 sm:w-4" />
                                </Link>
                              </Button>
                              <Button 
                                variant="ghost" 
                                size="icon" 
                                onClick={() => handleDelete(doc.id)} 
                                className="h-8 w-8 sm:h-9 sm:w-9 text-destructive hover:text-destructive hover:bg-destructive/10"
                                title="Delete"
                              >
                                <Trash2 className="h-3.5 w-3.5 sm:h-4 sm:w-4" />
                              </Button>
                            </div>
                          </div>
                        </div>
                      </div>
                    </CardContent>
                  </Card>
                ))}
            </div>
          )}
        </div>

        {/* Footer */}
        <div className="mt-8 sm:mt-12 pt-4 sm:pt-6 border-t border-border text-center text-xs text-muted-foreground">
          <p>Kayvan Investments - Professional Investment Solutions</p>
          <p className="mt-1 px-4 break-words">Lilongwe, Malawi | Tel: +265 995 89 06 31 | Email: info@kayvaninvestments.com</p>
        </div>
      </main>
    </div>
  );
};

export default Dashboard;