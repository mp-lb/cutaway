import * as Blockly from "blockly";
import type { SerializedWorkspace } from "@mp-lb/cutaway-core";
import { useEffect, useImperativeHandle, useRef, type Ref } from "react";
import type { BlockEditorHandle } from "./BlockEditorHandle";
import type { DatabaseCatalog } from "./DatabaseCatalog";
import { applyMarkers } from "./applyMarkers";
import { blocklyTheme } from "./blocklyTheme";
import { currentCatalog } from "./currentCatalog";
import { loadWorkspace } from "./loadWorkspace";
import { PaletteFlyout } from "./palette/PaletteFlyout";
import { createPalette } from "./palette/createPalette";
import { stylePalette } from "./palette/stylePalette";
import { paletteToolbox } from "./palette/paletteToolbox";
import { registerBlocks } from "./registerBlocks";

type BlockEditorProps = {
  /** False while hidden: open menus close, and it resizes when shown again. */
  active: boolean;
  initialState: object | undefined;
  onChange: (state: SerializedWorkspace) => void;
  markers: ReadonlyMap<string, string>;
  /** The saved queries and tables the database blocks offer. */
  catalog: DatabaseCatalog;
  ref?: Ref<BlockEditorHandle>;
};

/** The Blockly canvas where people drag blocks to build their program. */
export function BlockEditor({
  active,
  initialState,
  onChange,
  markers,
  catalog,
  ref,
}: BlockEditorProps) {
  const containerRef = useRef<HTMLDivElement>(null);
  const workspaceRef = useRef<Blockly.WorkspaceSvg>(null);
  const onChangeRef = useRef(onChange);
  const initialRef = useRef(initialState);
  const catalogRef = useRef(catalog);
  const paletteRef = useRef<{ refresh: () => void }>(null);

  useEffect(() => {
    onChangeRef.current = onChange;
  }, [onChange]);

  useEffect(() => {
    const container = containerRef.current;

    if (!container) return;

    registerBlocks();
    stylePalette();
    currentCatalog.set(catalogRef.current);

    // The palette is always open on the left, as an accordion (see
    // createPalette). Drag or scroll to pan the canvas; ctrl-scroll or pinch
    // to zoom. Its scrollbars are hidden in index.css.
    const workspace = Blockly.inject(container, {
      toolbox: paletteToolbox(null, () => []),
      plugins: { flyoutsVerticalToolbox: PaletteFlyout },
      renderer: "zelos",
      theme: blocklyTheme,
      trashcan: true,
      grid: { spacing: 24, length: 2, colour: "#8884", snap: true },
      zoom: { controls: true, wheel: true, startScale: 0.75 },
      move: { scrollbars: true, drag: true, wheel: true },
    });

    workspaceRef.current = workspace;
    paletteRef.current = createPalette(workspace);

    loadWorkspace(workspace, initialRef.current);
    workspace.addChangeListener(Blockly.Events.disableOrphans);

    let lastSaved = "";

    const emitChange = () => {
      const saved = Blockly.serialization.workspaces.save(workspace);
      const serialized = JSON.stringify(saved);

      if (serialized === lastSaved) return;
      lastSaved = serialized;
      onChangeRef.current(saved as SerializedWorkspace);
    };

    workspace.addChangeListener((event: Blockly.Events.Abstract) => {
      if (!event.isUiEvent) emitChange();
    });

    emitChange();

    // While the page is hidden its size is zero. Resizing to that would
    // squash the view and lose where it was, so wait until it's shown.
    const resizeObserver = new ResizeObserver(([entry]) => {
      if (entry && entry.contentRect.width > 0) Blockly.svgResize(workspace);
    });

    resizeObserver.observe(container);

    return () => {
      resizeObserver.disconnect();
      workspace.dispose();
      workspaceRef.current = null;
      paletteRef.current = null;
    };
  }, []);

  useEffect(() => {
    const workspace = workspaceRef.current;

    if (!workspace) return;
    if (active) Blockly.svgResize(workspace);
    else workspace.hideChaff();
  }, [active]);

  useEffect(() => {
    catalogRef.current = catalog;
    currentCatalog.set(catalog);
    paletteRef.current?.refresh();
  }, [catalog]);

  useEffect(() => {
    if (workspaceRef.current) applyMarkers(workspaceRef.current, markers);
  }, [markers]);

  useImperativeHandle(ref, () => ({
    showBlock: (blockId) => {
      const workspace = workspaceRef.current;
      const block = workspace?.getBlockById(blockId);

      if (!workspace || !block) return;
      workspace.centerOnBlock(blockId);
      block.select();
    },
  }));

  return <div className="size-full" ref={containerRef} />;
}
