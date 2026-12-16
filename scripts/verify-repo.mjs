import fs from 'fs'
import path from 'path'

const root = process.cwd()
const errors = []

const requiredRootFiles = [
  'AGENTS.md',
  'opencode.json',
  '.dockerignore',
  '.env.example',
  '.gitignore',
  'Dockerfile',
  'docker-compose.yml',
  'PRD.md',
  'ROADMAP.md',
  'README.md',
]

for (const rel of requiredRootFiles) {
  if (!fs.existsSync(path.join(root, rel))) {
    errors.push(`Missing required root file: ${rel}`)
  }
}

// 1. No forbidden harness traces (e.g. claude.md, .claude, .cursor)
const ignoreDirs = new Set(['node_modules', '.next', '.git', 'data'])
function walk(dir) {
  for (const entry of fs.readdirSync(dir, { withFileTypes: true })) {
    const full = path.join(dir, entry.name)
    const rel = path.relative(root, full).replace(/\\/g, '/')
    if (entry.isDirectory()) {
      if (ignoreDirs.has(entry.name)) continue
      if (['.claude', '.cursor', '.windsurf'].includes(entry.name.toLowerCase())) {
        errors.push(`Forbidden harness directory found: ${rel}`)
      }
      walk(full)
    } else {
      const lower = entry.name.toLowerCase()
      if (lower === 'claude.md' || lower === '.cursorrules') {
        errors.push(`Forbidden harness file found: ${rel}`)
      }
    }
  }
}
walk(root)

// 2. Milestones folder completeness
const milestonesDir = path.join(root, 'milestones')
if (!fs.existsSync(milestonesDir)) {
  errors.push('Missing milestones/ directory')
} else {
  const milestoneFiles = fs.readdirSync(milestonesDir)
  if (!milestoneFiles.includes('README.md')) {
    errors.push('Missing milestones/README.md')
  }
  for (const prefix of ['01-', '02-', '03-', '04-', '05-', '06-', '07-', '08-']) {
    if (!milestoneFiles.some((f) => f.startsWith(prefix) && f.endsWith('.md'))) {
      errors.push(`Missing milestone file starting with ${prefix} in milestones/`)
    }
  }
}

if (!fs.existsSync(path.join(root, 'rapport', 'rapport.pdf'))) {
  errors.push('Missing compiled report: rapport/rapport.pdf')
}

// 3. Clean Architecture & Determinism in simulation domain layer
const simDir = path.join(root, 'src', 'lib', 'simulation')
if (fs.existsSync(simDir)) {
  for (const entry of fs.readdirSync(simDir, { withFileTypes: true })) {
    if (!entry.isFile() || !entry.name.endsWith('.ts')) continue
    const full = path.join(simDir, entry.name)
    const content = fs.readFileSync(full, 'utf-8')
    const rel = path.relative(root, full).replace(/\\/g, '/')
    if (/from\s+['"](react|next)/.test(content)) {
      errors.push(`Layer violation in ${rel}: React/Next import forbidden in simulation layer`)
    }
    if (/\b(Math\.random|Date\.now)\s*\(/.test(content)) {
      errors.push(`Determinism violation in ${rel}: Math.random/Date.now forbidden in simulation layer`)
    }
    if (/\b(window|document)\./.test(content)) {
      errors.push(`DOM reference in ${rel}: browser globals forbidden in simulation layer`)
    }
  }
}

if (errors.length > 0) {
  console.error('REPO VERIFICATION FAILED:')
  for (const err of errors) console.error(' - ' + err)
  process.exit(1)
}

console.log('REPO_VERIFY_OK: root files, harness hygiene, milestones, and simulation purity verified.')
