import * as Blockly from "blockly";

/**
 * A dropdown of names that can change, such as saved queries. It keeps a
 * name that's no longer in the list, so blocks still load after a query is
 * renamed or deleted; running them then explains what's missing.
 */
export class CatalogDropdown extends Blockly.FieldDropdown {
  constructor(names: () => string[]) {
    super(function (this: Blockly.FieldDropdown) {
      const current = this.getValue();
      const all = names();

      if (current && !all.includes(current)) all.push(current);

      return all.length > 0
        ? all.map((name): [string, string] => [name, name])
        : [["(none yet)", ""]];
    });
  }

  protected override doClassValidation_(newValue: string): string;
  protected override doClassValidation_(newValue?: string): string | null;
  protected override doClassValidation_(newValue?: string): string | null {
    return typeof newValue === "string" ? newValue : null;
  }
}
