import type { Endpoint } from "@mp-lb/cutaway-core";
import { Label } from "@/components/ui/label";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";

type EndpointPickerProps = {
  endpoints: Endpoint[];
  selected: string | undefined;
  onSelect: (name: string) => void;
};

/** Chooses which endpoint to call. */
export function EndpointPicker({
  endpoints,
  selected,
  onSelect,
}: EndpointPickerProps) {
  return (
    <div className="grid gap-2">
      <Label htmlFor="endpoint-picker">Endpoint</Label>
      <Select
        onValueChange={(value) => {
          if (typeof value === "string") onSelect(value);
        }}
        value={selected ?? null}
      >
        <SelectTrigger className="w-full" id="endpoint-picker">
          <SelectValue placeholder="Choose an endpoint" />
        </SelectTrigger>
        <SelectContent>
          {endpoints.map(({ name }) => (
            <SelectItem key={name} value={name}>
              {name}
            </SelectItem>
          ))}
        </SelectContent>
      </Select>
    </div>
  );
}
