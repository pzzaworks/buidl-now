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

  it('drops text around child elements and comments, keeps CDATA', () => {
    expect(fromXml('<p>Hello <b>world</b>!</p>')).toBe(JSON.stringify({ p: { b: 'world' } }, null, 2))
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

  it('uses only the first top-level key', () => {
    expect(fromJson('{"a":1,"b":2}')).toBe('<a>1</a>')
  })

  it('does not escape special characters', () => {
    expect(fromJson('{"note":{"text":"x < y & z"}}')).toBe('<note>\n  <text>x < y & z</text>\n</note>')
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
