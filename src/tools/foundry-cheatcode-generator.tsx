"use client";

import { useState } from "react";
import { useTranslations } from "next-intl";
import { Input } from "@/components/ui/input";
import { Button } from "@/components/ui/button";
import { Textarea } from "@/components/ui/textarea";
import { getAddress, isAddress } from "viem";
import { ToolConfig } from "@/types/tool";
import { MdContentCopy, MdCheck, MdSearch } from "react-icons/md";

interface CheatcodeParam {
  // Parameter name as declared in forge-std's Vm.sol or StdCheats.sol.
  name: string;
  type: "address" | "uint256" | "bytes";
  // Key under `paramDescriptions` in the tool's catalog.
  descriptionKey: string;
  // Input hint only; empty fields are reported, never filled from it.
  placeholder?: string;
}

interface Cheatcode {
  // Label in the list; unique, so overloads get a suffix.
  name: string;
  // What the generated line calls: a `vm.` cheatcode or a forge-std helper
  // inherited from Test, which has no prefix.
  call: string;
  syntax: string;
  // Key under `cheatcodeDescriptions` in the tool's catalog.
  descriptionKey: string;
  params: CheatcodeParam[];
  example: string;
  category: string;
}

// Signatures follow forge-std's src/Vm.sol (cheatcodes) and src/StdCheats.sol
// (skip, rewind and hoax).
const cheatcodes: Cheatcode[] = [
  // Pranking
  {
    name: "vm.prank",
    call: "vm.prank",
    syntax: "vm.prank(address msgSender)",
    descriptionKey: "prank",
    category: "Pranking",
    params: [
      { name: "msgSender", type: "address", descriptionKey: "addressToImpersonate", placeholder: "alice" }
    ],
    example: "vm.prank(alice);\ntoken.transfer(bob, 100);"
  },
  {
    name: "vm.startPrank",
    call: "vm.startPrank",
    syntax: "vm.startPrank(address msgSender)",
    descriptionKey: "startPrank",
    category: "Pranking",
    params: [
      { name: "msgSender", type: "address", descriptionKey: "addressToImpersonate", placeholder: "alice" }
    ],
    example: "vm.startPrank(alice);\ntoken.transfer(bob, 100);\ntoken.approve(spender, 200);\nvm.stopPrank();"
  },
  {
    name: "vm.stopPrank",
    call: "vm.stopPrank",
    syntax: "vm.stopPrank()",
    descriptionKey: "stopPrank",
    category: "Pranking",
    params: [],
    example: "vm.startPrank(alice);\n// calls as alice\nvm.stopPrank();"
  },
  {
    name: "vm.prank with origin",
    call: "vm.prank",
    syntax: "vm.prank(address msgSender, address txOrigin)",
    descriptionKey: "prankWithOrigin",
    category: "Pranking",
    params: [
      { name: "msgSender", type: "address", descriptionKey: "msgSenderAddress", placeholder: "alice" },
      { name: "txOrigin", type: "address", descriptionKey: "txOriginAddress", placeholder: "bob" }
    ],
    example: "vm.prank(alice, bob);\ncontract.requireAuth();"
  },

  // Balance
  {
    name: "vm.deal",
    call: "vm.deal",
    syntax: "vm.deal(address account, uint256 newBalance)",
    descriptionKey: "deal",
    category: "Balance",
    params: [
      { name: "account", type: "address", descriptionKey: "addressToSetBalanceFor", placeholder: "alice" },
      { name: "newBalance", type: "uint256", descriptionKey: "balanceInWei", placeholder: "100 ether" }
    ],
    example: "vm.deal(alice, 100 ether);\nassertEq(alice.balance, 100 ether);"
  },
  {
    name: "hoax",
    call: "hoax",
    syntax: "hoax(address msgSender, uint256 give)",
    descriptionKey: "hoax",
    category: "Balance",
    params: [
      { name: "msgSender", type: "address", descriptionKey: "addressToImpersonateAndFund", placeholder: "alice" },
      { name: "give", type: "uint256", descriptionKey: "balanceInWei", placeholder: "10 ether" }
    ],
    example: "hoax(alice, 10 ether);\nvault.deposit{value: 1 ether}();"
  },

  // Time
  {
    name: "vm.warp",
    call: "vm.warp",
    syntax: "vm.warp(uint256 newTimestamp)",
    descriptionKey: "warp",
    category: "Time",
    params: [
      { name: "newTimestamp", type: "uint256", descriptionKey: "newTimestamp", placeholder: "1640000000" }
    ],
    example: "vm.warp(1640000000);\nassertEq(block.timestamp, 1640000000);"
  },
  {
    name: "skip",
    call: "skip",
    syntax: "skip(uint256 time)",
    descriptionKey: "skip",
    category: "Time",
    params: [
      { name: "time", type: "uint256", descriptionKey: "secondsToSkip", placeholder: "1 days" }
    ],
    example: "skip(1 days);\n// block.timestamp is now 1 day later"
  },
  {
    name: "rewind",
    call: "rewind",
    syntax: "rewind(uint256 time)",
    descriptionKey: "rewind",
    category: "Time",
    params: [
      { name: "time", type: "uint256", descriptionKey: "secondsToRewind", placeholder: "1 hours" }
    ],
    example: "rewind(1 hours);\n// block.timestamp is now 1 hour earlier"
  },

  // Block
  {
    name: "vm.roll",
    call: "vm.roll",
    syntax: "vm.roll(uint256 newHeight)",
    descriptionKey: "roll",
    category: "Block",
    params: [
      { name: "newHeight", type: "uint256", descriptionKey: "newBlockNumber", placeholder: "15000000" }
    ],
    example: "vm.roll(15000000);\nassertEq(block.number, 15000000);"
  },
  {
    name: "vm.fee",
    call: "vm.fee",
    syntax: "vm.fee(uint256 newBasefee)",
    descriptionKey: "fee",
    category: "Block",
    params: [
      { name: "newBasefee", type: "uint256", descriptionKey: "baseFeeInWei", placeholder: "20 gwei" }
    ],
    example: "vm.fee(20 gwei);\nassertEq(block.basefee, 20 gwei);"
  },
  {
    name: "vm.chainId",
    call: "vm.chainId",
    syntax: "vm.chainId(uint256 newChainId)",
    descriptionKey: "chainId",
    category: "Block",
    params: [
      { name: "newChainId", type: "uint256", descriptionKey: "chainId", placeholder: "137" }
    ],
    example: "vm.chainId(137);\nassertEq(block.chainid, 137);"
  },
  {
    name: "vm.coinbase",
    call: "vm.coinbase",
    syntax: "vm.coinbase(address newCoinbase)",
    descriptionKey: "coinbase",
    category: "Block",
    params: [
      { name: "newCoinbase", type: "address", descriptionKey: "coinbaseAddress", placeholder: "alice" }
    ],
    example: "vm.coinbase(alice);\nassertEq(block.coinbase, alice);"
  },

  // Mock
  {
    name: "vm.mockCall",
    call: "vm.mockCall",
    syntax: "vm.mockCall(address callee, bytes calldata data, bytes calldata returnData)",
    descriptionKey: "mockCall",
    category: "Mock",
    params: [
      { name: "callee", type: "address", descriptionKey: "contractToMock", placeholder: "address(token)" },
      { name: "data", type: "bytes", descriptionKey: "callDataToMatch", placeholder: "abi.encodeCall(token.balanceOf, (alice))" },
      { name: "returnData", type: "bytes", descriptionKey: "dataToReturn", placeholder: "abi.encode(1000)" }
    ],
    example: "vm.mockCall(\n  address(token),\n  abi.encodeWithSelector(token.balanceOf.selector, alice),\n  abi.encode(1000)\n);"
  },
  {
    name: "vm.mockCall with value",
    call: "vm.mockCall",
    syntax: "vm.mockCall(address callee, uint256 msgValue, bytes calldata data, bytes calldata returnData)",
    descriptionKey: "mockCallWithValue",
    category: "Mock",
    params: [
      { name: "callee", type: "address", descriptionKey: "contractToMock", placeholder: "address(vault)" },
      { name: "msgValue", type: "uint256", descriptionKey: "ethValue", placeholder: "1 ether" },
      { name: "data", type: "bytes", descriptionKey: "callDataToMatch", placeholder: "abi.encodeCall(vault.deposit, ())" },
      { name: "returnData", type: "bytes", descriptionKey: "dataToReturn", placeholder: "abi.encode(true)" }
    ],
    example: "vm.mockCall(\n  address(vault),\n  1 ether,\n  abi.encodeWithSelector(vault.deposit.selector),\n  abi.encode(true)\n);"
  },
  {
    name: "vm.clearMockedCalls",
    call: "vm.clearMockedCalls",
    syntax: "vm.clearMockedCalls()",
    descriptionKey: "clearMockedCalls",
    category: "Mock",
    params: [],
    example: "vm.clearMockedCalls();\n// All mocks are now cleared"
  },
  {
    name: "vm.expectCall",
    call: "vm.expectCall",
    syntax: "vm.expectCall(address callee, bytes calldata data)",
    descriptionKey: "expectCall",
    category: "Mock",
    params: [
      { name: "callee", type: "address", descriptionKey: "expectedCallTarget", placeholder: "address(token)" },
      { name: "data", type: "bytes", descriptionKey: "expectedCallData", placeholder: "abi.encodeCall(token.transfer, (bob, 100))" }
    ],
    example: "vm.expectCall(\n  address(token),\n  abi.encodeWithSelector(token.transfer.selector, bob, 100)\n);\ncontract.transferTokens();"
  },
];

type ArgumentError = "invalidAddress" | "badChecksum" | "invalidHex";

/**
 * Turns a typed value into a Solidity argument. Values are Solidity
 * expressions (`alice`, `100 ether`, `abi.encode(1)`) and are kept as typed,
 * except for two kinds of literals that would not compile as written:
 * a hex address is written with its EIP-55 checksum (Solidity rejects address
 * literals without it), and a 0x hex value for a `bytes` parameter becomes a
 * hex"..." literal (a bare 0x... is a number, not bytes).
 */
export function formatArgument(
  type: CheatcodeParam["type"],
  raw: string,
): { value: string } | { error: ArgumentError } {
  const value = raw.trim();
  const isHexLiteral = /^0x/i.test(value);

  if (type === "address" && isHexLiteral) {
    if (!/^0x[0-9a-fA-F]{40}$/.test(value)) return { error: "invalidAddress" };
    const digits = value.slice(2);
    const singleCase = digits === digits.toLowerCase() || digits === digits.toUpperCase();
    if (!singleCase && !isAddress(value, { strict: true })) return { error: "badChecksum" };
    return { value: getAddress(`0x${digits.toLowerCase()}`) };
  }

  if (type === "bytes" && isHexLiteral) {
    const digits = value.slice(2);
    if (!/^[0-9a-fA-F]*$/.test(digits) || digits.length % 2 !== 0) return { error: "invalidHex" };
    return { value: `hex"${digits.toLowerCase()}"` };
  }

  return { value };
}

const categories = ["All", "Pranking", "Balance", "Time", "Block", "Mock"];

export function FoundryCheatcodeGeneratorTool() {
  const t = useTranslations("toolUI.foundry-cheatcode-generator");
  const categoryLabels: Record<string, string> = {
    All: t("categoryAll"),
    Pranking: t("categoryPranking"),
    Balance: t("categoryBalance"),
    Time: t("categoryTime"),
    Block: t("categoryBlock"),
    Mock: t("categoryMock"),
  };
  const [selectedCategory, setSelectedCategory] = useState("All");
  const [searchQuery, setSearchQuery] = useState("");
  const [selectedCheatcode, setSelectedCheatcode] = useState<Cheatcode | null>(null);
  const [paramValues, setParamValues] = useState<Record<string, string>>({});
  const [generatedCode, setGeneratedCode] = useState("");
  const [copied, setCopied] = useState(false);
  const [error, setError] = useState("");

  const filteredCheatcodes = cheatcodes.filter(cheat => {
    const matchesCategory = selectedCategory === "All" || cheat.category === selectedCategory;
    const matchesSearch = cheat.name.toLowerCase().includes(searchQuery.toLowerCase()) ||
                         t(`cheatcodeDescriptions.${cheat.descriptionKey}`).toLowerCase().includes(searchQuery.toLowerCase());
    return matchesCategory && matchesSearch;
  });

  const handleCheatcodeSelect = (cheatcode: Cheatcode) => {
    setSelectedCheatcode(cheatcode);
    setParamValues({});
    setGeneratedCode("");
    setError("");
  };

  const handleParamChange = (paramName: string, value: string) => {
    setParamValues(prev => ({ ...prev, [paramName]: value }));
    setError("");
  };

  const argumentErrorMessage = (error: ArgumentError, param: string) => {
    switch (error) {
      case "invalidAddress":
        return t("errInvalidAddress", { param });
      case "badChecksum":
        return t("errBadChecksum", { param });
      case "invalidHex":
        return t("errInvalidHex", { param });
    }
  };

  const generateCode = () => {
    if (!selectedCheatcode) return;
    setGeneratedCode("");

    // Every parameter is required: there is no default that would compile.
    const missing = selectedCheatcode.params.filter(param => !(paramValues[param.name] ?? "").trim());
    if (missing.length > 0) {
      setError(t("errMissingParams", { params: missing.map(param => param.name).join(", ") }));
      return;
    }

    const args: string[] = [];
    for (const param of selectedCheatcode.params) {
      const formatted = formatArgument(param.type, paramValues[param.name] ?? "");
      if ("error" in formatted) {
        setError(argumentErrorMessage(formatted.error, param.name));
        return;
      }
      args.push(formatted.value);
    }

    setError("");
    setGeneratedCode(`${selectedCheatcode.call}(${args.join(", ")});`);
  };

  const handleCopy = async (text: string) => {
    await navigator.clipboard.writeText(text);
    setCopied(true);
    setTimeout(() => setCopied(false), 2000);
  };

  const handleReset = () => {
    setSelectedCheatcode(null);
    setParamValues({});
    setGeneratedCode("");
    setSearchQuery("");
    setSelectedCategory("All");
    setError("");
  };

  return (
    <div className="space-y-6">
      {/* Search and Filter */}
      <div className="space-y-3">
        <div className="relative">
          <MdSearch className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-muted-foreground" />
          <Input
            placeholder={t("searchPlaceholder")}
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
            className="pl-10"
          />
        </div>

        {/* Category Filter */}
        <div className="flex flex-wrap gap-2">
          {categories.map(category => (
            <Button
              key={category}
              onClick={() => setSelectedCategory(category)}
              variant={selectedCategory === category ? "primary" : "secondary"}
              size="sm"
            >
              {categoryLabels[category] ?? category}
            </Button>
          ))}
        </div>
      </div>

      {/* Cheatcode List */}
      <div className="space-y-2">
        <div className="text-sm font-medium text-muted-foreground">
          {t("availableCheatcodes")} ({filteredCheatcodes.length})
        </div>
        <div className="grid gap-2 max-h-[300px] overflow-y-auto pr-2">
          {filteredCheatcodes.map((cheatcode) => (
            <Button
              key={cheatcode.name}
              onClick={() => handleCheatcodeSelect(cheatcode)}
              variant={selectedCheatcode?.name === cheatcode.name ? "primary" : "secondary"}
              className="p-3 h-auto flex flex-col items-start justify-start text-left"
            >
              <div className="flex items-start justify-between gap-2 w-full">
                <div className="flex-1 min-w-0">
                  <div className="font-mono text-sm text-blue-400 truncate">
                    {cheatcode.name}
                  </div>
                  <div className="text-xs text-muted-foreground mt-1">
                    {t(`cheatcodeDescriptions.${cheatcode.descriptionKey}`)}
                  </div>
                </div>
                <div className="text-xs px-2 py-0.5 rounded-[12px] bg-[var(--color-gray-0)] text-muted-foreground shrink-0">
                  {categoryLabels[cheatcode.category] ?? cheatcode.category}
                </div>
              </div>
            </Button>
          ))}
        </div>
      </div>

      {/* Selected Cheatcode Details */}
      {selectedCheatcode && (
        <div className="space-y-4 p-4 rounded-[12px] border border-blue-500/30 bg-blue-500/5">
          <div>
            <div className="text-sm font-medium text-blue-400 mb-2">{t("syntax")}</div>
            <div className="p-3 rounded-[12px] bg-[var(--color-gray-0)] border border-border font-mono text-sm">
              {selectedCheatcode.syntax}
            </div>
          </div>

          {/* Parameters */}
          {selectedCheatcode.params.length > 0 && (
            <div className="space-y-3">
              <div className="text-sm font-medium text-blue-400">{t("parameters")}</div>
              {selectedCheatcode.params.map((param) => (
                <div key={param.name}>
                  <Input
                    label={`${param.name} (${param.type})`}
                    value={paramValues[param.name] || ""}
                    onChange={(e) => handleParamChange(param.name, e.target.value)}
                    placeholder={param.placeholder}
                    className="font-mono text-sm"
                  />
                  <div className="text-xs text-muted-foreground mt-1 ml-1">
                    {t(`paramDescriptions.${param.descriptionKey}`)}
                  </div>
                </div>
              ))}
            </div>
          )}

          {/* Generate Button */}
          <Button onClick={generateCode} className="w-full" variant="primary">
            {t("generateCode")}
          </Button>

          {error && (
            <div
              role="alert"
              className="p-3 rounded-[12px] border bg-[var(--color-red-50)] border-red-500/30 text-sm text-[var(--color-red-500)]"
            >
              {error}
            </div>
          )}

          {/* Generated Code */}
          {generatedCode && (
            <div>
              <div className="flex items-center justify-between mb-2">
                <div className="text-sm font-medium text-[var(--color-green-500)]">{t("generatedCode")}</div>
                <button
                  type="button"
                  onClick={() => handleCopy(generatedCode)}
                  className="w-8 h-8 rounded-full bg-[var(--color-gray-0)] border border-[var(--color-gray-200)] hover:bg-[var(--color-gray-50)] flex items-center justify-center transition-colors cursor-pointer"
                  title={copied ? t("copied") : t("copyToClipboard")}
                >
                  {copied ? (
                    <MdCheck style={{ width: 16, height: 16, color: 'var(--color-green-500)' }} />
                  ) : (
                    <MdContentCopy style={{ width: 16, height: 16 }} />
                  )}
                </button>
              </div>
              <div className="p-3 rounded-[12px] bg-[var(--color-gray-0)] border border-green-500/30 font-mono text-sm text-[var(--color-green-500)]">
                {generatedCode}
              </div>
            </div>
          )}

          {/* Example Usage */}
          <div>
            <div className="flex items-center justify-between mb-2">
              <div className="text-sm font-medium text-blue-400">{t("exampleUsage")}</div>
              <button
                type="button"
                onClick={() => handleCopy(selectedCheatcode.example)}
                className="w-8 h-8 rounded-full bg-[var(--color-gray-0)] border border-[var(--color-gray-200)] hover:bg-[var(--color-gray-50)] flex items-center justify-center transition-colors cursor-pointer"
                title={t("copyToClipboard")}
              >
                <MdContentCopy style={{ width: 16, height: 16 }} />
              </button>
            </div>
            <div className="p-3 rounded-[12px] bg-[var(--color-gray-0)] border border-border">
              <pre className="font-mono text-xs text-muted-foreground whitespace-pre-wrap">
                {selectedCheatcode.example}
              </pre>
            </div>
          </div>
        </div>
      )}

      {/* Reset Button */}
      {(selectedCheatcode || searchQuery || selectedCategory !== "All") && (
        <Button onClick={handleReset} className="w-full">
          {t("resetAll")}
        </Button>
      )}

      {/* Info Box */}
      <div className="p-4 rounded-[12px] border border-blue-500/30 bg-blue-500/5">
        <div className="text-sm text-blue-400">
          <strong>{t("infoBoxTitle")}</strong> {t("infoBoxText")}{" "}
          <code className="px-1 py-0.5 rounded-[12px] bg-[var(--color-gray-0)]">vm.</code>
        </div>
      </div>
    </div>
  );
}

export const foundryCheatcodeGeneratorConfig: ToolConfig = {
  id: "foundry-cheatcode-generator",
  name: "Foundry Cheatcode Generator",
  description: "Generate and explore Foundry testing cheatcodes with examples",
  category: "web3",
  component: FoundryCheatcodeGeneratorTool,
  sections: [
    {
      title: "What are Foundry Cheatcodes?",
      content:
        "Cheatcodes are special functions in Foundry that allow you to manipulate the EVM state during tests. They enable time travel, account impersonation, balance manipulation, and more.",
    },
    {
      title: "How does it work?",
      content: (
        <>
          <h4 className="text-base font-semibold mb-2">Common Use Cases</h4>
          <p className="text-sm">
            Pranking: Impersonate any address with vm.prank() or vm.startPrank(). Balance: Set ETH balances with vm.deal(). Time: Control block.timestamp with vm.warp(). Mocking: Mock external calls with vm.mockCall().
          </p>
        </>
      ),
    },
  ],
  examples: [
    {
      title: "Impersonate USDC Transfer (Mainnet)",
      content: `address usdc = 0xA0b86991c6218b36c1d19D4a2e9Eb0cE3606eB48;
// Binance wallet
vm.prank(0xF977814e90dA44bFA03b6295A0616a897441aceC);
IERC20(usdc).transfer(recipient, 1000e6);`,
      type: "code",
    },
    {
      title: "Uniswap Liquidity Testing",
      content: `// Simulate 30 days passing
vm.warp(block.timestamp + 30 days);
// Give ETH to alice
vm.deal(alice, 100 ether);
router.swapExactETHForTokens{value: 1 ether}(
  0,
  path,
  address(this),
  block.timestamp
);`,
      type: "code",
    },
    {
      title: "Aave Flashloan Mock Test",
      content: `address aave = 0x7d2768dE32b0b80b7a3454c06BdAc94A69DDc7A9;
vm.mockCall(
  aave,
  abi.encodeWithSelector(ILendingPool.flashLoan.selector),
  abi.encode(true)
);
vm.expectCall(
  aave,
  abi.encodeWithSelector(ILendingPool.flashLoan.selector)
);
lendingPool.flashLoan(token, amount, data);`,
      type: "code",
    },
  ],
  codeSnippet: `// No external packages needed - Foundry built-in cheatcodes
// Use in Foundry tests (.t.sol files)

// SPDX-License-Identifier: MIT
pragma solidity ^0.8.0;

import "forge-std/Test.sol";

contract CheatcodeExamples is Test {
    // Pranking: Impersonate addresses
    function testPrank() public {
        address alice = address(0x1);
        vm.prank(alice);
        // Next call will be from alice
        someContract.doSomething();
    }

    function testStartPrank() public {
        address alice = address(0x1);
        vm.startPrank(alice);
        // All calls are from alice until stopPrank
        someContract.call1();
        someContract.call2();
        vm.stopPrank();
    }

    // Balance: Set ETH balance
    function testDeal() public {
        address alice = address(0x1);
        vm.deal(alice, 100 ether);
        assertEq(alice.balance, 100 ether);
    }

    // Time: Manipulate block.timestamp
    function testWarp() public {
        uint256 futureTime = block.timestamp + 30 days;
        vm.warp(futureTime);
        assertEq(block.timestamp, futureTime);
    }

    // Block: Manipulate block.number
    function testRoll() public {
        vm.roll(1000000);
        assertEq(block.number, 1000000);
    }

    // Mock: Mock external calls
    function testMockCall() public {
        address token = address(0x123);
        vm.mockCall(
            token,
            abi.encodeWithSelector(IERC20.balanceOf.selector, address(this)),
            abi.encode(1000e18)
        );

        uint256 balance = IERC20(token).balanceOf(address(this));
        assertEq(balance, 1000e18);
    }

    // Expect: Verify calls are made
    function testExpectCall() public {
        vm.expectCall(
            address(token),
            abi.encodeWithSelector(IERC20.transfer.selector, recipient, 100)
        );
        token.transfer(recipient, 100);
    }

    // Combined: hoax (prank + deal), a forge-std helper without the vm. prefix
    function testHoax() public {
        address alice = address(0x1);
        hoax(alice, 10 ether);
        // Next call is from alice with 10 ETH balance
        payable(bob).transfer(5 ether);
    }
}`,
  references: [
    {
      title: "Foundry Cheatcodes Reference",
      url: "https://book.getfoundry.sh/cheatcodes/",
    },
    {
      title: "Foundry Testing Guide",
      url: "https://book.getfoundry.sh/forge/writing-tests",
    },
  ],
};
