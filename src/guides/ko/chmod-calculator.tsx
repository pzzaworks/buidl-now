import type { ToolGuide } from "@/guides/types";
import { C, Ext, Item, List, P, Pre, Section, Table, ToolLink } from "@/guides/blocks";

// Every conversion below is asserted against the tool in
// src/tools/__tests__/chmod-calculator-guide.test.tsx.

const digitRows = [
  ["0", "---", "접근 불가"],
  ["1", "--x", "실행만 가능"],
  ["2", "-w-", "쓰기만 가능"],
  ["3", "-wx", "쓰기 및 실행"],
  ["4", "r--", "읽기만 가능"],
  ["5", "r-x", "읽기 및 실행"],
  ["6", "rw-", "읽기 및 쓰기"],
  ["7", "rwx", "읽기, 쓰기 및 실행"],
].map(([digit, symbolic, meaning]) => [<C key="d">{digit}</C>, <C key="s">{symbolic}</C>, meaning]);

export const guide: ToolGuide = {
  heading: "chmod 계산기: 8진수와 심볼릭 파일 권한",
  features: [
    "체크박스로 소유자, 그룹, 기타 사용자의 읽기, 쓰기, 실행 권한 설정",
    "3자리 또는 4자리 8진수 모드를 rwx 표기로, 그리고 그 반대로 변환",
    "setuid, setgid, 스티키 비트 지원 (심볼릭 형식의 s, S, t, T 포함)",
    "읽을 수 없는 입력에 대한 명확한 오류 표시",
    "바로 복사할 수 있는 chmod 명령어",
    "755, 644, 777, 700, 600, 444 프리셋",
    "역할별 권한 분석 표",
  ],
  body: (
    <>
      <Section title="chmod 값 계산하기">
        <P>
          이 계산기는 같은 권한을 세 가지 방식으로 보여 주며 항상 동기화합니다.{" "}
          <strong>소유자 (User)</strong>, <strong>그룹</strong>, <strong>기타 (World)</strong>
          마다 <strong>읽기 (r)</strong>, <strong>쓰기 (w)</strong>, <strong>실행 (x)</strong>{" "}
          체크박스를 선택하거나, <strong>숫자 (8진수)</strong>에 숫자 세 자리 또는 네 자리를
          입력하거나, <strong>심볼릭</strong>에 문자 아홉 개를 입력하세요. 어느 쪽을 바꾸든
          나머지 두 곳이 따라 바뀝니다.
        </P>
        <P>
          입력란 아래의 <strong>chmod 명령어</strong>에는 실행할 명령어가 표시됩니다. 예를 들면{" "}
          <C>chmod 640 filename</C>과 같으며, 복사한 뒤 <C>filename</C>을 실제 경로로 바꾸면
          됩니다. <strong>일반 프리셋</strong> 버튼은 755, 644, 777, 700, 600, 444를 불러오고,{" "}
          <strong>기본값으로 초기화 (755)</strong>는 <C>rwxr-xr-x</C>로 되돌리며,{" "}
          <strong>권한 분석</strong> 표는 역할마다 4, 2, 1 비트와 숫자, rwx 세 글자를
          나열합니다.
        </P>
      </Section>

      <Section title="8진수 권한의 작동 방식">
        <P>
          세 역할은 각각 8진수 한 자리를 가지며, 이 숫자는 읽기(4), 쓰기(2), 실행(1)을 더해
          만듭니다. 첫 번째 자리는 파일 소유자, 두 번째는 파일의 그룹, 세 번째는 그 밖의 모든
          사용자입니다. <C>640</C>을 입력하면 <C>rw-r-----</C>가 됩니다. 소유자는 읽고 쓸 수
          있고(4 + 2), 그룹은 읽을 수 있으며(4), 나머지는 아무 권한도 없습니다(0). 심볼릭에{" "}
          <C>rwxr-x---</C>를 입력하면 <C>750</C>이 나옵니다.
        </P>
        <Table caption="8진수 권한 숫자" head={["숫자", "심볼릭", "의미"]} rows={digitRows} />
        <P>
          이 형식은 POSIX에서 정의합니다. 전체 문법은{" "}
          <Ext href="https://pubs.opengroup.org/onlinepubs/9699919799/utilities/chmod.html">
            chmod 명세
          </Ext>
          와{" "}
          <Ext href="https://www.gnu.org/software/coreutils/manual/html_node/chmod-invocation.html">
            GNU coreutils 매뉴얼
          </Ext>
          을 참고하세요.
        </P>
      </Section>

      <Section title="자주 쓰는 권한 값">
        <Table
          caption="자주 쓰는 chmod 값과 사용처"
          head={["8진수", "심볼릭", "일반적인 용도"]}
          rows={[
            [<C key="o">755</C>, <C key="s">rwxr-xr-x</C>, "디렉터리, 그리고 누구나 실행할 수 있는 스크립트와 바이너리"],
            [<C key="o">644</C>, <C key="s">rw-r--r--</C>, "일반 파일: 웹 페이지, 설정 파일, 소스 코드"],
            [<C key="o">700</C>, <C key="s">rwx------</C>, "~/.ssh 같은 비공개 디렉터리"],
            [<C key="o">600</C>, <C key="s">rw-------</C>, "비밀 정보: SSH 개인 키, .env 파일, 토큰"],
            [<C key="o">444</C>, <C key="s">r--r--r--</C>, "아무도 수정하면 안 되는 파일"],
            [<C key="o">777</C>, <C key="s">rwxrwxrwx</C>, "누구나 변경하거나 교체할 수 있으므로 피해야 함"],
          ]}
        />
        <P>
          &quot;permission denied&quot; 오류를 해결하려고 777을 쓰면 대개 진짜 문제를 가리게
          됩니다. 진짜 원인은 소유자나 그룹이 잘못된 경우가 가장 많습니다. 모드를 넓히기 전에{" "}
          <C>ls -l</C>로 확인하고 <C>chown</C>으로 고치세요. 또한 OpenSSH는 다른 사용자가 읽을
          수 있는 개인 키를 사용하지 않으므로 키에는 600(또는 400)이 필요합니다.
        </P>
      </Section>

      <Section title="파일과 디렉터리의 차이">
        <P>같은 비트라도 디렉터리에서는 의미가 다릅니다.</P>
        <List>
          <Item>
            <strong>r</strong>은 디렉터리 안의 이름 목록을 볼 수 있게 합니다.
          </Item>
          <Item>
            <strong>w</strong>는 (x와 함께) 디렉터리 안의 항목을 만들고, 이름을 바꾸고, 삭제할
            수 있게 합니다.
          </Item>
          <Item>
            <strong>x</strong>는 디렉터리에 들어가 그 안의 파일에 접근할 수 있게 합니다. x
            없이 읽기 권한만 있으면 이름은 볼 수 있지만 파일에는 접근할 수 없습니다.
          </Item>
        </List>
        <P>
          그래서 디렉터리는 보통 755나 700, 파일은 644나 600을 사용합니다. 재귀적으로{" "}
          <C>chmod -R 644</C>를 실행하면 모든 디렉터리에서 x가 빠져 그 안으로 들어갈 수 없게
          됩니다. 대문자 <C>X</C>를 사용하세요. 이 옵션은 디렉터리와 이미 실행 권한이 있는
          파일에만 실행 권한을 추가합니다.
        </P>
        <Pre label="Shell">{`
chmod 640 notes.txt            # same as: chmod u=rw,g=r,o= notes.txt
chmod -R u=rwX,go=rX site/     # directories 755, plain files 644
stat -c '%a %A' notes.txt      # Linux: 640 -rw-r-----
stat -f '%Lp %Sp' notes.txt    # macOS: 640 -rw-r-----
`}</Pre>
      </Section>

      <Section title="setuid, setgid, 스티키 비트">
        <P>
          나머지 세 자리 앞에 오는 네 번째 8진수 자리에는 특수 비트가 들어갑니다. setuid(4),
          setgid(2), 스티키(1)입니다. <strong>숫자 (8진수)</strong>에 4자리 모드를 입력하거나{" "}
          <strong>특수 비트</strong> 아래의 <strong>Setuid (4)</strong>,{" "}
          <strong>Setgid (2)</strong>, <strong>스티키 (1)</strong> 체크박스를 선택하세요. 특수
          비트가 하나도 설정되지 않으면 모드는 세 자리로 표시되므로 <C>0755</C>는{" "}
          <C>chmod 755 filename</C>이 됩니다.
        </P>
        <Table
          caption="특수 권한 비트"
          head={["8진수", "심볼릭", "의미"]}
          rows={[
            [<C key="o">4755</C>, <C key="s">rwsr-xr-x</C>, "Setuid: 프로그램이 파일 소유자 권한으로 실행됨 (passwd, sudo)"],
            [<C key="o">2755</C>, <C key="s">rwxr-sr-x</C>, "Setgid: 파일의 그룹 권한으로 실행됨. 디렉터리에서는 새 파일이 디렉터리의 그룹을 상속함"],
            [<C key="o">1777</C>, <C key="s">rwxrwxrwt</C>, "/tmp 같은 공유 디렉터리의 스티키 비트: 파일 소유자만 해당 파일을 삭제할 수 있음"],
            [<C key="o">4644</C>, <C key="s">rwSr--r--</C>, "실행 권한 없는 setuid, 대문자 S로 표시됨 (대개 실수)"],
          ]}
        />
        <P>
          심볼릭 형식에서 특수 비트는 한 역할의 실행 문자 자리를 대신합니다. setuid는 소유자
          자리의 <C>s</C>, setgid는 그룹 자리의 <C>s</C>, 스티키는 마지막 자리의 <C>t</C>로
          표시됩니다. 소문자는 실행 권한도 설정되어 있다는 뜻이고, 대문자 <C>S</C>나 <C>T</C>는
          실행 권한이 없다는 뜻이므로 <C>rwxrwxrwT</C>는 <C>1776</C>입니다. GNU chmod는 3자리
          모드를 지정하면 디렉터리의 setuid와 setgid 비트를 그대로 유지합니다. 이 비트를
          지우려면 <C>chmod 00755 dir</C>처럼 앞에 0을 명시적으로 붙이세요.
        </P>
      </Section>

      <Section title="계산기가 다루지 않는 것">
        <List>
          <Item>
            <strong>상대적 심볼릭 모드.</strong> <C>u+x</C>, <C>g-w</C>, <C>a=r</C>도 chmod
            문법이지만 심볼릭 필드는 <C>S</C>와 <C>T</C>를 제외하면 소문자로 된 아홉 글자{" "}
            <C>rwxr-xr-x</C> 형식만 받습니다.
          </Item>
          <Item>
            <strong>파일 유형 문자.</strong> <C>ls -l</C>은 <C>-rw-r--r--</C>나{" "}
            <C>drwxr-xr-x</C>처럼 열 글자를 출력합니다. 마지막 아홉 글자만 붙여 넣으세요.
          </Item>
        </List>
        <P>
          심볼릭의 각 자리는 해당 자리의 문자나 <C>-</C>만 받으므로 <C>wr-r--r--</C>는 다른
          값으로 해석되지 않고 거부됩니다. 형식에 맞지 않는 입력(7보다 큰 숫자, 세 자리보다 적은
          숫자, 잘못된 위치의 문자, 대문자 <C>RWX</C>)을 넣으면 필드 아래에{" "}
          <C>잘못된 모드입니다. 755나 4755처럼 3자리 또는 4자리 8진수 (0-7)를 입력하세요.</C>{" "}
          같은 오류가 표시되고, 입력을 고칠 때까지 다른 보기는 마지막으로 유효했던 값을
          유지합니다.
        </P>
        <P>
          새 파일의 모드는 프로세스의 <C>umask</C>에서 정해집니다. 흔히 쓰는 umask <C>022</C>
          에서는 파일이 644(666에서 022를 마스킹), 디렉터리가 755로 시작합니다.
        </P>
      </Section>

      <Section title="개인정보 보호 및 관련 도구">
        <P>
          모든 계산은 브라우저에서 이루어지며 입력한 내용은 어디에도 전송되지 않습니다. 다른
          8진수, 2진수, 16진수 변환에는{" "}
          <ToolLink id="number-base" locale="ko">진법 변환기</ToolLink>를 사용하세요. 서버를
          설정할 때는 <ToolLink id="crontab-guru" locale="ko">crontab Guru</ToolLink>가 cron
          일정을 설명해 주고, <ToolLink id="cidr-calculator" locale="ko">CIDR 계산기</ToolLink>
          가 방화벽 범위를 계산해 줍니다.
        </P>
      </Section>
    </>
  ),
  faqs: [
    {
      question: "chmod 755는 무슨 뜻인가요?",
      answer:
        "755는 rwxr-xr-x입니다. 소유자는 읽기, 쓰기, 실행이 가능하고(7 = 4 + 2 + 1), 그룹과 그 밖의 모든 사용자는 읽기와 실행은 가능하지만 쓰기는 할 수 없습니다(5 = 4 + 1). 디렉터리와 다른 사람이 실행할 수 있는 스크립트나 프로그램에 흔히 쓰는 모드입니다.",
    },
    {
      question: "chmod 644와 755의 차이는 무엇인가요?",
      answer:
        "둘 다 소유자만 쓸 수 있습니다. 644(rw-r--r--)는 누구에게도 실행 권한을 주지 않으므로 일반 파일에 적합합니다. 755(rwxr-xr-x)는 모든 사용자에게 실행 권한을 추가하는데, 디렉터리에 들어가거나 스크립트를 실행하려면 이 권한이 필요합니다.",
    },
    {
      question: "rwx 권한을 숫자로 어떻게 변환하나요?",
      answer:
        "아홉 글자를 세 글자씩 세 그룹으로 나누고, 각 그룹에서 r은 4, w는 2, x는 1을 더하세요. rw-r-----는 6, 4, 0이 되므로 640입니다. 문자열을 심볼릭 필드에 입력하면 계산기가 숫자와 chmod 명령어를 보여 줍니다.",
    },
    {
      question: "계산기가 setuid, setgid, 스티키 비트를 지원하나요?",
      answer:
        "네. 4755, 2755, 1777 같은 4자리 모드를 입력하거나, Setuid (4), Setgid (2), 스티키 (1) 체크박스를 선택하거나, 심볼릭 필드의 실행 자리에 s, S, t, T를 입력하세요. 4755는 rwsr-xr-x로, 1777은 rwxrwxrwt로 표시됩니다.",
    },
    {
      question: "chmod 777은 왜 좋지 않나요?",
      answer:
        "777은 시스템의 모든 사용자가 파일을 변경하거나 교체할 수 있게 하고, 디렉터리라면 그 안의 어떤 파일이든 삭제할 수 있게 합니다. 권한 오류의 진짜 원인은 대개 잘못된 소유자나 그룹이므로 777로는 거의 해결되지 않습니다. chown으로 소유권을 고치고 755나 644를 사용하세요.",
    },
  ],
};
