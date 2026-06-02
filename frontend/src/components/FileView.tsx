import { useFileDetails } from '../api/file'
import type { Building, Region } from '../types'

interface FileViewProps {
  building: Building
  region: Region
  onBack: () => void
  onSelectCode: (name: string, code: string) => void
}

export function FileView({ building, region, onBack, onSelectCode }: FileViewProps) {
  const { data, isLoading, isError } = useFileDetails(building.file_path)

  const handleSelect = (name: string, startLine: number, endLine: number) => {
    if (!data) return
    const lines = data.content.split('\n')
    const code = lines.slice(startLine - 1, endLine).join('\n')
    onSelectCode(name, code)
  }

  return (
    <div className="flex flex-col h-full bg-gray-950">
      {/* Breadcrumb */}
      <div className="flex items-center gap-2 px-4 py-2.5 border-b border-gray-700 text-sm shrink-0">
        <button onClick={onBack} className="text-gray-400 hover:text-white transition-colors">
          ← 지역으로
        </button>
        <span className="text-gray-700">/</span>
        <span className="text-gray-400">{region.emoji} {region.name}</span>
        <span className="text-gray-700">/</span>
        <span className="text-white font-medium">{building.emoji} {building.name}</span>
      </div>

      {/* File path */}
      <div className="px-4 py-1.5 bg-gray-900 border-b border-gray-800 shrink-0">
        <span className="text-xs text-gray-500 font-mono">{building.file_path}</span>
      </div>

      {/* Content */}
      <div className="flex-1 overflow-y-auto px-4 py-4 space-y-1">
        {isLoading && (
          <p className="text-gray-500 text-sm py-8 text-center animate-pulse">로딩 중...</p>
        )}
        {isError && (
          <p className="text-red-400 text-sm py-8 text-center">파일을 불러올 수 없습니다</p>
        )}

        {data && data.classes.length === 0 && data.functions.length === 0 && (
          <p className="text-gray-600 text-sm py-8 text-center">클래스/함수 없음</p>
        )}

        {data && (
          <>
            {data.classes.map((cls) => (
              <div key={cls.name} className="mb-2">
                {/* Class row */}
                <button
                  className="w-full text-left px-3 py-2.5 rounded-lg bg-gray-800 hover:bg-gray-700 border border-gray-700 hover:border-blue-600 transition-colors"
                  onClick={() => handleSelect(cls.name, cls.start_line, cls.end_line)}
                >
                  <div className="flex items-center gap-2">
                    <span className="text-blue-400 shrink-0">⬡</span>
                    <span className="text-blue-300 font-mono text-sm font-medium">{cls.name}</span>
                    <span className="ml-auto text-xs text-gray-600 font-mono shrink-0">
                      L{cls.start_line}
                    </span>
                  </div>
                </button>

                {/* Methods */}
                {cls.methods.map((method) => (
                  <button
                    key={method.name}
                    className="w-full text-left px-3 py-2 ml-5 rounded-lg hover:bg-gray-800 border border-transparent hover:border-gray-700 transition-colors"
                    onClick={() => handleSelect(method.name, method.start_line, method.end_line)}
                  >
                    <div className="flex items-center gap-2">
                      <span className="text-orange-400 text-xs shrink-0">⚡</span>
                      <span className="text-gray-300 font-mono text-sm">{method.name}()</span>
                      <span className="ml-auto text-xs text-gray-600 font-mono shrink-0">
                        L{method.start_line}
                      </span>
                    </div>
                  </button>
                ))}
              </div>
            ))}

            {data.functions.length > 0 && (
              <div className={data.classes.length > 0 ? 'mt-4' : ''}>
                {data.classes.length > 0 && (
                  <p className="text-xs text-gray-600 px-1 mb-1">최상위 함수</p>
                )}
                {data.functions.map((fn) => (
                  <button
                    key={fn.name}
                    className="w-full text-left px-3 py-2.5 rounded-lg hover:bg-gray-800 border border-transparent hover:border-orange-700 transition-colors mb-1"
                    onClick={() => handleSelect(fn.name, fn.start_line, fn.end_line)}
                  >
                    <div className="flex items-center gap-2">
                      <span className="text-orange-400 shrink-0">⚡</span>
                      <span className="text-gray-300 font-mono text-sm">{fn.name}()</span>
                      <span className="ml-auto text-xs text-gray-600 font-mono shrink-0">
                        L{fn.start_line}
                      </span>
                    </div>
                  </button>
                ))}
              </div>
            )}
          </>
        )}
      </div>
    </div>
  )
}
