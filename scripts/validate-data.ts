// Schema + integrity validation of the bundled archive snapshot. Run: npm run validate:data
import { readFileSync } from 'node:fs'
import { checkSnapshot } from '../src/validate.ts'

const read = (p: string) => JSON.parse(readFileSync(new URL(`../src/data/${p}`, import.meta.url), 'utf8'))
const issues = checkSnapshot({ sources: read('sources.json'), countries: read('countries.json'), topo: read('world-110m.topo.json'), manifest: read('snapshot-manifest.json') })
if (issues.length) {
  console.error(`✗ ${issues.length} data issue(s):\n- ` + issues.join('\n- '))
  process.exit(1)
}
console.log('✓ snapshot valid')
