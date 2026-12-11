import type { ToolGuide } from "@/guides/types";
import { C, Ext, Item, List, P, Pre, Section, Table, ToolLink } from "@/guides/blocks";

// Every generated value below is asserted in
// src/tools/__tests__/token-uri-generator-guide.test.tsx.

export const guide: ToolGuide = {
  heading: "NFT 토큰 URI 생성기",
  features: [
    "메타데이터의 SHA-256으로 계산한 IPFS CIDv1과 게이트웨이 URL",
    "Arweave 형식의 ar:// 자리표시자와 Base64 data URI(data:application/json;base64)",
    "저장 유형 버튼으로 IPFS, Arweave, data URI 출력 간 전환",
    "UTF-8 인코딩으로 악센트 문자와 이모지도 그대로 유지",
    "JSON이 파싱되는지, name, description, image가 있는지 검사",
    "모든 출력에 복사 버튼",
  ],
  body: (
    <>
      <Section title="생성기가 만드는 것">
        <P>
          메타데이터를 <strong>NFT 메타데이터 JSON</strong>에 붙여 넣고{" "}
          <strong>URI 생성</strong>을 누르세요. JSON은 파싱되어야 하며 <C>name</C>,{" "}
          <C>description</C>, <C>image</C>를 포함해야 합니다. 그렇지 않으면 &quot;잘못된 JSON
          형식&quot; 또는 &quot;메타데이터에는 최소한 name, description, image가 포함되어야
          합니다&quot;가 표시됩니다. 도구는 JSON을 공백 2칸 들여쓰기로 포맷해{" "}
          <strong>메타데이터 미리보기</strong>로 보여 주고, 바로 그 바이트(UTF-8, 끝 줄바꿈 없음)로
          모든 출력을 계산합니다. <strong>저장 유형</strong> 버튼으로 어떤 출력을 볼지 고릅니다.
        </P>
        <List>
          <Item>
            <strong>IPFS</strong>: <C>ipfs://</C> URI, CID, 그리고 ipfs.io, dweb.link, Pinata,
            4EVERLAND의 게이트웨이 URL.
          </Item>
          <Item>
            <strong>Arweave</strong>: <C>ar://</C> URI와 그 <C>https://arweave.net/</C> URL.
          </Item>
          <Item>
            <strong>Data URI</strong>: 메타데이터 자체를 담은 <strong>Base64 Data URI</strong>.
          </Item>
        </List>
        <P>
          생성한 뒤에는 다시 실행하지 않고도 전환할 수 있습니다. 모든 것은 브라우저에서 계산되며,
          도구도 &quot;브라우저에서 로컬로 계산되었습니다. 아무것도 업로드하거나 고정(pin)하지
          않습니다.&quot;라고 알려 줍니다. 다음 메타데이터의 경우는 이렇습니다.
        </P>
        <Pre label="입력">{`
{"name":"Example #1","description":"A sample token.","image":"ipfs://bafybeigdyrzt5sfp7udm7hu76uh7y26nf3efuylqabf3oclgtqy55fbzdi/1.png"}
`}</Pre>
        <Pre label="출력">{`
ipfs:// URI       ipfs://bafkreiacz6j2f3zr7m4y2q2pfqxzov5jhpbvveeop2ipb7i3zengg5z4o4
Base64 Data URI   data:application/json;base64,ewogICJuYW1lIjogIkV4YW1wbGUgIzEiLAo...
`}</Pre>
      </Section>

      <Section title="식별자를 계산하는 방식">
        <P>
          CID는 <C>raw</C> 코덱과 SHA-256 멀티해시를 쓰는 CIDv1이며 base32로 쓰입니다(
          <C>bafkrei</C>로 시작). 이는 256 KiB 이하 파일에 대해 <C>ipfs add --cid-version=1</C>이
          반환하는 값과 같으며, 거의 모든 메타데이터 파일이 이 범위에 들어갑니다. 빈 파일에 대해
          도구는 <C>bafkreihdwdcefgh4dqkjv67uzcmw7ojee6xedzdetojuzjevtenxquvyku</C>를 주는데, IPFS가
          주는 값과 같습니다. 그래도 피닝 서비스가 CIDv0(<C>Qm...</C>)을 쓰거나, 파일을 UnixFS
          노드로 감싸거나, 다르게 청크로 나누면 같은 파일에 대해 다른 CID를 반환할 수 있으므로,
          컨트랙트에는 서비스가 반환한 CID를 넣으세요. 게이트웨이 URL은 파일이 어딘가에 고정된
          뒤에만 동작합니다.
        </P>
        <P>
          Arweave 값은 올바른 형식의 자리표시자일 뿐입니다. 메타데이터의 SHA-256을 base64url
          43자로 쓴 것입니다. 실제 Arweave 트랜잭션 ID는 서명된 업로드 트랜잭션의 해시이므로
          업로드한 뒤에야 생기며, 자리표시자를 그 ID로 바꿔야 합니다. 두 값 모두 실제 해시에서
          나오기 때문에, JSON을 조금만 바꿔도, 심지어 문자 순서만 바꿔도 식별자가 달라집니다.
        </P>
      </Section>

      <Section title="토큰 URI 형식">
        <P>
          토큰 URI는{" "}
          <Ext href="https://eips.ethereum.org/EIPS/eip-721">ERC-721</Ext>의{" "}
          <C>tokenURI(tokenId)</C>(또는{" "}
          <Ext href="https://eips.ethereum.org/EIPS/eip-1155">ERC-1155</Ext>의 <C>uri(id)</C>)가
          반환하는 문자열입니다. 이 문자열은 메타데이터 JSON을 가리키며, 지갑과 마켓플레이스는
          그곳에서 JSON을 가져옵니다.
        </P>
        <Table
          caption="토큰 URI 스킴"
          head={["스킴", "형태", "식별자의 출처"]}
          rows={[
            [
              "IPFS",
              <C key="f">ipfs://&lt;CID&gt;/&lt;path&gt;</C>,
              <>콘텐츠의 해시: CIDv0은 <C>Qm</C>으로 시작(base58 46자)하고, CIDv1은 UnixFS 파일이나 디렉터리면 <C>bafy</C>, raw 블록이면 <C>bafkrei</C>로 시작</>,
            ],
            ["IPFS 게이트웨이", <C key="f">https://ipfs.io/ipfs/&lt;CID&gt;</C>, "같은 CID를 제공하는 모든 HTTP 게이트웨이"],
            ["Arweave", <C key="f">ar://&lt;transaction ID&gt;</C>, "업로드 트랜잭션의 43자 ID, https://arweave.net/<ID>에서 제공"],
            ["Data URI", <C key="f">data:application/json;base64,&lt;base64&gt;</C>, "URI에 인코딩된 메타데이터 자체"],
          ]}
        />
        <P>
          CID는 파일의 바이트로 계산되므로 JSON의 바이트 하나만 바꿔도 달라집니다.{" "}
          <Ext href="https://docs.ipfs.tech/concepts/content-addressing/">IPFS 문서의 콘텐츠 주소 지정</Ext>
          을 참고하세요. 콘텐츠는 <C>ipfs add</C>, 로컬 IPFS 노드, 피닝 서비스로 추가한 뒤에야
          접근할 수 있습니다. Arweave ID는 <Ext href="https://docs.arweave.org/developers">Arweave</Ext>{" "}
          업로드에서 나옵니다. data URI는{" "}
          <Ext href="https://datatracker.ietf.org/doc/html/rfc2397">RFC 2397</Ext>을 따릅니다.
        </P>
      </Section>

      <Section title="온체인에서 data URI 사용하기">
        <P>
          data URI는 미리보기에 보이는 그대로, 즉 공백 2칸으로 들여쓴 JSON의 base64입니다.
          컨트랙트가 이를 직접 반환할 수 있으며, 그러면 저장 가스 비용을 치르는 대신 메타데이터가
          온체인에 남습니다. 대부분의 온체인 컬렉션은 문자열을 저장하는 대신 <C>tokenURI</C> 안에서
          만듭니다.
        </P>
        <Pre label="Solidity (OpenZeppelin)">{`
import {Base64} from "@openzeppelin/contracts/utils/Base64.sol";
import {Strings} from "@openzeppelin/contracts/utils/Strings.sol";

function tokenURI(uint256 tokenId) public view override returns (string memory) {
    _requireOwned(tokenId);
    bytes memory json = abi.encodePacked(
        '{"name":"Example #', Strings.toString(tokenId),
        '","description":"A sample token.","image":"ipfs://<CID>/', Strings.toString(tokenId), '.png"}'
    );
    return string.concat("data:application/json;base64,", Base64.encode(json));
}
`}</Pre>
        <P>
          보기 좋게 들여쓰면 온체인에서 비용을 내야 하는 바이트가 늘어나므로, 저장한다면{" "}
          <ToolLink id="json-formatter" locale="ko">
            JSON 포매터
          </ToolLink>
          로 JSON을 압축하세요. IPFS에 호스팅하는 파일이라면 <C>ipfs://&lt;CID&gt;/</C> 같은 base
          URI에 토큰 ID를 붙이는 것이 일반적인 패턴이며, OpenZeppelin의 <C>ERC721</C>에서{" "}
          <C>_baseURI()</C>를 재정의하면 이렇게 동작합니다.
        </P>
      </Section>

      <Section title="예외적인 경우">
        <List>
          <Item>
            <strong>비ASCII 텍스트.</strong> data URI는 base64 전에 JSON을 UTF-8로 인코딩하므로{" "}
            <C>Café 🚀</C> 같은 이름도 디코딩하면 그대로 돌아옵니다. CID와 Arweave 자리표시자도
            같은 UTF-8 바이트로 계산됩니다.
          </Item>
          <Item>
            <strong>게이트웨이 속도 제한.</strong> ipfs.io와 dweb.link 같은 공용 게이트웨이는 과도한
            사용을 제한하고 HTTP 429로 응답합니다. 피닝 제공업체는 자체 전용 게이트웨이를
            제공합니다.
          </Item>
          <Item>
            <strong>컨트랙트 속 게이트웨이.</strong> 게이트웨이 URL이 아니라 <C>ipfs://</C> URI를
            저장하세요. 게이트웨이는 사라질 수 있지만, <C>ipfs://</C> URI는 어떤 클라이언트든
            자신이 신뢰하는 게이트웨이로 해석할 수 있습니다.
          </Item>
          <Item>
            <strong>피닝.</strong> IPFS 콘텐츠는 어떤 노드가 보관하고 있는 동안에만 접근할 수
            있습니다. 메타데이터와 이미지를 서비스나 자체 노드에 고정하세요.
          </Item>
        </List>
      </Section>

      <Section title="개인정보">
        <P>
          모든 작업은 브라우저에서 실행됩니다. 도구는 JSON을 로컬에서 인코딩하고, 네트워크 요청을
          보내지 않으며, IPFS나 Arweave에 아무것도 업로드하지 않습니다. 실제 파일을 업로드하기
          전에{" "}
          <ToolLink id="nft-metadata-validator" locale="ko">
            NFT 메타데이터 검증기
          </ToolLink>
          로 JSON을 확인하세요.
        </P>
      </Section>
    </>
  ),
  faqs: [
    {
      question: "이 도구가 만든 CID는 실제 IPFS 해시인가요?",
      answer:
        "미리보기에 보이는 메타데이터의 실제 CIDv1(raw 코덱, SHA-256)이며 브라우저에서 계산됩니다. 256 KiB 이하 파일에 대해 ipfs add --cid-version=1이 반환하는 값과 일치합니다. 아무것도 업로드하거나 고정하지 않으며, CIDv0이나 다른 설정을 쓰는 피닝 서비스는 같은 파일에 대해 다른 CID를 반환하므로 서비스가 준 CID를 사용하세요. Arweave 값은 업로드하기 전까지는 형식만 올바른 자리표시자입니다.",
    },
    {
      question: "NFT 토큰 URI의 형식은 무엇인가요?",
      answer:
        "보통 ipfs://<CID>/<file>, https:// URL, Arweave의 경우 ar://<transaction ID>, 온체인에 저장한 메타데이터의 경우 data:application/json;base64,<base64 JSON>입니다. 컨트랙트의 tokenURI(tokenId)가 이 문자열을 반환하고, 클라이언트는 여기서 JSON을 가져옵니다.",
    },
    {
      question: "NFT 메타데이터를 완전히 온체인에 저장하려면 어떻게 하나요?",
      answer:
        "tokenURI에서 data URI를 반환하세요. 메타데이터 JSON을 base64로 인코딩하고 앞에 data:application/json;base64,를 붙이면 됩니다. 컨트랙트는 보통 고정 문자열을 저장하는 대신 tokenURI 안에서 JSON을 만들고 OpenZeppelin의 것 같은 Base64 라이브러리로 인코딩합니다.",
    },
    {
      question: "data URI가 악센트 문자와 이모지를 지원하나요?",
      answer:
        "네. 도구는 base64 전에 JSON을 UTF-8 바이트로 인코딩하므로 어떤 Unicode 텍스트든 디코딩하면 그대로 돌아옵니다. JSON 텍스트는 정의상 UTF-8이며(RFC 8259), URI를 디코딩하는 클라이언트도 이를 기대합니다.",
    },
  ],
};
