import type { ErrorCode } from './types'

export class ApiError extends Error {
  code: ErrorCode | string
  detail: Record<string, unknown>

  constructor(code: string, message: string, detail: Record<string, unknown> = {}) {
    super(message)
    this.code = code
    this.detail = detail
  }
}
