import type { ToolGuide } from "@/guides/types";
import { C, Ext, Item, List, P, Pre, Section, Table, ToolLink } from "@/guides/blocks";

// The example token, its decoded parts and every error message below are asserted in
// src/tools/__tests__/jwt-decoder-guide.test.tsx.

// The example is the jwt.io sample token, built from its decoded parts so the readable
// JSON is the single source. The signature is HMAC-SHA256 over the first two segments
// with jwt.io's published demo secret; the test recomputes it.
export const exampleJwtHeader = { alg: "HS256", typ: "JWT" };
export const exampleJwtPayload = { sub: "1234567890", name: "John Doe", iat: 1516239022 };
export const exampleJwtSignature = "SflKxwRJSMeKKF2QT4fwpMeJf36POk6yJV_adQssw5c";

/** Base64url (RFC 4648, section 5) of the UTF-8 JSON of `value`, without padding. */
function base64urlJson(value: object): string {
  const bytes = new TextEncoder().encode(JSON.stringify(value));
  const binary = Array.from(bytes, (byte) => String.fromCharCode(byte)).join("");
  return btoa(binary).replace(/\+/g, "-").replace(/\//g, "_").replace(/=+$/, "");
}

export const exampleJwt = [
  base64urlJson(exampleJwtHeader),
  base64urlJson(exampleJwtPayload),
  exampleJwtSignature,
].join(".");

export const guide: ToolGuide = {
  heading: "JWT decoder: read a JSON Web Token's header and payload",
  features: [
    "Decode a JWT as you paste it",
    "Header and payload shown as formatted JSON, with copy buttons",
    "iat, exp and nbf timestamps shown as dates in your local time",
    "Raw Base64url segments and signature shown",
    "Clear errors for malformed tokens",
    "Runs in your browser; the token is never sent anywhere",
  ],
  body: (
    <>
      <Section title="Decode a JWT">
        <P>
          Paste a token into <strong>JWT Token</strong>. It is decoded straight away, with no
          button to press, into three panels:
        </P>
        <List>
          <Item>
            <strong>Header</strong>: the encoded segment and the decoded JSON, usually the
            signing algorithm (<C>alg</C>) and the type (<C>typ</C>).
          </Item>
          <Item>
            <strong>Payload</strong>: the encoded segment, the decoded claims as JSON, and a{" "}
            <strong>Timestamp Claims</strong> list that turns <C>iat</C>, <C>exp</C> and{" "}
            <C>nbf</C> into readable dates in your browser&apos;s local time zone and format.
          </Item>
          <Item>
            <strong>Signature</strong>: the third segment, as it appears in the token.
          </Item>
        </List>
        <Pre label="JWT Token">{exampleJwt}</Pre>
        <Pre label="Header, decoded">{JSON.stringify(exampleJwtHeader, null, 2)}</Pre>
        <Pre label="Payload, decoded">{JSON.stringify(exampleJwtPayload, null, 2)}</Pre>
        <P>
          Here <C>iat</C> is 1516239022, which is 2018-01-18 01:30:22 UTC; the Timestamp Claims
          list shows it as <strong>Issued At (iat)</strong> in your own time zone.
        </P>
      </Section>

      <Section title="How a JWT is built">
        <P>
          A JSON Web Token, defined in{" "}
          <Ext href="https://www.rfc-editor.org/rfc/rfc7519">RFC 7519</Ext>, is three Base64url
          segments separated by dots: <C>header.payload.signature</C>. The header and payload are
          JSON objects. The signature is computed over the first two segments with the algorithm
          named in the header, following{" "}
          <Ext href="https://www.rfc-editor.org/rfc/rfc7515">JSON Web Signature (RFC 7515)</Ext>
          . Base64url is Base64 with <C>-</C> and <C>_</C> instead of <C>+</C> and <C>/</C> and
          with the <C>=</C> padding removed; the decoder restores the padding before decoding.
        </P>
        <Table
          caption="Registered JWT claims"
          head={["Claim", "Name", "Meaning"]}
          rows={[
            [<C key="c">iss</C>, "Issuer", "Who created and signed the token"],
            [<C key="c">sub</C>, "Subject", "Who the token is about, usually a user ID"],
            [<C key="c">aud</C>, "Audience", "Which service the token is meant for"],
            [<C key="c">exp</C>, "Expiration time", "Unix seconds after which the token must be rejected"],
            [<C key="c">nbf</C>, "Not before", "Unix seconds before which the token must be rejected"],
            [<C key="c">iat</C>, "Issued at", "Unix seconds when the token was created"],
            [<C key="c">jti</C>, "JWT ID", "A unique ID, used to detect replays"],
          ]}
        />
        <P>
          The three time claims are in seconds, not milliseconds. To check one by hand, paste it
          into the <ToolLink id="epoch-converter">epoch converter</ToolLink>.
        </P>
      </Section>

      <Section title="Decoding is not verifying">
        <P>
          This tool only decodes. It does not check the signature and it does not compare{" "}
          <C>exp</C> or <C>nbf</C> with the current time, so a forged or expired token decodes
          just as nicely as a valid one. Anyone holding a token can read its payload the same
          way, which means:
        </P>
        <List>
          <Item>
            Never put secrets, passwords or sensitive personal data in a JWT payload unless the
            token is also encrypted (JWE).
          </Item>
          <Item>
            Never trust claims on the server without verifying the signature with a maintained
            library, and pin the algorithms you accept. Tokens with <C>{`"alg": "none"`}</C> or
            an unexpected algorithm must be rejected.
          </Item>
          <Item>
            Check <C>exp</C>, <C>nbf</C>, <C>iss</C> and <C>aud</C> on every request.{" "}
            <Ext href="https://www.rfc-editor.org/rfc/rfc8725">RFC 8725</Ext>, the JWT best
            current practices, lists the common attacks.
          </Item>
        </List>
      </Section>

      <Section title="Error messages and pitfalls">
        <Table
          caption="Decoder errors and their usual cause"
          head={["Message", "Usual cause"]}
          rows={[
            [
              <C key="m">Invalid JWT format. A JWT must have exactly 3 parts separated by dots.</C>,
              "Only part of the token was copied, or it is an encrypted JWE token, which has 5 parts",
            ],
            [
              <C key="m">Invalid base64 encoding</C>,
              "The token still has the Bearer prefix from an Authorization header, or a segment was cut",
            ],
            [<C key="m">Invalid JSON in header</C>, "The first segment decodes, but not to JSON"],
            [<C key="m">Invalid JSON in payload</C>, "The second segment decodes, but not to JSON"],
          ]}
        />
        <P>
          Paste the token on its own: copy what follows <C>Bearer </C> in the header, not the
          whole header value. An empty signature, as in an unsecured token ending with a dot, is
          accepted and shown as empty.
        </P>
        <P>
          The header and payload are read as UTF-8, as{" "}
          <Ext href="https://www.rfc-editor.org/rfc/rfc7519#section-7.2">RFC 7519</Ext>{" "}
          requires, so claims with accents, other scripts or emoji show as written: a payload
          with <C>{`"name": "José Müller"`}</C> shows <C>José Müller</C>.
        </P>
      </Section>

      <Section title="Private by default">
        <P>
          A JWT is usually a live credential: whoever holds it can act as the user until it
          expires. This decoder runs entirely in your browser. The token is not sent to a server,
          not logged and not stored, and there is no share link. Still, prefer test tokens or
          expired tokens when you can, and treat a pasted production token like a password.
        </P>
      </Section>

      <Section title="Related tools">
        <List>
          <Item>
            <ToolLink id="base64-text">Base64 encoder and decoder</ToolLink> for single
            segments.
          </Item>
          <Item>
            <ToolLink id="json-formatter">JSON formatter</ToolLink> to inspect large payloads.
          </Item>
          <Item>
            <ToolLink id="epoch-converter">Epoch converter</ToolLink> for <C>exp</C>,{" "}
            <C>iat</C> and <C>nbf</C> values.
          </Item>
        </List>
      </Section>
    </>
  ),
  faqs: [
    {
      question: "How do I decode a JWT?",
      answer:
        "Paste the token into the JWT Token field. The header and payload appear as formatted JSON right away, and iat, exp and nbf are also shown as dates in your local time.",
    },
    {
      question: "Does this tool verify the JWT signature?",
      answer:
        "No. It only decodes the header and payload and shows the signature segment. Verify tokens on the server with a JWT library and the right key before trusting any claim.",
    },
    {
      question: "Is it safe to paste a JWT here?",
      answer:
        "The token is decoded in your browser and is not sent to a server or stored. A JWT is still a credential, so prefer test or expired tokens and never share a live one.",
    },
    {
      question: "Why do I get Invalid base64 encoding?",
      answer:
        "The input usually still contains the Bearer prefix from an Authorization header, or the token was cut off while copying. Paste only the three dot-separated segments.",
    },
    {
      question: "What do exp, iat and nbf mean?",
      answer:
        "They are Unix timestamps in seconds: exp is when the token expires, iat is when it was issued and nbf is the time before which it is not valid.",
    },
  ],
};
