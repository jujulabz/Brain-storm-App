import { useState } from 'react';
import { Plus, X, Edit2, Check, GripVertical } from 'lucide-react';
import { DndContext, closestCenter, KeyboardSensor, PointerSensor, useSensor, useSensors, DragEndEvent } from '@dnd-kit/core';
import { arrayMove, SortableContext, sortableKeyboardCoordinates, useSortable, horizontalListSortingStrategy } from '@dnd-kit/sortable';
import { CSS } from '@dnd-kit/utilities';

interface NotesSectionProps {
  icon: React.ReactNode;
  notes: string[];
  setNotes: (notes: string[]) => void;
}

interface SortableTabProps {
  note: string;
  index: number;
  isActive: boolean;
  isEditing: boolean;
  editValue: string;
  onSelect: () => void;
  onStartEdit: () => void;
  onSaveEdit: () => void;
  onEditValueChange: (value: string) => void;
  onDelete: () => void;
}

function SortableTab({ 
  note, 
  index,
  isActive, 
  isEditing, 
  editValue, 
  onSelect, 
  onStartEdit, 
  onSaveEdit, 
  onEditValueChange, 
  onDelete 
}: SortableTabProps) {
  const id = `note-${index}`;
  const {
    attributes,
    listeners,
    setNodeRef,
    transform,
    transition,
    isDragging,
  } = useSortable({ id });

  const style = {
    transform: CSS.Transform.toString(transform),
    transition,
    opacity: isDragging ? 0.5 : 1,
  };

  const preview = note.length > 30 ? note.substring(0, 30) + '...' : note;

  return (
    <div
      ref={setNodeRef}
      style={style}
      className={`
        flex items-center gap-2 px-3 py-2 rounded-lg border transition-all cursor-pointer text-sm
        ${isActive 
          ? 'bg-indigo-50 border-indigo-300 text-indigo-700' 
          : 'bg-gray-50 border-gray-200 text-gray-700 hover:bg-gray-100'
        }
      `}
      onClick={onSelect}
    >
      <button
        {...attributes}
        {...listeners}
        className="cursor-grab active:cursor-grabbing text-gray-400 hover:text-gray-600"
        onClick={(e) => e.stopPropagation()}
      >
        <GripVertical className="w-3 h-3" />
      </button>

      <span className="flex-1 truncate max-w-[150px]">Note {index + 1}</span>

      <div className="flex items-center gap-1" onClick={(e) => e.stopPropagation()}>
        <button
          onClick={onDelete}
          className="p-1 text-gray-400 hover:text-red-500 hover:bg-red-50 rounded"
        >
          <X className="w-3 h-3" />
        </button>
      </div>
    </div>
  );
}

export function NotesSection({ icon, notes, setNotes }: NotesSectionProps) {
  const [inputValue, setInputValue] = useState('');
  const [activeIndex, setActiveIndex] = useState<number | null>(null);

  const sensors = useSensors(
    useSensor(PointerSensor),
    useSensor(KeyboardSensor, {
      coordinateGetter: sortableKeyboardCoordinates,
    })
  );

  const handleAdd = () => {
    if (inputValue.trim()) {
      setNotes([...notes, inputValue.trim()]);
      setInputValue('');
      setActiveIndex(notes.length);
    }
  };

  const handleRemove = (index: number) => {
    setNotes(notes.filter((_, i) => i !== index));
    if (activeIndex === index) {
      setActiveIndex(notes.length > 1 ? 0 : null);
    }
  };

  const handleUpdateNote = (index: number, value: string) => {
    setNotes(notes.map((note, i) => i === index ? value : note));
  };

  const handleDragEnd = (event: DragEndEvent) => {
    const { active, over } = event;

    if (over && active.id !== over.id) {
      const oldIndex = parseInt(active.id.toString().split('-')[1]);
      const newIndex = parseInt(over.id.toString().split('-')[1]);

      setNotes(arrayMove(notes, oldIndex, newIndex));
      if (activeIndex === oldIndex) {
        setActiveIndex(newIndex);
      } else if (activeIndex === newIndex) {
        setActiveIndex(oldIndex > newIndex ? newIndex + 1 : newIndex - 1);
      }
    }
  };

  return (
    <div className="bg-white rounded-xl shadow-sm p-6 border-l-4 border-purple-200">
      <div className="flex items-center gap-2 mb-4">
        <span className="text-purple-600">{icon}</span>
        <h2 className="text-gray-800">General Notes & Ideas</h2>
      </div>

      {/* Textarea Input */}
      <div className="mb-4">
        <textarea
          value={inputValue}
          onChange={(e) => setInputValue(e.target.value)}
          placeholder="Add a note, idea, or observation..."
          rows={3}
          className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-indigo-500 focus:border-transparent resize-none"
        />
        <button
          onClick={handleAdd}
          className="mt-2 px-4 py-2 bg-indigo-600 text-white rounded-lg hover:bg-indigo-700 transition flex items-center gap-2"
        >
          <Plus className="w-4 h-4" />
          Add Note
        </button>
      </div>

      {/* Tabs */}
      {notes.length === 0 ? (
        <p className="text-gray-400 text-center py-8">No notes yet. Jot down your thoughts!</p>
      ) : (
        <DndContext
          sensors={sensors}
          collisionDetection={closestCenter}
          onDragEnd={handleDragEnd}
        >
          <div className="overflow-x-auto mb-4">
            <div className="flex gap-2 flex-wrap">
              <SortableContext
                items={notes.map((_, i) => `note-${i}`)}
                strategy={horizontalListSortingStrategy}
              >
                {notes.map((note, index) => (
                  <SortableTab
                    key={`note-${index}`}
                    note={note}
                    index={index}
                    isActive={activeIndex === index}
                    isEditing={false}
                    editValue=""
                    onSelect={() => setActiveIndex(index)}
                    onStartEdit={() => {}}
                    onSaveEdit={() => {}}
                    onEditValueChange={() => {}}
                    onDelete={() => handleRemove(index)}
                  />
                ))}
              </SortableContext>
            </div>
          </div>

          {/* Selected Note Content */}
          {activeIndex !== null && notes[activeIndex] && (
            <div className="p-4 bg-gray-50 rounded-lg border border-gray-200">
              <textarea
                value={notes[activeIndex]}
                onChange={(e) => handleUpdateNote(activeIndex, e.target.value)}
                rows={8}
                className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-indigo-500 focus:border-transparent resize-none"
              />
              <div className="mt-2 text-gray-500">
                {notes[activeIndex].length} characters
              </div>
            </div>
          )}
        </DndContext>
      )}
    </div>
  );
}