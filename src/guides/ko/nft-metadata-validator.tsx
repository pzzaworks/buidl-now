import type { ToolGuide } from "@/guides/types";
import { C, Ext, Item, List, P, Pre, Section, Table, ToolLink } from "@/guides/blocks";

// Every score, error and warning below is asserted in
// src/tools/__tests__/nft-metadata-validator-guide.test.tsx.

const scoreRows = [
  ["name", "20", "필수. 문자열이어야 하며, 50자를 넘으면 경고"],
  ["description", "20", "필수. 문자열이어야 하며, 1000자를 넘으면 경고"],
  ["image", "20", "필수. ipfs://, https://, http://, ar:// 또는 data:로 시작해야 함(http://는 경고를 주지만 점수는 유지). image가 없으면 image_data의 원시 SVG 문자열이 대신 인정됨"],
  ["attributes", "15", "배열이어야 함. 모든 항목에 trait_type과 value가 있고 display_type이 있다면 유효할 때만 점수를 받음"],
  ["external_url", "10", "http로 시작해야 함"],
  ["animation_url", "10", "mp4, webm, mp3, wav, ogg, gltf, glb, html 이외의 파일 확장자는 경고. ipfs://<CID>처럼 확장자가 없는 URI는 통과"],
  ["background_color", "5", "# 없는 hex 여섯 자리여야 함"],
].map(([field, points, check]) => [<C key="f">{field}</C>, points, check]);

export const guide: ToolGuide = {
  heading: "NFT 메타데이터 검증기",
  features: [
    "붙여넣은 JSON을 검증하거나 ipfs://, https://, http:// URI에서 메타데이터를 가져와 검증",
    "name, description, image 또는 image_data, attributes, external_url, animation_url, background_color 검사",
    "0에서 100%까지의 준수 점수",
    "오류와 경고를 따로 나눈 목록",
    "속성의 display_type을 OpenSea 값과 비교해 검사",
    "이름, 설명, 이미지 URI, 특성 미리보기",
  ],
  body: (
    <>
      <Section title="NFT 메타데이터 검증하기">
        <P>
          <strong>JSON 입력</strong>을 골라 메타데이터를 붙여넣거나, <strong>URI 입력</strong>을
          골라 컨트랙트의 <C>tokenURI</C>가 반환하는 URL을 입력합니다. 그런 다음{" "}
          <strong>메타데이터 검증</strong>을 누릅니다. 결과에는 <strong>준수 점수</strong>, 개수가
          함께 표시되는 <strong>오류</strong>와 <strong>경고</strong> 목록, 그리고 이름, 설명,
          이미지 URI(또는 <C>image_data</C> SVG)의 처음 50자, 각 특성을 보여주는{" "}
          <strong>OpenSea 미리보기</strong>가 나옵니다. 오류가 없으면 &quot;메타데이터가 유효하며
          OpenSea/ERC-721/ERC-1155 표준을 따릅니다!&quot;도 표시됩니다. 경고가 있다고 해서
          메타데이터가 유효하지 않은 것은 아닙니다.
        </P>
        <P>다음 메타데이터는 오류도 경고도 없이 100%를 받습니다.</P>
        <Pre label="JSON">{`
{
  "name": "Example #1",
  "description": "A sample token.",
  "image": "ipfs://bafybeigdyrzt5sfp7udm7hu76uh7y26nf3efuylqabf3oclgtqy55fbzdi/1.png",
  "external_url": "https://example.com/token/1",
  "animation_url": "ipfs://bafybeigdyrzt5sfp7udm7hu76uh7y26nf3efuylqabf3oclgtqy55fbzdi/1.mp4",
  "background_color": "0F172A",
  "attributes": [
    { "trait_type": "Background", "value": "Blue" },
    { "trait_type": "Level", "value": 5, "display_type": "number" }
  ]
}
`}</Pre>
      </Section>

      <Section title="메타데이터 표준">
        <P>
          <Ext href="https://eips.ethereum.org/EIPS/eip-721">ERC-721</Ext>은 선택적인 메타데이터
          확장을 정의합니다. <C>tokenURI(tokenId)</C>는 <C>name</C>, <C>description</C>,{" "}
          <C>image</C>가 있는 JSON 파일의 URI를 반환합니다. 그 스키마는 세 필드를 나열하지만 어느
          것도 필수로 표시하지 않습니다. 검증기는 지갑과 마켓플레이스가 세 필드를 기대하므로 모두
          필수로 취급합니다. <Ext href="https://eips.ethereum.org/EIPS/eip-1155">ERC-1155</Ext>는
          같은 세 필드를 쓰고 <C>decimals</C>, <C>properties</C>, <C>localization</C>을 추가하며,
          URI에 <C>{"{id}"}</C>를 넣을 수 있게 합니다. 클라이언트는 이를 소문자 hex 64자리로 된
          토큰 ID로 바꿉니다.
        </P>
        <P>
          나머지는 대부분의 마켓플레이스가 따르는{" "}
          <Ext href="https://docs.opensea.io/docs/metadata-standards">OpenSea 메타데이터 표준</Ext>
          에서 옵니다. <C>trait_type</C>, <C>value</C>, 선택적인 <C>display_type</C>(<C>number</C>,{" "}
          <C>boost_number</C>, <C>boost_percentage</C> 또는 <C>date</C>)을 가진{" "}
          <C>attributes</C>, <C>external_url</C>, <C>animation_url</C>, <C>background_color</C>,{" "}
          <C>youtube_url</C>, 그리고 온체인에서 생성된 이미지용 원시 SVG 마크업인{" "}
          <C>image_data</C>가 있습니다. 마켓플레이스는 <C>image</C>가 없을 때만 <C>image_data</C>를
          사용합니다.
        </P>
      </Section>

      <Section title="점수 계산 방식">
        <P>
          각 필드는 존재하고 검사를 통과할 때만 점수를 더하며, 최대 100점입니다. 검사에 실패한
          필드는 점수 대신 오류나 경고를 추가합니다.
        </P>
        <Table caption="필드, 점수, 검사" head={["필드", "점수", "검사"]} rows={scoreRows} />
        <P>
          잘못된 프로토콜을 쓴 <C>image</C>, 앞에 #가 붙은 <C>background_color</C>,{" "}
          <C>trait_type</C>이 없는 속성은 해당 필드에서 아무 점수도 받지 못합니다. 50자를 넘는
          이름이나 <C>http://</C> 이미지 같은 권고성 경고는 점수를 유지합니다. 이름, 설명, 이미지만
          있으면 60%와 함께 경고 하나를 받습니다: &quot;&apos;attributes&apos; 필드 없음 (특성
          기반 NFT에 권장)&quot;. 이름, 설명, <C>image_data</C>, 빈 <C>attributes</C> 배열이 있는
          완전한 온체인 메타데이터는 지적 사항 없이 75%를 받습니다. <C>properties</C>와{" "}
          <C>youtube_url</C> 외의 다른 최상위 키는 그 키 이름을 담은 &quot;알 수 없는 필드&quot;
          경고를 추가합니다.
        </P>
      </Section>

      <Section title="자주 하는 실수">
        <P>다음 메타데이터에는 전형적인 문제가 여섯 가지 있으며, 이름 하나로만 20%를 받습니다.</P>
        <Pre label="JSON">{`
{
  "name": "Example #1",
  "image": "QmYwAPJzv5CZsnA625s3Xf2nemtYgPpHdWEz79ojWnPbdG",
  "background_color": "#0F172A",
  "attributes": [
    { "value": "Gold" },
    { "trait_type": "Level", "value": 5, "display_type": "integer" }
  ],
  "edition": 1
}
`}</Pre>
        <Table
          caption="검증기가 알려주는 내용과 해결 방법"
          head={["메시지", "해결 방법"]}
          rows={[
            [<C key="m">필수 필드 누락: &apos;description&apos;</C>, "description 문자열을 추가하세요"],
            [<C key="m">&apos;image&apos;는 ipfs://, https://, ar:// 또는 data: URI를 사용해야 합니다</C>, <>CID만으로는 URI가 아닙니다. <C>ipfs://Qm...</C>로 쓰세요</>],
            [<C key="m">속성 0에 &apos;trait_type&apos; 누락</C>, "특성 이름을 지정하세요(속성은 0부터 셉니다)"],
            [<C key="m">속성 1의 &apos;display_type&apos;이 잘못됨: integer</C>, <>숫자 특성에는 <C>number</C>를 쓰세요</>],
            [<C key="m">&apos;background_color&apos;는 6자리 hex 색상이어야 합니다 (# 없이)</C>, <><C>0F172A</C>로 쓰세요</>],
            [<C key="m">알 수 없는 필드: &apos;edition&apos; (모든 플랫폼에서 표시되지 않을 수 있음)</C>, "사용자 정의 데이터는 attributes로 옮기거나, 의도한 것이라면 무시하세요"],
          ]}
        />
        <P>도구가 하지 않는 검사도 알아 두세요.</P>
        <List>
          <Item>
            <C>decimals</C>와 <C>localization</C> 같은 ERC-1155 필드는 알 수 없는 필드로
            보고됩니다.
          </Item>
          <Item>
            도구는 이미지나 애니메이션 URL을 열어 보지 않으므로, 끊어진 링크도 통과합니다.
          </Item>
        </List>
      </Section>

      <Section title="URI에서 가져오기와 개인정보">
        <P>
          URI 모드에서 <C>ipfs://</C> URI는 <C>https://ipfs.io/ipfs/</C> 뒤에 나머지 경로를 붙인
          형태로 바뀌고, 그 밖의 값은 입력한 그대로 가져옵니다. <C>ar://</C>는 바뀌지 않으므로 대신{" "}
          <C>https://arweave.net/</C> URL을 사용하세요. 서버 오류는 예를 들어{" "}
          <C>HTTP 404: Not Found</C>처럼 표시됩니다. 요청은 브라우저에서 보내므로 서버가
          교차 출처(cross-origin) 요청을 허용해야 하며, 그 서버(또는 ipfs.io)는 IP 주소와 URL을 볼
          수 있습니다. <C>data:application/json;base64,...</C> URI라면{" "}
          <ToolLink id="base64-text" locale="ko">Base64 디코더</ToolLink>로 디코딩한 뒤 JSON을
          붙여넣으세요.
        </P>
        <P>
          JSON 모드에서는 아무것도 브라우저 밖으로 나가지 않습니다. 먼저 JSON을 정리하려면{" "}
          <ToolLink id="json-formatter" locale="ko">JSON 포매터</ToolLink>를 사용하고, 완성된
          메타데이터의 URI와 data URI를 만들려면{" "}
          <ToolLink id="token-uri-generator" locale="ko">토큰 URI 생성기</ToolLink>를 참고하세요.
        </P>
      </Section>
    </>
  ),
  faqs: [
    {
      question: "NFT 메타데이터에는 어떤 필드가 필요한가요?",
      answer:
        "ERC-721과 ERC-1155는 name, description, image를 설명합니다. 마켓플레이스는 OpenSea 메타데이터 표준에서 온 attributes(trait_type과 value의 배열), external_url, animation_url, background_color도 읽습니다. 검증기는 name, description, image(image가 없다면 원시 SVG인 image_data)를 필수로 요구하고 나머지는 점수로 매깁니다.",
    },
    {
      question: "오류가 없는데 왜 점수가 100% 미만인가요?",
      answer:
        "점수는 존재하고 검사를 통과한 각 필드에 대해 점수를 더합니다. name, description, image는 각각 20점, attributes는 15점, external_url과 animation_url은 각각 10점, background_color는 5점입니다. 선택 필드가 빠지면 오류 없이 점수만 낮아지고, 검사에 실패한 필드는 점수를 받지 못합니다.",
    },
    {
      question: "이미지에는 ipfs://와 https:// 중 무엇을 써야 하나요?",
      answer:
        "둘 다 허용됩니다. ipfs://는 이미지를 콘텐츠 해시에 묶어 두고 어떤 IPFS 게이트웨이에서든 동작하므로 대부분의 컬렉션이 사용합니다. https:// URL은 해당 서버가 계속 온라인 상태여야 합니다. ipfs:// 없이 CID만 쓰면 거부됩니다.",
    },
    {
      question: "background_color에 #를 붙이면 왜 경고가 나오나요?",
      answer:
        "OpenSea 표준은 background_color를 앞에 #가 없는 16진수 여섯 문자로 정의합니다. 예를 들면 0F172A입니다.",
    },
    {
      question: "컨트랙트에서 바로 메타데이터를 검증할 수 있나요?",
      answer:
        "직접은 안 됩니다. 도구는 컨트랙트를 호출하지 않습니다. 블록 익스플로러나 cast call로 tokenURI(tokenId)를 읽은 다음, URI 입력 모드에 URI를 붙여넣으세요. 온체인 메타데이터가 반환하는 data: URI는 base64 부분을 디코딩한 뒤 JSON을 붙여넣으세요.",
    },
  ],
};
