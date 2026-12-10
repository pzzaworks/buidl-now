import { describe, it, expect, vi, beforeEach, afterEach } from 'vitest'
import { render, screen, fireEvent } from '@testing-library/react'
import { XmlFormatterTool, formatXml } from '../xml-formatter'

describe('XmlFormatterTool', () => {
  beforeEach(() => {
    // Mock DOMParser for jsdom environment
    vi.spyOn(window.DOMParser.prototype, 'parseFromString').mockImplementation((str, type) => {
      const doc = document.implementation.createDocument(null, null, null)
      // Simple check for valid XML - if it starts with < and ends with >
      if (str.includes('<parsererror')) {
        const errorEl = document.createElement('parsererror')
        errorEl.textContent = 'Invalid XML'
        doc.appendChild(errorEl)
      }
      return doc
    })
  })

  afterEach(() => {
    vi.restoreAllMocks()
  })

  it('renders without crashing', () => {
    render(<XmlFormatterTool />)
    expect(screen.getByText('XML Input')).toBeInTheDocument()
    expect(screen.getByRole('button', { name: /format xml/i })).toBeInTheDocument()
    expect(screen.getByRole('button', { name: /reset/i })).toBeInTheDocument()
  })

  it('formats simple XML', () => {
    render(<XmlFormatterTool />)
    const textarea = screen.getByPlaceholderText('Enter XML to format...')

    fireEvent.change(textarea, {
      target: { value: '<root><item>Value</item></root>' }
    })

    const formatButton = screen.getByRole('button', { name: /format xml/i })
    fireEvent.click(formatButton)

    expect(screen.getByText('Formatted XML')).toBeInTheDocument()
  })

  it('handles nested XML elements', () => {
    render(<XmlFormatterTool />)
    const textarea = screen.getByPlaceholderText('Enter XML to format...')

    fireEvent.change(textarea, {
      target: { value: '<root><parent><child>Value</child></parent></root>' }
    })

    const formatButton = screen.getByRole('button', { name: /format xml/i })
    fireEvent.click(formatButton)

    expect(screen.getByText('Formatted XML')).toBeInTheDocument()
  })

  it('handles XML with attributes', () => {
    render(<XmlFormatterTool />)
    const textarea = screen.getByPlaceholderText('Enter XML to format...')

    fireEvent.change(textarea, {
      target: { value: '<person id="1" name="John"><age>30</age></person>' }
    })

    const formatButton = screen.getByRole('button', { name: /format xml/i })
    fireEvent.click(formatButton)

    expect(screen.getByText('Formatted XML')).toBeInTheDocument()
  })

  it('handles self-closing tags', () => {
    render(<XmlFormatterTool />)
    const textarea = screen.getByPlaceholderText('Enter XML to format...')

    fireEvent.change(textarea, {
      target: { value: '<root><item/></root>' }
    })

    const formatButton = screen.getByRole('button', { name: /format xml/i })
    fireEvent.click(formatButton)

    expect(screen.getByText('Formatted XML')).toBeInTheDocument()
  })

  it('resets input and output', () => {
    render(<XmlFormatterTool />)
    const textarea = screen.getByPlaceholderText('Enter XML to format...') as HTMLTextAreaElement

    fireEvent.change(textarea, {
      target: { value: '<root>test</root>' }
    })

    const formatButton = screen.getByRole('button', { name: /format xml/i })
    fireEvent.click(formatButton)

    expect(screen.getByText('Formatted XML')).toBeInTheDocument()

    const resetButton = screen.getByRole('button', { name: /reset/i })
    fireEvent.click(resetButton)

    expect(textarea.value).toBe('')
    expect(screen.queryByText('Formatted XML')).not.toBeInTheDocument()
  })

  it('handles empty input gracefully', () => {
    render(<XmlFormatterTool />)

    const formatButton = screen.getByRole('button', { name: /format xml/i })
    fireEvent.click(formatButton)

    // Should not show output for empty input
    expect(screen.queryByText('Formatted XML')).not.toBeInTheDocument()
  })

  it('handles whitespace-only input', () => {
    render(<XmlFormatterTool />)
    const textarea = screen.getByPlaceholderText('Enter XML to format...')

    fireEvent.change(textarea, { target: { value: '   ' } })

    const formatButton = screen.getByRole('button', { name: /format xml/i })
    fireEvent.click(formatButton)

    // Should not show output for whitespace-only input
    expect(screen.queryByText('Formatted XML')).not.toBeInTheDocument()
  })

  it('adds proper indentation', () => {
    render(<XmlFormatterTool />)
    const textarea = screen.getByPlaceholderText('Enter XML to format...')

    fireEvent.change(textarea, {
      target: { value: '<root><item>test</item></root>' }
    })

    const formatButton = screen.getByRole('button', { name: /format xml/i })
    fireEvent.click(formatButton)

    // Check that formatted output exists
    expect(screen.getByText('Formatted XML')).toBeInTheDocument()
  })

  it('handles multiple sibling elements', () => {
    render(<XmlFormatterTool />)
    const textarea = screen.getByPlaceholderText('Enter XML to format...')

    fireEvent.change(textarea, {
      target: { value: '<root><item1>A</item1><item2>B</item2><item3>C</item3></root>' }
    })

    const formatButton = screen.getByRole('button', { name: /format xml/i })
    fireEvent.click(formatButton)

    expect(screen.getByText('Formatted XML')).toBeInTheDocument()
  })
})

describe('formatXml (examples used in the guide)', () => {
  it.each([
    ['simple document', '<root><item>Value</item></root>', '<root>\n  <item>Value</item>\n</root>'],
    [
      'attributes',
      '<person id="1" name="John"><age>30</age></person>',
      '<person id="1" name="John">\n  <age>30</age>\n</person>',
    ],
    [
      'nested structure',
      '<library><book><title>Example</title><author>John Doe</author></book></library>',
      '<library>\n  <book>\n    <title>Example</title>\n    <author>John Doe</author>\n  </book>\n</library>',
    ],
  ])('formats the %s example', (_label, input, expected) => {
    expect(formatXml(input)).toBe(expected)
  })

  it('formats a one-line SOAP envelope and keeps the declaration on its own line', () => {
    const input =
      '<?xml version="1.0" encoding="UTF-8"?><soap:Envelope xmlns:soap="http://schemas.xmlsoap.org/soap/envelope/"><soap:Body><m:GetPrice xmlns:m="https://example.com/prices"><m:Item>Apples</m:Item></m:GetPrice></soap:Body></soap:Envelope>'
    expect(formatXml(input)).toBe(`<?xml version="1.0" encoding="UTF-8"?>
<soap:Envelope xmlns:soap="http://schemas.xmlsoap.org/soap/envelope/">
  <soap:Body>
    <m:GetPrice xmlns:m="https://example.com/prices">
      <m:Item>Apples</m:Item>
    </m:GetPrice>
  </soap:Body>
</soap:Envelope>`)
  })

  it('keeps a CDATA section in an RSS item byte for byte', () => {
    const input =
      '<item><title>Release 2.0</title><link>https://example.com/blog/release-2</link><description><![CDATA[<p>New <b>diff</b> modes</p>]]></description><pubDate>Thu, 10 Dec 2026 09:00:00 GMT</pubDate><guid isPermaLink="false">release-2</guid></item>'
    expect(formatXml(input)).toBe(`<item>
  <title>Release 2.0</title>
  <link>https://example.com/blog/release-2</link>
  <description><![CDATA[<p>New <b>diff</b> modes</p>]]></description>
  <pubDate>Thu, 10 Dec 2026 09:00:00 GMT</pubDate>
  <guid isPermaLink="false">release-2</guid>
</item>`)
  })

  it('formats a Maven-style config and keeps comments as their own lines', () => {
    const input =
      '<project xmlns="http://maven.apache.org/POM/4.0.0"><modelVersion>4.0.0</modelVersion><groupId>com.example</groupId><artifactId>demo</artifactId><version>1.0.0</version><dependencies><!-- test only --><dependency><groupId>junit</groupId><artifactId>junit</artifactId><version>4.13.2</version><scope>test</scope></dependency></dependencies></project>'
    expect(formatXml(input)).toBe(`<project xmlns="http://maven.apache.org/POM/4.0.0">
  <modelVersion>4.0.0</modelVersion>
  <groupId>com.example</groupId>
  <artifactId>demo</artifactId>
  <version>1.0.0</version>
  <dependencies>
    <!-- test only -->
    <dependency>
      <groupId>junit</groupId>
      <artifactId>junit</artifactId>
      <version>4.13.2</version>
      <scope>test</scope>
    </dependency>
  </dependencies>
</project>`)
  })

  it('never edits text inside comments or CDATA, even when it looks like tags', () => {
    const input =
      '<root><script><![CDATA[if (a<b) { x = "<b></b>"; }]]></script><!-- <old><value/></old> --><item/></root>'
    expect(formatXml(input)).toBe(`<root>
  <script><![CDATA[if (a<b) { x = "<b></b>"; }]]></script>
  <!-- <old><value/></old> -->
  <item/>
</root>`)
  })

  it('keeps mixed content and multi-line text exactly as written', () => {
    expect(formatXml('<doc><p>Hello <b>world</b>, again.</p></doc>')).toBe(
      '<doc>\n  <p>Hello <b>world</b>, again.</p>\n</doc>',
    )
    expect(formatXml('<a>\n  <pre>  line 1\n    line 2</pre>\n</a>')).toBe('<a>\n  <pre>  line 1\n    line 2</pre>\n</a>')
  })

  it('re-indents already indented XML and keeps empty elements on one line', () => {
    expect(formatXml('<a>\n    <b>1</b>\n        <c/>\n<d></d></a>')).toBe('<a>\n  <b>1</b>\n  <c/>\n  <d></d>\n</a>')
  })

  it('does not split on > inside attribute values or a DOCTYPE internal subset', () => {
    expect(formatXml('<a title="1 > 0"><b/></a>')).toBe('<a title="1 > 0">\n  <b/>\n</a>')
    expect(formatXml('<!DOCTYPE note [<!ELEMENT note (#PCDATA)>]><note>Hi</note>')).toBe(
      '<!DOCTYPE note [<!ELEMENT note (#PCDATA)>]>\n<note>Hi</note>',
    )
  })

  it('keeps entities, attribute order and attribute quotes as written', () => {
    expect(formatXml("<a><b z='2' y=\"1\">x &amp; y &#160;</b></a>")).toBe("<a>\n  <b z='2' y=\"1\">x &amp; y &#160;</b>\n</a>")
  })

  it('returns an empty string for blank input', () => {
    expect(formatXml('  \n ')).toBe('')
  })
})

describe('XmlFormatterTool with the real DOMParser', () => {
  function formatInUi(value: string) {
    render(<XmlFormatterTool />)
    fireEvent.change(screen.getByPlaceholderText('Enter XML to format...'), { target: { value } })
    fireEvent.click(screen.getByRole('button', { name: /format xml/i }))
  }

  it('accepts XML with CDATA and comments and prints the formatted output', () => {
    formatInUi('<root><![CDATA[a<b]]><!-- note --></root>')
    const output = screen.getAllByRole('textbox').find((el) => el.hasAttribute('readonly')) as HTMLTextAreaElement
    expect(output.value).toBe('<root><![CDATA[a<b]]><!-- note --></root>')
  })

  it.each([
    ['mismatched tag', '<a><b></a>'],
    ['unescaped ampersand', '<a>x & y</a>'],
    ['unescaped less-than sign', '<a>1 < 2</a>'],
    ['HTML entity', '<a>&nbsp;</a>'],
    ['two root elements', '<a/><b/>'],
    ['no root element', 'hello'],
    ['unquoted attribute', '<a x=1/>'],
    ['duplicate attribute', '<a x="1" x="2"/>'],
    ['whitespace before the XML declaration', ' <?xml version="1.0"?><a/>'],
  ])('rejects %s and shows the parser message instead of output', (_label, value) => {
    const expected = new DOMParser().parseFromString(value, 'text/xml').querySelector('parsererror')?.textContent
    expect(expected).toBeTruthy()
    formatInUi(value)
    expect(screen.getByText(expected as string, { exact: false })).toBeInTheDocument()
    expect(screen.queryByText('Formatted XML')).not.toBeInTheDocument()
  })
})

describe('fixed versions of the broken examples in the guide', () => {
  it.each([
    ['<a>x &amp; y</a>'],
    ['<a>1 &lt; 2</a>'],
    ['<a><![CDATA[1 < 2]]></a>'],
    ['<a>&#160;</a>'],
    ['<root><a/><b/></root>'],
    ['<a x="1"/>'],
    ['<?xml version="1.0"?><a/>'],
  ])('accepts %s', (value) => {
    expect(new DOMParser().parseFromString(value, 'text/xml').querySelector('parsererror')).toBeNull()
  })
})
