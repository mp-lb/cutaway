import * as Blockly from "blockly";

/** Unscaled width the palette never shrinks below: wide enough for every built-in section. */
const minWidth = 420;

/** The palette's fixed zoom, matching the canvas's starting zoom. */
const paletteScale = 0.75;

/**
 * Blockly's always-open palette, but with a steady width. Blockly sizes the
 * palette to its widest block, so opening another accordion section would
 * move the canvas edge; this keeps it still unless a block needs more room.
 * It also keeps its own zoom: Blockly would scale it with the canvas.
 * Registered through Blockly's `plugins` option.
 */
export class PaletteFlyout extends Blockly.VerticalFlyout {
  override getFlyoutScale() {
    return paletteScale;
  }

  protected override reflowInternal_() {
    this.workspace_.scale = this.getFlyoutScale();

    const contentWidth = this.getContents().reduce(
      (widest, item) =>
        Math.max(widest, item.getElement().getBoundingRectangle().getWidth()),
      0,
    );

    const width =
      Math.max(contentWidth + this.MARGIN * 1.5 + this.tabWidth_, minWidth) *
        this.workspace_.scale +
      Blockly.Scrollbar.scrollbarThickness;

    if (width === this.getWidth()) return;

    this.width_ = width;
    this.position();
    this.targetWorkspace.resizeContents();
    this.targetWorkspace.recordDragTargets();
  }
}
