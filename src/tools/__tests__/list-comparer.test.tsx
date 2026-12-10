import { describe, it, expect, vi } from 'vitest'
import { render, screen, fireEvent } from '@testing-library/react'
import { ListComparerTool, compareLists } from '../list-comparer'

describe('ListComparerTool', () => {
  it('renders without crashing', () => {
    render(<ListComparerTool />)
    expect(screen.getByText('List 1 (one item per line)')).toBeInTheDocument()
    expect(screen.getByText('List 2 (one item per line)')).toBeInTheDocument()
    expect(screen.getByRole('button', { name: /compare lists/i })).toBeInTheDocument()
    expect(screen.getByRole('button', { name: /reset/i })).toBeInTheDocument()
  })

  it('compares two lists and shows results', () => {
    render(<ListComparerTool />)
    const textareas = screen.getAllByRole('textbox')
    const list1Textarea = textareas[0]
    const list2Textarea = textareas[1]

    fireEvent.change(list1Textarea, { target: { value: 'apple\nbanana\norange' } })
    fireEvent.change(list2Textarea, { target: { value: 'banana\ngrape\norange' } })

    const compareButton = screen.getByRole('button', { name: /compare lists/i })
    fireEvent.click(compareButton)

    // Check for result sections
    expect(screen.getByText(/Only in List 1/)).toBeInTheDocument()
    expect(screen.getByText(/Only in List 2/)).toBeInTheDocument()
    expect(screen.getByText(/In Both Lists/)).toBeInTheDocument()
  })

  it('shows items only in list 1', () => {
    render(<ListComparerTool />)
    const textareas = screen.getAllByRole('textbox')
    const list1Textarea = textareas[0]
    const list2Textarea = textareas[1]

    fireEvent.change(list1Textarea, { target: { value: 'apple\nbanana' } })
    fireEvent.change(list2Textarea, { target: { value: 'banana\ngrape' } })

    const compareButton = screen.getByRole('button', { name: /compare lists/i })
    fireEvent.click(compareButton)

    // apple should be in "Only in List 1"
    expect(screen.getByText('apple')).toBeInTheDocument()
  })

  it('shows items only in list 2', () => {
    render(<ListComparerTool />)
    const textareas = screen.getAllByRole('textbox')
    const list1Textarea = textareas[0]
    const list2Textarea = textareas[1]

    fireEvent.change(list1Textarea, { target: { value: 'apple\nbanana' } })
    fireEvent.change(list2Textarea, { target: { value: 'banana\ngrape' } })

    const compareButton = screen.getByRole('button', { name: /compare lists/i })
    fireEvent.click(compareButton)

    // grape should be in "Only in List 2"
    expect(screen.getByText('grape')).toBeInTheDocument()
  })

  it('shows items in both lists', () => {
    render(<ListComparerTool />)
    const textareas = screen.getAllByRole('textbox')
    const list1Textarea = textareas[0]
    const list2Textarea = textareas[1]

    fireEvent.change(list1Textarea, { target: { value: 'apple\nbanana' } })
    fireEvent.change(list2Textarea, { target: { value: 'banana\ngrape' } })

    const compareButton = screen.getByRole('button', { name: /compare lists/i })
    fireEvent.click(compareButton)

    // banana should be in "In Both Lists"
    expect(screen.getByText('banana')).toBeInTheDocument()
  })

  it('displays correct counts', () => {
    render(<ListComparerTool />)
    const textareas = screen.getAllByRole('textbox')
    const list1Textarea = textareas[0]
    const list2Textarea = textareas[1]

    fireEvent.change(list1Textarea, { target: { value: 'apple\nbanana\norange' } })
    fireEvent.change(list2Textarea, { target: { value: 'banana\ngrape\norange' } })

    const compareButton = screen.getByRole('button', { name: /compare lists/i })
    fireEvent.click(compareButton)

    // Check counts
    expect(screen.getByText('Only in List 1 (1)')).toBeInTheDocument()
    expect(screen.getByText('Only in List 2 (1)')).toBeInTheDocument()
    expect(screen.getByText('In Both Lists (2)')).toBeInTheDocument()
  })

  it('resets all values when reset button is clicked', () => {
    render(<ListComparerTool />)
    const textareas = screen.getAllByRole('textbox')
    const list1Textarea = textareas[0] as HTMLTextAreaElement
    const list2Textarea = textareas[1] as HTMLTextAreaElement

    fireEvent.change(list1Textarea, { target: { value: 'apple\nbanana' } })
    fireEvent.change(list2Textarea, { target: { value: 'banana\ngrape' } })

    const compareButton = screen.getByRole('button', { name: /compare lists/i })
    fireEvent.click(compareButton)

    const resetButton = screen.getByRole('button', { name: /reset/i })
    fireEvent.click(resetButton)

    expect(list1Textarea.value).toBe('')
    expect(list2Textarea.value).toBe('')
    expect(screen.queryByText('Only in List 1')).not.toBeInTheDocument()
  })

  it('handles empty lists gracefully', () => {
    render(<ListComparerTool />)

    const compareButton = screen.getByRole('button', { name: /compare lists/i })
    fireEvent.click(compareButton)

    // Should not show results for empty lists
    expect(screen.queryByText(/Only in List 1/)).not.toBeInTheDocument()
  })

  it('trims whitespace from list items', () => {
    render(<ListComparerTool />)
    const textareas = screen.getAllByRole('textbox')
    const list1Textarea = textareas[0]
    const list2Textarea = textareas[1]

    fireEvent.change(list1Textarea, { target: { value: '  apple  \n  banana  ' } })
    fireEvent.change(list2Textarea, { target: { value: 'banana\ngrape' } })

    const compareButton = screen.getByRole('button', { name: /compare lists/i })
    fireEvent.click(compareButton)

    // banana should match despite whitespace
    expect(screen.getByText('banana')).toBeInTheDocument()
  })

  it('has copy buttons for results', () => {
    render(<ListComparerTool />)
    const textareas = screen.getAllByRole('textbox')
    const list1Textarea = textareas[0]
    const list2Textarea = textareas[1]

    fireEvent.change(list1Textarea, { target: { value: 'apple\nbanana' } })
    fireEvent.change(list2Textarea, { target: { value: 'banana\ngrape' } })

    const compareButton = screen.getByRole('button', { name: /compare lists/i })
    fireEvent.click(compareButton)

    // Should have copy buttons
    const copyButtons = screen.getAllByTitle('Copy to clipboard')
    expect(copyButtons.length).toBeGreaterThan(0)
  })
})

describe('compareLists (examples used in the guide)', () => {
  it('splits the classic example into the three results', () => {
    expect(compareLists('apple\nbanana\norange', 'banana\ngrape\norange')).toEqual({
      onlyInList1: ['apple'],
      onlyInList2: ['grape'],
      inBoth: ['banana', 'orange'],
    })
  })

  it('trims items, drops empty lines, removes duplicates and matches case-sensitively', () => {
    const list1 = 'alice@example.com\nBob@example.com\n  alice@example.com  \ncarol@example.com\n\n'
    const list2 = 'bob@example.com\ncarol@example.com\ndave@example.com'
    expect(compareLists(list1, list2)).toEqual({
      onlyInList1: ['alice@example.com', 'Bob@example.com'],
      onlyInList2: ['bob@example.com', 'dave@example.com'],
      inBoth: ['carol@example.com'],
    })
  })

  it('handles Windows line endings from a pasted spreadsheet column', () => {
    expect(compareLists('SKU-1001\r\nSKU-1002\r\n', 'SKU-1002\r\nSKU-1003')).toEqual({
      onlyInList1: ['SKU-1001'],
      onlyInList2: ['SKU-1003'],
      inBoth: ['SKU-1002'],
    })
  })

  it('keeps a comma-separated line as one item', () => {
    expect(compareLists('apple, banana, orange', 'banana')).toEqual({
      onlyInList1: ['apple, banana, orange'],
      onlyInList2: ['banana'],
      inBoth: [],
    })
  })

  it('lists an item once even when it repeats', () => {
    expect(compareLists('x\nx\ny\ny', 'y\ny\nz\nz')).toEqual({
      onlyInList1: ['x'],
      onlyInList2: ['z'],
      inBoth: ['y'],
    })
  })

  it('treats a multi-column row as one item and keeps inner spaces significant', () => {
    expect(compareLists('Ada\tLovelace\nNew  York', 'Ada\nNew York')).toEqual({
      onlyInList1: ['Ada\tLovelace', 'New  York'],
      onlyInList2: ['Ada', 'New York'],
      inBoth: [],
    })
  })

  it('does not match a checksummed address with its lowercase form', () => {
    // EIP-55 example address: https://eips.ethereum.org/EIPS/eip-55
    const checksummed = '0x5aAeb6053F3E94C9b9A09f33669435E7Ef1BeAed'
    const lower = checksummed.toLowerCase()
    expect(compareLists(checksummed, lower).inBoth).toEqual([])
    expect(compareLists(checksummed.toLowerCase(), lower).inBoth).toEqual([lower])
  })

  it('shows counts in the result headings', () => {
    render(<ListComparerTool />)
    const [list1, list2] = screen.getAllByRole('textbox')
    fireEvent.change(list1, { target: { value: 'alice@example.com\nBob@example.com\n  alice@example.com  \ncarol@example.com' } })
    fireEvent.change(list2, { target: { value: 'bob@example.com\ncarol@example.com\ndave@example.com' } })
    fireEvent.click(screen.getByRole('button', { name: /compare lists/i }))
    expect(screen.getByText('Only in List 1 (2)')).toBeInTheDocument()
    expect(screen.getByText('Only in List 2 (2)')).toBeInTheDocument()
    expect(screen.getByText('In Both Lists (1)')).toBeInTheDocument()
  })
})
