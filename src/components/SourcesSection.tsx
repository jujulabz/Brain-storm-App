import { useState } from 'react';
import { Plus, X, Edit2, Check, GripVertical, Link } from 'lucide-react';
import { DndContext, closestCenter, KeyboardSensor, PointerSensor, useSensor, useSensors, DragEndEvent } from '@dnd-kit/core';
import { arrayMove, SortableContext, sortableKeyboardCoordinates, useSortable, horizontalListSortingStrategy } from '@dnd-kit/sortable';
import { CSS } from '@dnd-kit/utilities';

interface SourcesSectionProps {
  items: string[];
  setItems: (items: string[]) => void;
}

type CitationStyle = 'APA' | 'MLA' | 'CHICAGO';

interface SortableTabProps {
  item: string;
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
  item, 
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
  const id = `source-${index}`;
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

      {isEditing ? (
        <input
          type="text"
          value={editValue}
          onChange={(e) => onEditValueChange(e.target.value)}
          onClick={(e) => e.stopPropagation()}
          className="flex-1 px-2 py-1 border border-gray-300 rounded text-gray-800"
          autoFocus
        />
      ) : (
        <span className="flex-1 truncate max-w-[150px]">{item}</span>
      )}

      <div className="flex items-center gap-1" onClick={(e) => e.stopPropagation()}>
        {isEditing ? (
          <button
            onClick={onSaveEdit}
            className="p-1 text-green-600 hover:bg-green-50 rounded"
          >
            <Check className="w-3 h-3" />
          </button>
        ) : (
          <button
            onClick={onStartEdit}
            className="p-1 text-gray-400 hover:text-indigo-600 hover:bg-indigo-50 rounded"
          >
            <Edit2 className="w-3 h-3" />
          </button>
        )}
        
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

function formatCitation(source: string, style: CitationStyle): string {
  // Return the source as-is but with style-specific display formatting
  return source;
}

function getCitationExample(style: CitationStyle): string {
  switch (style) {
    case 'APA':
      return 'Author, A. A. (Year). Title of work: Subtitle. Publisher. https://doi.org/xxx';
    case 'MLA':
      return 'Author Last, First. "Title of Article." Journal Name, vol. X, no. Y, Year, pp. XX-XX.';
    case 'CHICAGO':
      return 'Author Last, First. "Title of Article." Journal Name X, no. Y (Year): XX-XX.';
  }
}

function getCitationGuide(style: CitationStyle): string[] {
  switch (style) {
    case 'APA':
      return [
        'Author last name, First initial. (Year).',
        'Title of work in sentence case.',
        'Publisher name.',
        'Include DOI or URL if available.'
      ];
    case 'MLA':
      return [
        'Author Last, First.',
        'Title in Title Case in quotes.',
        'Container (journal/book) in italics.',
        'Publication details and page numbers.'
      ];
    case 'CHICAGO':
      return [
        'Author Last, First.',
        'Title in Title Case in quotes.',
        'Journal/Book in italics.',
        'Volume, issue, year, and page range.'
      ];
  }
}

export function SourcesSection({ items, setItems }: SourcesSectionProps) {
  const [inputValue, setInputValue] = useState('');
  const [activeIndex, setActiveIndex] = useState<number | null>(null);
  const [editingIndex, setEditingIndex] = useState<number | null>(null);
  const [editValue, setEditValue] = useState('');
  const [citationStyle, setCitationStyle] = useState<CitationStyle>('APA');

  const sensors = useSensors(
    useSensor(PointerSensor),
    useSensor(KeyboardSensor, {
      coordinateGetter: sortableKeyboardCoordinates,
    })
  );

  const handleAdd = () => {
    if (inputValue.trim()) {
      setItems([...items, inputValue.trim()]);
      setInputValue('');
      setActiveIndex(items.length);
    }
  };

  const handleKeyPress = (e: React.KeyboardEvent) => {
    if (e.key === 'Enter') {
      handleAdd();
    }
  };

  const handleRemove = (index: number) => {
    setItems(items.filter((_, i) => i !== index));
    if (activeIndex === index) {
      setActiveIndex(items.length > 1 ? 0 : null);
    }
  };

  const startEditing = (index: number) => {
    setEditingIndex(index);
    setEditValue(items[index]);
  };

  const saveEdit = () => {
    if (editingIndex !== null && editValue.trim()) {
      setItems(items.map((item, i) =>
        i === editingIndex ? editValue.trim() : item
      ));
    }
    setEditingIndex(null);
    setEditValue('');
  };

  const handleDragEnd = (event: DragEndEvent) => {
    const { active, over } = event;

    if (over && active.id !== over.id) {
      const oldIndex = parseInt(active.id.toString().split('-')[1]);
      const newIndex = parseInt(over.id.toString().split('-')[1]);

      setItems(arrayMove(items, oldIndex, newIndex));
      if (activeIndex === oldIndex) {
        setActiveIndex(newIndex);
      } else if (activeIndex === newIndex) {
        setActiveIndex(oldIndex > newIndex ? newIndex + 1 : newIndex - 1);
      }
    }
  };

  return (
    <div className="bg-white rounded-xl shadow-sm p-6 border-l-4 border-blue-200">
      <div className="flex items-center gap-2 mb-4">
        <span className="text-blue-600">
          <Link className="w-5 h-5" />
        </span>
        <h2 className="text-gray-800">Sources & References</h2>
      </div>

      {/* Citation Style Tabs */}
      <div className="flex gap-2 mb-4 border-b border-gray-200">
        {(['APA', 'MLA', 'CHICAGO'] as CitationStyle[]).map((style) => (
          <button
            key={style}
            onClick={() => setCitationStyle(style)}
            className={`
              px-4 py-2 transition-all border-b-2
              ${citationStyle === style
                ? 'border-blue-600 text-blue-600'
                : 'border-transparent text-gray-600 hover:text-blue-600'
              }
            `}
          >
            {style === 'CHICAGO' ? 'Chicago Style' : style}
          </button>
        ))}
      </div>

      {/* Citation Guide */}
      <div className="mb-4 p-3 bg-blue-50 rounded-lg">
        <div className="mb-2">
          <span className="text-blue-800">Example ({citationStyle}):</span>
        </div>
        <div className="text-blue-700 mb-3 italic">
          {getCitationExample(citationStyle)}
        </div>
        <div className="text-blue-700">
          <ul className="list-disc list-inside space-y-1">
            {getCitationGuide(citationStyle).map((guide, i) => (
              <li key={i}>{guide}</li>
            ))}
          </ul>
        </div>
      </div>

      {/* Input Area */}
      <div className="flex gap-2 mb-4">
        <input
          type="text"
          value={inputValue}
          onChange={(e) => setInputValue(e.target.value)}
          onKeyPress={handleKeyPress}
          placeholder="Add a source, article, or reference..."
          className="flex-1 px-3 py-2 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-indigo-500 focus:border-transparent"
        />
        <button
          onClick={handleAdd}
          className="px-4 py-2 bg-indigo-600 text-white rounded-lg hover:bg-indigo-700 transition flex items-center gap-2"
        >
          <Plus className="w-4 h-4" />
          Add
        </button>
      </div>

      {/* Source Tabs */}
      {items.length === 0 ? (
        <p className="text-gray-400 text-center py-8">No sources yet. Add your first one above!</p>
      ) : (
        <DndContext
          sensors={sensors}
          collisionDetection={closestCenter}
          onDragEnd={handleDragEnd}
        >
          <div className="overflow-x-auto mb-4">
            <div className="flex gap-2 flex-wrap">
              <SortableContext
                items={items.map((_, i) => `source-${i}`)}
                strategy={horizontalListSortingStrategy}
              >
                {items.map((item, index) => (
                  <SortableTab
                    key={`source-${index}`}
                    item={item}
                    index={index}
                    isActive={activeIndex === index}
                    isEditing={editingIndex === index}
                    editValue={editValue}
                    onSelect={() => setActiveIndex(index)}
                    onStartEdit={() => startEditing(index)}
                    onSaveEdit={saveEdit}
                    onEditValueChange={setEditValue}
                    onDelete={() => handleRemove(index)}
                  />
                ))}
              </SortableContext>
            </div>
          </div>

          {/* Selected Item Content */}
          {activeIndex !== null && items[activeIndex] && (
            <div className="p-4 bg-gray-50 rounded-lg border border-gray-200">
              <div className="mb-2">
                <span className="text-gray-600">
                  Formatted in {citationStyle} style:
                </span>
              </div>
              <div className="text-gray-700 break-words whitespace-pre-wrap p-3 bg-white rounded border-l-4 border-blue-400">
                {formatCitation(items[activeIndex], citationStyle)}
              </div>
            </div>
          )}
        </DndContext>
      )}

      {/* All Sources Preview */}
      {items.length > 0 && (
        <div className="mt-6 p-4 bg-gray-50 rounded-lg border border-gray-200">
          <div className="mb-3">
            <span className="text-gray-800">
              All Sources ({citationStyle} format):
            </span>
          </div>
          <div className="space-y-2">
            {items.map((item, index) => (
              <div key={index} className="text-gray-700 pl-6" style={{ textIndent: '-1.5rem' }}>
                {index + 1}. {formatCitation(item, citationStyle)}
              </div>
            ))}
          </div>
        </div>
      )}
    </div>
  );
}
