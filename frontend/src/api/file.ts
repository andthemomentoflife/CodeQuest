import { useQuery } from '@tanstack/react-query'
import { apiFetch } from './client'

export interface MethodInfo {
  name: string
  start_line: number
  end_line: number
}

export interface ClassInfo {
  name: string
  start_line: number
  end_line: number
  methods: MethodInfo[]
}

export interface FunctionInfo {
  name: string
  start_line: number
  end_line: number
}

export interface FileDetails {
  path: string
  content: string
  classes: ClassInfo[]
  functions: FunctionInfo[]
}

export async function getFileDetails(filePath: string): Promise<FileDetails> {
  return apiFetch<FileDetails>(`/file?path=${encodeURIComponent(filePath)}`)
}

export function useFileDetails(filePath: string | null) {
  return useQuery({
    queryKey: ['file', filePath],
    queryFn: () => getFileDetails(filePath!),
    enabled: filePath !== null,
    staleTime: Infinity,
  })
}
