export function assert(ok, message) {
  if (!ok) throw new RangeError(message)
}
const lines = (s) =>
  s
    .trim()
    .split(/\r?\n/)
    .map((x) => x.trim())
    .filter(Boolean)
function number(s, min = 0, max = 1e6) {
  const n = Number(s)
  assert(
    typeof s === 'string' &&
      s.trim() &&
      Number.isFinite(n) &&
      n >= min &&
      n <= max,
    'Expected a number between ' + min + ' and ' + max,
  )
  return n
}
function integer(s, min = 0, max = 1000000) {
  const value = number(s, min, max)
  assert(Number.isInteger(value), 'Expected a whole number')
  return value
}
function fields(s, n, sep = '|') {
  const a = s.split(sep).map((x) => x.trim())
  assert(
    a.length === n && a.every(Boolean),
    'Expected ' + n + ' fields separated by ' + sep,
  )
  return a
}
export function compute(input) {
  const tasks = new Map()
  for (const line of lines(input)) {
    const [name, d, refs] = fields(line, 3)
    assert(!tasks.has(name), 'Duplicate task')
    tasks.set(name, {
      days: integer(d, 1),
      refs: refs === '-' ? [] : refs.split(',').map((r) => r.trim()),
    })
  }
  function visit(name) {
    const t = tasks.get(name)
    assert(t, 'Unknown prerequisite: ' + name)
    assert(!t.busy, 'Cycle at ' + name)
    if (t.end) return t
    t.busy = true
    const last = t.refs.map(visit).sort((a, b) => b.end - a.end)[0]
    t.start = last?.end || 0
    t.end = t.start + t.days
    t.path = [...(last?.path || []), name]
    t.busy = false
    return t
  }
  const all = [...tasks.keys()]
  assert(all.length, 'Enter tasks')
  const last = all.map(visit).sort((a, b) => b.end - a.end)[0]
  return {
    summary: last.end + ' days · ' + last.path.join(' → '),
    columns: ['Task', 'Start', 'Finish', 'Critical path'],
    rows: all.map((n) => [
      n,
      visit(n).start,
      visit(n).end,
      last.path.includes(n) ? 'Yes' : '—',
    ]),
  }
}
export const example =
  'Design | 3 | -\nAPI | 6 | Design\nUI | 4 | Design\nQA | 2 | UI, API'
