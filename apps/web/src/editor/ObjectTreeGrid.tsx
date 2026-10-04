import LucideGitBranch from "lucide-solid/icons/git-branch";
import { ObjectTreeRows } from "./ObjectTreeRows";
import {
  TREE_VIEWPORT_HEIGHT,
  objectTreeHierarchyPath,
  objectTreeVirtualHeight,
} from "./objectTreePanelModel";
import type { createObjectTreeController } from "./objectTreePanelController";

export function ObjectTreeGrid(p: { tree: ReturnType<typeof createObjectTreeController> }) {
  const tree = p.tree;
  const props = tree.props;
  return (
    <section
      ref={tree.setSection}
      class="cs-object-tree"
      aria-label={tree.copy().objects}
      data-object-tree
      onFocusIn={() => {
        tree.markTreeOwnsFocus(true);
      }}
      onFocusOut={(event) => {
        const next = event.relatedTarget;
        if (next instanceof Node && event.currentTarget && !event.currentTarget.contains(next)) {
          tree.markTreeOwnsFocus(false);
        }
      }}
    >
      <div role="treegrid" aria-label={tree.copy().columns} aria-multiselectable="true">
        <div class="cs-object-tree__header" role="row">
          <span role="columnheader">{tree.copy().name}</span>
          <span role="columnheader">{tree.copy().kind}</span>
          <span role="columnheader">{tree.copy().net}</span>
          <span role="columnheader">{tree.copy().value}</span>
        </div>
        <div
          class="cs-object-tree__row cs-object-tree__root"
          role="row"
          aria-level="1"
          tabindex={tree.rowTabIndex("root")}
          data-object-row
          data-object-key="root"
          data-object-root
          onFocus={() => tree.setActiveRow("root")}
          onKeyDown={tree.moveFocus}
        >
          <span role="gridcell">
            <LucideGitBranch size={14} aria-hidden="true" />
            {objectTreeHierarchyPath(tree.model().hierarchy)}
          </span>
          <span role="gridcell">{tree.copy().hierarchy}</span>
          <span role="gridcell">-</span>
          <span role="gridcell">-</span>
        </div>
        <div
          ref={tree.setViewport}
          class="cs-object-tree__viewport"
          style={{ "--tree-viewport-height": `${TREE_VIEWPORT_HEIGHT}px` }}
          onScroll={(event) => {
            tree.setScrollTop(event.currentTarget.scrollTop);
            if (tree.treeOwnsFocus()) queueMicrotask(() => tree.restoreActiveFocus());
          }}
        >
          <div
            class="cs-object-tree__virtual"
            style={{ "--tree-virtual-height": `${objectTreeVirtualHeight(tree.rows().length)}px` }}
          >
            <ObjectTreeRows
              visibleRows={tree.visibleRows()}
              expanded={tree.expanded()}
              selectedIds={props.selectedIds}
              selectedWireIds={props.selectedWireIds}
              copy={tree.copy()}
              rowTabIndex={tree.rowTabIndex}
              onActiveRow={tree.setActiveRow}
              onSelectComponent={props.onSelectComponent}
              onToggleComponent={props.onToggleComponent}
              onSelectWire={props.onSelectWire}
              onToggle={tree.toggle}
              onMoveFocus={tree.moveFocus}
              onAnnounce={tree.setAnnouncement}
            />
          </div>
        </div>
      </div>
      <div class="sr-only" aria-live="polite" aria-atomic="true" data-object-tree-announcement>
        {tree.announcement()}
      </div>
    </section>
  );
}
