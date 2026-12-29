/** A list that can be reordered by dragging (mouse, touch, keyboard) or with arrow buttons. */
import { closestCenter, DndContext, KeyboardSensor, PointerSensor, useSensor, useSensors } from '@dnd-kit/core';
import { SortableContext, sortableKeyboardCoordinates, useSortable, verticalListSortingStrategy } from '@dnd-kit/sortable';
import { CSS } from '@dnd-kit/utilities';
import { ArrowDown, ArrowUp, GripVertical } from 'lucide-react';
import type { ReactNode } from 'react';
import { move } from '../lib/preferences';

const iconButton =
  'inline-flex size-11 cursor-pointer items-center justify-center rounded-sm border border-navy/30 disabled:cursor-not-allowed disabled:opacity-30';

interface RowProps {
  id: string;
  label: string;
  position: number;
  total: number;
  onMove: (to: number) => void;
  extra?: ReactNode;
  children: ReactNode;
}

function Row({ id, label, position, total, onMove, extra, children }: RowProps) {
  const { attributes, listeners, setNodeRef, setActivatorNodeRef, transform, transition, isDragging } = useSortable({ id });
  return (
    <li
      ref={setNodeRef}
      style={{ transform: CSS.Translate.toString(transform), transition }}
      className={`print-item rule flex gap-3 bg-paper py-4 ${isDragging ? 'relative z-10 border border-gold' : ''}`}
    >
      <button
        type="button" ref={setActivatorNodeRef} {...attributes} {...listeners}
        aria-label={`Drag to reorder: ${label}`}
        className="no-print flex w-8 shrink-0 cursor-grab touch-none items-center justify-center self-stretch text-muted"
      >
        <GripVertical size={20} aria-hidden />
      </button>
      <div className="min-w-0 grow">
        {children}
        <div className="no-print mt-2 flex gap-2">
          <button type="button" className={iconButton} disabled={position === 0} aria-label={`Move up: ${label}`} onClick={() => onMove(position - 1)}>
            <ArrowUp size={18} aria-hidden />
          </button>
          <button type="button" className={iconButton} disabled={position === total - 1} aria-label={`Move down: ${label}`} onClick={() => onMove(position + 1)}>
            <ArrowDown size={18} aria-hidden />
          </button>
          {extra}
        </div>
      </div>
    </li>
  );
}

interface Props<T> {
  items: T[];
  idOf: (item: T) => string;
  labelOf: (item: T) => string;
  onChange: (items: T[]) => void;
  render: (item: T, position: number) => ReactNode;
  extra?: (item: T) => ReactNode;
}

export default function SortableList<T>({ items, idOf, labelOf, onChange, render, extra }: Props<T>) {
  const sensors = useSensors(
    useSensor(PointerSensor, { activationConstraint: { distance: 4 } }),
    useSensor(KeyboardSensor, { coordinateGetter: sortableKeyboardCoordinates }),
  );
  const at = (id: unknown) => items.findIndex((item) => idOf(item) === id);

  return (
    <DndContext
      sensors={sensors}
      collisionDetection={closestCenter}
      onDragEnd={({ active, over }) => over && onChange(move(items, at(active.id), at(over.id)))}
    >
      <SortableContext items={items.map(idOf)} strategy={verticalListSortingStrategy}>
        <ol>
          {items.map((item, i) => (
            <Row key={idOf(item)} id={idOf(item)} label={labelOf(item)} position={i} total={items.length}
              onMove={(to) => onChange(move(items, i, to))} extra={extra?.(item)}>
              {render(item, i)}
            </Row>
          ))}
        </ol>
      </SortableContext>
    </DndContext>
  );
}