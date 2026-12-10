import type { ToolConfig } from "@/types/tool";

// One lazy loader per tool, keyed by tool id. Each tool module (its component,
// its dependencies and its config) becomes its own chunk, so a page ships only
// the tool it shows instead of all of them. Server metadata reads the SEO
// copy of the tools from `src/lib/tool-seo.ts`, not from these modules.
const toolLoaders: Record<string, () => Promise<ToolConfig>> = {
  "function-selector": () => import("@/tools/function-selector").then((module) => module.functionSelectorConfig),
  "base64-text": () => import("@/tools/base64-text").then((module) => module.base64TextConfig),
  "hash-generator": () => import("@/tools/hash-generator").then((module) => module.hashGeneratorConfig),
  "keccak-hash": () => import("@/tools/keccak-hash").then((module) => module.keccakHashConfig),
  "epoch-converter": () => import("@/tools/epoch-converter").then((module) => module.epochConverterConfig),
  "eth-unit-converter": () => import("@/tools/eth-unit-converter").then((module) => module.ethUnitConverterConfig),
  "address-checksum": () => import("@/tools/address-checksum").then((module) => module.addressChecksumConfig),
  "event-topic": () => import("@/tools/event-topic").then((module) => module.eventTopicConfig),
  "signature-verifier": () => import("@/tools/signature-verifier").then((module) => module.signatureVerifierConfig),
  "url-encoder": () => import("@/tools/url-encoder").then((module) => module.urlEncoderConfig),
  "html-encoder": () => import("@/tools/html-encoder").then((module) => module.htmlEncoderConfig),
  "uuid-generator": () => import("@/tools/uuid-generator").then((module) => module.uuidGeneratorConfig),
  "password-generator": () => import("@/tools/password-generator").then((module) => module.passwordGeneratorConfig),
  "lorem-ipsum": () => import("@/tools/lorem-ipsum").then((module) => module.loremIpsumConfig),
  "regex-tester": () => import("@/tools/regex-tester").then((module) => module.regexTesterConfig),
  "json-formatter": () => import("@/tools/json-formatter").then((module) => module.jsonFormatterConfig),
  "number-base": () => import("@/tools/number-base").then((module) => module.numberBaseConfig),
  "json-yaml": () => import("@/tools/json-yaml").then((module) => module.jsonYamlConfig),
  "json-to-table": () => import("@/tools/json-to-table").then((module) => module.jsonToTableConfig),
  "escape-unescape": () => import("@/tools/escape-unescape").then((module) => module.escapeUnescapeConfig),
  "list-comparer": () => import("@/tools/list-comparer").then((module) => module.listComparerConfig),
  "text-comparer": () => import("@/tools/text-comparer").then((module) => module.textComparerConfig),
  "abi-encoder": () => import("@/tools/abi-encoder").then((module) => module.abiEncoderConfig),
  "binary-text": () => import("@/tools/binary-text").then((module) => module.binaryTextConfig),
  "rot13": () => import("@/tools/rot13").then((module) => module.rot13Config),
  "sql-formatter": () => import("@/tools/sql-formatter").then((module) => module.sqlFormatterConfig),
  "xml-formatter": () => import("@/tools/xml-formatter").then((module) => module.xmlFormatterConfig),
  "css-formatter": () => import("@/tools/css-formatter").then((module) => module.cssFormatterConfig),
  "qr-code-generator": () => import("@/tools/qr-code-generator").then((module) => module.qrCodeGeneratorConfig),
  "nanoid-generator": () => import("@/tools/nanoid-generator").then((module) => module.nanoidGeneratorConfig),
  "random-string-generator": () => import("@/tools/random-string-generator").then((module) => module.randomStringGeneratorConfig),
  "color-palette-generator": () => import("@/tools/color-palette-generator").then((module) => module.colorPaletteGeneratorConfig),
  "color-converter": () => import("@/tools/color-converter").then((module) => module.colorConverterConfig),
  "ens-resolver": () => import("@/tools/ens-resolver").then((module) => module.ensResolverConfig),
  "transaction-decoder": () => import("@/tools/transaction-decoder").then((module) => module.transactionDecoderConfig),
  "private-key-to-address": () => import("@/tools/private-key-to-address").then((module) => module.privateKeyToAddressConfig),
  "mnemonic-generator": () => import("@/tools/mnemonic-generator").then((module) => module.mnemonicGeneratorConfig),
  "gas-estimator": () => import("@/tools/gas-estimator").then((module) => module.gasEstimatorConfig),
  "token-decimals-converter": () => import("@/tools/token-decimals-converter").then((module) => module.tokenDecimalsConverterConfig),
  "method-id-finder": () => import("@/tools/method-id-finder").then((module) => module.methodIdFinderConfig),
  "case-converter": () => import("@/tools/case-converter").then((module) => module.caseConverterConfig),
  "reverse-string": () => import("@/tools/reverse-string").then((module) => module.reverseStringConfig),
  "remove-duplicates": () => import("@/tools/remove-duplicates").then((module) => module.removeDuplicatesConfig),
  "whitespace-remover": () => import("@/tools/whitespace-remover").then((module) => module.whitespaceRemoverConfig),
  "jwt-decoder": () => import("@/tools/jwt-decoder").then((module) => module.jwtDecoderConfig),
  "hex-text": () => import("@/tools/hex-text").then((module) => module.hexTextConfig),
  "xml-json": () => import("@/tools/xml-json").then((module) => module.xmlJsonConfig),
  "csv-json": () => import("@/tools/csv-json").then((module) => module.csvJsonConfig),
  "yaml-validator": () => import("@/tools/yaml-validator").then((module) => module.yamlValidatorConfig),
  "image-base64": () => import("@/tools/image-base64").then((module) => module.imageBase64Config),
  "svg-viewer": () => import("@/tools/svg-viewer").then((module) => module.svgViewerConfig),
  "gradient-generator": () => import("@/tools/gradient-generator").then((module) => module.gradientGeneratorConfig),
  "image-color-picker": () => import("@/tools/image-color-picker").then((module) => module.imageColorPickerConfig),
  "contract-storage-slot": () => import("@/tools/contract-storage-slot").then((module) => module.contractStorageSlotConfig),
  "eip712-hasher": () => import("@/tools/eip712-hasher").then((module) => module.eip712HasherConfig),
  "ecdsa-signature": () => import("@/tools/ecdsa-signature").then((module) => module.ecdsaSignatureConfig),
  "line-sorter": () => import("@/tools/line-sorter").then((module) => module.lineSorterConfig),
  "text-analyzer": () => import("@/tools/text-analyzer").then((module) => module.textAnalyzerConfig),
  "uniswap-price-calculator": () => import("@/tools/uniswap-price-calculator").then((module) => module.uniswapPriceCalculatorConfig),
  "token-launch-calculator": () => import("@/tools/token-launch-calculator").then((module) => module.tokenLaunchCalculatorConfig),
  "timelock-transaction-builder": () => import("@/tools/timelock-transaction-builder").then((module) => module.timelockTransactionBuilderConfig),
  "multi-chain-address-deriver": () => import("@/tools/multi-chain-address-deriver").then((module) => module.multiChainAddressDeriverConfig),
  "safe-batch-builder": () => import("@/tools/safe-batch-builder").then((module) => module.safeBatchBuilderConfig),
  "proxy-implementation-checker": () => import("@/tools/proxy-implementation-checker").then((module) => module.proxyImplementationCheckerConfig),
  "create2-address-predictor": () => import("@/tools/create2-address-predictor").then((module) => module.create2AddressPredictorConfig),
  "contract-size-calculator": () => import("@/tools/contract-size-calculator").then((module) => module.contractSizeCalculatorConfig),
  "foundry-cheatcode-generator": () => import("@/tools/foundry-cheatcode-generator").then((module) => module.foundryCheatcodeGeneratorConfig),
  "block-timestamp-converter": () => import("@/tools/block-timestamp-converter").then((module) => module.blockTimestampConverterConfig),
  "revert-reason-decoder": () => import("@/tools/revert-reason-decoder").then((module) => module.revertReasonDecoderConfig),
  "trace-visualizer": () => import("@/tools/trace-visualizer").then((module) => module.traceVisualizerConfig),
  "erc20-permit-generator": () => import("@/tools/erc20-permit-generator").then((module) => module.erc20PermitGeneratorConfig),
  "nft-metadata-validator": () => import("@/tools/nft-metadata-validator").then((module) => module.nftMetadataValidatorConfig),
  "token-uri-generator": () => import("@/tools/token-uri-generator").then((module) => module.tokenUriGeneratorConfig),
  "bytecode-differ": () => import("@/tools/bytecode-differ").then((module) => module.bytecodeDifferConfig),
  "access-control-visualizer": () => import("@/tools/access-control-visualizer").then((module) => module.accessControlVisualizerConfig),
  "delegatecall-analyzer": () => import("@/tools/delegatecall-analyzer").then((module) => module.delegatecallAnalyzerConfig),
  "json-toon": () => import("@/tools/json-toon").then((module) => module.jsonToonConfig),
  "markdown-html": () => import("@/tools/markdown-html").then((module) => module.markdownHtmlConfig),
  "toml-json": () => import("@/tools/toml-json").then((module) => module.tomlJsonConfig),
  "cron-parser": () => import("@/tools/cron-parser").then((module) => module.cronParserConfig),
  "protobuf-json": () => import("@/tools/protobuf-json").then((module) => module.protobufJsonConfig),
  "slug-generator": () => import("@/tools/slug-generator").then((module) => module.slugGeneratorConfig),
  "string-truncator": () => import("@/tools/string-truncator").then((module) => module.stringTruncatorConfig),
  "word-frequency": () => import("@/tools/word-frequency").then((module) => module.wordFrequencyConfig),
  "ascii-art": () => import("@/tools/ascii-art").then((module) => module.asciiArtConfig),
  "punycode": () => import("@/tools/punycode").then((module) => module.punycodeConfig),
  "unicode-escape": () => import("@/tools/unicode-escape").then((module) => module.unicodeEscapeConfig),
  "morse-code": () => import("@/tools/morse-code").then((module) => module.morseCodeConfig),
  "js-formatter": () => import("@/tools/js-formatter").then((module) => module.jsFormatterConfig),
  "html-formatter": () => import("@/tools/html-formatter").then((module) => module.htmlFormatterConfig),
  "graphql-formatter": () => import("@/tools/graphql-formatter").then((module) => module.graphqlFormatterConfig),
  "markdown-preview": () => import("@/tools/markdown-preview").then((module) => module.markdownPreviewConfig),
  "cron-generator": () => import("@/tools/cron-generator").then((module) => module.cronGeneratorConfig),
  "gitignore-generator": () => import("@/tools/gitignore-generator").then((module) => module.gitignoreGeneratorConfig),
  "readme-generator": () => import("@/tools/readme-generator").then((module) => module.readmeGeneratorConfig),
  "license-generator": () => import("@/tools/license-generator").then((module) => module.licenseGeneratorConfig),
  "regex-generator": () => import("@/tools/regex-generator").then((module) => module.regexGeneratorConfig),
  "box-shadow-generator": () => import("@/tools/box-shadow-generator").then((module) => module.boxShadowGeneratorConfig),
  "border-radius-generator": () => import("@/tools/border-radius-generator").then((module) => module.borderRadiusGeneratorConfig),
  "favicon-generator": () => import("@/tools/favicon-generator").then((module) => module.faviconGeneratorConfig),
  "json-path": () => import("@/tools/json-path").then((module) => module.jsonPathConfig),
  "diff-viewer": () => import("@/tools/diff-viewer").then((module) => module.diffViewerConfig),
  "chmod-calculator": () => import("@/tools/chmod-calculator").then((module) => module.chmodCalculatorConfig),
  "http-status": () => import("@/tools/http-status").then((module) => module.httpStatusConfig),
  "ascii-table": () => import("@/tools/ascii-table").then((module) => module.asciiTableConfig),
  "ip-calculator": () => import("@/tools/ip-calculator").then((module) => module.ipCalculatorConfig),
  "cidr-calculator": () => import("@/tools/cidr-calculator").then((module) => module.cidrCalculatorConfig),
  "user-agent-parser": () => import("@/tools/user-agent-parser").then((module) => module.userAgentParserConfig),
  "crontab-guru": () => import("@/tools/crontab-guru").then((module) => module.crontabGuruConfig),
};

const pending = new Map<string, Promise<ToolConfig | undefined>>();
const loaded = new Map<string, ToolConfig | undefined>();

export function hasToolLoader(id: string): boolean {
  return Object.hasOwn(toolLoaders, id);
}

/** Loads a tool module once and caches it; resolves to undefined for an unknown id. */
export function loadToolConfig(id: string): Promise<ToolConfig | undefined> {
  let promise = pending.get(id);
  if (!promise) {
    const loader = hasToolLoader(id) ? toolLoaders[id] : undefined;
    promise = (loader ? loader() : Promise.resolve(undefined)).then(
      (config) => {
        loaded.set(id, config);
        return config;
      },
      (error: unknown) => {
        // Let a later attempt retry a chunk that failed to load (e.g. offline).
        pending.delete(id);
        throw error;
      },
    );
    pending.set(id, promise);
  }
  return promise;
}

/**
 * A tool module that has already finished loading, or undefined. Lets callers
 * render synchronously after a preload instead of suspending on the promise.
 */
export function loadedToolConfig(id: string): ToolConfig | undefined {
  return loaded.get(id);
}

export function isToolConfigLoaded(id: string): boolean {
  return loaded.has(id);
}

// On the server every tool module is loaded up front. Server rendering then
// finds the config already loaded and writes the tool into the page HTML in
// place, instead of streaming it in after a Suspense fallback. In the browser
// tools still load one at a time, on demand; while the page's own tool loads,
// hydration keeps the server-rendered markup. A module that fails here fails
// again, visibly, when a page renders it, so the early error is not reported.
if (typeof window === "undefined") {
  for (const id of Object.keys(toolLoaders)) {
    loadToolConfig(id).catch(() => {});
  }
}
