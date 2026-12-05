import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";

export type Option = { value: string; label: string };

type OptionSelectProps = {
  id?: string;
  label?: string;
  value: string | undefined;
  options: Option[];
  placeholder?: string;
  invalid?: boolean;
  onChange: (value: string) => void;
};

/** A select over a fixed list of labelled options. */
export function OptionSelect({
  id,
  label,
  value,
  options,
  placeholder,
  invalid,
  onChange,
}: OptionSelectProps) {
  return (
    <Select
      items={Object.fromEntries(
        options.map((option) => [option.value, option.label]),
      )}
      onValueChange={(next) => {
        if (typeof next === "string") onChange(next);
      }}
      value={value ?? null}
    >
      <SelectTrigger
        aria-invalid={invalid}
        aria-label={label}
        className="w-full"
        id={id}
        size="sm"
      >
        <SelectValue placeholder={placeholder} />
      </SelectTrigger>
      <SelectContent>
        {options.map((option) => (
          <SelectItem key={option.value} value={option.value}>
            {option.label}
          </SelectItem>
        ))}
      </SelectContent>
    </Select>
  );
}
