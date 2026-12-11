import { describe, it, expect } from 'vitest'
import { render, screen, fireEvent } from '@testing-library/react'
import { XmlJsonTool } from '../xml-json'

// Every example in src/guides/en/xml-json.tsx comes from these runs.

function fromXml(xml: string): string {
  render(<XmlJsonTool />)
  fireEvent.change(document.querySelectorAll('textarea')[0], { target: { value: xml } })
  return document.querySelectorAll('textarea')[1].value
}

function fromJson(json: string): string {
  render(<XmlJsonTool />)
  fireEvent.change(document.querySelectorAll('textarea')[1], { target: { value: json } })
  return document.querySelectorAll('textarea')[0].value
}

describe('xml-json guide examples', () => {
  it('maps attributes, child elements and repeated elements', () => {
    expect(
      fromXml(
        '<book id="42" lang="en"><title>Dune</title><author>Frank Herbert</author><tag>scifi</tag><tag>classic</tag></book>',
      ),
    ).toBe(
      JSON.stringify(
        {
          book: {
            '@attributes': { id: '42', lang: 'en' },
            title: 'Dune',
            author: 'Frank Herbert',
            tag: ['scifi', 'classic'],
          },
        },
        null,
        2,
      ),
    )
  })

  it('puts text next to attributes under #text', () => {
    expect(fromXml('<price currency="EUR">9.99</price>')).toBe(
      JSON.stringify({ price: { '@attributes': { currency: 'EUR' }, '#text': '9.99' } }, null, 2),
    )
  })

  it('keeps text around child elements under #text, ignores comments, keeps CDATA', () => {
    expect(fromXml('<p>Hello <b>world</b>!</p>')).toBe(
      JSON.stringify({ p: { '#text': 'Hello !', b: 'world' } }, null, 2),
    )
    expect(fromXml('<a><!-- c --><b/></a>')).toBe(JSON.stringify({ a: { b: '' } }, null, 2))
    expect(fromXml('<a><![CDATA[x < y]]></a>')).toBe(JSON.stringify({ a: 'x < y' }, null, 2))
  })

  it('reports malformed XML with the Invalid XML prefix', () => {
    fromXml('<book><title>Dune</title>')
    expect(screen.getByText(/^Invalid XML: /)).toBeInTheDocument()
  })

  it('converts JSON back to indented XML', () => {
    expect(
      fromJson(
        '{"book":{"@attributes":{"id":"42"},"title":"Dune","tag":["scifi","classic"],"price":{"@attributes":{"currency":"EUR"},"#text":"9.99"},"draft":null}}',
      ),
    ).toBe(
      '<book id="42">\n  <title>Dune</title>\n  <tag>scifi</tag>\n  <tag>classic</tag>\n  <price currency="EUR">9.99</price>\n  <draft />\n</book>',
    )
  })

  it('wraps several top-level keys in a root element', () => {
    expect(fromJson('{"a":1,"b":2}')).toBe('<root>\n  <a>1</a>\n  <b>2</b>\n</root>')
    expect(fromJson('{"tag":["scifi","classic"]}')).toBe(
      '<root>\n  <tag>scifi</tag>\n  <tag>classic</tag>\n</root>',
    )
  })

  it('wraps a top-level array in root with one item per entry', () => {
    expect(fromJson('["a","b"]')).toBe('<root>\n  <item>a</item>\n  <item>b</item>\n</root>')
  })

  it('escapes special characters in text and attributes', () => {
    expect(fromJson('{"note":{"@attributes":{"title":"\\"Q&A\\""},"text":"x < y & z"}}')).toBe(
      '<note title="&quot;Q&amp;A&quot;">\n  <text>x &lt; y &amp; z</text>\n</note>',
    )
  })

  it('writes #text next to child elements', () => {
    expect(fromJson('{"p":{"#text":"Hello !","b":"world"}}')).toBe('<p>\n  Hello !\n  <b>world</b>\n</p>')
  })

  it('swaps the direction and converts the new source', () => {
    render(<XmlJsonTool />)
    fireEvent.change(document.querySelectorAll('textarea')[0], {
      target: { value: '<note><text>x &lt; y</text></note>' },
    })
    fireEvent.click(screen.getByTitle('Swap'))
    const [top, bottom] = Array.from(document.querySelectorAll('textarea'))
    expect(screen.getAllByText(/^(XML|JSON)$/).map((label) => label.textContent)).toEqual(['JSON', 'XML'])
    expect(top.value).toBe(JSON.stringify({ note: { text: 'x < y' } }, null, 2))
    expect(bottom.value).toBe('<note>\n  <text>x &lt; y</text>\n</note>')
  })
})

describe('xml-json guide namespace and whitespace notes', () => {
  it('keeps prefixed names and xmlns attributes, trims text', () => {
    expect(fromXml('<soap:Envelope xmlns:soap="urn:x"><soap:Body>  hi  </soap:Body></soap:Envelope>')).toBe(
      JSON.stringify(
        { 'soap:Envelope': { '@attributes': { 'xmlns:soap': 'urn:x' }, 'soap:Body': 'hi' } },
        null,
        2,
      ),
    )
  })
})
