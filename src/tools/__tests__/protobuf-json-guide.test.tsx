import { describe, it, expect } from 'vitest'
import { render, screen, fireEvent } from '@testing-library/react'
import { ProtobufJsonTool } from '../protobuf-json'

// Every example and limitation quoted in src/guides/en/protobuf-json.tsx.

function convert(proto: string): Record<string, unknown> | null {
  document.body.innerHTML = ''
  render(<ProtobufJsonTool />)
  fireEvent.change(screen.getAllByRole('textbox')[0], { target: { value: proto } })
  fireEvent.click(screen.getByRole('button', { name: 'Convert to JSON Schema' }))
  const out = (screen.getAllByRole('textbox') as HTMLTextAreaElement[]).find((t) => t.hasAttribute('readonly'))
  return out ? (JSON.parse(out.value) as Record<string, unknown>) : null
}

const userProto = `syntax = "proto3";

message User {
  string id = 1;
  optional string nickname = 2;
  repeated string roles = 3;
  Status status = 4;
  int64 created_at = 5;
}

enum Status {
  STATUS_UNSPECIFIED = 0;
  STATUS_ACTIVE = 1;
}`

describe('protobuf-json guide examples', () => {
  it('converts messages, repeated, optional and enum fields', () => {
    expect(convert(userProto)).toEqual({
      $schema: 'http://json-schema.org/draft-07/schema#',
      title: 'User',
      $ref: '#/definitions/User',
      definitions: {
        Status: {
          type: 'string',
          enum: ['STATUS_UNSPECIFIED', 'STATUS_ACTIVE'],
          description: 'Enum values: STATUS_UNSPECIFIED=0, STATUS_ACTIVE=1',
        },
        User: {
          type: 'object',
          properties: {
            id: { type: 'string' },
            nickname: { type: 'string' },
            roles: { type: 'array', items: { type: 'string' } },
            status: { $ref: '#/definitions/Status' },
            created_at: { type: 'integer', format: 'int64' },
          },
          required: ['id', 'status', 'created_at'],
        },
      },
    })
  })

  it('skips map fields and leaves unknown types as dangling references', () => {
    const schema = convert(
      'message Order {\n  map<string, int32> quantities = 1;\n  string id = 2;\n  google.protobuf.Timestamp placed_at = 3;\n}',
    )
    expect(schema?.definitions).toEqual({
      Order: {
        type: 'object',
        properties: { id: { type: 'string' }, placed_at: { $ref: '#/definitions/Timestamp' } },
        required: ['id', 'placed_at'],
      },
    })
  })

  it('does not handle nested messages or oneof blocks', () => {
    expect(convert('message Outer {\n  message Inner {\n    string a = 1;\n  }\n  Inner inner = 1;\n  string b = 2;\n}')?.definitions).toEqual({
      Outer: { type: 'object', properties: { a: { type: 'string' } }, required: ['a'] },
    })
    expect(
      convert('message Pay {\n  oneof method {\n    string card = 1;\n    string iban = 2;\n  }\n  string id = 3;\n}')?.definitions,
    ).toEqual({
      Pay: {
        type: 'object',
        properties: { card: { type: 'string' }, iban: { type: 'string' } },
        required: ['card', 'iban'],
      },
    })
  })

  it('returns an empty schema for text without messages', () => {
    expect(convert('hello world')).toEqual({
      $schema: 'http://json-schema.org/draft-07/schema#',
      title: 'Schema',
      definitions: {},
    })
  })

  it('asks for input when the field is empty', () => {
    expect(convert('   ')).toBeNull()
    expect(screen.getByText('Please enter a protobuf schema')).toBeInTheDocument()
  })

  it('converts the built-in example with Person as the root', () => {
    render(<ProtobufJsonTool />)
    fireEvent.click(screen.getByRole('button', { name: 'Load Example' }))
    fireEvent.click(screen.getByRole('button', { name: 'Convert to JSON Schema' }))
    const out = (screen.getAllByRole('textbox') as HTMLTextAreaElement[]).find((t) => t.hasAttribute('readonly'))
    const schema = JSON.parse(out?.value ?? '{}') as { title: string; definitions: Record<string, unknown> }
    expect(schema.title).toBe('Person')
    expect(Object.keys(schema.definitions)).toEqual(['Status', 'Person', 'Address'])
  })
})
