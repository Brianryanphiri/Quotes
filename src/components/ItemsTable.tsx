// components/ItemsTable.tsx
import { useState, useEffect } from 'react';
import { LineItem } from '@/types/document';
import { generateId } from '@/lib/storage';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Trash2, Plus } from 'lucide-react';

interface Props {
  items: LineItem[];
  onChange: (items: LineItem[]) => void;
  autoCalculate?: boolean;
}

// Formatted Number Input Component
const FormattedNumberInput = ({ 
  value, 
  onChange, 
  min = 0, 
  step = 1,
  placeholder,
  disabled = false,
  className = ''
}: { 
  value: number; 
  onChange: (value: number) => void; 
  min?: number;
  step?: number;
  placeholder?: string;
  disabled?: boolean;
  className?: string;
}) => {
  const [displayValue, setDisplayValue] = useState('');
  const [isFocused, setIsFocused] = useState(false);

  // Update display value when value changes externally or when not focused
  useEffect(() => {
    if (!isFocused && value !== undefined && !isNaN(value)) {
      if (step === 1) {
        setDisplayValue(value.toLocaleString('en-US'));
      } else {
        setDisplayValue(value.toLocaleString('en-US', { 
          minimumFractionDigits: 2, 
          maximumFractionDigits: 2 
        }));
      }
    } else if (!isFocused && (value === undefined || isNaN(value))) {
      setDisplayValue('');
    }
  }, [value, step, isFocused]);

  const handleFocus = () => {
    setIsFocused(true);
    // When focusing, show the raw number without formatting
    if (value !== undefined && !isNaN(value)) {
      setDisplayValue(value.toString());
    } else {
      setDisplayValue('');
    }
  };

  const handleChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    if (disabled) return;
    
    const rawValue = e.target.value;
    
    // Allow empty input
    if (rawValue === '') {
      setDisplayValue('');
      onChange(0);
      return;
    }

    // Check if it's a valid number (including partial numbers like "1" or "1.")
    const isValidNumber = /^-?\d*\.?\d*$/.test(rawValue);
    
    if (isValidNumber) {
      setDisplayValue(rawValue);
      
      // Only update the actual value if we have a complete number
      if (rawValue !== '-' && rawValue !== '.' && !rawValue.endsWith('.')) {
        const numValue = parseFloat(rawValue);
        if (!isNaN(numValue)) {
          // Check min constraint
          if (min !== undefined && numValue < min) {
            setDisplayValue(min.toString());
            onChange(min);
            return;
          }
          onChange(numValue);
        }
      }
    }
  };

  const handleBlur = () => {
    setIsFocused(false);
    
    if (disabled) return;
    
    // Format with commas on blur
    if (value !== undefined && !isNaN(value)) {
      if (step === 1) {
        setDisplayValue(value.toLocaleString('en-US'));
      } else {
        setDisplayValue(value.toLocaleString('en-US', { 
          minimumFractionDigits: 2, 
          maximumFractionDigits: 2 
        }));
      }
    } else {
      setDisplayValue('');
    }
  };

  const handleKeyDown = (e: React.KeyboardEvent<HTMLInputElement>) => {
    if (disabled) return;
    
    // Allow: backspace, delete, tab, escape, enter, decimal points, numbers, arrow keys
    const allowedKeys = [
      'Backspace', 'Delete', 'Tab', 'Escape', 'Enter', 
      '.', '-', 'ArrowLeft', 'ArrowRight', 'ArrowUp', 'ArrowDown', 'Home', 'End'
    ];
    
    if (allowedKeys.includes(e.key)) {
      // Allow these keys
      return;
    }
    
    // Allow number keys
    if (e.key >= '0' && e.key <= '9') {
      return;
    }
    
    e.preventDefault();
  };

  return (
    <Input
      type="text"
      inputMode="decimal"
      value={displayValue}
      onChange={handleChange}
      onFocus={handleFocus}
      onBlur={handleBlur}
      onKeyDown={handleKeyDown}
      placeholder={placeholder}
      disabled={disabled}
      className={`text-right ${disabled ? 'opacity-50 cursor-not-allowed' : ''} ${className}`}
    />
  );
};

export function ItemsTable({ items, onChange, autoCalculate = true }: Props) {
  const addItem = () => {
    onChange([...items, { id: generateId(), description: '', quantity: 1, unitPrice: 0, total: 0 }]);
  };

  const updateItem = (id: string, field: keyof LineItem, value: string | number) => {
    const updated = items.map(item => {
      if (item.id !== id) return item;
      
      const newItem = { ...item, [field]: value };
      
      // Recalculate total if autoCalculate is enabled and relevant fields change
      if (autoCalculate && (field === 'quantity' || field === 'unitPrice')) {
        const quantity = field === 'quantity' ? Number(value) : item.quantity;
        const unitPrice = field === 'unitPrice' ? Number(value) : item.unitPrice;
        newItem.total = quantity * unitPrice;
      }
      
      // If manually editing total and autoCalculate is off, just set the total
      if (!autoCalculate && field === 'total') {
        newItem.total = Number(value);
      }
      
      return newItem;
    });
    onChange(updated);
  };

  const removeItem = (id: string) => {
    if (items.length > 1) {
      onChange(items.filter(i => i.id !== id));
    }
  };

  // Format currency for display
  const formatCurrency = (amount: number) => {
    return amount.toLocaleString('en-US', {
      minimumFractionDigits: 2,
      maximumFractionDigits: 2
    });
  };

  return (
    <div className="space-y-3">
      {/* Header */}
      <div className="grid grid-cols-[1fr_100px_120px_120px_40px] gap-2 text-xs font-medium text-muted-foreground px-1">
        <div>Description</div>
        <div className="text-right">Quantity</div>
        <div className="text-right">Unit Price</div>
        <div className="text-right">Total</div>
        <div></div>
      </div>

      {/* Items */}
      {items.map((item) => (
        <div key={item.id} className="grid grid-cols-[1fr_100px_120px_120px_40px] gap-2 items-start">
          <Input
            placeholder="Item description"
            value={item.description}
            onChange={e => updateItem(item.id, 'description', e.target.value)}
            className="w-full"
          />
          
          <FormattedNumberInput
            value={item.quantity}
            onChange={(value) => updateItem(item.id, 'quantity', value)}
            min={1}
            step={1}
            placeholder="Qty"
            disabled={!autoCalculate} // Quantity can only be edited in auto mode
          />
          
          <FormattedNumberInput
            value={item.unitPrice}
            onChange={(value) => updateItem(item.id, 'unitPrice', value)}
            min={0}
            step={0.01}
            placeholder="Price"
            disabled={!autoCalculate} // Unit price can only be edited in auto mode
          />
          
          {autoCalculate ? (
            <div className="text-sm font-medium px-3 py-2 text-right bg-muted/30 rounded-md">
              {formatCurrency(item.total)}
            </div>
          ) : (
            <FormattedNumberInput
              value={item.total}
              onChange={(value) => updateItem(item.id, 'total', value)}
              min={0}
              step={0.01}
              placeholder="Total"
              className="bg-muted/30"
            />
          )}
          
          <Button 
            variant="ghost" 
            size="icon" 
            onClick={() => removeItem(item.id)} 
            className="h-9 w-9 text-muted-foreground hover:text-destructive"
            disabled={items.length === 1}
          >
            <Trash2 className="h-4 w-4" />
          </Button>
        </div>
      ))}

      {/* Add Item Button */}
      <Button 
        variant="outline" 
        size="sm" 
        onClick={addItem} 
        className="mt-4 w-full"
      >
        <Plus className="h-4 w-4 mr-2" /> 
        Add Item
      </Button>

      {/* Mode indicator */}
      <div className="text-xs text-muted-foreground mt-2 text-right">
        {autoCalculate ? (
          <span className="text-green-600 dark:text-green-400">✓ Auto-calculate mode: Edit quantity/price to update totals</span>
        ) : (
          <span className="text-amber-600 dark:text-amber-400">✎ Manual mode: Edit totals directly</span>
        )}
      </div>
    </div>
  );
}