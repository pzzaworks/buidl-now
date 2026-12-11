import type { ToolGuide } from "@/guides/types";
import { C, Ext, Item, List, P, Pre, Section, Table, ToolLink } from "@/guides/blocks";

// The statistics, node labels and messages below are asserted in
// src/tools/__tests__/trace-visualizer-guide.test.tsx, using the same sample trace.

export const guide: ToolGuide = {
  heading: "Transaction trace visualizer",
  features: [
    "Paste callTracer JSON or fetch a trace by transaction hash",
    "Collapsible call tree with CALL, DELEGATECALL, STATICCALL, CREATE and CREATE2 frames",
    "Function selector, gas used and gas limit, value and error for every frame",
    "Failed frames marked FAILED",
    "Total calls and maximum call depth",
    "Copy addresses, input and output data",
  ],
  body: (
    <>
      <Section title="Visualize a call trace">
        <P>
          Under <strong>Input Method</strong> choose <strong>Trace JSON</strong> to paste a trace you
          already have, or <strong>Transaction Hash</strong> to fetch one. In JSON mode, paste the result
          of a <C>callTracer</C> trace and press <strong>Parse &amp; Visualize</strong>. In hash mode,
          enter the hash and an RPC URL whose node answers <C>debug_traceTransaction</C>, then press{" "}
          <strong>Fetch &amp; Visualize</strong>. The tool sends this request:
        </P>
        <Pre label="JSON-RPC request">{`
{"jsonrpc":"2.0","method":"debug_traceTransaction","params":["<tx hash>",{"tracer":"callTracer"}],"id":1}
`}</Pre>
        <P>
          The result is a tree with one box per call frame, all expanded at first. Click a frame that has
          children to collapse or expand it. Each box shows the call type, the first four bytes of the
          input as the function selector, shortened <strong>From:</strong> and <strong>To:</strong>{" "}
          addresses with copy buttons, <strong>Gas:</strong> as gas used / gas limit in decimal, the value
          when it is not zero, and the input and output data. A frame with an <C>error</C> field turns
          red, gets a <strong>FAILED</strong> badge and shows the error text.
        </P>
      </Section>

      <Section title="The callTracer format">
        <P>
          Geth&apos;s built-in{" "}
          <Ext href="https://geth.ethereum.org/docs/developers/evm-tracing/built-in-tracers">callTracer</Ext>{" "}
          returns one object per call frame, with nested frames in <C>calls</C>. Numbers are hex strings.
          Other clients and providers that implement <C>callTracer</C> return the same shape. A shortened example with three nested frames:
        </P>
        <Pre label="callTracer output (shortened)">{`
{
  "type": "CALL",
  "from": "0x1111111111111111111111111111111111111111",
  "to": "0x2222222222222222222222222222222222222222",
  "value": "0xde0b6b3a7640000",
  "gas": "0x30d40",
  "gasUsed": "0xc350",
  "input": "0xa9059cbb0000...3333",
  "calls": [
    { "type": "STATICCALL", "gasUsed": "0xa28", "input": "0x70a08231...", ... },
    { "type": "DELEGATECALL", "gasUsed": "0x2710", "input": "0x12345678",
      "calls": [{ "type": "CALL", "gasUsed": "0x1388", "error": "execution reverted", ... }] }
  ]
}
`}</Pre>
        <Table
          caption="Call types in the tree"
          head={["Type", "Meaning"]}
          rows={[
            [<C key="t">CALL</C>, "A regular call; runs the target's code in the target's storage and can send ETH"],
            [<C key="t">STATICCALL</C>, "A read-only call; any state change inside it reverts"],
            [<C key="t">DELEGATECALL</C>, "Runs the target's code in the caller's storage, with the caller's msg.sender and msg.value"],
            [<C key="t">CREATE / CREATE2</C>, "Contract deployment; the to address is the new contract"],
          ]}
        />
        <P>
          For this sample the root box reads <C>0xa9059cbb</C>, <C>Gas: 50000 / 200000</C> and{" "}
          <C>Value: 0xde0b6b3a7640000</C>. The value is printed as the raw hex wei amount (here 1 ETH);
          convert it with the <ToolLink id="eth-unit-converter">ETH unit converter</ToolLink>. To name a
          selector, look it up in the <ToolLink id="method-id-finder">method ID finder</ToolLink>; to
          read the arguments, decode the input after the first four bytes with the{" "}
          <ToolLink id="abi-encoder">ABI decoder</ToolLink>.
        </P>
      </Section>

      <Section title="Read the statistics correctly">
        <P>
          Above the tree are three numbers. For the sample trace they are:
        </P>
        <Table
          caption="Statistics for the sample trace"
          head={["Statistic", "Value", "How it is computed"]}
          rows={[
            ["Total Calls", "4", "Every frame, the root included"],
            ["Max Depth", "2", "Nesting level of the deepest frame; the root is depth 0"],
            ["Total Gas", "67,600", "The sum of gasUsed over every frame"],
          ]}
        />
        <P>
          <strong>Total Gas is not the gas the transaction used.</strong> A frame&apos;s{" "}
          <C>gasUsed</C> already includes the gas of the calls it made, so adding the children again
          counts nested gas twice: here 50000 + 2600 + 10000 + 5000. The transaction&apos;s gas is the
          root frame&apos;s <C>gasUsed</C>, 50000; on Geth the root value is the receipt&apos;s{" "}
          <C>gasUsed</C>. Use the root box&apos;s <strong>Gas:</strong> line, not the Total Gas tile.
        </P>
      </Section>

      <Section title="Common problems">
        <List>
          <Item>
            <strong>The method does not exist.</strong> Many public RPC endpoints disable the{" "}
            <C>debug</C> namespace. The node&apos;s message appears after <C>RPC Error:</C>. Use a provider
            that offers tracing, or a local node or Anvil fork. Tracing old transactions needs an archive
            node, or a node that can re-execute them.
          </Item>
          <Item>
            <strong>Fetch fails with a network error.</strong> The request goes from your browser, so the
            RPC must allow cross-origin requests. Local nodes often need CORS enabled.
          </Item>
          <Item>
            <strong>Wrong tracer.</strong> Paste <C>callTracer</C> output only. The default struct logger
            (opcode-by-opcode) and <C>prestateTracer</C> have other shapes and give an empty or broken tree.
          </Item>
          <Item>
            <strong>Invalid JSON.</strong> The browser&apos;s parser message is shown after{" "}
            <C>Error:</C>. Paste the <C>result</C> object, not the whole JSON-RPC response.
          </Item>
          <Item>
            <strong>Refresh in Transaction Hash mode.</strong> <strong>Refresh</strong> re-parses the
            pasted JSON. After a fetch there is no pasted JSON, so the tree disappears; press{" "}
            <strong>Fetch &amp; Visualize</strong> again.
          </Item>
          <Item>
            <strong>No decoded revert reason.</strong> A failed frame shows the tracer&apos;s{" "}
            <C>error</C> text, such as <C>execution reverted</C>. Copy its <strong>Output:</strong> into
            the <ToolLink id="revert-reason-decoder">revert reason decoder</ToolLink> to read the message
            or custom error.
          </Item>
        </List>
      </Section>

      <Section title="Privacy">
        <P>
          In Trace JSON mode everything runs in your browser and nothing is sent. In Transaction Hash
          mode your browser sends <C>debug_traceTransaction</C> with the hash straight to the RPC URL you
          enter, so that provider sees which transaction you traced. No Buidl Now! server is involved.
          For a <C>DELEGATECALL</C> you find in a trace, the{" "}
          <ToolLink id="delegatecall-analyzer">delegatecall analyzer</ToolLink> helps check storage
          layouts.
        </P>
      </Section>
    </>
  ),
  faqs: [
    {
      question: "How do I get a transaction trace?",
      answer:
        "Call debug_traceTransaction with the transaction hash and {\"tracer\":\"callTracer\"} on a node that exposes the debug namespace, for example with cast rpc or curl. Paste the result object into the tool, or let the tool make the request in Transaction Hash mode.",
    },
    {
      question: "Why does my RPC say debug_traceTransaction is not available?",
      answer:
        "Tracing is expensive, so many public endpoints turn off the debug namespace. Use a provider plan that includes tracing, run your own node with debug enabled, or trace on a local fork. Old transactions also need an archive node or a node that can re-execute historical blocks.",
    },
    {
      question: "Is Total Gas the gas my transaction used?",
      answer:
        "No. The tool adds gasUsed over every frame, but each frame's gasUsed already includes its children, so nested gas is counted more than once. The gas used by the transaction is the root frame's gasUsed, shown on the first box's Gas line.",
    },
    {
      question: "What does a red FAILED frame mean?",
      answer:
        "The callTracer marked that frame with an error, such as execution reverted or out of gas. A failed inner call does not always fail the transaction: the caller can catch it and continue. Check whether the root frame is also marked FAILED.",
    },
  ],
};
