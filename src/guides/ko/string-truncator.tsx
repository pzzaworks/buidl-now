import type { ToolGuide } from "@/guides/types";
import { C, Ext, Item, List, P, Pre, Section, Table, ToolLink } from "@/guides/blocks";

// Every truncated string and length below is asserted in
// src/tools/__tests__/string-truncator-guide.test.tsx.

export const guide: ToolGuide = {
  heading: "문자열 자르기: 말줄임표로 텍스트 줄이기",
  features: [
    "말줄임표를 포함해 최대 길이로 텍스트 자르기",
    "끝, 가운데, 시작 중 원하는 위치에 말줄임표",
    "단어가 반으로 잘리지 않도록 선택적으로 단어 경계 존중",
    "… 같은 사용자 지정 말줄임 문자",
    "입력 및 출력 길이를 실시간으로 표시, 이모지는 한 글자로 계산",
    "클릭 한 번으로 결과 복사",
  ],
  body: (
    <>
      <Section title="문자열 자르기">
        <P>
          <strong>텍스트 입력</strong>에 텍스트를 붙여 넣고 <strong>최대 길이</strong>(기본값
          50)를 설정하세요. 입력하는 즉시 <strong>잘린 텍스트</strong>에 결과가 나타나고, 옵션
          위의 줄에 입력 길이와 출력 길이가 문자 수로 표시됩니다. 이미 길이 안에 들어가는
          텍스트는 그대로 반환됩니다.
        </P>
        <P>나머지 설정은 다음과 같습니다.</P>
        <List>
          <Item>
            <strong>생략 문자</strong>: 잘린 곳을 표시하는 문자로, 기본값은 <C>...</C>입니다.
            두 글자를 아끼려면 한 글자짜리 <C>…</C>(U+2026)를 쓰거나 다른 표시를 쓸 수
            있습니다. 필드가 비어 있으면 <C>...</C>로 돌아갑니다.
          </Item>
          <Item>
            <strong>생략 위치</strong>: <strong>끝</strong>은 앞부분을, <strong>시작</strong>은
            뒷부분을, <strong>가운데</strong>는 양 끝을 남깁니다.
          </Item>
          <Item>
            기본으로 켜져 있는 <strong>단어 경계 존중 (단어 자르기 방지)</strong>는 자르는
            위치를 공백으로 옮겨 단어가 쪼개지지 않게 합니다.
          </Item>
        </List>
        <P>
          말줄임표도 길이 제한에 포함되므로, 최대 길이가 20이면 표시까지 포함해 항상 최대 20자가
          됩니다. <strong>초기화</strong>는 텍스트를 지우고 모든 설정을 기본값으로 되돌립니다.
        </P>
      </Section>

      <Section title="끝, 가운데, 시작 비교">
        <P>
          아래의 모든 행은 <C>The quick brown fox jumps over the lazy dog</C>(43자)를 기본{" "}
          <C>...</C>로 최대 길이 20까지 줄인 결과입니다.
        </P>
        <Table
          caption="위치와 단어 경계 설정별 자르기 결과"
          head={["위치", "단어 경계", "결과", "길이"]}
          rows={[
            ["끝", "켜짐", <C key="r">The quick brown...</C>, "18"],
            ["끝", "꺼짐", <C key="r">The quick brown f...</C>, "20"],
            ["가운데", "켜짐 또는 꺼짐", <C key="r">The quick...lazy dog</C>, "20"],
            ["시작", "켜짐", <C key="r">...the lazy dog</C>, "15"],
            ["시작", "꺼짐", <C key="r">...over the lazy dog</C>, "20"],
          ]}
        />
        <P>
          단어 경계가 켜져 있으면 결과가 제한보다 짧을 수 있습니다. 도구는 <C>f...</C>를 덩그러니
          남기기보다 몇 글자를 포기합니다. 자르는 위치는 공백이 적당히 가까이 있을 때만
          옮깁니다. 끝에서는 마지막 공백이 제한의 처음 30%보다 뒤에 있어야 하며, 그렇지 않으면
          제한 위치에서 단어를 자르므로 아주 긴 단어나 URL 하나도 여전히 잘립니다.
        </P>
        <P>
          말줄임표로 <C>…</C>를 쓰면 끝 결과는 16자인 <C>The quick brown…</C>가 됩니다.
        </P>
      </Section>

      <Section title="위치별 사용 시점">
        <List>
          <Item>
            <strong>끝</strong>: 앞부분에 의미가 담긴 제목, 미리보기, 메타 설명, 표 셀.
          </Item>
          <Item>
            <strong>가운데</strong>: 파일 경로, 트랜잭션 해시, 지갑 주소처럼 양 끝이 모두 중요한
            식별자.
          </Item>
          <Item>
            <strong>시작</strong>: 긴 경로나 로그 줄의 끝부분처럼 끝이 가장 중요한 값.
          </Item>
        </List>
        <P>
          42자인 Ethereum 주소를 가운데 기준으로 13자로 줄이면 <C>0x</C> 접두사와 그 뒤 세 글자,
          그리고 마지막 다섯 글자가 남습니다.
        </P>
        <Pre label="주소, 그리고 최대 길이 13에서 가운데 생략">{`
0x71C7656EC7ab88b098defB751B7401B5f6d8976F
0x71C...8976F
`}</Pre>
        <P>
          줄인 주소를 보여 줄 때는 전체 값을 복사할 수 있게 해 두고, 자금을 보내기 전에는 보이는
          글자보다 더 많이 비교하세요. 비슷하게 생긴 주소는 처음과 마지막 몇 글자가 일치하도록
          만들어집니다.
        </P>
      </Section>

      <Section title="예외 상황">
        <List>
          <Item>
            <strong>이모지와 악센트가 붙은 글자는 한 글자로 계산됩니다.</strong> 길이는 UTF-16
            코드 단위가 아니라 눈에 보이는 문자 단위(
            <Ext href="https://developer.mozilla.org/en-US/docs/Web/JavaScript/Reference/Global_Objects/Intl/Segmenter">
              Intl.Segmenter
            </Ext>
            로 찾은 grapheme cluster)로 세므로 <C>Hi 😀😀😀 there</C>는 12자로 표시되고, 이모지
            중간이 잘리는 일은 없습니다. 최대 길이 7, 끝, 단어 경계 꺼짐으로 설정하면{" "}
            <C>Hi 😀...</C>가 됩니다. 여러 코드 포인트로 이루어진 <C>👨‍👩‍👧</C> 같은 가족
            이모지도 한 글자로 세며 통째로 남거나 빠집니다. <C>👨‍👩‍👧 family photo</C>를 최대
            길이 6으로 자르면 <C>👨‍👩‍👧 f...</C>가 됩니다.
          </Item>
          <Item>
            <strong>결과는 절대 최대 길이를 넘지 않습니다.</strong> 제한이 말줄임표보다 길지
            않으면 텍스트가 들어갈 자리가 없으므로, CSS <C>text-overflow</C>처럼 말줄임표 자체를
            제한에 맞게 자릅니다. 최대 길이 2는 <C>..</C>, 3은 <C>...</C>가 됩니다. 가운데
            모드에서 홀수 글자는 앞쪽으로 가므로 최대 길이 4는 <C>T...</C>, 5는{" "}
            <C>T...g</C>가 됩니다.
          </Item>
          <Item>
            <strong>최대 길이가 0이거나 비어 있으면 50입니다.</strong> 이 필드는 빈 문자열을
            만드는 대신 기본값으로 돌아갑니다.
          </Item>
          <Item>
            <strong>바이트 제한은 다릅니다.</strong> 데이터베이스 열, SMS 세그먼트, 일부 API는
            문자가 아니라 바이트를 제한합니다. UTF-8에서 악센트가 붙은 글자는 2바이트, 이모지는
            4바이트를 차지하므로 50자 문자열이 50바이트를 훌쩍 넘을 수 있습니다.
          </Item>
        </List>
      </Section>

      <Section title="코드와 CSS에서 자르기">
        <P>표시용이라면 CSS로 텍스트를 바꾸지 않고 말줄임표를 붙일 수 있습니다.</P>
        <Pre label="CSS (한 줄)">{`
.title {
  overflow: hidden;
  white-space: nowrap;
  text-overflow: ellipsis;
}
`}</Pre>
        <P>
          <Ext href="https://developer.mozilla.org/en-US/docs/Web/CSS/text-overflow">
            MDN의 text-overflow
          </Ext>
          를 참고하세요. 페이지 제목, 알림, 최대 길이가 있는 필드처럼 제한이 데이터의 일부라면
          문자열 자체를 자르세요.
        </P>
      </Section>

      <Section title="기본적으로 비공개">
        <P>
          자르기는 입력하는 즉시 브라우저에서 실행됩니다. 도구는 텍스트를 전송하거나 저장하지
          않습니다.
        </P>
      </Section>

      <Section title="관련 도구">
        <List>
          <Item>
            제한을 정하기 전에{" "}
            <ToolLink id="text-analyzer" locale="ko">문자, 단어, 줄 수 세기</ToolLink>.
          </Item>
          <Item>
            제목으로{" "}
            <ToolLink id="slug-generator" locale="ko">URL 슬러그 생성하기</ToolLink>.
          </Item>
          <Item>
            공백이 제한을 잡아먹지 않도록 먼저{" "}
            <ToolLink id="whitespace-remover" locale="ko">불필요한 공백 정리하기</ToolLink>.
          </Item>
          <Item>
            표시용으로 줄이기 전에{" "}
            <ToolLink id="address-checksum" locale="ko">Ethereum 주소 체크섬 확인하기</ToolLink>.
          </Item>
        </List>
      </Section>
    </>
  ),
  faqs: [
    {
      question: "말줄임표도 최대 길이에 포함되나요?",
      answer:
        "네. 최대 길이 20과 기본 점 세 개 말줄임표를 쓰면 텍스트는 최대 17자까지 남으므로 결과는 절대 20자를 넘지 않습니다. 제한이 말줄임표보다 크지 않으면 말줄임표 자체가 길이에 맞게 줄어듭니다.",
    },
    {
      question: "단어를 반으로 자르지 않고 줄이려면 어떻게 하나요?",
      answer:
        "단어 경계 존중을 켜 두세요. 자르는 위치가 가장 가까운 공백으로 물러나므로 결과가 제한보다 몇 글자 짧을 수 있습니다. The quick brown fox jumps over the lazy dog을 20자로 자르면 The quick brown f... 대신 The quick brown...이 됩니다.",
    },
    {
      question: "지갑 주소나 해시를 가운데에서 줄이려면 어떻게 하나요?",
      answer:
        "생략 위치로 가운데를 고르고 원하는 길이를 설정하세요. Ethereum 주소를 최대 길이 13으로 줄이면 처음 다섯 글자와 마지막 다섯 글자 사이에 ...이 들어갑니다. 예: 0x71C...8976F.",
    },
    {
      question: "이모지와 악센트가 붙은 글자는 어떻게 계산되나요?",
      answer:
        "각각 한 글자로 계산됩니다. 도구는 눈에 보이는 문자인 grapheme cluster를 세므로 이모지, 국기, 결합 악센트가 붙은 글자는 한 번만 세고 절대 반으로 자르지 않습니다. JavaScript의 String length는 대신 UTF-16 코드 단위를 세므로 이모지에 대해 더 큰 숫자를 냅니다.",
    },
  ],
};
