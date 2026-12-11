import { describe, it, expect } from 'vitest'
import { render, screen, fireEvent, cleanup } from '@testing-library/react'
import { CaseConverterTool } from '../case-converter'

// Every conversion quoted in src/guides/en/case-converter.tsx. The outputs are, in
// order: UPPERCASE, lowercase, Title Case, camelCase, PascalCase, snake_case,
// kebab-case and CONSTANT_CASE.

function convert(value: string): string[] {
  render(<CaseConverterTool />)
  fireEvent.change(screen.getByPlaceholderText('Enter text to convert...'), { target: { value } })
  // Results are read-only inputs, or read-only textareas when they span several lines.
  const out = Array.from(document.querySelectorAll('input, textarea[readonly]'), (el) => (el as HTMLInputElement).value)
  cleanup()
  return out
}

describe('case converter guide examples', () => {
  it.each([
    ['user profile data', ['USER PROFILE DATA', 'user profile data', 'User Profile Data', 'userProfileData', 'UserProfileData', 'user_profile_data', 'user-profile-data', 'USER_PROFILE_DATA']],
    ['balanceOf', ['BALANCEOF', 'balanceof', 'Balanceof', 'balanceOf', 'BalanceOf', 'balance_of', 'balance-of', 'BALANCE_OF']],
    ['user_id-v2 field', ['USER_ID-V2 FIELD', 'user_id-v2 field', 'User_id-v2 Field', 'userIdV2Field', 'UserIdV2Field', 'user_id_v2_field', 'user-id-v2-field', 'USER_ID_V2_FIELD']],
    ['HELLO_WORLD', ['HELLO_WORLD', 'hello_world', 'Hello_world', 'helloWorld', 'HelloWorld', 'hello_world', 'hello-world', 'HELLO_WORLD']],
    ['café au lait', ['CAFÉ AU LAIT', 'café au lait', 'Café Au Lait', 'caféAuLait', 'CaféAuLait', 'café_au_lait', 'café-au-lait', 'CAFÉ_AU_LAIT']],
  ])('converts %s', (input, expected) => {
    expect(convert(input)).toEqual(expected)
  })

  it.each([
    ['getUserID', 'getUserId', 'get_user_id'],
    ['tokenURI', 'tokenUri', 'token_uri'],
    ['XMLHttpRequest', 'xmlHttpRequest', 'xml_http_request'],
    ['parseHTMLString', 'parseHtmlString', 'parse_html_string'],
    ['IOError', 'ioError', 'io_error'],
    ['ERC20Token', 'erc20Token', 'erc20_token'],
    ['tokenId2', 'tokenId2', 'token_id2'],
    ['étatCivil', 'étatCivil', 'état_civil'],
    ['first.last name', 'first.lastName', 'first.last_name'],
    ["don't stop", "don'tStop", "don't_stop"],
  ])('splits %s into words', (input, camel, snake) => {
    const out = convert(input)
    expect(out[3]).toBe(camel)
    expect(out[5]).toBe(snake)
  })

  it('lowercases the rest of each word in Title Case', () => {
    expect(convert('getUserID')[2]).toBe('Getuserid')
    expect(convert('iPhone 15 pro')[2]).toBe('Iphone 15 Pro')
  })

  it('converts each line separately and keeps the line breaks', () => {
    expect(convert('user id\nXMLHttpRequest\n\nbalanceOf')).toEqual([
      'USER ID\nXMLHTTPREQUEST\n\nBALANCEOF',
      'user id\nxmlhttprequest\n\nbalanceof',
      'User Id\nXmlhttprequest\n\nBalanceof',
      'userId\nxmlHttpRequest\n\nbalanceOf',
      'UserId\nXmlHttpRequest\n\nBalanceOf',
      'user_id\nxml_http_request\n\nbalance_of',
      'user-id\nxml-http-request\n\nbalance-of',
      'USER_ID\nXML_HTTP_REQUEST\n\nBALANCE_OF',
    ])
  })

  it('keeps spacing in Title Case', () => {
    expect(convert('hello   world')[2]).toBe('Hello   World')
  })
})
