import { Prism as SyntaxHighlighter } from 'react-syntax-highlighter'
import { vscDarkPlus } from 'react-syntax-highlighter/dist/esm/styles/prism'

interface CodePanelProps {
  name: string
  code: string
  onClose: () => void
  onAskNPC?: (name: string) => void
}

export function CodePanel({ name, code, onClose, onAskNPC }: CodePanelProps) {
  const lineCount = code.split('\n').length

  return (
    <div className="flex flex-col h-full">
      <div className="flex items-center justify-between px-4 py-3 border-b border-gray-700 shrink-0">
        <div className="flex items-center gap-2 min-w-0">
          <span className="text-orange-400 shrink-0">⚡</span>
          <span className="font-mono text-sm font-medium truncate">{name}</span>
          <span className="text-xs text-gray-600 shrink-0">{lineCount}L</span>
        </div>
        <div className="flex items-center gap-2 shrink-0 ml-2">
          {onAskNPC && (
            <button
              onClick={() => onAskNPC(name)}
              className="px-2 py-1 bg-yellow-700 hover:bg-yellow-600 rounded text-xs font-medium transition-colors"
              title="이 코드에 대해 NPC에게 질문"
            >
              💬 NPC에게 질문
            </button>
          )}
          <button
            onClick={onClose}
            className="text-gray-400 hover:text-white text-lg leading-none"
          >
            ✕
          </button>
        </div>
      </div>

      <div className="flex-1 overflow-auto text-xs">
        <SyntaxHighlighter
          language="python"
          style={vscDarkPlus}
          showLineNumbers
          wrapLongLines={false}
          customStyle={{
            margin: 0,
            padding: '12px 0',
            background: 'transparent',
            fontSize: '0.75rem',
            lineHeight: '1.5',
          }}
          lineNumberStyle={{
            minWidth: '2.5em',
            paddingRight: '1em',
            color: '#4b5563',
            userSelect: 'none',
          }}
        >
          {code}
        </SyntaxHighlighter>
      </div>
    </div>
  )
}
