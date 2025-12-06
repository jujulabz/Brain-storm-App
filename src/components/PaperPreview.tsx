import { FileText } from 'lucide-react';

interface TOCSection {
  id: string;
  title: string;
  content: string;
}

interface BrainstormData {
  questions: string[];
  themes: string[];
  sources: string[];
  notes: string[];
}

interface PaperPreviewProps {
  title: string;
  sections: TOCSection[];
  brainstormData: BrainstormData;
}

export function PaperPreview({ title, sections, brainstormData }: PaperPreviewProps) {
  const hasContent = title || sections.length > 0;

  return (
    <div className="bg-white rounded-xl shadow-sm border border-gray-200 sticky top-8">
      <div className="p-6 border-b border-gray-200">
        <div className="flex items-center gap-2 mb-2">
          <FileText className="w-5 h-5 text-indigo-600" />
          <h2 className="text-gray-800">Paper Preview</h2>
        </div>
        <p className="text-gray-600">
          See how your research paper will look
        </p>
      </div>

      <div className="p-6 max-h-[600px] overflow-y-auto">
        {!hasContent ? (
          <div className="text-center py-12 text-gray-400">
            <FileText className="w-16 h-16 mx-auto mb-4 opacity-30" />
            <p>Your paper preview will appear here</p>
            <p className="mt-2">Add a title and sections to get started</p>
          </div>
        ) : (
          <div className="prose prose-sm max-w-none">
            {/* Paper Title */}
            {title && (
              <div className="text-center mb-8 pb-6 border-b border-gray-200">
                <h1 className="text-gray-900 mb-2">{title}</h1>
                <p className="text-gray-500">[Author Name]</p>
                <p className="text-gray-500">[Institution]</p>
                <p className="text-gray-500">{new Date().toLocaleDateString('en-US', { 
                  year: 'numeric', 
                  month: 'long', 
                  day: 'numeric' 
                })}</p>
              </div>
            )}

            {/* Table of Contents */}
            {sections.length > 0 && (
              <div className="mb-8 p-4 bg-gray-50 rounded-lg">
                <h3 className="text-gray-800 mb-3">Table of Contents</h3>
                <ol className="space-y-1">
                  {sections.map((section, index) => (
                    <li key={section.id} className="text-gray-600">
                      <a href={`#section-${section.id}`} className="hover:text-indigo-600">
                        {index + 1}. {section.title}
                      </a>
                    </li>
                  ))}
                </ol>
              </div>
            )}

            {/* Research Questions Summary */}
            {brainstormData.questions.length > 0 && (
              <div className="mb-8 p-4 bg-blue-50 rounded-lg">
                <h4 className="text-gray-800 mb-2">Research Questions</h4>
                <ul className="space-y-1">
                  {brainstormData.questions.map((question, index) => (
                    <li key={index} className="text-gray-700">{question}</li>
                  ))}
                </ul>
              </div>
            )}

            {/* Paper Sections */}
            {sections.map((section, index) => (
              <div key={section.id} id={`section-${section.id}`} className="mb-8">
                <h2 className="text-gray-900 mb-3">
                  {index + 1}. {section.title}
                </h2>
                {section.content ? (
                  <div className="text-gray-700 whitespace-pre-wrap leading-relaxed">
                    {section.content}
                  </div>
                ) : (
                  <div className="text-gray-400 italic py-4 border-l-4 border-gray-200 pl-4">
                    [Content for this section has not been written yet]
                  </div>
                )}
              </div>
            ))}

            {/* References Section (if sources exist) */}
            {brainstormData.sources.length > 0 && (
              <div className="mt-12 pt-6 border-t-2 border-gray-300">
                <h2 className="text-gray-900 mb-4">References</h2>
                <div className="space-y-2">
                  {brainstormData.sources.map((source, index) => (
                    <div key={index} className="text-gray-700 pl-6" style={{ textIndent: '-1.5rem' }}>
                      {source}
                    </div>
                  ))}
                </div>
              </div>
            )}

            {/* Appendix - Themes */}
            {brainstormData.themes.length > 0 && (
              <div className="mt-8 p-4 bg-emerald-50 rounded-lg">
                <h4 className="text-gray-800 mb-2">Key Themes Explored</h4>
                <div className="flex flex-wrap gap-2">
                  {brainstormData.themes.map((theme, index) => (
                    <span key={index} className="px-3 py-1 bg-emerald-100 text-emerald-800 rounded-full">
                      {theme}
                    </span>
                  ))}
                </div>
              </div>
            )}
          </div>
        )}
      </div>
    </div>
  );
}
