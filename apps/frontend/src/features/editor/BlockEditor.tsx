import * as Blockly from "blockly";
import { toolbox, type SerializedWorkspace } from "@mp-lb/cutaway-core";
import { useEffect, useImperativeHandle, useRef, type Ref } from "react";
import type { BlockEditorHandle } from "./BlockEditorHandle";
import { applyMarkers } from "./applyMarkers";
import { blocklyThemes } from "./blocklyThemes";
import { loadWorkspace } from "./loadWorkspace";
import { registerBlocks } from "./registerBlocks";

type BlockEditorProps = {
  initialState: object | undefined;
  onChange: (state: SerializedWorkspace) => void;
  markers: ReadonlyMap<string, string>;
  dark: boolean;
  ref?: Ref<BlockEditorHandle>;
};

/** The Blockly canvas where people drag blocks to build their program. */
export function BlockEditor({
  initialState,
  onChange,
  markers,
  dark,
  ref,
}: BlockEditorProps) {
  const containerRef = useRef<HTMLDivElement>(null);
  const workspaceRef = useRef<Blockly.WorkspaceSvg>(null);
  const onChangeRef = useRef(onChange);
  const initialRef = useRef({ state: initialState, dark });

  useEffect(() => {
    onChangeRef.current = onChange;
  }, [onChange]);

  useEffect(() => {
    const container = containerRef.current;

    if (!container) return;

    registerBlocks();
    const { state, dark: startDark } = initialRef.current;

    const workspace = Blockly.inject(container, {
      toolbox,
      renderer: "zelos",
      theme: startDark ? blocklyThemes.dark : blocklyThemes.light,
      trashcan: true,
      grid: { spacing: 24, length: 2, colour: "#8884", snap: true },
      zoom: { controls: true, wheel: true, startScale: 0.75 },
      move: { scrollbars: true, drag: true, wheel: false },
    });

    workspaceRef.current = workspace;
    loadWorkspace(workspace, state);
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

    const resizeObserver = new ResizeObserver(() => {
      Blockly.svgResize(workspace);
    });

    resizeObserver.observe(container);

    return () => {
      resizeObserver.disconnect();
      workspace.dispose();
      workspaceRef.current = null;
    };
  }, []);

  useEffect(() => {
    workspaceRef.current?.setTheme(
      dark ? blocklyThemes.dark : blocklyThemes.light,
    );
  }, [dark]);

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
