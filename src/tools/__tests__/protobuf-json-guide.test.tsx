import { describe, it, expect } from 'vitest'
import { render, screen, fireEvent } from '@testing-library/react'
import { ProtobufJsonTool } from '../protobuf-json'

// Every example, output and message quoted in src/guides/en/protobuf-json.tsx.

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

const orderProto = `syntax = "proto3";
package shop.v1;

import "google/protobuf/timestamp.proto";
import "shop/v1/money.proto";

message Order {
  message Line {
    string sku = 1;
    uint32 quantity = 2;
  }
  enum State {
    STATE_UNSPECIFIED = 0;
    STATE_PAID = 1;
  }

  string id = 1;
  repeated Line lines = 2;
  map<string, string> labels = 3;
  oneof payment {
    string card_token = 4;
    string iban = 5;
  }
  State state = 6;
  google.protobuf.Timestamp placed_at = 7;
  Money total = 8;
}`

describe('protobuf-json guide examples', () => {
  it('converts messages, repeated, optional and enum fields', () => {
    expect(convert(userProto)).toEqual({
      $schema: 'http://json-schema.org/draft-07/schema#',
      title: 'User',
      $ref: '#/definitions/User',
      definitions: {
        User: {
          type: 'object',
          properties: {
            id: { type: 'string' },
            nickname: { type: 'string' },
            roles: { type: 'array', items: { type: 'string' } },
            status: { $ref: '#/definitions/Status' },
            created_at: { type: 'integer', format: 'int64' },
          },
        },
        Status: {
          type: 'string',
          enum: ['STATUS_UNSPECIFIED', 'STATUS_ACTIVE'],
          description: 'Enum values: STATUS_UNSPECIFIED=0, STATUS_ACTIVE=1',
        },
      },
    })
  })

  it('handles packages, nested types, maps, oneofs, well-known and imported types', () => {
    expect(convert(orderProto)).toEqual({
      $schema: 'http://json-schema.org/draft-07/schema#',
      title: 'Order',
      $ref: '#/definitions/Order',
      definitions: {
        Order: {
          type: 'object',
          properties: {
            id: { type: 'string' },
            lines: { type: 'array', items: { $ref: '#/definitions/Order.Line' } },
            labels: { type: 'object', additionalProperties: { type: 'string' } },
            card_token: { type: 'string' },
            iban: { type: 'string' },
            state: { $ref: '#/definitions/Order.State' },
            placed_at: { type: 'string', format: 'date-time' },
            total: { $comment: 'Unresolved type Money: define it in the input to describe it' },
          },
          dependencies: {
            card_token: { not: { required: ['iban'] } },
            iban: { not: { required: ['card_token'] } },
          },
        },
        'Order.Line': {
          type: 'object',
          properties: { sku: { type: 'string' }, quantity: { type: 'integer', format: 'uint32' } },
        },
        'Order.State': {
          type: 'string',
          enum: ['STATE_UNSPECIFIED', 'STATE_PAID'],
          description: 'Enum values: STATE_UNSPECIFIED=0, STATE_PAID=1',
        },
      },
    })
    expect(screen.getByText('Not defined in the input, so left unconstrained in the schema: Money')).toBeInTheDocument()
  })

  it('lists proto2 required fields only', () => {
    expect(
      convert('syntax = "proto2";\n\nmessage Point {\n  required int32 x = 1;\n  required int32 y = 2;\n  optional string label = 3;\n}')
        ?.definitions,
    ).toEqual({
      Point: {
        type: 'object',
        properties: {
          x: { type: 'integer', format: 'int32' },
          y: { type: 'integer', format: 'int32' },
          label: { type: 'string' },
        },
        required: ['x', 'y'],
      },
    })
  })

  it('reports syntax errors with the line number', () => {
    expect(convert('message User {\n  string name = 1\n}')).toBeNull()
    expect(screen.getByText('Syntax error on line 3 near "}"')).toBeInTheDocument()
    expect(convert('message User {\n  string name = 1;')).toBeNull()
    expect(screen.getByText('The schema ends before a block or statement is closed')).toBeInTheDocument()
    expect(convert('syntax = "proto3";')).toBeNull()
    expect(screen.getByText('No message or enum definitions found')).toBeInTheDocument()
  })

  it('maps the well-known types in the table', () => {
    const props = (
      convert(`message W {
  google.protobuf.Timestamp t = 1;
  google.protobuf.Duration d = 2;
  google.protobuf.StringValue s = 3;
  google.protobuf.Struct st = 4;
  google.protobuf.Value v = 5;
  google.protobuf.Any a = 6;
}`)?.definitions as Record<string, { properties: unknown }>
    ).W.properties
    expect(props).toEqual({
      t: { type: 'string', format: 'date-time' },
      d: { type: 'string', pattern: '^-?[0-9]+(\\.[0-9]{1,9})?s$' },
      s: { type: ['string', 'null'] },
      st: { type: 'object' },
      v: {},
      a: { type: 'object', properties: { '@type': { type: 'string' } }, required: ['@type'] },
    })
    expect(screen.queryByText(/Not defined in the input/)).not.toBeInTheDocument()
  })

  it('stops at proto2 groups and skips extend blocks', () => {
    expect(convert('syntax = "proto2";\nmessage R {\n  optional group Result = 1 {\n    optional string url = 2;\n  }\n}')).toBeNull()
    expect(screen.getByText('Syntax error on line 3 near "{"')).toBeInTheDocument()
    expect(
      convert('syntax = "proto2";\nmessage R {\n  optional string a = 1;\n  extensions 100 to 199;\n}\nextend R {\n  optional string b = 100;\n}')
        ?.definitions,
    ).toEqual({ R: { type: 'object', properties: { a: { type: 'string' } } } })
  })

  it('asks for input when the field is empty', () => {
    expect(convert('   ')).toBeNull()
    expect(screen.getByText('Please enter a protobuf schema')).toBeInTheDocument()
  })

  it('converts the built-in example with Person as the root', () => {
    document.body.innerHTML = ''
    render(<ProtobufJsonTool />)
    fireEvent.click(screen.getByRole('button', { name: 'Load Example' }))
    fireEvent.click(screen.getByRole('button', { name: 'Convert to JSON Schema' }))
    const out = (screen.getAllByRole('textbox') as HTMLTextAreaElement[]).find((t) => t.hasAttribute('readonly'))
    const schema = JSON.parse(out?.value ?? '{}') as { title: string; definitions: Record<string, unknown> }
    expect(schema.title).toBe('Person')
    expect(Object.keys(schema.definitions)).toEqual(['Person', 'Address', 'Status'])
  })
})
