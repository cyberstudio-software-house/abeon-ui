import * as React from "react";
import { PinOff, GripVertical, MoreHorizontal, ArrowUp, ArrowDown, FolderInput } from "lucide-react";
import { useSortable } from "@dnd-kit/sortable";
import { CSS } from "@dnd-kit/utilities";
import type { Announcements } from "@dnd-kit/core";
import { cn } from "../../lib/utils";
import { revealOnHover } from "../../lib/reveal-on-hover";
import { Tooltip, TooltipContent, TooltipTrigger } from "../tooltip";
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuSub,
  DropdownMenuSubContent,
  DropdownMenuSubTrigger,
  DropdownMenuTrigger,
} from "../dropdown-menu";

export interface PinnedItem {
  id: string;
  label: string;
  href: string;
  iconName: string;
  sectionId: string;
  order: number;
  isActive?: boolean;
  /** A muted note after the label, such as the application the pin opens: "Kontakty · CRM". */
  caption?: string | null;
}

export type RenderPinnedLink = (props: {
  href: string;
  isActive: boolean;
  className: string;
  children: React.ReactNode;
}) => React.ReactNode;

export type ResolvePinnedIcon = (iconName: string) => React.ComponentType<{ className?: string }> | undefined;

interface PinnedLinkProps {
  item: PinnedItem;
  collapsed: boolean;
  renderLink?: RenderPinnedLink;
  resolveIcon: ResolvePinnedIcon;
}

function PinnedLink({ item, collapsed, renderLink, resolveIcon }: PinnedLinkProps) {
  const IconComponent = resolveIcon(item.iconName);

  const className = cn(
    "flex h-9 min-w-0 items-center gap-3 rounded-lg px-3 text-body font-medium transition-colors [@media(pointer:coarse)]:h-11 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-sidebar-ring",
    "hover:bg-sidebar-accent hover:text-sidebar-accent-foreground",
    item.isActive ? "bg-sidebar-accent text-sidebar-accent-foreground" : "text-sidebar-foreground",
    collapsed && "justify-center px-0 w-11 h-11"
  );

  const children = (
    <>
      {IconComponent && <IconComponent className="shrink-0 h-[22px] w-[22px]" aria-hidden />}
      {collapsed && <span className="sr-only">{item.caption ? `${item.label} · ${item.caption}` : item.label}</span>}
      {!collapsed && (
        <span className="min-w-0 flex-1 truncate">
          {item.label}
          {item.caption && <span className="text-caption font-normal text-muted-foreground"> · {item.caption}</span>}
        </span>
      )}
    </>
  );

  if (renderLink) {
    return <>{renderLink({ href: item.href, isActive: !!item.isActive, className, children })}</>;
  }

  return (
    <a href={item.href} aria-current={item.isActive ? "page" : undefined} className={className}>
      {children}
    </a>
  );
}

export interface CollapsedPinnedItemProps {
  item: PinnedItem;
  renderLink?: RenderPinnedLink;
  resolveIcon: ResolvePinnedIcon;
}

/**
 * A pin in the collapsed sidebar: an icon with its name in a tooltip. Not sortable —
 * the sortable attributes used to be spread here without the listeners, which added a
 * focusable element per pin that did nothing.
 */
export function CollapsedPinnedItem({ item, renderLink, resolveIcon }: CollapsedPinnedItemProps) {
  const name = item.caption ? `${item.label} · ${item.caption}` : item.label;

  return (
    <Tooltip>
      <TooltipTrigger asChild>
        <div>
          <PinnedLink item={item} collapsed renderLink={renderLink} resolveIcon={resolveIcon} />
        </div>
      </TooltipTrigger>
      <TooltipContent side="right" sideOffset={8} className="font-medium">
        {name}
      </TooltipContent>
    </Tooltip>
  );
}

export interface PinnedMoveLabels {
  menu: string;
  moveUp: string;
  moveDown: string;
  moveToSection: string;
}

/** Keyboard- and pointer-free alternative to dragging a pin (WCAG 2.5.7). */
export interface PinnedMoveActions {
  labels: PinnedMoveLabels;
  onMoveUp?: () => void;
  onMoveDown?: () => void;
  /** Sections other than the pin's own. */
  sections?: { id: string; label: string }[];
  onMoveToSection?: (sectionId: string) => void;
}

export interface SortablePinnedItemProps {
  item: PinnedItem;
  onUnpin: () => void;
  renderLink?: RenderPinnedLink;
  resolveIcon: ResolvePinnedIcon;
  unpinLabel: string;
  dragHandleLabel: string;
  move?: PinnedMoveActions;
}

const rowButton =
  "rounded p-1 hover:bg-sidebar-accent focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-sidebar-ring";

export function SortablePinnedItem({
  item,
  onUnpin,
  renderLink,
  resolveIcon,
  unpinLabel,
  dragHandleLabel,
  move,
}: SortablePinnedItemProps) {
  const { attributes, listeners, setNodeRef, transform, transition, isDragging } = useSortable({
    id: item.id,
    data: { sectionId: item.sectionId },
  });

  const style: React.CSSProperties = {
    transform: CSS.Transform.toString(transform),
    transition,
  };

  return (
    <div
      ref={setNodeRef}
      style={style}
      className={cn("group flex items-center", isDragging && "opacity-50")}
      data-pin-id={item.id}
    >
      <div className="min-w-0 flex-1">
        <PinnedLink item={item} collapsed={false} renderLink={renderLink} resolveIcon={resolveIcon} />
      </div>
      <button
        type="button"
        {...listeners}
        {...attributes}
        className={cn(rowButton, "cursor-grab active:cursor-grabbing", revealOnHover)}
        aria-label={`${dragHandleLabel}: ${item.label}`}
      >
        <GripVertical className="h-4 w-4 text-muted-foreground" aria-hidden />
      </button>
      {move && <MoveMenu item={item} move={move} />}
      <button
        type="button"
        onClick={onUnpin}
        className={cn(rowButton, revealOnHover)}
        title={unpinLabel}
        aria-label={`${unpinLabel}: ${item.label}`}
      >
        <PinOff className="h-4 w-4 text-muted-foreground" aria-hidden />
      </button>
    </div>
  );
}

function MoveMenu({ item, move }: { item: PinnedItem; move: PinnedMoveActions }) {
  const { labels: t, onMoveUp, onMoveDown, sections = [], onMoveToSection } = move;

  return (
    <DropdownMenu>
      <DropdownMenuTrigger asChild>
        <button type="button" className={cn(rowButton, revealOnHover)} aria-label={`${t.menu}: ${item.label}`}>
          <MoreHorizontal className="h-4 w-4 text-muted-foreground" aria-hidden />
        </button>
      </DropdownMenuTrigger>
      <DropdownMenuContent align="end" className="w-52">
        <DropdownMenuItem disabled={!onMoveUp} onSelect={onMoveUp}>
          <ArrowUp className="mr-2 h-4 w-4" aria-hidden />
          {t.moveUp}
        </DropdownMenuItem>
        <DropdownMenuItem disabled={!onMoveDown} onSelect={onMoveDown}>
          <ArrowDown className="mr-2 h-4 w-4" aria-hidden />
          {t.moveDown}
        </DropdownMenuItem>
        {onMoveToSection && sections.length > 0 && (
          <DropdownMenuSub>
            <DropdownMenuSubTrigger>
              <FolderInput className="mr-2 h-4 w-4" aria-hidden />
              {t.moveToSection}
            </DropdownMenuSubTrigger>
            <DropdownMenuSubContent>
              {sections.map((section) => (
                <DropdownMenuItem key={section.id} onSelect={() => onMoveToSection(section.id)}>
                  {section.label}
                </DropdownMenuItem>
              ))}
            </DropdownMenuSubContent>
          </DropdownMenuSub>
        )}
      </DropdownMenuContent>
    </DropdownMenu>
  );
}

export const defaultMoveLabels: PinnedMoveLabels = {
  menu: "Przenieś",
  moveUp: "Przenieś wyżej",
  moveDown: "Przenieś niżej",
  moveToSection: "Przenieś do sekcji",
};

export const sectionButton =
  "inline-flex size-6 shrink-0 items-center justify-center rounded hover:bg-sidebar-accent focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-sidebar-ring disabled:opacity-40";

/** Polish screen-reader announcements for dragging pins; `nameOf` turns a draggable or drop-area id into its name. */
export function pinAnnouncements(nameOf: (id: string) => string): Announcements {
  return {
    onDragStart: ({ active }) => `Podniesiono: ${nameOf(String(active.id))}.`,
    onDragOver: ({ active, over }) =>
      over
        ? `${nameOf(String(active.id))} nad: ${nameOf(String(over.id))}.`
        : `${nameOf(String(active.id))} poza listą.`,
    onDragEnd: ({ active, over }) =>
      over
        ? `Upuszczono ${nameOf(String(active.id))} na miejscu: ${nameOf(String(over.id))}.`
        : `Upuszczono ${nameOf(String(active.id))}.`,
    onDragCancel: ({ active }) => `Anulowano przenoszenie: ${nameOf(String(active.id))}.`,
  };
}
