import { describe, it, expect } from 'vitest'
import { render, screen, fireEvent } from '@testing-library/react'
import { SqlFormatterTool, formatSql } from '../sql-formatter'

describe('SqlFormatterTool', () => {
  it('renders without crashing', () => {
    render(<SqlFormatterTool />)
    expect(screen.getByText('SQL Input')).toBeInTheDocument()
    expect(screen.getByRole('button', { name: /format sql/i })).toBeInTheDocument()
    expect(screen.getByRole('button', { name: /reset/i })).toBeInTheDocument()
  })

  it('formats simple SELECT query', () => {
    render(<SqlFormatterTool />)
    const textarea = screen.getByPlaceholderText('Enter SQL query to format...')

    fireEvent.change(textarea, {
      target: { value: 'select id, name from users' }
    })

    const formatButton = screen.getByRole('button', { name: /format sql/i })
    fireEvent.click(formatButton)

    expect(screen.getByText('Formatted SQL')).toBeInTheDocument()
  })

  it('converts keywords to uppercase', () => {
    render(<SqlFormatterTool />)
    const textarea = screen.getByPlaceholderText('Enter SQL query to format...')

    fireEvent.change(textarea, {
      target: { value: 'select id from users where active = true' }
    })

    const formatButton = screen.getByRole('button', { name: /format sql/i })
    fireEvent.click(formatButton)

    const outputTextarea = screen.getByDisplayValue(/SELECT/)
    expect(outputTextarea).toBeInTheDocument()
  })

  it('handles WHERE clause', () => {
    render(<SqlFormatterTool />)
    const textarea = screen.getByPlaceholderText('Enter SQL query to format...')

    fireEvent.change(textarea, {
      target: { value: 'select * from users where id = 1' }
    })

    const formatButton = screen.getByRole('button', { name: /format sql/i })
    fireEvent.click(formatButton)

    const output = screen.getByDisplayValue(/WHERE/)
    expect(output).toBeInTheDocument()
  })

  it('handles ORDER BY clause', () => {
    render(<SqlFormatterTool />)
    const textarea = screen.getByPlaceholderText('Enter SQL query to format...')

    fireEvent.change(textarea, {
      target: { value: 'select * from users order by name' }
    })

    const formatButton = screen.getByRole('button', { name: /format sql/i })
    fireEvent.click(formatButton)

    const output = screen.getByDisplayValue(/ORDER BY/)
    expect(output).toBeInTheDocument()
  })

  it('handles JOIN queries', () => {
    render(<SqlFormatterTool />)
    const textarea = screen.getByPlaceholderText('Enter SQL query to format...')

    fireEvent.change(textarea, {
      target: { value: 'select u.name from users u join orders o on u.id = o.user_id' }
    })

    const formatButton = screen.getByRole('button', { name: /format sql/i })
    fireEvent.click(formatButton)

    const output = screen.getByDisplayValue(/JOIN/)
    expect(output).toBeInTheDocument()
  })

  it('handles INSERT query', () => {
    render(<SqlFormatterTool />)
    const textarea = screen.getByPlaceholderText('Enter SQL query to format...')

    fireEvent.change(textarea, {
      target: { value: 'insert into users (name, email) values ("John", "john@test.com")' }
    })

    const formatButton = screen.getByRole('button', { name: /format sql/i })
    fireEvent.click(formatButton)

    const output = screen.getByDisplayValue(/INSERT INTO/)
    expect(output).toBeInTheDocument()
  })

  it('handles UPDATE query', () => {
    render(<SqlFormatterTool />)
    const textarea = screen.getByPlaceholderText('Enter SQL query to format...')

    fireEvent.change(textarea, {
      target: { value: 'update users set name = "John" where id = 1' }
    })

    const formatButton = screen.getByRole('button', { name: /format sql/i })
    fireEvent.click(formatButton)

    const output = screen.getByDisplayValue(/UPDATE/)
    expect(output).toBeInTheDocument()
  })

  it('resets input and output', () => {
    render(<SqlFormatterTool />)
    const textarea = screen.getByPlaceholderText('Enter SQL query to format...') as HTMLTextAreaElement

    fireEvent.change(textarea, {
      target: { value: 'select * from users' }
    })

    const formatButton = screen.getByRole('button', { name: /format sql/i })
    fireEvent.click(formatButton)

    expect(screen.getByText('Formatted SQL')).toBeInTheDocument()

    const resetButton = screen.getByRole('button', { name: /reset/i })
    fireEvent.click(resetButton)

    expect(textarea.value).toBe('')
    expect(screen.queryByText('Formatted SQL')).not.toBeInTheDocument()
  })

  it('handles empty input gracefully', () => {
    render(<SqlFormatterTool />)

    const formatButton = screen.getByRole('button', { name: /format sql/i })
    fireEvent.click(formatButton)

    // Should not show output for empty input
    expect(screen.queryByText('Formatted SQL')).not.toBeInTheDocument()
  })

  it('handles whitespace-only input', () => {
    render(<SqlFormatterTool />)
    const textarea = screen.getByPlaceholderText('Enter SQL query to format...')

    fireEvent.change(textarea, { target: { value: '   ' } })

    const formatButton = screen.getByRole('button', { name: /format sql/i })
    fireEvent.click(formatButton)

    // Should not show output for whitespace-only input
    expect(screen.queryByText('Formatted SQL')).not.toBeInTheDocument()
  })

  it('removes extra whitespace', () => {
    render(<SqlFormatterTool />)
    const textarea = screen.getByPlaceholderText('Enter SQL query to format...')

    fireEvent.change(textarea, {
      target: { value: 'select     id    from    users' }
    })

    const formatButton = screen.getByRole('button', { name: /format sql/i })
    fireEvent.click(formatButton)

    // Output should have normalized whitespace
    expect(screen.getByText('Formatted SQL')).toBeInTheDocument()
  })

  it('does not rewrite keywords or commas inside string literals', () => {
    expect(formatSql("select 'select a, b from t where x' as s, \"order by\" from t", 'sql')).toBe(
      "SELECT\n  'select a, b from t where x' AS s,\n  \"order by\"\nFROM\n  t",
    )
  })

  it('keeps the line break after a -- comment', () => {
    expect(formatSql('select a -- first\n, b from t', 'sql')).toBe('SELECT\n  a -- first\n,\n  b\nFROM\n  t')
    expect(formatSql('select a from t where x = 1 -- note\nand y = 2', 'sql')).toContain('-- note\n  AND y = 2')
  })

  it('keeps multi-word joins together', () => {
    for (const join of ['LEFT JOIN', 'RIGHT JOIN', 'INNER JOIN', 'FULL OUTER JOIN']) {
      const sql = `select * from a ${join.toLowerCase()} b on a.id = b.id`
      expect(formatSql(sql, 'sql')).toContain(`\n  ${join} b ON a.id = b.id`)
    }
  })

  it('shows a parse error instead of a result and clears it on reset', () => {
    render(<SqlFormatterTool />)
    const textarea = screen.getByPlaceholderText('Enter SQL query to format...')
    fireEvent.change(textarea, { target: { value: "select 'abc from t" } })
    fireEvent.click(screen.getByRole('button', { name: /format sql/i }))

    expect(screen.getByRole('alert')).toHaveTextContent('Parse error: Unexpected "\'abc from " at line 1 column 8.')
    expect(screen.queryByText('Formatted SQL')).not.toBeInTheDocument()

    fireEvent.click(screen.getByRole('button', { name: /reset/i }))
    expect(screen.queryByRole('alert')).not.toBeInTheDocument()
  })

  it('shows only the first line of a long parser error', () => {
    render(<SqlFormatterTool />)
    fireEvent.change(screen.getByPlaceholderText('Enter SQL query to format...'), {
      target: { value: 'select name from users where (active = 1' },
    })
    fireEvent.click(screen.getByRole('button', { name: /format sql/i }))
    expect(screen.getByRole('alert').textContent?.trim()).toBe('Parse error at token: «EOF» at line 1 column 41')
  })

  it('clears the result when the dialect changes', () => {
    render(<SqlFormatterTool />)
    fireEvent.change(screen.getByPlaceholderText('Enter SQL query to format...'), {
      target: { value: 'select id from users' },
    })
    fireEvent.click(screen.getByRole('button', { name: /format sql/i }))
    expect(screen.getByText('Formatted SQL')).toBeInTheDocument()

    fireEvent.change(screen.getByLabelText('SQL dialect'), { target: { value: 'postgresql' } })
    expect(screen.queryByText('Formatted SQL')).not.toBeInTheDocument()
  })

  it('formats dialect-specific syntax with the matching dialect', () => {
    expect(() => formatSql('select `name` from users', 'postgresql')).toThrow(/Parse error/)
    expect(formatSql('select [name] from users', 'transactsql')).toBe('SELECT\n  [name]\nFROM\n  users')
  })
})
