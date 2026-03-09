// pages/ViewDocument.tsx
import { useParams, useNavigate } from 'react-router-dom';
import { getDocument } from '@/lib/storage';
import { DocumentPreview } from '@/components/DocumentPreview';
import { Button } from '@/components/ui/button';
import { ArrowLeft, Printer, Edit } from 'lucide-react';

const ViewDocument = () => {
  const { id } = useParams<{ id: string }>();
  const navigate = useNavigate();
  const doc = id ? getDocument(id) : undefined;

  if (!doc) {
    return (
      <div className="min-h-screen flex items-center justify-center bg-background p-4">
        <div className="text-center">
          <h1 className="font-display text-xl sm:text-2xl font-bold mb-4">Document Not Found</h1>
          <Button variant="outline" onClick={() => navigate('/')} size="sm" className="w-full sm:w-auto">
            Go Back
          </Button>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-background">
      <header className="border-b border-border bg-card print:hidden sticky top-0 z-10">
        <div className="container flex items-center justify-between h-14 px-4 sm:px-6">
          <Button variant="ghost" size="sm" onClick={() => navigate('/')} className="px-2 sm:px-3">
            <ArrowLeft className="h-4 w-4 mr-1 sm:mr-2" /> 
            <span className="hidden sm:inline">Back</span>
          </Button>
          <h1 className="font-display text-sm sm:text-base md:text-lg font-bold capitalize truncate mx-2">
            {doc.type}: {doc.number}
          </h1>
          <div className="flex items-center gap-2">
            <Button 
              variant="outline" 
              size="sm" 
              onClick={() => navigate(`/edit/${doc.id}`)}
              className="px-2 sm:px-3"
            >
              <Edit className="h-4 w-4 sm:mr-2" />
              <span className="hidden sm:inline">Edit</span>
            </Button>
            <Button onClick={() => window.print()} size="sm" className="px-2 sm:px-3">
              <Printer className="h-4 w-4 sm:mr-2" />
              <span className="hidden sm:inline">Print</span>
            </Button>
          </div>
        </div>
      </header>
      <main className="container px-4 sm:px-6 py-4 sm:py-8">
        <DocumentPreview document={doc} />
      </main>
    </div>
  );
};

export default ViewDocument;