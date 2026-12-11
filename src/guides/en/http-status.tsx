import type { ToolGuide } from "@/guides/types";
import { C, Ext, Item, List, P, Pre, Section, Table, ToolLink } from "@/guides/blocks";

// Counts and search results below are asserted against the tool in
// src/tools/__tests__/http-status-guide.test.tsx.

export const guide: ToolGuide = {
  heading: "HTTP status codes: searchable reference",
  features: [
    "62 HTTP status codes from 100 to 511 with reason phrases",
    "Search by code, name or description",
    "Filter by class: 1xx, 2xx, 3xx, 4xx and 5xx",
    "Short description of each code on click",
  ],
  body: (
    <>
      <Section title="Look up an HTTP status code">
        <P>
          Type into <strong>Search Status Codes</strong> to narrow the list, or use the{" "}
          <strong>Filter by Category</strong> buttons to show one class only. A counter shows how
          many codes match, such as <strong>Showing 10 of 62 status codes</strong>. Click a code to
          expand its description and click it again to fold it. <strong>Reset Filters</strong>{" "}
          clears the search and the category.
        </P>
        <P>The search matches any part of the code, the reason phrase or the description:</P>
        <Table
          caption="Example searches and the codes they return"
          head={["Search", "Matches"]}
          rows={[
            [<C key="q">40</C>, "400 to 409 (10 codes)"],
            [<C key="q">5</C>, "Every code with a 5 in it: 205, 305, 405, 415, 425, 451 and all 11 codes from 500 to 511"],
            [<C key="q">auth</C>, "203, 401, 403, 407 and 511"],
            [<C key="q">redirect</C>, "307 and 308"],
            [<C key="q">teapot</C>, "418"],
          ]}
        />
        <P>
          Because descriptions are searched as plain text, a short word can match inside a longer
          one: <C>rate</C> finds 429 Too Many Requests, and also 208, whose description contains
          &quot;enumerated&quot;. Spaces around the query are ignored, so a pasted <C> 404 </C> still finds 404.
        </P>
      </Section>

      <Section title="The five status classes">
        <P>
          The first digit of a status code is its class.{" "}
          <Ext href="https://www.rfc-editor.org/rfc/rfc9110#section-15">RFC 9110, section 15</Ext>{" "}
          defines the five classes and most of the codes. A client that gets a code it does not
          know must treat it like the x00 code of the same class, so an unknown 4xx is handled as
          400.
        </P>
        <Table
          caption="HTTP status classes"
          head={["Class", "Meaning", "Codes in the tool"]}
          rows={[
            ["1xx Informational", "Interim response; the final one follows", "4"],
            ["2xx Success", "The request was received, understood and accepted", "10"],
            ["3xx Redirection", "The client must take another step, usually follow Location", "8"],
            ["4xx Client Error", "The request is wrong or not allowed", "29"],
            ["5xx Server Error", "The server failed on a request that looked valid", "11"],
          ]}
        />
        <P>
          Several codes come from other RFCs: 102, 207, 208, 423, 424, 507 and 508 from WebDAV and its extensions, 103
          from RFC 8297, 425 from RFC 8470, and 428, 429, 431 and 511 from RFC 6585. The{" "}
          <Ext href="https://www.iana.org/assignments/http-status-codes/http-status-codes.xhtml">
            IANA status code registry
          </Ext>{" "}
          lists every registered code with its defining document.
        </P>
      </Section>

      <Section title="Codes that are easy to mix up">
        <List>
          <Item>
            <strong>401 vs 403.</strong> 401 means the request has no valid credentials and comes
            with a <C>WWW-Authenticate</C> header; logging in may help. 403 means the server knows
            who you are, or does not care, and still refuses.
          </Item>
          <Item>
            <strong>301 and 302 vs 308 and 307.</strong> All four redirect. With 301 and 302,
            clients may change a POST into a GET when they follow the redirect; 308 (permanent) and
            307 (temporary) require the same method and body. 303 always means &quot;fetch the
            result with GET&quot;.
          </Item>
          <Item>
            <strong>400 vs 422.</strong> 400 is for a request the server cannot parse. 422 is for
            a well-formed request whose content fails validation, such as a JSON body with a
            missing required field.
          </Item>
          <Item>
            <strong>404 vs 410.</strong> 404 says nothing is there right now. 410 says it was
            removed on purpose and will not come back, which lets caches and crawlers drop it.
          </Item>
          <Item>
            <strong>502, 503 and 504.</strong> 502 and 504 come from a gateway or proxy: the
            upstream sent an invalid response (502) or none in time (504). 503 means the service
            itself is overloaded or down for maintenance, often with a <C>Retry-After</C> header.
          </Item>
          <Item>
            <strong>304 Not Modified</strong> is not an error. It answers a conditional request
            (<C>If-None-Match</C> or <C>If-Modified-Since</C>) and tells the client to use its
            cached copy.
          </Item>
        </List>
      </Section>

      <Section title="Names from RFC 9110">
        <P>
          The reason phrases follow RFC 9110. Two of them were renamed from the phrases many
          servers and frameworks still send, and the tool shows the old name next to the new one.
          Both names are searchable, so <C>payload</C> and <C>Content Too Large</C> each find 413:
        </P>
        <Table
          caption="Reason phrases renamed in RFC 9110"
          head={["Code", "Name in RFC 9110", "Older name"]}
          rows={[
            ["413", "Content Too Large", "Payload Too Large"],
            ["422", "Unprocessable Content", "Unprocessable Entity"],
          ]}
        />
        <P>
          The tool lists 418 as I&apos;m a Teapot, from the April Fools&apos; RFC 2324; RFC 9110
          marks 418 as (Unused) and reserved. The reason phrase is informational anyway: clients
          act on the number, and HTTP/2 and HTTP/3 do not send a phrase at all. Code 306 (unused)
          is not listed, and neither are vendor codes such as nginx 499 or the Cloudflare 52x
          range, which are not in the IANA registry.
        </P>
      </Section>

      <Section title="Check the status code of a URL">
        <P>
          This reference does not make requests. To see what a server actually returns, use curl
          or your own code:
        </P>
        <Pre label="Shell (curl)">{`
# Print only the status code
curl -s -o /dev/null -w '%{http_code}\\n' https://example.com

# Show the status line and response headers
curl -sI https://example.com
`}</Pre>
        <Pre label="JavaScript (fetch)">{`
const res = await fetch("https://example.com/api/items");
console.log(res.status, res.ok); // ok is true for 200-299
`}</Pre>
        <P>
          Note that <C>fetch</C> does not throw on 4xx or 5xx responses; it only rejects on
          network errors, so check <C>res.ok</C> or <C>res.status</C> yourself.
        </P>
      </Section>

      <Section title="Privacy and related tools">
        <P>
          The list ships with the page, and searching and filtering run in your browser. Nothing
          you type is sent anywhere. When you debug an API response, the{" "}
          <ToolLink id="json-formatter">JSON formatter</ToolLink> makes the body readable, the{" "}
          <ToolLink id="jwt-decoder">JWT decoder</ToolLink> helps with a 401 caused by an expired
          token, and the <ToolLink id="url-encoder">URL encoder</ToolLink> fixes 400 errors caused
          by unescaped characters in a query string.
        </P>
      </Section>
    </>
  ),
  faqs: [
    {
      question: "What is the difference between 401 and 403?",
      answer:
        "401 Unauthorized means the request has no valid credentials, and the server sends a WWW-Authenticate header so the client can authenticate. 403 Forbidden means the server understood the request and refuses it, and sending credentials again will not change that.",
    },
    {
      question: "Should I use 301 or 308 for a permanent redirect?",
      answer:
        "Both are permanent. With 301, clients may turn a POST into a GET when they follow it. 308 requires the client to repeat the same method and body, so use 308 for API endpoints that receive POST, PUT or DELETE, and 301 for plain page moves.",
    },
    {
      question: "When should an API return 422 instead of 400?",
      answer:
        "Return 400 when the request cannot be parsed, for example broken JSON or a malformed header. Return 422 when the request is well formed but its content is invalid, such as a missing required field or a value out of range.",
    },
    {
      question: "What is the difference between 502, 503 and 504?",
      answer:
        "502 Bad Gateway and 504 Gateway Timeout come from a proxy or load balancer: the upstream server sent an invalid response (502) or none in time (504). 503 Service Unavailable means the service itself cannot handle requests right now, for example during maintenance or overload.",
    },
    {
      question: "Why can't I find a status code in the list?",
      answer:
        "The list holds 62 codes from 100 to 511, all taken from the IANA registry. Vendor codes such as nginx 499 or Cloudflare 520 to 527 are not registered and are not included. Codes renamed in RFC 9110 can be found by either name: Payload Too Large and Content Too Large both find 413.",
    },
  ],
};
