import { useState } from 'react';
import { Plus, X, Edit2, Check, GripVertical } from 'lucide-react';
import { DndContext, closestCenter, KeyboardSensor, PointerSensor, useSensor, useSensors, DragEndEvent } from '@dnd-kit/core';
import { arrayMove, SortableContext, sortableKeyboardCoordinates, useSortable, horizontalListSortingStrategy } from '@dnd-kit/sortable';
import { CSS } from '@dnd-kit/utilities';

interface TOCSection {
  id: string;
  title: string;
  content: string;
}

interface TableOfContentsBuilderProps {
  sections: TOCSection[];
  setSections: (sections: TOCSection[]) => void;
}

interface SortableTabProps {
  section: TOCSection;
  isActive: boolean;
  isEditing: boolean;
  editTitle: string;
  onSelect: () => void;
  onStartEdit: () => void;
  onSaveEdit: () => void;
  onEditTitleChange: (value: string) => void;
  onDelete: () => void;
}

function SortableTab({ 
  section, 
  isActive, 
  isEditing, 
  editTitle, 
  onSelect, 
  onStartEdit, 
  onSaveEdit, 
  onEditTitleChange, 
  onDelete 
}: SortableTabProps) {
  const {
    attributes,
    listeners,
    setNodeRef,
    transform,
    transition,
    isDragging,
  } = useSortable({ id: section.id });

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
        flex items-center gap-2 px-4 py-3 rounded-t-lg border-b-2 transition-all cursor-pointer
        ${isActive 
          ? 'bg-white border-indigo-600 text-indigo-600' 
          : 'bg-gray-100 border-transparent text-gray-600 hover:bg-gray-200'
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
        <GripVertical className="w-4 h-4" />
      </button>

      {isEditing ? (
        <input
          type="text"
          value={editTitle}
          onChange={(e) => onEditTitleChange(e.target.value)}
          onClick={(e) => e.stopPropagation()}
          className="flex-1 px-2 py-1 border border-gray-300 rounded text-gray-800"
          autoFocus
        />
      ) : (
        <span className="flex-1 truncate">{section.title}</span>
      )}

      <div className="flex items-center gap-1" onClick={(e) => e.stopPropagation()}>
        {isEditing ? (
          <button
            onClick={onSaveEdit}
            className="p-1 text-green-600 hover:bg-green-50 rounded"
          >
            <Check className="w-4 h-4" />
          </button>
        ) : (
          <button
            onClick={onStartEdit}
            className="p-1 text-gray-400 hover:text-indigo-600 hover:bg-indigo-50 rounded"
          >
            <Edit2 className="w-4 h-4" />
          </button>
        )}
        
        <button
          onClick={onDelete}
          className="p-1 text-gray-400 hover:text-red-500 hover:bg-red-50 rounded"
        >
          <X className="w-4 h-4" />
        </button>
      </div>
    </div>
  );
}

export function TableOfContentsBuilder({ sections, setSections }: TableOfContentsBuilderProps) {
  const [newSectionTitle, setNewSectionTitle] = useState('');
  const [activeTabId, setActiveTabId] = useState<string | null>(null);
  const [editingSection, setEditingSection] = useState<string | null>(null);
  const [editTitle, setEditTitle] = useState('');

  const sensors = useSensors(
    useSensor(PointerSensor),
    useSensor(KeyboardSensor, {
      coordinateGetter: sortableKeyboardCoordinates,
    })
  );

  const handleAddSection = () => {
    if (newSectionTitle.trim()) {
      const newSection: TOCSection = {
        id: Date.now().toString(),
        title: newSectionTitle.trim(),
        content: ''
      };
      setSections([...sections, newSection]);
      setNewSectionTitle('');
      setActiveTabId(newSection.id);
    }
  };

  const handleRemoveSection = (id: string) => {
    setSections(sections.filter(section => section.id !== id));
    if (activeTabId === id) {
      setActiveTabId(sections.length > 1 ? sections[0].id : null);
    }
  };

  const handleUpdateContent = (id: string, content: string) => {
    setSections(sections.map(section => 
      section.id === id ? { ...section, content } : section
    ));
  };

  const startEditing = (section: TOCSection) => {
    setEditingSection(section.id);
    setEditTitle(section.title);
  };

  const saveEdit = () => {
    if (editingSection && editTitle.trim()) {
      setSections(sections.map(section =>
        section.id === editingSection ? { ...section, title: editTitle.trim() } : section
      ));
    }
    setEditingSection(null);
    setEditTitle('');
  };

  const handleKeyPress = (e: React.KeyboardEvent) => {
    if (e.key === 'Enter') {
      handleAddSection();
    }
  };

  const handleDragEnd = (event: DragEndEvent) => {
    const { active, over } = event;

    if (over && active.id !== over.id) {
      const oldIndex = sections.findIndex((section) => section.id === active.id);
      const newIndex = sections.findIndex((section) => section.id === over.id);

      setSections(arrayMove(sections, oldIndex, newIndex));
    }
  };

  const activeSection = sections.find(section => section.id === activeTabId);

  return (
    <div className="bg-white rounded-xl shadow-sm border border-gray-200">
      <div className="p-6 border-b border-gray-200">
        <h2 className="text-gray-800 mb-4">Interactive Table of Contents</h2>
        <p className="text-gray-600 mb-6">
          Build your paper structure by adding sections and writing content for each
        </p>

        {/* Add Section Input */}
        <div className="flex gap-2">
          <input
            type="text"
            value={newSectionTitle}
            onChange={(e) => setNewSectionTitle(e.target.value)}
            onKeyPress={handleKeyPress}
            placeholder="Section title (e.g., Introduction, Methodology...)"
            className="flex-1 px-3 py-2 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-indigo-500 focus:border-transparent"
          />
          <button
            onClick={handleAddSection}
            className="px-4 py-2 bg-indigo-600 text-white rounded-lg hover:bg-indigo-700 transition flex items-center gap-2"
          >
            <Plus className="w-4 h-4" />
            Add
          </button>
        </div>
      </div>

      {/* Tabs */}
      {sections.length === 0 ? (
        <div className="p-8 text-center text-gray-400">
          <p>No sections yet. Start building your paper structure!</p>
        </div>
      ) : (
        <>
          <DndContext
            sensors={sensors}
            collisionDetection={closestCenter}
            onDragEnd={handleDragEnd}
          >
            <div className="px-4 pt-4 overflow-x-auto">
              <div className="flex gap-1 min-w-max">
                <SortableContext
                  items={sections.map(s => s.id)}
                  strategy={horizontalListSortingStrategy}
                >
                  {sections.map((section) => (
                    <SortableTab
                      key={section.id}
                      section={section}
                      isActive={activeTabId === section.id}
                      isEditing={editingSection === section.id}
                      editTitle={editTitle}
                      onSelect={() => setActiveTabId(section.id)}
                      onStartEdit={() => startEditing(section)}
                      onSaveEdit={saveEdit}
                      onEditTitleChange={setEditTitle}
                      onDelete={() => handleRemoveSection(section.id)}
                    />
                  ))}
                </SortableContext>
              </div>
            </div>
          </DndContext>

          {/* Tab Content */}
          {activeSection && (
            <div className="p-6 bg-white">
              <div className="mb-2">
                <label className="block text-gray-700 mb-2">
                  Content for: {activeSection.title}
                </label>
              </div>
              <textarea
                value={activeSection.content}
                onChange={(e) => handleUpdateContent(activeSection.id, e.target.value)}
                placeholder="Write the content for this section..."
                rows={12}
                className="w-full px-4 py-3 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-indigo-500 focus:border-transparent resize-none"
              />
              <div className="mt-2 text-gray-500">
                {activeSection.content.length} characters
              </div>
            </div>
          )}
        </>
      )}
    </div>
  );
}