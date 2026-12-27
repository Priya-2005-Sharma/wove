import { readdirSync, readFileSync } from 'node:fs'
import { describe, expect, it } from 'vitest'

// Every source file under a folder, without the tests.
function listFiles(folder) {
  return readdirSync(folder, { recursive: true, withFileTypes: true })
    .filter((entry) => entry.isFile() && /\.jsx?$/.test(entry.name))
    .filter((entry) => !entry.name.includes('.test.'))
    .map((entry) => `${entry.parentPath}/${entry.name}`.replaceAll('\\', '/'))
}

function getImports(file) {
  const code = readFileSync(file, 'utf8')
  return [...code.matchAll(/from\s+'([^']+)'/g)].map((match) => match[1])
}

function findBroken(folders, isAllowed) {
  const broken = []
  for (const file of folders.flatMap(listFiles)) {
    for (const path of getImports(file)) {
      if (!isAllowed(path)) broken.push(`${file} imports ${path}`)
    }
  }
  return broken
}

describe('architecture rules', () => {
  it('keeps the outfit rules free of React, mock data and services', () => {
    const broken = findBroken(
      ['src/domain'],
      (path) =>
        path.startsWith('.') && !/(data|services|components|screens)\//.test(path),
    )
    expect(broken).toEqual([])
  })

  it('lets only the service layer read the mock data', () => {
    const folders = ['src/screens', 'src/components', 'src/hooks', 'src/domain']
    const broken = findBroken(folders, (path) => !path.includes('data/'))
    expect(broken).toEqual([])
  })

  it('keeps React out of the data and service layers', () => {
    const broken = findBroken(
      ['src/data', 'src/services'],
      (path) => !path.startsWith('react'),
    )
    expect(broken).toEqual([])
  })
})
