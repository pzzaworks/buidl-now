import type { ToolGuide } from "@/guides/types";
import { C, Ext, Item, List, P, PageLink, Pre, Section, SubSection, Table, ToolLink } from "@/guides/blocks";
import { panicCodeHex, panicCodes } from "@/lib/web3/revert-reason";

// Usual cause and fix for each panic code. The codes and their meaning come from
// the tool's own list (panicCodes, copied from the Solidity docs), so the table
// and the decoder cannot drift apart; src/lib/__tests__/revert-reason-guide.test.ts
// checks that list against the docs.
const panicFixes: Record<number, string> = {
  0x00: "Rare. The compiler inserted a check that has no more specific code; check the compiler version and its list of known bugs.",
  0x01: "An invariant you asserted is broken. Find the assert and the state or input that breaks it; validate user input with require or a custom error instead.",
  0x11: "A subtraction went below zero or a sum passed the type's maximum, such as a balance minus a larger amount or a uint8 counter past 255. Check the amounts and revert with a clear error before the math.",
  0x12: "A divisor such as a total supply, a price or a share count is zero. Guard the denominator before dividing.",
  0x21: "An integer outside the enum's range was converted to the enum. Validate the value before the conversion.",
  0x22: "Storage was written outside normal Solidity code, for example by inline assembly or a storage layout clash.",
  0x31: "pop() was called on an empty array. Check the length first.",
  0x32: "An index is past the end of an array, often an off-by-one loop bound or an index taken from input. Check i < array.length.",
  0x41: "An array was sized from input, such as new uint256[](n) with a huge n. Cap the size.",
  0x51: "An internal function pointer was called before it was assigned. Assign it before calling.",
};

const panicRows = panicCodes.map(({ code, description }) => [
  <C key="code">{panicCodeHex(code)}</C>,
  description,
  panicFixes[code] ?? "",
]);

export const guide: ToolGuide = {
  heading: "Revert Reason Decoder",
  features: [
    "Decode Error(string) revert messages, including non-ASCII text",
    "Name Solidity Panic(uint256) codes such as 0x11 overflow",
    "Decode custom errors and their arguments from pasted signatures or a JSON ABI",
    "Report empty revert data",
    "Replay a failed transaction hash with eth_call over your own RPC URL",
    "Show the selector and the raw revert data",
  ],
  body: (
    <>
      <Section title="Decode revert data or a failed transaction">
        <P>The decoder has two modes:</P>
        <List ordered>
          <Item>
            <strong>Revert Data (Hex)</strong>: paste the hex you got from a failed{" "}
            <C>eth_call</C>, a wallet error or a test run and press <strong>Decode Revert Data</strong>.
            Spaces and line breaks are ignored. Decoding happens in your browser with no network
            request.
          </Item>
          <Item>
            <strong>Transaction Hash</strong>: paste the hash of a failed transaction and an RPC URL
            for its chain, then press <strong>Fetch &amp; Decode</strong>. Your browser calls{" "}
            <C>eth_getTransactionReceipt</C>, then <C>eth_getTransactionByHash</C>, and replays the
            transaction with <C>eth_call</C> to get its revert data. These requests go from your
            browser straight to the RPC URL you entered, so that provider sees the hash.
          </Item>
        </List>
        <P>
          The result names the error and its selector: the message of an <C>Error(string)</C>, the
          code and meaning of a <C>Panic(uint256)</C>, or a custom error. The optional{" "}
          <strong>Error signatures or ABI</strong> field takes custom error signatures, one per line
          (<C>error InsufficientBalance(uint256 available, uint256 required)</C>), or a JSON ABI or a
          Foundry/Hardhat build artifact, and decodes custom errors with their arguments. Empty
          revert data is reported as a revert without a reason. More contract tools are on the{" "}
          <PageLink href="/?category=web3">Web3 tools</PageLink> category.
        </P>
      </Section>

      <Section title="How revert data is structured">
        <P>
          Revert data has the same layout as calldata: the first 4 bytes are a selector, the
          first 4 bytes of the keccak256 hash of the error&apos;s signature, and the rest are its
          arguments, ABI-encoded. This is <C>revert(&quot;Not enough Ether provided.&quot;)</C>, the
          example from the{" "}
          <Ext href="https://docs.soliditylang.org/en/latest/control-structures.html#panic-via-assert-and-error-via-require">
            Solidity documentation
          </Ext>
          , split into its parts:
        </P>
        <Pre label="Error(string) revert data">{`
0x08c379a0                                                         selector of Error(string)
0000000000000000000000000000000000000000000000000000000000000020   offset of the string: 32 bytes
000000000000000000000000000000000000000000000000000000000000001a   length: 26 bytes
4e6f7420656e6f7567682045746865722070726f76696465642e000000000000   the UTF-8 bytes, padded to 32
`}</Pre>
        <P>
          Paste it into the tool and the message comes back as <C>Not enough Ether provided.</C>.
          The decoder reads the length field, so non-ASCII messages come through intact.
        </P>
        <SubSection title={'0x08c379a0: Error(string) from require and revert("...")'}>
          <P>
            <C>0x08c379a0</C> is <C>bytes4(keccak256(&quot;Error(string)&quot;))</C>. Solidity
            returns it for <C>require(condition, &quot;message&quot;)</C> and{" "}
            <C>revert(&quot;message&quot;)</C>. If you see this selector, the reason is a plain
            string written by the contract author.
          </P>
        </SubSection>
        <SubSection title="0x4e487b71: Panic(uint256) from assert and checked arithmetic">
          <P>
            <C>0x4e487b71</C> is <C>bytes4(keccak256(&quot;Panic(uint256)&quot;))</C>. The compiler
            inserts it for failed <C>assert</C> calls and runtime checks such as overflow, division
            by zero and out-of-bounds indexes. The single argument is a code. An overflow looks like
            this and decodes to code <C>0x11</C>:
          </P>
          <Pre label="Panic(uint256) revert data">{`
0x4e487b710000000000000000000000000000000000000000000000000000000000000011
`}</Pre>
        </SubSection>
        <SubSection title="Any other selector: a custom error">
          <P>
            Since Solidity 0.8.4, contracts can declare errors like{" "}
            <C>error InsufficientBalance(uint256 available, uint256 required)</C> and{" "}
            <C>revert InsufficientBalance(100, 250)</C>. The data starts with that error&apos;s own
            selector. Empty data (<C>0x</C>) means a bare <C>revert()</C>, a{" "}
            <C>require(condition)</C> without a message, or a failure that returns no data at all.
          </P>
        </SubSection>
      </Section>

      <Section title="Solidity panic codes">
        <P>
          The full list from the Solidity documentation, the same list the decoder uses, with the
          usual cause and fix:
        </P>
        <Table
          caption="Solidity Panic(uint256) codes"
          head={["Code", "Meaning", "Usual cause and fix"]}
          rows={panicRows}
        />
        <P>
          Since Solidity 0.8.0, arithmetic is checked by default, so <C>0x11</C> is the panic you
          will meet most. Before 0.8.0, a failed <C>assert</C> used the invalid opcode instead,
          which burns all remaining gas and returns no data.
        </P>
      </Section>

      <Section title="Decoding custom errors">
        <P>
          A custom error&apos;s selector is the first 4 bytes of the keccak256 hash of its canonical
          signature: the name and the parameter types, without names or spaces. For{" "}
          <C>InsufficientBalance(uint256,uint256)</C> that is <C>0xcf479181</C>, and the revert for{" "}
          <C>InsufficientBalance(100, 250)</C> is:
        </P>
        <Pre label="Custom error revert data">{`
0xcf479181
0000000000000000000000000000000000000000000000000000000000000064   available = 100
00000000000000000000000000000000000000000000000000000000000000fa   required = 250
`}</Pre>
        <P>
          Without a signature the tool can only report &quot;custom error&quot; and the selector{" "}
          <C>0xcf479181</C>; it does not query a signature database. Paste{" "}
          <C>error InsufficientBalance(uint256 available, uint256 required)</C> into the optional
          field, or the contract&apos;s ABI, and the same data decodes to{" "}
          <C>InsufficientBalance</C> with <C>available: 100</C> and <C>required: 250</C>.
        </P>
        <P>If you do not have the ABI:</P>
        <List>
          <Item>
            Check the contract&apos;s verified source on a block explorer and copy the error
            declarations.
          </Item>
          <Item>
            Guess a signature and{" "}
            <ToolLink id="function-selector">compute a custom error selector</ToolLink> to confirm it
            matches. The selector formula is the same as for functions.
          </Item>
          <Item>
            <ToolLink id="method-id-finder">Look up a 4-byte selector</ToolLink> in a public signature
            database. A match is not guaranteed, and 4 bytes can collide, so confirm the result.
          </Item>
          <Item>
            Once you know the parameter types, you can also{" "}
            <ToolLink id="abi-encoder">ABI decode the error arguments</ToolLink>: drop the first 4
            bytes and decode the rest.
          </Item>
        </List>
      </Section>

      <Section title="Getting the revert reason from a transaction hash">
        <P>
          A mined transaction does not keep its revert data: the receipt only records{" "}
          <C>status: 0x0</C>. To recover the reason, the tool re-runs the transaction with{" "}
          <C>eth_call</C>, using its <C>from</C>, <C>to</C>, input, value and gas, on the state of
          the block before the one it was mined in, and decodes the error the node returns. The
          result shows which block&apos;s state was used. A transaction that succeeded is reported
          as such.
        </P>
        <P>A replay is a simulation, so it can differ from what happened:</P>
        <List>
          <Item>
            It runs before every transaction of the same block. If an earlier transaction in that
            block caused the failure (a price moved, a nonce was used, a balance was spent), the
            replay may succeed. The tool then says the replay did not revert.
          </Item>
          <Item>
            Some providers return no error data from <C>eth_call</C>, only &quot;execution
            reverted&quot;. The tool shows the provider&apos;s message.
          </Item>
          <Item>
            Old blocks need an archive node. Many RPC endpoints keep only recent state and reject
            calls at older block numbers.
          </Item>
          <Item>
            A transaction that ran out of gas fails without revert data, so there is nothing to
            decode.
          </Item>
        </List>
        <P>
          When the replay does not reproduce the failure, a trace of the real execution is more
          reliable: <ToolLink id="trace-visualizer">trace the failed transaction</ToolLink> with{" "}
          <C>debug_traceTransaction</C> to see which internal call reverted. If you have the raw
          signed transaction, you can also{" "}
          <ToolLink id="transaction-decoder">decode the raw transaction</ToolLink> to check its
          fields.
        </P>
      </Section>

      <Section title="Get revert data in code">
        <P>
          In <Ext href="https://viem.sh/docs/contract/simulateContract">viem</Ext>, simulate the
          call and walk the error chain to the <C>ContractFunctionRevertedError</C>. Put your custom
          errors in the ABI and viem decodes them; <C>Error(string)</C> and{" "}
          <C>Panic(uint256)</C> are understood without being listed.
        </P>
        <Pre label="TypeScript (viem)">{`
import { BaseError, ContractFunctionRevertedError, decodeErrorResult, parseAbi } from 'viem';

const abi = parseAbi([
  'function withdraw(uint256 amount)',
  'error InsufficientBalance(uint256 available, uint256 required)',
]);

try {
  await client.simulateContract({ address, abi, functionName: 'withdraw', args: [250n], account });
} catch (err) {
  if (err instanceof BaseError) {
    const revert = err.walk((e) => e instanceof ContractFunctionRevertedError);
    if (revert instanceof ContractFunctionRevertedError) {
      console.log(revert.data?.errorName, revert.data?.args, revert.raw);
    }
  }
}

// Raw revert data you already have:
decodeErrorResult({
  abi,
  data: '0x4e487b710000000000000000000000000000000000000000000000000000000000000011',
});
// { errorName: 'Panic', args: [17n], ... }
`}</Pre>
        <P>
          In <Ext href="https://docs.ethers.org/v6/api/utils/errors/">ethers v6</Ext>, a failed call
          throws a <C>CallExceptionError</C>: check it with <C>isCallException(err)</C>, then read{" "}
          <C>err.data</C> (the raw revert data), <C>err.reason</C> and <C>err.revert</C> (name,
          signature and args when ethers could decode it). For your own errors,{" "}
          <C>contract.interface.parseError(err.data)</C> returns an <C>ErrorDescription</C>, or{" "}
          <C>null</C> when no error in the ABI matches.
        </P>
        <P>
          With <Ext href="https://getfoundry.sh/cast/overview">Foundry</Ext>, <C>cast decode-error</C>{" "}
          decodes error data; pass the signature with <C>--sig</C>, otherwise it tries a local
          cache and a public signature database. <C>cast run</C> replays a mined transaction locally
          and prints its trace:
        </P>
        <Pre label="Shell (Foundry)">{`
cast decode-error --sig "InsufficientBalance(uint256,uint256)" \\
  0xcf479181000000000000000000000000000000000000000000000000000000000000006400000000000000000000000000000000000000000000000000000000000000fa

cast run $TX_HASH --rpc-url $RPC_URL
`}</Pre>
      </Section>
    </>
  ),
  faqs: [
    {
      question: "How do I decode a revert reason from error data?",
      answer:
        "Look at the first 4 bytes. 0x08c379a0 is Error(string) and the rest is an ABI-encoded message; 0x4e487b71 is Panic(uint256) with a code; anything else is a custom error that needs its signature or ABI. Paste the hex into the decoder above to get the message, the panic meaning or the decoded custom error.",
    },
    {
      question: "What does 0x08c379a0 mean?",
      answer:
        "It is the selector of Error(string), the first 4 bytes of keccak256(\"Error(string)\"). Solidity returns it for require(condition, \"message\") and revert(\"message\"), followed by the ABI-encoded message: an offset, a length and the UTF-8 bytes.",
    },
    {
      question: "What is panic code 0x11 in Solidity?",
      answer:
        "Panic(0x11) means an arithmetic operation overflowed or underflowed outside an unchecked block, for example subtracting a larger amount from a balance. Since Solidity 0.8.0 arithmetic is checked by default, so the transaction reverts instead of wrapping around. Check the values involved and revert with a clear error before the math.",
    },
    {
      question: "How do I get the revert reason of a failed transaction?",
      answer:
        "Receipts do not store revert data, so the transaction has to be replayed. Paste the hash and an RPC URL into the decoder's transaction mode: it replays the call with eth_call on the state of the previous block and decodes the result. If the failure depended on earlier transactions in the same block, use a trace (debug_traceTransaction or cast run) instead.",
    },
    {
      question: "How do I decode a Solidity custom error?",
      answer:
        "You need the error's signature. Paste it, for example error InsufficientBalance(uint256 available, uint256 required), or the contract ABI into the optional field and the decoder shows the error name and its arguments. Without it you only get the 4-byte selector, which you can look up in a signature database or match against the verified source.",
    },
    {
      question: "Why does 'execution reverted' show no reason?",
      answer:
        "The contract may have reverted with no data: revert(), require(condition) without a message, an out-of-gas failure, or an invalid opcode in old compilers. Some RPC providers also drop the error data from eth_call responses. Try another provider, or trace the transaction to see which call failed.",
    },
  ],
};
