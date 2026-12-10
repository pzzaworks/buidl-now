import { describe, expect, it } from "vitest";
import { hashEip712 } from "@/lib/web3/eip712";

// Every hash quoted in src/guides/en/eip712-hasher.tsx.

describe("EIP-712 guide: the spec's Mail example", () => {
  // EIP-712 "Ether Mail" example; expected values are asserted in the EIP's reference
  // implementation https://github.com/ethereum/EIPs/blob/master/assets/eip-712/Example.js
  const result = hashEip712({
    domain: {
      name: "Ether Mail",
      version: "1",
      chainId: 1,
      verifyingContract: "0xCcCCccccCCCCcCCCCCCcCcCccCcCCCcCcccccccC",
    },
    types: {
      Person: [
        { name: "name", type: "string" },
        { name: "wallet", type: "address" },
      ],
      Mail: [
        { name: "from", type: "Person" },
        { name: "to", type: "Person" },
        { name: "contents", type: "string" },
      ],
    },
    message: {
      from: { name: "Cow", wallet: "0xCD2a3d9F938E13CD947Ec05AbC7FE734Df8DD826" },
      to: { name: "Bob", wallet: "0xbBbBBBBbbBBBbbbBbbBbbbbBBbBbbbbBbBbbBBbB" },
      contents: "Hello, Bob!",
    },
    primaryType: "Mail",
  });

  it("shows every intermediate value the tool prints", () => {
    expect(result.domainType).toBe(
      "EIP712Domain(string name,string version,uint256 chainId,address verifyingContract)",
    );
    expect(result.typeString).toBe("Mail(Person from,Person to,string contents)Person(string name,address wallet)");
    expect(result.typeHash).toBe("0xa0cedeb2dc280ba39b857546d74f5549c3a1d7bdc2dd96bf881f76108e23dac2");
    expect(result.domainSeparator).toBe("0xf2cee375fa42b42143804025fc449deafd50cc031ca257e0b194a650a912090f");
    expect(result.structHash).toBe("0xc52c0ee5d84264471806290a3f2c4cecfc5490626bf912d01f240d7a274b371e");
    expect(result.digest).toBe("0xbe609aee343fb3c4b28e1df9e632fca64fcfaede20f02e86244efddf30957bd2");
  });
});

describe("EIP-712 guide: ERC-2612 permit on mainnet USDC", () => {
  // Domain read from the USDC contract on Ethereum mainnet
  // (0xA0b86991c6218b36c1d19D4a2e9Eb0cE3606eB48) with eth_call on 2026-12-10:
  // name() = "USD Coin", version() = "2", eth_chainId = 1,
  // DOMAIN_SEPARATOR() = 0x06c37168...e335, PERMIT_TYPEHASH() = 0x6e71edae...26c9.
  // The owner, spender, value, nonce and deadline are illustrative.
  const domain = {
    name: "USD Coin",
    version: "2",
    chainId: 1,
    verifyingContract: "0xA0b86991c6218b36c1d19D4a2e9Eb0cE3606eB48",
  };
  const types = {
    Permit: [
      { name: "owner", type: "address" },
      { name: "spender", type: "address" },
      { name: "value", type: "uint256" },
      { name: "nonce", type: "uint256" },
      { name: "deadline", type: "uint256" },
    ],
  };
  const message = {
    owner: "0x1111111111111111111111111111111111111111",
    spender: "0x2222222222222222222222222222222222222222",
    value: "1000000",
    nonce: 0,
    deadline: 1798761600,
  };

  it("matches the contract's DOMAIN_SEPARATOR and PERMIT_TYPEHASH", () => {
    const result = hashEip712({ domain, types, message, primaryType: "Permit" });
    expect(result.domainSeparator).toBe("0x06c37168a7db5138defc7866392bb87a741f9b3d104deb5094588ce041cae335");
    expect(result.typeString).toBe(
      "Permit(address owner,address spender,uint256 value,uint256 nonce,uint256 deadline)",
    );
    expect(result.typeHash).toBe("0x6e71edae12b1b97f4d1f60370fef10105fa2faae0126114a169c64845d6126c9");
    expect(result.structHash).toBe("0x20e1c7850a9e91d327ad5dc58748f4f67480e873f3e4f227d024a2c3ac8b884a");
    expect(result.digest).toBe("0xa63a97a7ede854c8fe9a0ab478abcb2f60c3ed8517b2991ee3712f3864d39b62");
  });

  it("uses a deadline of 2027-01-01T00:00:00Z", () => {
    expect(Date.UTC(2027, 0, 1) / 1000).toBe(1798761600);
  });

  it("gives a different digest for a different chainId or version", () => {
    const base = hashEip712({ domain, types, message, primaryType: "Permit" });
    const otherChain = hashEip712({ domain: { ...domain, chainId: 11155111 }, types, message, primaryType: "Permit" });
    const otherVersion = hashEip712({ domain: { ...domain, version: "1" }, types, message, primaryType: "Permit" });
    expect(otherChain.structHash).toBe(base.structHash);
    expect(otherChain.digest).not.toBe(base.digest);
    expect(otherVersion.domainSeparator).not.toBe(base.domainSeparator);
  });
});
