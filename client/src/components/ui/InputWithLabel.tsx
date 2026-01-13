import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { cn } from "@/lib/utils";
import React from "react";

interface InputWithLabelProps extends Omit<React.InputHTMLAttributes<HTMLInputElement>, 'onChange'> {
  label: string;
  suffix?: string;
  id: string;
  value: string;
  onChange: (value: string) => void;
  isNumeric?: boolean;
  labelClassName?: string;
}

export const InputWithLabel = React.forwardRef<HTMLInputElement, InputWithLabelProps>(
  ({ label, suffix, className, id, value, onChange, isNumeric, labelClassName, ...props }, ref) => {
    const handleChange = (e: React.ChangeEvent<HTMLInputElement>) => {
      let val = e.target.value;
      
      if (isNumeric) {
        // Replace comma with dot from numpad
        val = val.replace(',', '.');
        // Only allow numbers and decimal point
        if (val !== "" && !/^\d*\.?\d*$/.test(val)) return;
      }
      
      onChange(val);
    };

    // Format for display if numeric and not focused
    const [isFocused, setIsFocused] = React.useState(false);
    
    const displayValue = React.useMemo(() => {
      if (!isNumeric || isFocused || value === "") return value;
      const num = parseFloat(value);
      if (isNaN(num)) return value;
      return num.toLocaleString('mk-MK');
    }, [value, isNumeric, isFocused]);

    return (
      <div className="space-y-2">
        <Label htmlFor={id} className={cn("text-sm font-medium text-slate-600 ml-1", labelClassName)}>
          {label}
        </Label>
        <div className="relative group">
          <Input
            ref={ref}
            id={id}
            type="text"
            inputMode={isNumeric ? "decimal" : "text"}
            className={cn(
              "input-premium pl-4 pr-12 py-6 text-lg rounded-xl text-slate-900 bg-white",
              className
            )}
            value={displayValue}
            onChange={handleChange}
            onFocus={() => setIsFocused(true)}
            onBlur={() => setIsFocused(false)}
            {...props}
          />
          {suffix && (
            <div className="absolute right-4 top-1/2 -translate-y-1/2 text-slate-400 font-medium pointer-events-none group-focus-within:text-blue-500 transition-colors">
              {suffix}
            </div>
          )}
        </div>
      </div>
    );
  }
);

InputWithLabel.displayName = "InputWithLabel";
