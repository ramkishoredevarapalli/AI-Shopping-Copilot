import { mkdirSync } from 'node:fs'
import os from 'node:os'
import path from 'node:path'

export function getLocalDataDirectory() {
  const directory =
    process.env.NETLIFY || process.env.AWS_LAMBDA_FUNCTION_NAME
      ? path.join(os.tmpdir(), 'mobilemart-local-data')
      : path.join(process.cwd(), '.local-data')
  mkdirSync(directory, { recursive: true })
  return directory
}
