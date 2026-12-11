import { describe, it, expect, afterEach } from 'vitest'
import { render, screen, fireEvent, cleanup } from '@testing-library/react'
import { ProtobufJsonTool } from '../protobuf-json'
import { ProtoParseError, protoToJsonSchema } from '@/lib/protobuf-schema'

// Ensure cleanup after each test
afterEach(() => {
  cleanup()
})

// Helper to get textareas
const getTextareas = () => {
  const textareas = screen.getAllByRole('textbox')
  return {
    protoInput: textareas[0] as HTMLTextAreaElement,
    outputTextarea: textareas.find(t => t.hasAttribute('readonly')) as HTMLTextAreaElement | undefined
  }
}

describe('ProtobufJsonTool', () => {
  it('renders without crashing', () => {
    render(<ProtobufJsonTool />)
    expect(screen.getByText('Protobuf Schema (.proto)')).toBeInTheDocument()
    expect(screen.getByRole('button', { name: /Convert to JSON Schema/i })).toBeInTheDocument()
    expect(screen.getByRole('button', { name: 'Reset' })).toBeInTheDocument()
    expect(screen.getByRole('button', { name: 'Load Example' })).toBeInTheDocument()
  })

  it('displays placeholder for protobuf input', () => {
    render(<ProtobufJsonTool />)
    const { protoInput } = getTextareas()
    expect(protoInput.placeholder).toMatch(/message Person/)
  })

  it('loads example when Load Example button is clicked', () => {
    render(<ProtobufJsonTool />)
    const loadExampleButton = screen.getByRole('button', { name: 'Load Example' })

    fireEvent.click(loadExampleButton)

    const { protoInput } = getTextareas()
    expect(protoInput.value).toContain('message Person')
    expect(protoInput.value).toContain('string name')
    expect(protoInput.value).toContain('int32 age')
    expect(protoInput.value).toContain('message Address')
    expect(protoInput.value).toContain('enum Status')
  })

  it('converts simple protobuf message to JSON Schema', () => {
    render(<ProtobufJsonTool />)
    const { protoInput } = getTextareas()
    const convertButton = screen.getByRole('button', { name: /Convert to JSON Schema/i })

    fireEvent.change(protoInput, { target: { value: 'message User {\n  string name = 1;\n  int32 age = 2;\n}' } })
    fireEvent.click(convertButton)

    expect(screen.getByText('JSON Schema Output')).toBeInTheDocument()

    const textareas = screen.getAllByRole('textbox')
    const outputTextarea = textareas.find(t => t.hasAttribute('readonly')) as HTMLTextAreaElement
    expect(outputTextarea?.value).toContain('"User"')
    expect(outputTextarea?.value).toContain('"name"')
    expect(outputTextarea?.value).toContain('"age"')
    expect(outputTextarea?.value).toContain('"type": "string"')
    expect(outputTextarea?.value).toContain('"type": "integer"')
  })

  it('handles repeated fields as arrays', () => {
    render(<ProtobufJsonTool />)
    const { protoInput } = getTextareas()
    const convertButton = screen.getByRole('button', { name: /Convert to JSON Schema/i })

    fireEvent.change(protoInput, { target: { value: 'message List {\n  repeated string items = 1;\n}' } })
    fireEvent.click(convertButton)

    const textareas = screen.getAllByRole('textbox')
    const outputTextarea = textareas.find(t => t.hasAttribute('readonly')) as HTMLTextAreaElement
    expect(outputTextarea?.value).toContain('"type": "array"')
    expect(outputTextarea?.value).toContain('"items"')
  })

  it('handles enum definitions', () => {
    render(<ProtobufJsonTool />)
    const { protoInput } = getTextareas()
    const convertButton = screen.getByRole('button', { name: /Convert to JSON Schema/i })

    fireEvent.change(protoInput, { target: { value: 'enum Status {\n  UNKNOWN = 0;\n  ACTIVE = 1;\n  INACTIVE = 2;\n}' } })
    fireEvent.click(convertButton)

    const textareas = screen.getAllByRole('textbox')
    const outputTextarea = textareas.find(t => t.hasAttribute('readonly')) as HTMLTextAreaElement
    expect(outputTextarea?.value).toContain('"Status"')
    expect(outputTextarea?.value).toContain('"enum"')
    expect(outputTextarea?.value).toContain('UNKNOWN')
    expect(outputTextarea?.value).toContain('ACTIVE')
    expect(outputTextarea?.value).toContain('INACTIVE')
  })

  it('handles optional fields', () => {
    render(<ProtobufJsonTool />)
    const { protoInput } = getTextareas()
    const convertButton = screen.getByRole('button', { name: /Convert to JSON Schema/i })

    fireEvent.change(protoInput, { target: { value: 'message User {\n  string name = 1;\n  optional string email = 2;\n}' } })
    fireEvent.click(convertButton)

    const textareas = screen.getAllByRole('textbox')
    const outputTextarea = textareas.find(t => t.hasAttribute('readonly')) as HTMLTextAreaElement
    // Optional fields should not be in required
    const schema = JSON.parse(outputTextarea?.value || '{}')
    if (schema.definitions?.User?.required) {
      expect(schema.definitions.User.required).not.toContain('email')
    }
  })

  it('handles message references', () => {
    render(<ProtobufJsonTool />)
    const { protoInput } = getTextareas()
    const convertButton = screen.getByRole('button', { name: /Convert to JSON Schema/i })

    const proto = `message Person {
  string name = 1;
  Address address = 2;
}

message Address {
  string city = 1;
}`

    fireEvent.change(protoInput, { target: { value: proto } })
    fireEvent.click(convertButton)

    const textareas = screen.getAllByRole('textbox')
    const outputTextarea = textareas.find(t => t.hasAttribute('readonly')) as HTMLTextAreaElement
    expect(outputTextarea?.value).toContain('"Person"')
    expect(outputTextarea?.value).toContain('"Address"')
    expect(outputTextarea?.value).toContain('$ref')
  })

  it('shows error when converting empty input', () => {
    render(<ProtobufJsonTool />)
    const convertButton = screen.getByRole('button', { name: /Convert to JSON Schema/i })

    fireEvent.click(convertButton)

    expect(screen.getByText('Please enter a protobuf schema')).toBeInTheDocument()
  })

  it('resets all fields when reset button is clicked', () => {
    render(<ProtobufJsonTool />)
    const { protoInput } = getTextareas()
    const convertButton = screen.getByRole('button', { name: /Convert to JSON Schema/i })

    fireEvent.change(protoInput, { target: { value: 'message Test { string name = 1; }' } })
    fireEvent.click(convertButton)

    expect(screen.getByText('JSON Schema Output')).toBeInTheDocument()

    const resetButton = screen.getByRole('button', { name: 'Reset' })
    fireEvent.click(resetButton)

    expect(protoInput.value).toBe('')
    expect(screen.queryByText('JSON Schema Output')).not.toBeInTheDocument()
  })

  it('displays type mapping reference', () => {
    render(<ProtobufJsonTool />)
    expect(screen.getByText('Protobuf to JSON Type Mapping')).toBeInTheDocument()
  })

  it('handles various scalar types correctly', () => {
    render(<ProtobufJsonTool />)
    const { protoInput } = getTextareas()
    const convertButton = screen.getByRole('button', { name: /Convert to JSON Schema/i })

    const proto = `message Types {
  double d = 1;
  float f = 2;
  int32 i32 = 3;
  int64 i64 = 4;
  bool b = 5;
  string s = 6;
  bytes by = 7;
}`

    fireEvent.change(protoInput, { target: { value: proto } })
    fireEvent.click(convertButton)

    const textareas = screen.getAllByRole('textbox')
    const outputTextarea = textareas.find(t => t.hasAttribute('readonly')) as HTMLTextAreaElement
    expect(outputTextarea?.value).toContain('"type": "number"')
    expect(outputTextarea?.value).toContain('"type": "integer"')
    expect(outputTextarea?.value).toContain('"type": "boolean"')
    expect(outputTextarea?.value).toContain('"type": "string"')
  })

  it('generates valid JSON Schema with $schema field', () => {
    render(<ProtobufJsonTool />)
    const { protoInput } = getTextareas()
    const convertButton = screen.getByRole('button', { name: /Convert to JSON Schema/i })

    fireEvent.change(protoInput, { target: { value: 'message Test { string name = 1; }' } })
    fireEvent.click(convertButton)

    const textareas = screen.getAllByRole('textbox')
    const outputTextarea = textareas.find(t => t.hasAttribute('readonly')) as HTMLTextAreaElement
    expect(outputTextarea?.value).toContain('"$schema"')
    expect(outputTextarea?.value).toContain('json-schema.org')
  })
})

describe('protoToJsonSchema', () => {
  const defs = (proto: string) => protoToJsonSchema(proto).schema.definitions as Record<string, Record<string, unknown>>

  it('keeps the outer message whole around nested messages', () => {
    expect(defs('message Outer {\n  message Inner {\n    string a = 1;\n  }\n  Inner inner = 1;\n  string b = 2;\n}')).toEqual({
      Outer: {
        type: 'object',
        properties: { inner: { $ref: '#/definitions/Outer.Inner' }, b: { type: 'string' } },
      },
      'Outer.Inner': { type: 'object', properties: { a: { type: 'string' } } },
    })
  })

  it('keeps fields after a oneof and forbids setting two members', () => {
    const pay = defs('message Pay {\n  oneof method {\n    string card = 1;\n    string iban = 2;\n    string wallet = 3;\n  }\n  string id = 4;\n}').Pay
    expect(Object.keys(pay.properties as object)).toEqual(['card', 'iban', 'wallet', 'id'])
    expect(pay.required).toBeUndefined()
    expect((pay.dependencies as Record<string, unknown>).card).toEqual({
      not: { anyOf: [{ required: ['iban'] }, { required: ['wallet'] }] },
    })
  })

  it('converts map fields with message values', () => {
    expect(defs('message Inv {\n  map<int32, Item> items = 1;\n}\nmessage Item { string sku = 1; }').Inv.properties).toEqual({
      items: { type: 'object', additionalProperties: { $ref: '#/definitions/Item' } },
    })
  })

  it('resolves names through enclosing scopes and fully qualified names', () => {
    const result = defs(`package a.b;
message Top {
  message Mid {
    message Leaf { int32 v = 1; }
    Leaf leaf = 1;
    Top top = 2;
    .a.b.Top.Mid self = 3;
    Top.Mid.Leaf path = 4;
  }
}`)
    expect(result['Top.Mid'].properties).toEqual({
      leaf: { $ref: '#/definitions/Top.Mid.Leaf' },
      top: { $ref: '#/definitions/Top' },
      self: { $ref: '#/definitions/Top.Mid' },
      path: { $ref: '#/definitions/Top.Mid.Leaf' },
    })
  })

  it('maps well-known types and reports unknown imported types', () => {
    const { schema, unresolved } = protoToJsonSchema(`import "google/protobuf/wrappers.proto";
message M {
  google.protobuf.StringValue nick = 1;
  .google.protobuf.Duration ttl = 2;
  other.pkg.Thing thing = 3;
  repeated other.pkg.Thing things = 4;
}`)
    expect((schema.definitions as Record<string, Record<string, unknown>>).M.properties).toEqual({
      nick: { type: ['string', 'null'] },
      ttl: { type: 'string', pattern: '^-?[0-9]+(\\.[0-9]{1,9})?s$' },
      thing: { $comment: 'Unresolved type other.pkg.Thing: define it in the input to describe it' },
      things: { type: 'array', items: { $comment: 'Unresolved type other.pkg.Thing: define it in the input to describe it' } },
    })
    expect(unresolved).toEqual(['other.pkg.Thing'])
  })

  it('skips options, reserved ranges, services and comments', () => {
    const { schema } = protoToJsonSchema(`// header
syntax = "proto3";
option java_package = "com.example";
option (my.opt) = { a: 1 b: "}" };
/* block
   comment */
enum Kind {
  option allow_alias = true;
  KIND_UNSPECIFIED = 0;
  KIND_NEG = -1 [deprecated = true];
  reserved 5 to 9;
}
message Msg {
  reserved 2, 3;
  reserved "old";
  string name = 1 [deprecated = true, json_name = "n"];
  Kind kind = 4;
}
service Api {
  rpc Get(Msg) returns (Msg) { option (http) = { get: "/v1" }; }
}`)
    expect(schema.title).toBe('Msg')
    expect(schema.definitions).toEqual({
      Kind: {
        type: 'string',
        enum: ['KIND_UNSPECIFIED', 'KIND_NEG'],
        description: 'Enum values: KIND_UNSPECIFIED=0, KIND_NEG=-1',
      },
      Msg: { type: 'object', properties: { name: { type: 'string' }, kind: { $ref: '#/definitions/Kind' } } },
    })
  })

  it('throws located errors for invalid input', () => {
    const error = (proto: string) => {
      try {
        protoToJsonSchema(proto)
      } catch (e) {
        return e instanceof ProtoParseError ? [e.code, e.line, e.token] : e
      }
      return null
    }
    expect(error('message M {\n  map<double, string> m = 1;\n}')).toEqual(['syntaxError', 2, 'double'])
    expect(error('message M {\n  string a = x;\n}')).toEqual(['syntaxError', 2, 'x'])
    expect(error('/* open\nmessage M {}')).toEqual(['syntaxError', 1, '/*'])
    expect(error('message M { string s = 1; }}')).toEqual(['syntaxError', 1, '}'])
    expect(error('enum E { A = 0;')).toEqual(['unexpectedEnd', 1, ''])
    expect(error('// only a comment')).toEqual(['noDefinitions', 1, ''])
  })
})
