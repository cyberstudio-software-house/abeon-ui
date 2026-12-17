import * as React from "react";
import { Pin, Pencil, Trash2, Check, X } from "lucide-react";
import {
  DndContext,
  KeyboardSensor,
  PointerSensor,
  closestCenter,
  useSensor,
  useSensors,
  type DragEndEvent,
} from "@dnd-kit/core";
import {
  SortableContext,
  arrayMove,
  sortableKeyboardCoordinates,
  verticalListSortingStrategy,
} from "@dnd-kit/sortable";
import { cn } from "../../lib/utils";
import { revealOnHover } from "../../lib/reveal-on-hover";
import { Input } from "../input";
import { getIconByName } from "../icon-picker";
import {
  CollapsedPinnedItem,
  SortablePinnedItem,
  defaultMoveLabels,
  pinAnnouncements,
  sectionButton,
  type PinnedItem,
  type RenderPinnedLink,
  type ResolvePinnedIcon,
} from "./pinned-item-row";

export type { PinnedItem } from "./pinned-item-row";

export interface PinnedSection {
  id: string;
  label: string;
  order: number;
}

export interface SidebarPinnedSectionLabels {
  unpinTitle?: string;
  editSectionTitle?: string;
  removeSectionTitle?: string;
  saveLabel?: string;
  cancelLabel?: string;
  dragHandle?: string;
  moveMenu?: string;
  moveUp?: string;
  moveDown?: string;
}

const defaultLabels: Required<SidebarPinnedSectionLabels> = {
  unpinTitle: "Odepnij",
  editSectionTitle: "Zmień nazwę sekcji",
  removeSectionTitle: "Usuń sekcję",
  saveLabel: "Zapisz",
  cancelLabel: "Anuluj",
  dragHandle: "Przeciągnij, aby zmienić kolejność",
  moveMenu: defaultMoveLabels.menu,
  moveUp: defaultMoveLabels.moveUp,
  moveDown: defaultMoveLabels.moveDown,
};

export interface SidebarPinnedSectionProps {
  section: PinnedSection;
  items: PinnedItem[];
  collapsed?: boolean;
  /** Called with the new order after a drag-and-drop reorder. */
  onReorder: (items: PinnedItem[]) => void;
  /** Called when an item is unpinned via the per-item action. */
  onUnpin: (itemId: string) => void;
  /** When provided, the section label becomes editable in place. */
  onRenameSection?: (label: string) => void;
  /** When provided, a remove button appears next to the section header. */
  onRemoveSection?: () => void;
  /** Render a custom link wrapper. Default: a plain `<a href>`. */
  renderLink?: RenderPinnedLink;
  /** Override icon resolution. Default: looks up via IconPicker registry. */
  resolveIcon?: ResolvePinnedIcon;
  className?: string;
  labels?: SidebarPinnedSectionLabels;
}

/**
 * One section of pins. For several sections, with pins moving between them, use
 * `SidebarPinnedSections`.
 */
export function SidebarPinnedSection({
  section,
  items,
  collapsed = false,
  onReorder,
  onUnpin,
  onRenameSection,
  onRemoveSection,
  renderLink,
  resolveIcon = getIconByName as ResolvePinnedIcon,
  className,
  labels,
}: SidebarPinnedSectionProps) {
  const t = { ...defaultLabels, ...labels };
  const [isEditing, setIsEditing] = React.useState(false);
  const [editLabel, setEditLabel] = React.useState(section.label);

  React.useEffect(() => {
    setEditLabel(section.label);
  }, [section.label]);

  const sensors = useSensors(
    useSensor(PointerSensor, { activationConstraint: { distance: 8 } }),
    useSensor(KeyboardSensor, { coordinateGetter: sortableKeyboardCoordinates })
  );

  const reorder = (oldIndex: number, newIndex: number) => {
    onReorder(arrayMove(items, oldIndex, newIndex).map((item, index) => ({ ...item, order: index })));
  };

  const handleDragEnd = (event: DragEndEvent) => {
    const { active, over } = event;
    if (over && active.id !== over.id) {
      reorder(
        items.findIndex((i) => i.id === active.id),
        items.findIndex((i) => i.id === over.id)
      );
    }
  };

  const nameOf = (id: string) => items.find((item) => item.id === id)?.label ?? id;

  const handleSaveLabel = () => {
    if (editLabel.trim() === "") {
      return;
    }
    onRenameSection?.(editLabel.trim());
    setIsEditing(false);
  };

  const handleCancelEdit = () => {
    setEditLabel(section.label);
    setIsEditing(false);
  };

  if (items.length === 0) {
    return null;
  }

  if (collapsed) {
    return (
      <div className={cn("mb-2 flex flex-col items-center space-y-0.5", className)}>
        {items.map((item) => (
          <CollapsedPinnedItem key={item.id} item={item} renderLink={renderLink} resolveIcon={resolveIcon} />
        ))}
      </div>
    );
  }

  return (
    <div className={cn("mb-2", className)}>
      <div className="group flex items-center gap-1 px-2 py-1">
        {isEditing ? (
          <div className="flex items-center gap-1 flex-1">
            <Input
              value={editLabel}
              onChange={(e) => setEditLabel(e.target.value)}
              className="h-7 text-caption px-2"
              aria-label={t.editSectionTitle}
              autoFocus
              onKeyDown={(e) => {
                if (e.key === "Enter") handleSaveLabel();
                if (e.key === "Escape") handleCancelEdit();
              }}
            />
            <button type="button" onClick={handleSaveLabel} className={sectionButton} aria-label={t.saveLabel}>
              <Check className="h-3.5 w-3.5 text-primary" aria-hidden />
            </button>
            <button type="button" onClick={handleCancelEdit} className={sectionButton} aria-label={t.cancelLabel}>
              <X className="h-3.5 w-3.5 text-sidebar-muted" aria-hidden />
            </button>
          </div>
        ) : (
          <>
            <span className="text-label font-medium text-sidebar-muted flex items-center gap-1.5 px-1">
              <Pin className="h-3 w-3" aria-hidden />
              {section.label}
            </span>
            <div className="flex-1" />
            {onRenameSection && (
              <button
                type="button"
                onClick={() => setIsEditing(true)}
                className={cn(sectionButton, revealOnHover)}
                title={t.editSectionTitle}
                aria-label={`${t.editSectionTitle}: ${section.label}`}
              >
                <Pencil className="h-3 w-3 text-sidebar-muted" aria-hidden />
              </button>
            )}
            {onRemoveSection && (
              <button
                type="button"
                onClick={onRemoveSection}
                className={cn(sectionButton, revealOnHover)}
                title={t.removeSectionTitle}
                aria-label={`${t.removeSectionTitle}: ${section.label}`}
              >
                <Trash2 className="h-3 w-3 text-sidebar-muted" aria-hidden />
              </button>
            )}
          </>
        )}
      </div>

      <DndContext
        sensors={sensors}
        collisionDetection={closestCenter}
        onDragEnd={handleDragEnd}
        accessibility={{ announcements: pinAnnouncements(nameOf) }}
      >
        <SortableContext items={items.map((i) => i.id)} strategy={verticalListSortingStrategy}>
          <div className="space-y-0.5">
            {items.map((item, index) => (
              <SortablePinnedItem
                key={item.id}
                item={item}
                onUnpin={() => onUnpin(item.id)}
                renderLink={renderLink}
                resolveIcon={resolveIcon}
                unpinLabel={t.unpinTitle}
                dragHandleLabel={t.dragHandle}
                move={{
                  labels: { ...defaultMoveLabels, menu: t.moveMenu, moveUp: t.moveUp, moveDown: t.moveDown },
                  onMoveUp: index > 0 ? () => reorder(index, index - 1) : undefined,
                  onMoveDown: index < items.length - 1 ? () => reorder(index, index + 1) : undefined,
                }}
              />
            ))}
          </div>
        </SortableContext>
      </DndContext>
    </div>
  );
}
