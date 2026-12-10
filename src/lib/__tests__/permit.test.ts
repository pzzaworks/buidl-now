import { describe, expect, it } from "vitest";
import { encodeAbiParameters, encodePacked, hashTypedData, keccak256, maxUint256, toHex, type Hex } from "viem";
import {
  PermitInputError,
  buildPermitTypedData,
  hashPermit,
  permitSigningSnippet,
  type PermitInput,
} from "@/lib/web3/permit";

const usdc = "0xA0b86991c6218b36c1d19D4a2e9Eb0cE3606eB48";
const owner = "0xd8dA6BF26964aF9D7eEd9e03E53415D37aA96045";
const spender = "0x000000000022D473030F116dDEE9F6B43aC78BA3";

const usdcPermit: PermitInput = {
  name: "USD Coin",
  version: "2",
  chainId: "1",
  verifyingContract: usdc,
  owner,
  spender,
  value: "1000000000",
  nonce: "0",
  deadline: "1893456000",
};

// The digest exactly as EIP-2612 writes it
// (https://eips.ethereum.org/EIPS/eip-2612#specification):
//   keccak256(abi.encodePacked(hex"1901", DOMAIN_SEPARATOR,
//     keccak256(abi.encode(keccak256("Permit(address owner,address spender,uint256 value,uint256 nonce,uint256 deadline)"),
//       owner, spender, value, nonce, deadline))))
//   DOMAIN_SEPARATOR = keccak256(abi.encode(
//     keccak256("EIP712Domain(string name,string version,uint256 chainId,address verifyingContract)"),
//     keccak256(bytes(name)), keccak256(bytes(version)), chainid, address(this)))
function specDomainSeparator(input: PermitInput): Hex {
  return keccak256(
    encodeAbiParameters(
      [{ type: "bytes32" }, { type: "bytes32" }, { type: "bytes32" }, { type: "uint256" }, { type: "address" }],
      [
        keccak256(toHex("EIP712Domain(string name,string version,uint256 chainId,address verifyingContract)")),
        keccak256(toHex(input.name)),
        keccak256(toHex(input.version)),
        BigInt(input.chainId),
        input.verifyingContract as Hex,
      ],
    ),
  );
}

function specDigest(input: PermitInput): Hex {
  const structHash = keccak256(
    encodeAbiParameters(
      [
        { type: "bytes32" },
        { type: "address" },
        { type: "address" },
        { type: "uint256" },
        { type: "uint256" },
        { type: "uint256" },
      ],
      [
        keccak256(toHex("Permit(address owner,address spender,uint256 value,uint256 nonce,uint256 deadline)")),
        input.owner as Hex,
        input.spender as Hex,
        BigInt(input.value),
        BigInt(input.nonce),
        BigInt(input.deadline),
      ],
    ),
  );
  return keccak256(encodePacked(["bytes2", "bytes32", "bytes32"], ["0x1901", specDomainSeparator(input), structHash]));
}

describe("EIP-2612 permit typed data", () => {
  it("uses the Permit type hash from EIP-2612 and OpenZeppelin ERC20Permit", () => {
    const { typeHash, typeString } = hashPermit(buildPermitTypedData(usdcPermit));
    expect(typeString).toBe("Permit(address owner,address spender,uint256 value,uint256 nonce,uint256 deadline)");
    // OpenZeppelin ERC20Permit's PERMIT_TYPEHASH constant.
    expect(typeHash).toBe("0x6e71edae12b1b97f4d1f60370fef10105fa2faae0126114a169c64845d6126c9");
  });

  it("matches USDC's on-chain DOMAIN_SEPARATOR on Ethereum mainnet", () => {
    // DOMAIN_SEPARATOR() of USDC (0xA0b8...eB48) on chain 1: name "USD Coin", version "2".
    const { domainSeparator } = hashPermit(buildPermitTypedData(usdcPermit));
    expect(domainSeparator).toBe("0x06c37168a7db5138defc7866392bb87a741f9b3d104deb5094588ce041cae335");
    expect(domainSeparator).toBe(specDomainSeparator(usdcPermit));
  });

  it("computes the digest of the EIP-2612 formula and of viem's hashTypedData", () => {
    const typedData = buildPermitTypedData(usdcPermit);
    const { digest } = hashPermit(typedData);
    expect(digest).toBe(specDigest(usdcPermit));
    expect(digest).toBe(
      hashTypedData({
        domain: { name: "USD Coin", version: "2", chainId: 1, verifyingContract: usdc },
        types: {
          Permit: [
            { name: "owner", type: "address" },
            { name: "spender", type: "address" },
            { name: "value", type: "uint256" },
            { name: "nonce", type: "uint256" },
            { name: "deadline", type: "uint256" },
          ],
        },
        primaryType: "Permit",
        message: { owner, spender, value: 1000000000n, nonce: 0n, deadline: 1893456000n },
      }),
    );
  });

  it("hashes the token name and version as given (a wrong version changes the digest)", () => {
    const v1 = hashPermit(buildPermitTypedData({ ...usdcPermit, version: "1" }));
    const v2 = hashPermit(buildPermitTypedData(usdcPermit));
    expect(v1.digest).not.toBe(v2.digest);
    expect(v1.digest).toBe(specDigest({ ...usdcPermit, version: "1" }));
  });

  it("outputs eth_signTypedData_v4 JSON with the EIP712Domain type and decimal uint256 strings", () => {
    const typedData = buildPermitTypedData({ ...usdcPermit, value: maxUint256.toString() });
    const json = JSON.parse(JSON.stringify(typedData));
    expect(json.primaryType).toBe("Permit");
    expect(json.types.EIP712Domain.map((field: { name: string }) => field.name)).toEqual([
      "name",
      "version",
      "chainId",
      "verifyingContract",
    ]);
    expect(json.domain).toEqual({ name: "USD Coin", version: "2", chainId: 1, verifyingContract: usdc });
    expect(json.message.value).toBe(maxUint256.toString());
  });

  it("checksums lower-case addresses and rejects bad input by field", () => {
    expect(buildPermitTypedData({ ...usdcPermit, owner: owner.toLowerCase() }).message.owner).toBe(owner);

    const failure = (input: Partial<PermitInput>) => {
      try {
        buildPermitTypedData({ ...usdcPermit, ...input });
      } catch (error) {
        if (error instanceof PermitInputError) return [error.field, error.kind];
        throw error;
      }
      return undefined;
    };
    expect(failure({ name: "" })).toEqual(["name", "empty"]);
    expect(failure({ spender: "0x1234" })).toEqual(["spender", "address"]);
    // Mixed case with a broken EIP-55 checksum.
    expect(failure({ owner: "0xD8dA6BF26964aF9D7eEd9e03E53415D37aA96045" })).toEqual(["owner", "address"]);
    expect(failure({ value: "-1" })).toEqual(["value", "uint256"]);
    expect(failure({ value: (maxUint256 + 1n).toString() })).toEqual(["value", "uint256"]);
    expect(failure({ deadline: "1.5" })).toEqual(["deadline", "uint256"]);
    expect(failure({ chainId: "0" })).toEqual(["chainId", "chainId"]);
  });

  it("builds a wallet signing snippet without any private key", () => {
    const snippet = permitSigningSnippet(buildPermitTypedData(usdcPermit));
    expect(snippet).toContain("signTypedData");
    expect(snippet).toContain("version: \"2\"");
    expect(snippet).toContain("deadline: 1893456000n");
    expect(snippet).not.toMatch(/privateKey|privateKeyToAccount/);
  });
});
