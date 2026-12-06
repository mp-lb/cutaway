import * as Blockly from "blockly";
import { CatalogDropdown } from "./CatalogDropdown";
import { currentCatalog } from "./currentCatalog";
import { readSlotNames } from "./readSlotNames";
import { setNamedSlots } from "./setNamedSlots";

type SlottedBlock = Blockly.Block & { slotNames?: string[] };

const queryNames = () => currentCatalog.get().queries.map(({ name }) => name);
const tableNames = () => currentCatalog.get().tables.map(({ name }) => name);

const queryInputs = (query: string) =>
  currentCatalog.get().queries.find(({ name }) => name === query)?.inputs ?? [];

const tableColumns = (table: string) => {
  const found = currentCatalog.get().tables.find(({ name }) => name === table);

  return found ? ["id", ...found.columns] : [];
};

/** Whether an event is this block's dropdown being changed by hand. */
const isFieldChange = (
  block: Blockly.Block,
  event: Blockly.Events.Abstract,
  field: string,
): event is Blockly.Events.BlockChange =>
  event instanceof Blockly.Events.BlockChange &&
  event.blockId === block.id &&
  event.element === "field" &&
  event.name === field;

const saveBlock = (output: boolean) => ({
  init(this: SlottedBlock) {
    const head = this.appendDummyInput()
      .appendField("save to")
      .appendField(new CatalogDropdown(tableNames), "TABLE");

    if (output) {
      head.appendField("and get the row");
      this.setOutput(true);
    } else {
      this.setPreviousStatement(true);
      this.setNextStatement(true);
    }

    this.setStyle("database_blocks");
    this.setTooltip(
      "Save a row. Give an id to change that row, or leave id empty to add a new one. Columns left empty keep their value.",
    );
  },
  saveExtraState(this: SlottedBlock) {
    return { columns: this.slotNames ?? [] };
  },
  loadExtraState(this: SlottedBlock, state: unknown) {
    setNamedSlots(this, "COLUMN_", readSlotNames(state, "columns"));
  },
  onchange(this: SlottedBlock, event: Blockly.Events.Abstract) {
    if (isFieldChange(this, event, "TABLE")) {
      setNamedSlots(this, "COLUMN_", tableColumns(String(event.newValue)));
    }
  },
});

/**
 * Defines the database blocks that change shape: "run query", which grows a
 * slot per query input, and the two "save to" blocks, which grow a slot per
 * column. See cutawayBlockDefinitions for what the compiler expects.
 */
export const defineDatabaseBlocks = () => {
  Blockly.Blocks.cutaway_run_query ??= {
    init(this: SlottedBlock) {
      this.appendDummyInput()
        .appendField("run query")
        .appendField(new CatalogDropdown(queryNames), "QUERY");

      this.setOutput(true);
      this.setStyle("database_blocks");
      this.setTooltip(
        "Run a saved query from the Database page. Gives a list of rows.",
      );
    },
    saveExtraState(this: SlottedBlock) {
      return { inputs: this.slotNames ?? [] };
    },
    loadExtraState(this: SlottedBlock, state: unknown) {
      setNamedSlots(this, "INPUT_", readSlotNames(state, "inputs"));
    },
    onchange(this: SlottedBlock, event: Blockly.Events.Abstract) {
      if (isFieldChange(this, event, "QUERY")) {
        setNamedSlots(this, "INPUT_", queryInputs(String(event.newValue)));
      }
    },
  };

  Blockly.Blocks.cutaway_save ??= saveBlock(false);
  Blockly.Blocks.cutaway_save_row ??= saveBlock(true);
};
