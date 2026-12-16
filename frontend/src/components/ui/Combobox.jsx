import { useState, useEffect, useRef } from 'react';
import { ChevronDown } from 'lucide-react';

export default function Combobox({ label, placeholder, value, onChange, options, required = false, searchable = true, icon: Icon = null }) {
  const [showOptions, setShowOptions] = useState(false);
  const [inputValue, setInputValue] = useState('');
  const timeoutRef = useRef(null);

  // Sync the display value when the parent 'value' changes
  useEffect(() => {
    const matched = options.find(opt => opt.value === value);
    if (matched && matched.value !== '') {
      setInputValue(matched.displayPrimary);
    } else {
      setInputValue(value || '');
    }
  }, [value, options]);

  const filteredOptions = searchable 
    ? options.filter(opt => {
        if (!inputValue && !value) return true;
        
        // Pin the reset/empty option to the top so it is always available to clear the filter
        if (opt.value === '') return true;

        // When searching, we only filter if the user is typing something that isn't the current value's display name
        const currentDisplay = options.find(o => o.value === value)?.displayPrimary || '';
        if (inputValue === currentDisplay) return true; // Don't filter if they just selected an option
        
        const lowerVal = inputValue.toLowerCase();
        return (opt.displayPrimary || '').toLowerCase().includes(lowerVal) || 
               (opt.displaySecondary || '').toLowerCase().includes(lowerVal);
      })
    : options; // If not searchable, always show all options

  const handleInputChange = (e) => {
    if (!searchable) return;
    const newVal = e.target.value;
    setInputValue(newVal);
    setShowOptions(true);

    // Debounce the call to parent onChange to prevent API spam / lag
    if (timeoutRef.current) clearTimeout(timeoutRef.current);
    timeoutRef.current = setTimeout(() => {
      onChange(newVal);
    }, 400);
  };

  const handleOptionSelect = (opt) => {
    if (timeoutRef.current) clearTimeout(timeoutRef.current);
    if (opt.value === '') {
      setInputValue(''); // Let the placeholder handle default text
    } else {
      setInputValue(opt.displayPrimary);
    }
    onChange(opt.value);
    setShowOptions(false);
  };

  return (
    <div className="relative">
      <label className="text-xs font-bold uppercase tracking-widest text-muted-foreground block mb-2">
        {label}
      </label>
      {/* z-10: input-premium uses backdrop-blur, and backdrop-filter creates a
          stacking context. Without an explicit z-index the input — later in DOM
          order — paints over these icons and its background hides them. */}
      {Icon && (
        <Icon
          aria-hidden="true"
          className="absolute left-3.5 top-[2.55rem] z-10 w-4 h-4 text-muted-foreground pointer-events-none"
        />
      )}
      <ChevronDown
        aria-hidden="true"
        className="absolute right-3.5 top-[2.55rem] z-10 w-4 h-4 text-muted-foreground pointer-events-none"
      />
      <input
        type="text"
        placeholder={placeholder}
        value={inputValue}
        onChange={handleInputChange}
        onMouseDown={(e) => {
          if (document.activeElement === e.target) {
            setShowOptions(!showOptions);
          }
        }}
        onFocus={(e) => {
          if (searchable) {
            const target = e.target;
            setTimeout(() => target.select(), 0);
          }
          setShowOptions(true);
        }}
        onBlur={() => setShowOptions(false)}
        readOnly={!searchable}
        className={`input-premium pr-10 ${Icon ? 'pl-10' : ''} ${!searchable ? 'cursor-pointer caret-transparent' : ''}`}
        required={required}
      />
      
      {showOptions && (
        <ul className="absolute left-0 right-0 top-full mt-1.5 bg-card border border-border rounded-lg shadow-lg z-50 max-h-48 overflow-y-auto py-1.5 animate-in fade-in slide-in-from-top-1">
          {filteredOptions.map((opt, i) => (
            <li 
              key={i} 
              className="px-3.5 py-1.5 hover:bg-muted/50 cursor-pointer text-sm transition-colors border-b border-border/40 last:border-0"
              onMouseDown={(e) => {
                e.preventDefault();
                handleOptionSelect(opt);
              }}
            >
              <span className={`font-medium ${opt.value === '' ? 'text-muted-foreground italic' : 'text-foreground'}`}>
                {opt.displayPrimary}
              </span> 
              {opt.displaySecondary && <span className="text-muted-foreground ml-1.5">— {opt.displaySecondary}</span>}
            </li>
          ))}
          {inputValue && filteredOptions.length === 0 && (
            <li className="px-3.5 py-1.5 text-sm font-medium text-muted-foreground text-center animate-fade-in">
              Not found
            </li>
          )}
          {!inputValue && filteredOptions.length === 0 && (
            <li className="px-3.5 py-1.5 text-sm font-medium text-muted-foreground text-center">
              No options
            </li>
          )}
        </ul>
      )}
    </div>
  );
}
