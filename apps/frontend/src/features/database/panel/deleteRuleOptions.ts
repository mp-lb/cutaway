import type { Option } from "@/components/OptionSelect";

/** What happens to this row when the row it links to is deleted. */
export const deleteRuleOptions: Option[] = [
  { value: "block", label: "Stop the delete" },
  { value: "cascade", label: "Delete this row too" },
  { value: "clear", label: "Clear the link" },
];
