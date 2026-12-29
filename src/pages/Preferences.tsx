import { closestCenter, DndContext, KeyboardSensor, PointerSensor, useSensor, useSensors, type DragEndEvent } from '@dnd-kit/core';
import { SortableContext, sortableKeyboardCoordinates, useSortable, verticalListSortingStrategy } from '@dnd-kit/sortable';
import { CSS } from '@dnd-kit/utilities';
import { ArrowDown, ArrowUp, FileDown, GripVertical, Trash2 } from 'lucide-react';
import { useState } from 'react';
import { Link } from 'react-router';
import { useBranchData } from '../lib/branchData';
import { dimensionIds, questions } from '../lib/catalog';
import { CRITERIA, KINDS, move, suggestOrder, type Choice, type Criterion, type InstituteKind, type Priorities } from '../lib/preferences';
import { questionsFor, scoreQuiz } from '../lib/scoring';
import { useSaved } from '../lib/storage';

const iconButton =
  'inline-flex size-11 cursor-pointer items-center justify-center rounded-sm border border-navy/30 disabled:cursor-not-allowed disabled:opacity-30';

interface ItemProps {
  choice: Choice;
  position: number;
  total: number;
  onMove: (to: number) => void;
  onRemove: () => void;
}

function Item({ choice, position, total, onMove, onRemove }: ItemProps) {
  const { attributes, listeners, setNodeRef, setActivatorNodeRef, transform, transition, isDragging } = useSortable({ id: choice.id });
  const label = `${choice.institute}, ${choice.programme}`;

  return (
    <li
      ref={setNodeRef}
      style={{ transform: CSS.Translate.toString(transform), transition }}
      className={`print-item rule flex gap-3 bg-paper py-4 ${isDragging ? 'relative z-10 border border-gold' : ''}`}
    >
      {/* touch-none lets a finger drag the handle without scrolling the page */}
      <button
        type="button"
        ref={setActivatorNodeRef}
        {...attributes}
        {...listeners}
        aria-label={`Drag to reorder: ${label}`}
        className="no-print flex w-8 shrink-0 cursor-grab touch-none items-center justify-center self-stretch text-muted"
      >
        <GripVertical size={20} aria-hidden />
      </button>
      <div className="min-w-0 grow">
        <p className="eyebrow">
          Choice {position + 1} · {choice.band}
        </p>
        <h3>{choice.institute}</h3>
        <p>{choice.programme}</p>
        <p className="text-sm text-muted">
          Median closing rank {choice.median} ({choice.seat}, {choice.quota} quota)
        </p>
        <div className="no-print mt-2 flex gap-2">
          <button type="button" className={iconButton} disabled={position === 0} aria-label={`Move up: ${label}`} onClick={() => onMove(position - 1)}>
            <ArrowUp size={18} aria-hidden />
          </button>
          <button type="button" className={iconButton} disabled={position === total - 1} aria-label={`Move down: ${label}`} onClick={() => onMove(position + 1)}>
            <ArrowDown size={18} aria-hidden />
          </button>
          <button type="button" className={`${iconButton} ml-auto`} aria-label={`Remove: ${label}`} onClick={onRemove}>
            <Trash2 size={18} aria-hidden />
          </button>
        </div>
      </div>
    </li>
  );
}

export default function Preferences() {
  const { saved, setChoices, setPriorities } = useSaved();
  const { scores } = useBranchData();
  const [message, setMessage] = useState('');
  const { choices, priorities } = saved;
  const sensors = useSensors(
    useSensor(PointerSensor, { activationConstraint: { distance: 4 } }),
    useSensor(KeyboardSensor, { coordinateGetter: sortableKeyboardCoordinates }),
  );

  const quiz = scoreQuiz(questionsFor(questions, saved.quiz.mode), saved.quiz.answers, dimensionIds, scores);
  const quizBranches = quiz.top.map((r) => r.branchId);

  // JoSAA and CSAB are separate counsellings, so each has its own order
  const listOf = (counselling: Choice['counselling']) => choices.filter((c) => c.counselling === counselling);
  const replace = (counselling: Choice['counselling'], list: Choice[]) => {
    const others = choices.filter((c) => c.counselling !== counselling);
    setChoices(counselling === 'JoSAA' ? [...list, ...others] : [...others, ...list]);
    setMessage('');
  };

  const suggest = () => {
    if (!window.confirm('Replace your current order with a suggested one?')) return;
    setChoices((['JoSAA', 'CSAB'] as const).flatMap((c) => suggestOrder(listOf(c), priorities, quizBranches)));
    setMessage(`Ordered by: ${CRITERIA[priorities.first]}, then ${CRITERIA[priorities.second]}. You can still move anything.`);
  };

  const select = (label: string, key: keyof Priorities, options: [string, string][]) => (
    <label className="block text-sm font-semibold">
      {label}
      <select
        className="font-normal"
        value={priorities[key]}
        onChange={(e) => setPriorities({ ...priorities, [key]: e.target.value as Criterion & InstituteKind })}
      >
        {options.map(([value, text]) => (
          <option key={value} value={value}>
            {text}
          </option>
        ))}
      </select>
    </label>
  );

  if (choices.length === 0) {
    return (
      <section className="space-y-4">
        <h1>Your preference list</h1>
        <p>Your list is empty. Add colleges from your results.</p>
        <Link to="/predict" className="btn btn-primary">
          Go to college results
        </Link>
      </section>
    );
  }

  const firstSafe = listOf('JoSAA').findIndex((c) => c.band === 'Safe');

  return (
    <section className="max-w-3xl space-y-6">
      <h1>Your preference list</h1>
      <p className="no-print">
        Put what you want most at the top. JoSAA considers your choices from the top down, so anything below a seat you get
        is not considered.
      </p>

      <div className="no-print card space-y-3">
        <div className="grid gap-3 sm:grid-cols-3">
          {select('Matters most', 'first', Object.entries(CRITERIA))}
          {select('Then', 'second', Object.entries(CRITERIA))}
          {select('Preferred type', 'kind', KINDS.map((k) => [k, k]))}
        </div>
        <button type="button" className="btn btn-secondary" onClick={suggest}>
          Suggest an order
        </button>
        <p className="text-sm text-muted">
          Closing ranks from different seat types or exams are not directly comparable.
          {quizBranches.length === 0 && ' Take the quiz to order by branch match.'}
        </p>
      </div>
      <p role="status" className="no-print text-sm">
        {message}
      </p>

      {firstSafe === -1 && listOf('JoSAA').length > 0 && (
        <p className="no-print card">Your list has no Safe option. Think about adding one you would be happy to take, near the bottom.</p>
      )}
      {firstSafe > -1 && firstSafe < listOf('JoSAA').length - 1 && (
        <p className="no-print card">
          Choice {firstSafe + 1} is marked Safe. Check that you would really prefer it to everything listed below it.
        </p>
      )}

      {(['JoSAA', 'CSAB'] as const).map((counselling) => {
        const list = listOf(counselling);
        if (!list.length) return null;
        const onDragEnd = ({ active, over }: DragEndEvent) => {
          if (!over) return;
          const at = (id: unknown) => list.findIndex((c) => c.id === id);
          replace(counselling, move(list, at(active.id), at(over.id)));
        };
        return (
          <div key={counselling}>
            <h2>
              {counselling} choices ({list.length})
            </h2>
            <DndContext sensors={sensors} collisionDetection={closestCenter} onDragEnd={onDragEnd}>
              <SortableContext items={list.map((c) => c.id)} strategy={verticalListSortingStrategy}>
                <ol>
                  {list.map((choice, i) => (
                    <Item
                      key={choice.id}
                      choice={choice}
                      position={i}
                      total={list.length}
                      onMove={(to) => replace(counselling, move(list, i, to))}
                      onRemove={() => replace(counselling, list.filter((c) => c.id !== choice.id))}
                    />
                  ))}
                </ol>
              </SortableContext>
            </DndContext>
          </div>
        );
      })}

      <p className="text-sm">
        Based on past closing ranks, which do not guarantee admission. Check every choice on the official JoSAA or CSAB
        portal. Qunivo is not affiliated with JoSAA or CSAB.
      </p>
      <div className="no-print space-y-2">
        <button type="button" className="btn btn-primary" onClick={() => window.print()}>
          <FileDown size={18} aria-hidden />
          Save as PDF
        </button>
        <p className="text-sm text-muted">In the print window, choose “Save as PDF” as the printer.</p>
      </div>
    </section>
  );
}