// One disposable worker per practice attempt.
self.onmessage = async ({ data: { code, tests, sql, play } }) => {
  const send = self.postMessage.bind(self)
  let out = ''
  try {
    let results = []
    if (sql) {
      importScripts('lib/sql-wasm.js')
      const SQL = await initSqlJs({ locateFile: (f) => 'lib/' + f })
      if (play) {
        const db = new SQL.Database()
        try {
          for (const statement of db.iterateStatements(code)) {
            const names = statement.getColumnNames()
            if (names.length) out = names.join(' | ') + '\n'
            let count = 0
            while (statement.step()) {
              if (++count > 100) {
                out += '…'
                break
              }
              out +=
                statement
                  .get()
                  .map((v) => (v === null ? 'NULL' : String(v).slice(0, 200)))
                  .join(' | ') + '\n'
              if (out.length > 20000) break
            }
          }
        } finally {
          db.close()
        }
      }
      for (const [schema, expected] of tests) {
        const db = new SQL.Database()
        try {
          db.run(schema)
          const statement = db.prepare(code)
          let rows = []
          while (statement.step() && rows.length < 101) rows.push(statement.get())
          statement.free()
          results.push({
            actual: JSON.stringify(rows),
            expected: JSON.stringify(expected),
            pass: JSON.stringify(rows) === JSON.stringify(expected),
          })
        } finally {
          db.close()
        }
      }
    } else {
      importScripts('lib/pyodide.js')
      const py = await loadPyodide({
        indexURL: new URL('lib/', location.href).href,
        stdout: (s) => {
          if (out.length < 4000) out += s.slice(0, 1000) + '\n'
        },
      })
      py.runPython(code)
      for (const [expr, expected] of tests) {
        try {
          const actual = py.runPython('repr(' + expr + ')')
          results.push({ actual: actual.slice(0, 800), expected, pass: actual === expected })
        } catch (e) {
          results.push({
            actual: String(e).split('\n').filter(Boolean).pop().slice(0, 500),
            expected,
            pass: false,
          })
        }
      }
    }
    send({ results, out })
  } catch (e) {
    send({ error: String(e).slice(-1200), out })
  }
}
