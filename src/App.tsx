import { useState } from 'react';
import { BrainstormSection } from './components/BrainstormSection';
import { NotesSection } from './components/NotesSection';
import { SourcesSection } from './components/SourcesSection';
import { TableOfContentsBuilder } from './components/TableOfContentsBuilder';
import { PaperPreview } from './components/PaperPreview';
import { FileText, Lightbulb, BookOpen, Link, StickyNote } from 'lucide-react';

interface TOCSection {
  id: string;
  title: string;
  content: string;
}

export default function App() {
  const [topic, setTopic] = useState('');
  const [questions, setQuestions] = useState<string[]>([]);
  const [themes, setThemes] = useState<string[]>([]);
  const [sources, setSources] = useState<string[]>([]);
  const [notes, setNotes] = useState<string[]>([]);
  const [tocSections, setTocSections] = useState<TOCSection[]>([]);

  return (
    <div className="min-h-screen bg-gradient-to-br from-blue-50 via-indigo-50 to-purple-50">
      <div className="max-w-7xl mx-auto px-4 py-8 sm:px-6 lg:px-8">
        {/* Header */}
        <div className="text-center mb-12">
          <div className="flex items-center justify-center gap-3 mb-4">
            <FileText className="w-10 h-10 text-indigo-600" />
            <h1 className="text-indigo-900">Research Paper Brainstorm</h1>
          </div>
          <p className="text-gray-600 max-w-2xl mx-auto">
            Organize your ideas, research questions, themes, and sources all in one place
          </p>
        </div>

        {/* Topic Input */}
        <div className="bg-white rounded-xl shadow-sm p-6 mb-8 border border-gray-200">
          <label htmlFor="topic" className="block text-gray-700 mb-3">
            Research Topic / Title
          </label>
          <input
            id="topic"
            type="text"
            value={topic}
            onChange={(e) => setTopic(e.target.value)}
            placeholder="Enter your research topic or working title..."
            className="w-full px-4 py-3 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-indigo-500 focus:border-transparent transition"
          />
        </div>

        {/* Brainstorm Sections Grid */}
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-6 mb-6">
          <BrainstormSection
            title="Research Questions"
            icon={<Lightbulb className="w-5 h-5" />}
            items={questions}
            setItems={setQuestions}
            placeholder="What question will your research address?"
            iconColor="text-amber-600"
            accentColor="border-amber-200"
          />
          
          <BrainstormSection
            title="Key Themes & Topics"
            icon={<BookOpen className="w-5 h-5" />}
            items={themes}
            setItems={setThemes}
            placeholder="Add a theme or topic to explore..."
            iconColor="text-emerald-600"
            accentColor="border-emerald-200"
          />
          
          <SourcesSection
            items={sources}
            setItems={setSources}
          />
          
          <NotesSection
            icon={<StickyNote className="w-5 h-5" />}
            notes={notes}
            setNotes={setNotes}
          />
        </div>

        {/* Summary Footer */}
        <div className="bg-white rounded-xl shadow-sm p-6 border border-gray-200 mb-8">
          <div className="flex flex-wrap gap-6 justify-center text-center">
            <div className="flex-1 min-w-[120px]">
              <div className="text-indigo-600">{questions.length}</div>
              <div className="text-gray-600">Questions</div>
            </div>
            <div className="flex-1 min-w-[120px]">
              <div className="text-indigo-600">{themes.length}</div>
              <div className="text-gray-600">Themes</div>
            </div>
            <div className="flex-1 min-w-[120px]">
              <div className="text-indigo-600">{sources.length}</div>
              <div className="text-gray-600">Sources</div>
            </div>
            <div className="flex-1 min-w-[120px]">
              <div className="text-indigo-600">{notes.length}</div>
              <div className="text-gray-600">Notes</div>
            </div>
          </div>
        </div>

        {/* Table of Contents Builder & Preview */}
        <div className="grid grid-cols-1 xl:grid-cols-2 gap-6">
          <TableOfContentsBuilder
            sections={tocSections}
            setSections={setTocSections}
          />
          
          <PaperPreview
            title={topic}
            sections={tocSections}
            brainstormData={{
              questions,
              themes,
              sources,
              notes
            }}
          />
        </div>
      </div>
    </div>
  );
}