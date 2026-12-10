import { describe, expect, it } from "vitest";
import { Eip712InputError, encodeType, hashEip712, parseTypes } from "@/lib/web3/eip712";

// Test vector: the "Ether Mail" example of EIP-712, with the expected values
// asserted in the EIP's reference implementation
// https://github.com/ethereum/EIPs/blob/master/assets/eip-712/Example.js
// (encodeType, typeHash, structHash of the message, domain separator, signHash).
const mailTypes = {
  EIP712Domain: [
    { name: "name", type: "string" },
    { name: "version", type: "string" },
    { name: "chainId", type: "uint256" },
    { name: "verifyingContract", type: "address" },
  ],
  Person: [
    { name: "name", type: "string" },
    { name: "wallet", type: "address" },
  ],
  Mail: [
    { name: "from", type: "Person" },
    { name: "to", type: "Person" },
    { name: "contents", type: "string" },
  ],
};

const mailDomain = {
  name: "Ether Mail",
  version: "1",
  chainId: 1,
  verifyingContract: "0xCcCCccccCCCCcCCCCCCcCcCccCcCCCcCcccccccC",
};

const mailMessage = {
  from: { name: "Cow", wallet: "0xCD2a3d9F938E13CD947Ec05AbC7FE734Df8DD826" },
  to: { name: "Bob", wallet: "0xbBbBBBBbbBBBbbbBbbBbbbbBBbBbbbbBbBbbBBbB" },
  contents: "Hello, Bob!",
};

describe("EIP-712 hashing (EIP-712 Example.js vectors)", () => {
  it("builds the type string with referenced structs appended", () => {
    expect(encodeType(parseTypes(mailTypes), "Mail")).toBe(
      "Mail(Person from,Person to,string contents)Person(string name,address wallet)",
    );
  });

  it("matches typeHash, domain separator, struct hash and digest", () => {
    const result = hashEip712({
      domain: mailDomain,
      types: mailTypes,
      message: mailMessage,
      primaryType: "Mail",
    });
    expect(result.typeHash).toBe("0xa0cedeb2dc280ba39b857546d74f5549c3a1d7bdc2dd96bf881f76108e23dac2");
    expect(result.domainSeparator).toBe(
      "0xf2cee375fa42b42143804025fc449deafd50cc031ca257e0b194a650a912090f",
    );
    expect(result.structHash).toBe("0xc52c0ee5d84264471806290a3f2c4cecfc5490626bf912d01f240d7a274b371e");
    expect(result.digest).toBe("0xbe609aee343fb3c4b28e1df9e632fca64fcfaede20f02e86244efddf30957bd2");
    expect(result.domainType).toBe(
      "EIP712Domain(string name,string version,uint256 chainId,address verifyingContract)",
    );
  });

  it("derives the domain type from the domain fields when types omit EIP712Domain", () => {
    const { EIP712Domain: _domain, ...withoutDomain } = mailTypes;
    void _domain;
    const result = hashEip712({
      domain: mailDomain,
      types: withoutDomain,
      message: mailMessage,
      primaryType: "Mail",
    });
    expect(result.digest).toBe("0xbe609aee343fb3c4b28e1df9e632fca64fcfaede20f02e86244efddf30957bd2");
  });

  it("supports domains without verifyingContract", () => {
    const result = hashEip712({
      domain: { name: "Ether Mail", version: "1", chainId: 1 },
      types: { Person: mailTypes.Person, Mail: mailTypes.Mail },
      message: mailMessage,
      primaryType: "Mail",
    });
    expect(result.domainType).toBe("EIP712Domain(string name,string version,uint256 chainId)");
    // Different domain, so a different digest from the four-field example.
    expect(result.digest).not.toBe("0xbe609aee343fb3c4b28e1df9e632fca64fcfaede20f02e86244efddf30957bd2");
  });

  it("accepts integers as decimal strings and hashes bytes and arrays", () => {
    const result = hashEip712({
      domain: { name: "Test", chainId: "137" },
      types: {
        Batch: [
          { name: "ids", type: "uint256[]" },
          { name: "data", type: "bytes" },
        ],
      },
      message: { ids: ["1", 2, "0x03"], data: "0x1234" },
      primaryType: "Batch",
    });
    expect(result.typeString).toBe("Batch(uint256[] ids,bytes data)");
    expect(result.digest).toMatch(/^0x[0-9a-f]{64}$/);
  });

  it("names the missing field", () => {
    expect(() =>
      hashEip712({
        domain: mailDomain,
        types: mailTypes,
        message: { ...mailMessage, to: { name: "Bob" } },
        primaryType: "Mail",
      }),
    ).toThrow(new Eip712InputError("message.to.wallet is missing."));
  });

  it("rejects unknown domain fields and undefined primary types", () => {
    expect(() =>
      hashEip712({ domain: { chain: 1 }, types: mailTypes, message: mailMessage, primaryType: "Mail" }),
    ).toThrow(Eip712InputError);
    expect(() =>
      hashEip712({ domain: mailDomain, types: mailTypes, message: mailMessage, primaryType: "Letter" }),
    ).toThrow('Primary type "Letter" is not defined in the types JSON.');
  });

  it("keeps a present but empty version in the derived domain type", () => {
    const domain = { name: "Ether Mail", version: "", chainId: 1 };
    const { EIP712Domain: _explicitDomain, ...withoutDomain } = mailTypes;
    const derived = hashEip712({ domain, types: withoutDomain, message: mailMessage, primaryType: "Mail" });
    const explicit = hashEip712({
      domain,
      types: {
        ...withoutDomain,
        EIP712Domain: [
          { name: "name", type: "string" },
          { name: "version", type: "string" },
          { name: "chainId", type: "uint256" },
        ],
      },
      message: mailMessage,
      primaryType: "Mail",
    });
    expect(derived.domainType).toBe("EIP712Domain(string name,string version,uint256 chainId)");
    expect(derived.domainSeparator).toBe(explicit.domainSeparator);
    expect(derived.digest).toBe(explicit.digest);
  });
});
