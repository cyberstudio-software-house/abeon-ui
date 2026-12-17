import * as React from "react";
import { Search, X } from "lucide-react";
import { cn } from "../lib/utils";

export interface InputProps extends React.ComponentProps<"input"> {
  error?: boolean;
  /** Smaller control for dense forms: `h-8`, tighter padding. */
  compact?: boolean;
  leadingIcon?: React.ReactNode;
  trailingIcon?: React.ReactNode;
  onClear?: () => void;
}

const Input = React.forwardRef<HTMLInputElement, InputProps>(
  (
    {
      className,
      type,
      error,
      compact,
      leadingIcon,
      trailingIcon,
      onClear,
      value,
      defaultValue,
      onChange,
      ...props
    },
    ref,
  ) => {
    const [typedValue, setTypedValue] = React.useState(defaultValue ?? "");
    const hasValue = (value ?? typedValue) !== "";
    const innerRef = React.useRef<HTMLInputElement | null>(null);
    React.useImperativeHandle(ref, () => innerRef.current as HTMLInputElement);
    const handleClear = () => {
      if (value === undefined && innerRef.current) {
        innerRef.current.value = "";
        setTypedValue("");
      }
      onClear?.();
    };
    const showClear = !!onClear && hasValue;
    const showTrailing = !!trailingIcon && !showClear;
    const hasAddons = !!leadingIcon || !!onClear || showTrailing;

    const ariaInvalid = error || props["aria-invalid"];
    const handleChange = (event: React.ChangeEvent<HTMLInputElement>) => {
      setTypedValue(event.target.value);
      onChange?.(event);
    };

    const inputClasses = cn(
      "flex h-9 w-full rounded-lg border border-input bg-background px-3 py-2 text-body ring-offset-background file:border-0 file:bg-transparent file:text-body file:font-medium file:text-foreground placeholder:text-muted-foreground focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-2 disabled:cursor-not-allowed disabled:opacity-50 aria-[invalid=true]:border-destructive",
      compact && "h-8 rounded-md px-2.5 py-1",
      error && "border-destructive focus-visible:ring-destructive",
      leadingIcon && "pl-9",
      (showClear || showTrailing) && "pr-9",
      className,
    );

    if (!hasAddons) {
      return (
        <input
          type={type}
          ref={innerRef}
          className={inputClasses}
          value={value}
          defaultValue={defaultValue}
          onChange={handleChange}
          {...props}
          aria-invalid={ariaInvalid}
        />
      );
    }

    return (
      <div className="relative">
        {leadingIcon && (
          <span className="absolute left-3 top-1/2 -translate-y-1/2 flex h-4 w-4 items-center justify-center text-muted-foreground pointer-events-none [&>svg]:h-4 [&>svg]:w-4">
            {leadingIcon}
          </span>
        )}
        <input
          type={type}
          ref={innerRef}
          className={inputClasses}
          value={value}
          defaultValue={defaultValue}
          onChange={handleChange}
          {...props}
          aria-invalid={ariaInvalid}
        />
        {showClear && (
          <button
            type="button"
            onClick={handleClear}
            aria-label="Wyczyść"
            className="absolute right-1.5 top-1/2 inline-flex h-6 w-6 -translate-y-1/2 items-center justify-center rounded hover:bg-muted-hover transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring"
          >
            <X aria-hidden="true" className="h-3.5 w-3.5 text-muted-foreground" />
          </button>
        )}
        {showTrailing && (
          <span className="absolute right-3 top-1/2 -translate-y-1/2 flex h-4 w-4 items-center justify-center text-muted-foreground pointer-events-none [&>svg]:h-4 [&>svg]:w-4">
            {trailingIcon}
          </span>
        )}
      </div>
    );
  },
);
Input.displayName = "Input";

interface SearchInputProps extends Omit<InputProps, "type" | "leadingIcon"> {
  onClear?: () => void;
}

const SearchInput = React.forwardRef<HTMLInputElement, SearchInputProps>(
  (props, ref) => <Input type="search" leadingIcon={<Search />} ref={ref} {...props} />,
);
SearchInput.displayName = "SearchInput";

export { Input, SearchInput };
