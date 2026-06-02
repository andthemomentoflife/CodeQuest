import ReactMarkdown from 'react-markdown'

export function MarkdownText({ children }: { children: string }) {
  return (
    <ReactMarkdown
      components={{
        p: ({ children }) => <p className="mb-2 last:mb-0 leading-relaxed">{children}</p>,
        strong: ({ children }) => (
          <strong className="text-white font-semibold">{children}</strong>
        ),
        em: ({ children }) => <em className="text-gray-200 italic">{children}</em>,
        code: ({ children }) => (
          <code className="bg-gray-700 border border-gray-600 px-1.5 py-0.5 rounded text-xs font-mono text-green-300">
            {children}
          </code>
        ),
        pre: ({ children }) => (
          <pre className="bg-gray-900 border border-gray-700 rounded-lg p-3 my-2 overflow-x-auto text-xs font-mono text-green-300 leading-relaxed">
            {children}
          </pre>
        ),
        ul: ({ children }) => <ul className="my-1.5 space-y-0.5">{children}</ul>,
        ol: ({ children }) => <ol className="my-1.5 space-y-0.5 list-decimal ml-4">{children}</ol>,
        li: ({ children }) => (
          <li className="flex gap-1.5 items-start">
            <span className="text-gray-500 shrink-0 mt-0.5">•</span>
            <span>{children}</span>
          </li>
        ),
        h1: ({ children }) => <h1 className="text-base font-bold text-white mt-2 mb-1">{children}</h1>,
        h2: ({ children }) => <h2 className="text-sm font-bold text-white mt-2 mb-1">{children}</h2>,
        h3: ({ children }) => <h3 className="text-sm font-semibold text-gray-200 mt-1.5 mb-0.5">{children}</h3>,
        blockquote: ({ children }) => (
          <blockquote className="border-l-2 border-gray-600 pl-3 my-1 text-gray-400 italic">
            {children}
          </blockquote>
        ),
      }}
    >
      {children}
    </ReactMarkdown>
  )
}
