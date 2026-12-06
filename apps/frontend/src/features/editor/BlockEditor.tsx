import * as Blockly from "blockly";
import { toolbox, type SerializedWorkspace } from "@mp-lb/cutaway-core";
import { useEffect, useImperativeHandle, useRef, type Ref } from "react";
import type { BlockEditorHandle } from "./BlockEditorHandle";
import type { DatabaseCatalog } from "./DatabaseCatalog";
import { applyMarkers } from "./applyMarkers";
import { blocklyTheme } from "./blocklyTheme";
import { currentCatalog } from "./currentCatalog";
import { databaseFlyout } from "./databaseFlyout";
import { loadWorkspace } from "./loadWorkspace";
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

  useEffect(() => {
    onChangeRef.current = onChange;
  }, [onChange]);

  useEffect(() => {
    const container = containerRef.current;

    if (!container) return;

    registerBlocks();
    currentCatalog.set(catalogRef.current);

    const workspace = Blockly.inject(container, {
      toolbox,
      renderer: "zelos",
      theme: blocklyTheme,
      trashcan: true,
      grid: { spacing: 24, length: 2, colour: "#8884", snap: true },
      zoom: { controls: true, wheel: true, startScale: 0.75 },
      move: { scrollbars: true, drag: true, wheel: false },
    });

    workspaceRef.current = workspace;
    workspace.registerToolboxCategoryCallback("CUTAWAY_DATABASE", () =>
      databaseFlyout(currentCatalog.get()),
    );

    workspace.addChangeListener(Blockly.Events.disableOrphans);

    let disposed = false;
    let lastSaved = "";

    const emitChange = () => {
      const saved = Blockly.serialization.workspaces.save(workspace);
      const serialized = JSON.stringify(saved);

      if (serialized === lastSaved) return;
      lastSaved = serialized;
      onChangeRef.current(saved as SerializedWorkspace);
    };

    // Saving starts once everything has loaded, so a half-loaded workspace
    // is never stored.
    void loadWorkspace(workspace, initialRef.current, () => disposed).then(
      (loaded) => {
        if (!loaded) return;
        workspace.addChangeListener((event: Blockly.Events.Abstract) => {
          if (!event.isUiEvent) emitChange();
        });

        emitChange();
      },
    );

    const resizeObserver = new ResizeObserver(() => {
      Blockly.svgResize(workspace);
    });

    resizeObserver.observe(container);

    return () => {
      disposed = true;
      resizeObserver.disconnect();
      workspace.dispose();
      workspaceRef.current = null;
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
    workspaceRef.current?.refreshToolboxSelection();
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
