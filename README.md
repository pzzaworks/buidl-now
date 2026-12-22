<p align="center">
  <img src="public/buidlnow.svg" alt="Buidl Now!" width="80" />
</p>

<h1 align="center">Buidl Now!</h1>

<p align="center">
  Free developer and Web3 tools that run in your browser. 109 tools, 35 of them for Ethereum, no signup.
</p>

<p align="center">
  <a href="https://buidl.pzza.works"><img src="https://img.shields.io/badge/site-buidl.pzza.works-black" alt="Website: buidl.pzza.works" /></a>
  <a href="https://github.com/pzzaworks/buidl-now/releases/latest"><img src="https://img.shields.io/github/v/release/pzzaworks/buidl-now" alt="Latest release" /></a>
  <a href="LICENSE"><img src="https://img.shields.io/badge/License-MIT-yellow.svg" alt="License: MIT" /></a>
  <a href="https://github.com/pzzaworks/buidl-now/discussions"><img src="https://img.shields.io/github/discussions/pzzaworks/buidl-now" alt="GitHub Discussions" /></a>
</p>

<p align="center">
  <strong><a href="https://buidl.pzza.works">Open buidl.pzza.works</a></strong>
</p>

[![Buidl Now! demo](.github/demo.gif)](https://youtu.be/qeRswYV_3mM)

[Watch the full 44-second demo on YouTube](https://youtu.be/qeRswYV_3mM)

## What it is

Buidl Now! is a Next.js site that collects everyday developer utilities (converters, encoders, formatters, generators, text and network helpers) and a set of Ethereum tools (ABI encoding, selectors, signatures, storage slots, proxies, traces and more) in one place.

- **109 tools in 7 categories**, each on its own page at `buidl.pzza.works/tools/<id>`.
- **Runs in the browser.** Inputs are processed client-side; see [Privacy](#privacy) for the few tools that make network requests.
- **13 languages:** English, Spanish, Portuguese (Brazil), French, German, Italian, Japanese, Korean, Chinese (Simplified), Chinese (Traditional), Vietnamese, Slovak and Turkish.
- **A written guide and FAQ for every tool** in every language, shown below the tool on its page.
- **No account, no signup.**

<p align="center">
  <img src=".github/screenshots/home.jpg" alt="Buidl Now! home page" width="800" />
</p>

## Privacy

Every tool runs in your browser. The [ENS Name Resolver](https://buidl.pzza.works/tools/ens-resolver) resolves names through a Buidl Now! server route (`/api/ens`) unless you set your own RPC. The [Proxy Implementation Checker](https://buidl.pzza.works/tools/proxy-implementation-checker), [Revert Reason Decoder](https://buidl.pzza.works/tools/revert-reason-decoder) (transaction mode), [Transaction Trace Visualizer](https://buidl.pzza.works/tools/trace-visualizer), [Bytecode Differ](https://buidl.pzza.works/tools/bytecode-differ) (address mode) and [Access Control Visualizer](https://buidl.pzza.works/tools/access-control-visualizer) (address mode) send read-only JSON-RPC requests from your browser to the RPC URL set in the tool, and the [NFT Metadata Validator](https://buidl.pzza.works/tools/nft-metadata-validator) (URI mode) fetches the metadata URL you give it. The site also loads an analytics script.

## Tools

109 tools, grouped the same way as the site (source of truth: `src/lib/tools-list.ts`). Each name links to the tool's page.

### Web3 (35)

| Tool | What it does |
| --- | --- |
| [Function Selector](https://buidl.pzza.works/tools/function-selector) | Calculate Solidity function selectors |
| [Keccak-256 Hash](https://buidl.pzza.works/tools/keccak-hash) | Calculate Keccak-256 hash |
| [ETH Unit Converter](https://buidl.pzza.works/tools/eth-unit-converter) | Convert between Wei, Gwei, and ETH |
| [ABI Encoder/Decoder](https://buidl.pzza.works/tools/abi-encoder) | Encode and decode Ethereum ABI data |
| [Address Checksum](https://buidl.pzza.works/tools/address-checksum) | Convert Ethereum addresses to checksum format |
| [Event Topic Calculator](https://buidl.pzza.works/tools/event-topic) | Calculate event signature hashes for Solidity events |
| [Signature Verifier](https://buidl.pzza.works/tools/signature-verifier) | Verify Ethereum signatures (ECDSA) |
| [ENS Name Resolver](https://buidl.pzza.works/tools/ens-resolver) | Resolve ENS names to Ethereum addresses |
| [Transaction Decoder](https://buidl.pzza.works/tools/transaction-decoder) | Decode raw Ethereum transaction data |
| [Private Key to Address](https://buidl.pzza.works/tools/private-key-to-address) | Convert private key to Ethereum address |
| [Mnemonic Generator/Validator](https://buidl.pzza.works/tools/mnemonic-generator) | Generate and validate BIP39 mnemonic phrases |
| [Gas Price Estimator](https://buidl.pzza.works/tools/gas-estimator) | Estimate Ethereum transaction costs in ETH and USD |
| [Token Decimals Converter](https://buidl.pzza.works/tools/token-decimals-converter) | Convert between human-readable amounts and raw token amounts |
| [Smart Contract Method ID Finder](https://buidl.pzza.works/tools/method-id-finder) | Look up smart contract method signatures by their 4-byte method ID |
| [Contract Storage Slot Calculator](https://buidl.pzza.works/tools/contract-storage-slot) | Calculate storage slots for mappings and arrays in Solidity smart contracts |
| [EIP-712 Message Hasher](https://buidl.pzza.works/tools/eip712-hasher) | Calculate EIP-712 hashes for typed structured data signing |
| [ECDSA Signature Parser](https://buidl.pzza.works/tools/ecdsa-signature) | Parse ECDSA signatures into r, s, v components |
| [Uniswap Price Calculator](https://buidl.pzza.works/tools/uniswap-price-calculator) | Calculate token prices, slippage, and impermanent loss for Uniswap pools |
| [Token Launch Calculator](https://buidl.pzza.works/tools/token-launch-calculator) | Calculate tokenomics for liquidity pool creation and token launches |
| [Timelock Transaction Builder](https://buidl.pzza.works/tools/timelock-transaction-builder) | Build timelock governance transactions with calldata and ETA |
| [Multi-Chain Address Deriver](https://buidl.pzza.works/tools/multi-chain-address-deriver) | Derive addresses from private keys or mnemonics across multiple EVM chains |
| [Safe Batch Transaction Builder](https://buidl.pzza.works/tools/safe-batch-builder) | Build batch transactions for Gnosis Safe multi-sig wallets |
| [Proxy Implementation Checker](https://buidl.pzza.works/tools/proxy-implementation-checker) | Check proxy contract implementations and admin addresses |
| [CREATE2 Address Predictor](https://buidl.pzza.works/tools/create2-address-predictor) | Predict contract addresses using CREATE2 and find vanity addresses |
| [Contract Size Calculator](https://buidl.pzza.works/tools/contract-size-calculator) | Calculate contract bytecode size and check against 24KB limit |
| [Foundry Cheatcode Generator](https://buidl.pzza.works/tools/foundry-cheatcode-generator) | Generate Foundry test cheatcodes (vm.prank, vm.deal, vm.warp, etc.) |
| [Block Number ⇔ Timestamp](https://buidl.pzza.works/tools/block-timestamp-converter) | Convert between block numbers and timestamps for different chains |
| [Revert Reason Decoder](https://buidl.pzza.works/tools/revert-reason-decoder) | Decode revert reasons from failed transactions |
| [Transaction Trace Visualizer](https://buidl.pzza.works/tools/trace-visualizer) | Visualize transaction execution traces with call hierarchy |
| [ERC20 Permit Generator](https://buidl.pzza.works/tools/erc20-permit-generator) | Build EIP-2612 permit typed data and its EIP-712 digest for gasless approvals |
| [NFT Metadata Validator](https://buidl.pzza.works/tools/nft-metadata-validator) | Validate NFT metadata against OpenSea and ERC standards |
| [Token URI Generator](https://buidl.pzza.works/tools/token-uri-generator) | Generate token URIs for IPFS, Arweave, and data URIs |
| [Bytecode Differ](https://buidl.pzza.works/tools/bytecode-differ) | Compare contract bytecodes to verify implementations |
| [Access Control Visualizer](https://buidl.pzza.works/tools/access-control-visualizer) | Visualize contract access control patterns and roles |
| [Delegatecall Storage Analyzer](https://buidl.pzza.works/tools/delegatecall-analyzer) | Analyze storage layout compatibility for delegatecall and proxies |

### Converters (14)

| Tool | What it does |
| --- | --- |
| [Color Converter](https://buidl.pzza.works/tools/color-converter) | Convert colors between HEX, RGB, HSL, and HSV formats |
| [Image Color Picker](https://buidl.pzza.works/tools/image-color-picker) | Pick colors from images and extract dominant color palettes |
| [Epoch Timestamp Converter](https://buidl.pzza.works/tools/epoch-converter) | Convert between Unix timestamps and human-readable dates |
| [JSON to Table/CSV](https://buidl.pzza.works/tools/json-to-table) | Convert JSON arrays to tables or CSV format |
| [JSON to YAML](https://buidl.pzza.works/tools/json-yaml) | Convert between JSON and YAML formats |
| [XML to JSON](https://buidl.pzza.works/tools/xml-json) | Convert between XML and JSON formats |
| [CSV to JSON](https://buidl.pzza.works/tools/csv-json) | Convert between CSV and JSON formats |
| [JSON to TOON](https://buidl.pzza.works/tools/json-toon) | Convert between JSON and TOON (Token-Oriented Object Notation) for efficient LLM communication |
| [Number Base Converter](https://buidl.pzza.works/tools/number-base) | Convert numbers between different bases |
| [Image to Base64](https://buidl.pzza.works/tools/image-base64) | Convert images to Base64 data URLs for embedding in HTML/CSS |
| [Markdown to HTML](https://buidl.pzza.works/tools/markdown-html) | Convert between Markdown and HTML formats |
| [TOML to JSON](https://buidl.pzza.works/tools/toml-json) | Convert between TOML and JSON formats |
| [Cron Expression Parser](https://buidl.pzza.works/tools/cron-parser) | Parse cron expressions and show next execution times |
| [Protobuf to JSON](https://buidl.pzza.works/tools/protobuf-json) | Convert Protobuf schema definitions to JSON Schema |

### Text (15)

| Tool | What it does |
| --- | --- |
| [Case Converter](https://buidl.pzza.works/tools/case-converter) | Convert text between different case formats (camelCase, snake_case, kebab-case, etc.) |
| [Escape / Unescape](https://buidl.pzza.works/tools/escape-unescape) | Escape or unescape special characters in text |
| [Line Sorter](https://buidl.pzza.works/tools/line-sorter) | Sort lines of text alphabetically with options for case sensitivity, duplicate removal, and empty line handling |
| [List Comparer](https://buidl.pzza.works/tools/list-comparer) | Compare two lists and find differences |
| [Lorem Ipsum Generator](https://buidl.pzza.works/tools/lorem-ipsum) | Generate Lorem Ipsum placeholder text |
| [Text Comparer](https://buidl.pzza.works/tools/text-comparer) | Compare two texts and highlight differences |
| [Text Analyzer](https://buidl.pzza.works/tools/text-analyzer) | Comprehensive text analysis with word count, character count, reading time, and advanced statistics |
| [Regular Expression Tester](https://buidl.pzza.works/tools/regex-tester) | Test and debug regular expressions with live matching |
| [Reverse String](https://buidl.pzza.works/tools/reverse-string) | Reverse text character by character |
| [Remove Duplicates](https://buidl.pzza.works/tools/remove-duplicates) | Remove duplicate lines from text while preserving the first occurrence |
| [Whitespace Remover](https://buidl.pzza.works/tools/whitespace-remover) | Remove or normalize whitespace in text with multiple options |
| [Slug Generator](https://buidl.pzza.works/tools/slug-generator) | Generate URL-friendly slugs from text |
| [String Truncator](https://buidl.pzza.works/tools/string-truncator) | Truncate strings with various options for ellipsis position and word boundaries |
| [Word Frequency Counter](https://buidl.pzza.works/tools/word-frequency) | Count word frequencies in text with filtering options |
| [Text to ASCII Art](https://buidl.pzza.works/tools/ascii-art) | Convert text to ASCII art with multiple font styles |

### Encoders / Decoders (10)

| Tool | What it does |
| --- | --- |
| [Base64 Text](https://buidl.pzza.works/tools/base64-text) | Encode and decode Base64 text |
| [Binary Encoder/Decoder](https://buidl.pzza.works/tools/binary-text) | Encode text to binary or decode binary back to text |
| [HTML Encoder/Decoder](https://buidl.pzza.works/tools/html-encoder) | Encode and decode HTML entities |
| [ROT13 Cipher](https://buidl.pzza.works/tools/rot13) | Encode and decode text using the ROT13 Caesar cipher |
| [URL Encoder/Decoder](https://buidl.pzza.works/tools/url-encoder) | Encode and decode URL components |
| [Hex Encoder/Decoder](https://buidl.pzza.works/tools/hex-text) | Convert text to hexadecimal and vice versa |
| [JWT Decoder](https://buidl.pzza.works/tools/jwt-decoder) | Decode and inspect JSON Web Tokens (JWT) to view header, payload, and signature |
| [Punycode Encoder/Decoder](https://buidl.pzza.works/tools/punycode) | Encode and decode Punycode for internationalized domain names |
| [Unicode Escape Encoder](https://buidl.pzza.works/tools/unicode-escape) | Convert text to and from Unicode escape sequences |
| [Morse Code Translator](https://buidl.pzza.works/tools/morse-code) | Translate text to and from Morse code with audio playback |

### Formatters (10)

| Tool | What it does |
| --- | --- |
| [CSS Formatter/Minifier](https://buidl.pzza.works/tools/css-formatter) | Format or minify CSS stylesheets |
| [SQL Formatter](https://buidl.pzza.works/tools/sql-formatter) | Format and beautify SQL queries with proper indentation |
| [XML Formatter](https://buidl.pzza.works/tools/xml-formatter) | Format XML with 2-space indentation and check that it is well-formed |
| [SVG Viewer](https://buidl.pzza.works/tools/svg-viewer) | View and preview SVG code with syntax highlighting |
| [YAML Validator](https://buidl.pzza.works/tools/yaml-validator) | Validate YAML syntax and view parsed result as JSON |
| [JSON Formatter](https://buidl.pzza.works/tools/json-formatter) | Format, minify, and validate JSON data |
| [JavaScript/TypeScript Formatter](https://buidl.pzza.works/tools/js-formatter) | Format and beautify JavaScript and TypeScript code |
| [HTML Formatter](https://buidl.pzza.works/tools/html-formatter) | Format and beautify HTML code with proper indentation |
| [GraphQL Formatter](https://buidl.pzza.works/tools/graphql-formatter) | Format and beautify GraphQL queries and schemas |
| [Markdown Preview](https://buidl.pzza.works/tools/markdown-preview) | Live preview of Markdown content with GitHub Flavored Markdown support |

### Generators (16)

| Tool | What it does |
| --- | --- |
| [Color Palette Generator](https://buidl.pzza.works/tools/color-palette-generator) | Generate beautiful color palettes with various schemes |
| [Hash / Checksum](https://buidl.pzza.works/tools/hash-generator) | Generate various hash checksums |
| [Nanoid Generator](https://buidl.pzza.works/tools/nanoid-generator) | Generate compact, URL-safe unique IDs |
| [Password Generator](https://buidl.pzza.works/tools/password-generator) | Generate secure random passwords |
| [QR Code Generator](https://buidl.pzza.works/tools/qr-code-generator) | Generate QR codes from text or URLs |
| [Random String Generator](https://buidl.pzza.works/tools/random-string-generator) | Generate random strings with various character types |
| [UUID Generator](https://buidl.pzza.works/tools/uuid-generator) | Generate UUIDs (v4) |
| [Gradient Generator](https://buidl.pzza.works/tools/gradient-generator) | Create beautiful CSS gradients with multiple color stops |
| [Cron Expression Generator](https://buidl.pzza.works/tools/cron-generator) | Visual cron expression builder with presets and human-readable descriptions |
| [.gitignore Generator](https://buidl.pzza.works/tools/gitignore-generator) | Generate .gitignore files for various languages and frameworks |
| [README Generator](https://buidl.pzza.works/tools/readme-generator) | Generate README.md templates with customizable sections |
| [License Generator](https://buidl.pzza.works/tools/license-generator) | Generate common open source license files |
| [Regex Generator](https://buidl.pzza.works/tools/regex-generator) | Generate regular expressions from common patterns with explanations |
| [Box Shadow Generator](https://buidl.pzza.works/tools/box-shadow-generator) | Visual CSS box-shadow generator with multiple shadows support |
| [Border Radius Generator](https://buidl.pzza.works/tools/border-radius-generator) | Visual CSS border-radius generator with individual corner control |
| [Favicon Generator](https://buidl.pzza.works/tools/favicon-generator) | Generate simple text or emoji favicons with customizable colors |

### Utilities (9)

| Tool | What it does |
| --- | --- |
| [JSON Path Finder](https://buidl.pzza.works/tools/json-path) | Find and extract values from JSON using JSONPath expressions |
| [Diff Viewer](https://buidl.pzza.works/tools/diff-viewer) | Compare two texts line by line with line numbers, or word by word |
| [Chmod Calculator](https://buidl.pzza.works/tools/chmod-calculator) | Convert between numeric and symbolic Unix file permissions |
| [HTTP Status Code Reference](https://buidl.pzza.works/tools/http-status) | Searchable reference for HTTP status codes with descriptions |
| [ASCII Table Reference](https://buidl.pzza.works/tools/ascii-table) | Searchable ASCII character table with decimal, hex, and binary values |
| [IP Address Calculator](https://buidl.pzza.works/tools/ip-calculator) | Calculate subnet information from IP/CIDR notation |
| [CIDR Calculator](https://buidl.pzza.works/tools/cidr-calculator) | Convert between CIDR notation and IP ranges, split subnets |
| [User Agent Parser](https://buidl.pzza.works/tools/user-agent-parser) | Parse User-Agent strings to extract browser, OS, and device information |
| [Crontab Guru](https://buidl.pzza.works/tools/crontab-guru) | Explain cron expressions in human-readable form with next execution times |

## Getting started

Requirements: Node.js 20.9 or newer (the Docker image uses Node 22) and npm.

```bash
git clone https://github.com/pzzaworks/buidl-now.git
cd buidl-now
npm ci
npm run dev
```

Open [http://localhost:3100](http://localhost:3100). No environment variables are needed for local development.

## Scripts

| Command | What it does |
| --- | --- |
| `npm run dev` | Start the development server on port 3100 |
| `npm run build` | Production build (runs `prebuild` first, which regenerates `src/guides/registry.ts` and the sitemap last-modified manifest) |
| `npm start` | Serve the production build |
| `npm run lint` | Run ESLint |
| `npm run type-check` | Run the TypeScript compiler without emitting |
| `npm test` | Run Vitest in watch mode |
| `npm run test:run` | Run the test suite once |
| `npm run test:coverage` | Run the test suite with coverage |

## Self-hosting

The Next.js build uses `output: "standalone"`, and the repository ships a multi-stage `Dockerfile` that serves it on port 3000:

```bash
docker build -t buidl-now .
docker run --rm -p 3000:3000 buidl-now
```

Without Docker, run `npm run build` and then `npm start`.

Production builds load the analytics script through the same-origin route `/api/rybbit`, which forwards to the host set by `RYBBIT_ORIGIN_HOST`, `RYBBIT_PROXY_HOST` and `RYBBIT_PROXY_PORT`. The script is not loaded in development.

## Tech stack

- [Next.js](https://nextjs.org) 16 (App Router) and React 19
- TypeScript 5
- Tailwind CSS 4
- [next-intl](https://next-intl.dev) for localized routes and messages
- [viem](https://viem.sh) 2 and [wagmi](https://wagmi.sh) 2 for the Ethereum tools
- [Vitest](https://vitest.dev) 3 and Testing Library for tests

## Project structure

```
src/
├── app/
│   ├── [locale]/            # Localized pages: home, tools/[id], 404
│   ├── api/                 # ens, rybbit (analytics proxy), tool-messages
│   ├── llms.txt/            # /llms.txt route
│   └── sitemaps/, sitemap.xml/, robots.ts, manifest.ts
├── components/              # Layout, header, footer, tool guide, UI primitives
├── guides/<locale>/<id>.tsx # Long-form guide and FAQ for each tool, per locale
├── i18n/                    # Locale registry, routing and message catalogs
├── lib/                     # Tool list, tool loaders, SEO, shared logic and tests
├── tools/<id>.tsx           # Tool implementations (component + config) and tests
├── types/                   # Shared TypeScript types
└── proxy.ts                 # Locale routing and unknown-tool handling
```

## Adding a tool

1. Create `src/tools/<id>.tsx` with the tool component and an exported `ToolConfig` (see any existing tool, for example `src/tools/reverse-string.tsx`).
2. Add the tool to `src/lib/tools-list.ts` (name, description, category, path, icon), to `src/lib/tool-ids.ts` and to the loaders in `src/lib/tool-loaders.ts`. Tests check that these three stay in sync.
3. Add the tool's `toolMeta.<id>` and `toolUI.<id>` strings to every catalog in `src/i18n/messages/`. `node scripts/add-messages.mjs <file.json>` merges a `{ "<locale>": { "<dotted.key>": "..." } }` file into all catalogs and fails if any locale is missing a key.
4. Optionally add search keywords in `src/lib/tool-seo.ts` and a guide at `src/guides/<locale>/<id>.tsx`; the guide registry is regenerated on every build.
5. Add tests under `src/tools/__tests__/` or `src/lib/__tests__/`, then run `npm run lint`, `npm run type-check` and `npm run test:run`.

## Community

Questions, ideas and tool requests are welcome in [GitHub Discussions](https://github.com/pzzaworks/buidl-now/discussions). Bug reports go to [Issues](https://github.com/pzzaworks/buidl-now/issues). Report security vulnerabilities privately through [GitHub's vulnerability reporting](https://github.com/pzzaworks/buidl-now/security/advisories/new), never in public issues.

## Contributing

Contributions are welcome. Read the [contributing guide](https://github.com/pzzaworks/.github/blob/main/CONTRIBUTING.md), then fork the repository, create a branch, make your change with tests where it makes sense, check that lint, type-check and tests pass, and open a pull request. For a new tool or a larger change, starting a discussion first helps agree on the scope.

## License

[MIT](LICENSE)
