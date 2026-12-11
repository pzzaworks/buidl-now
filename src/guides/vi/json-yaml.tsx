import type { ToolGuide } from "@/guides/types";
import { C, Ext, Item, List, P, Pre, Section, SubSection, Table, ToolLink } from "@/guides/blocks";

// Every output and error message below is asserted in
// src/tools/__tests__/json-yaml-guide.test.tsx (JSON parser messages as produced by V8).

export const guide: ToolGuide = {
  heading: "Trình chuyển đổi JSON sang YAML, và YAML ngược lại sang JSON",
  features: [
    "Chuyển JSON sang YAML dạng khối ngay khi bạn gõ",
    "Chuyển YAML ngược lại sang JSON với thụt lề 2 dấu cách",
    "Chỉnh sửa hai chiều: gõ vào trường nào cũng được",
    "Đặt trong dấu nháy các chuỗi mà nếu không sẽ bị đọc thành số, boolean, null hoặc ngày",
    "Đọc YAML 1.2 đầy đủ: danh sách mapping, kiểu flow, chú thích, chuỗi khối, anchor và merge key",
    "Thông báo lỗi kèm dòng và cột",
    "Nút Hoán đổi để đảo chiều và chuyển đổi",
  ],
  body: (
    <>
      <Section title="Chuyển đổi giữa JSON và YAML">
        <P>
          Trang có hai trường, <strong>JSON</strong> ở trên và <strong>YAML</strong> ở dưới. Gõ
          hoặc dán vào một trong hai và trường còn lại sẽ cập nhật ngay khi bạn gõ. JSON trở thành
          YAML với thụt lề 2 dấu cách mỗi cấp; YAML trở thành JSON được định dạng đẹp với 2 dấu
          cách.
        </P>
        <Pre label="JSON">{`{"name":"Ada","born":1815,"active":false,"languages":["English","French"],"address":{"city":"London","zip":null}}`}</Pre>
        <Pre label="YAML">{`name: Ada
born: 1815
active: false
languages:
  - English
  - French
address:
  city: London
  zip: null`}</Pre>
        <P>
          Object trở thành các khối <C>key: value</C> thụt lề và mảng trở thành danh sách với các
          mục <C>- </C>. Một object nằm trong mảng bắt đầu ngay trên dòng có dấu gạch:
        </P>
        <Pre label="Mảng các object">{`{"users":[{"name":"Ada","born":1815},{"name":"Alan","born":1912}]}

users:
  - name: Ada
    born: 1815
  - name: Alan
    born: 1912`}</Pre>
        <P>
          Nút tròn giữa hai trường, <strong>Hoán đổi</strong>, đảo chiều chuyển đổi: trường YAML
          chuyển lên trên, và JSON bên dưới được chuyển đổi lại từ YAML đó. Nhấn lần nữa để đưa
          JSON trở lại phía trên. Cả hai trường vẫn chỉnh sửa được trong cả hai trường hợp.
        </P>
      </Section>

      <Section title="Tóm tắt về JSON và YAML">
        <P>
          <Ext href="https://www.rfc-editor.org/rfc/rfc8259">JSON</Ext> dùng dấu ngoặc nhọn, ngoặc
          vuông và chuỗi trong dấu nháy. <Ext href="https://yaml.org/spec/1.2.2/">YAML 1.2</Ext>{" "}
          mô tả cùng dữ liệu đó bằng thụt lề và được thiết kế như một tập cha của JSON, nên hầu hết
          trình phân tích YAML cũng đọc được JSON. YAML dạng khối là thứ mọi người thường tự viết
          tay trong các tệp cấu hình. Bảng dưới cho thấy các thành phần chính tương ứng với nhau
          thế nào:
        </P>
        <Table
          caption="JSON và YAML mà công cụ này viết ra"
          head={["JSON", "YAML do công cụ viết ra"]}
          rows={[
            [<C key="j">{`{"city":"London"}`}</C>, <C key="y">city: London</C>],
            [<C key="j">true, false, null</C>, <C key="y">true, false, null</C>],
            [<C key="j">1815</C>, <C key="y">1815</C>],
            [<C key="j">{`"1.0"`}</C>, <C key="y">&apos;1.0&apos;</C>],
            [<C key="j">{`[]`}</C>, <C key="y">{`[]`}</C>],
          ]}
        />
      </Section>

      <Section title="Chuỗi giữ nguyên kiểu">
        <P>
          Chuỗi thông thường được viết không có dấu nháy. Một chuỗi mà trình phân tích YAML sẽ đọc
          thành thứ khác, hoặc chứa cú pháp YAML, được viết trong dấu nháy đơn để nó vẫn là chuỗi
          khi YAML được đọc lại:
        </P>
        <Pre label="Các chuỗi cần dấu nháy">{`{"version":"1.0","note":"a: b","answer":"yes","date":"2024-01-01","empty":"","list":[],"obj":{}}

version: '1.0'
note: 'a: b'
answer: 'yes'
date: '2024-01-01'
empty: ''
list: []
obj: {}`}</Pre>
        <List>
          <Item>
            Nếu không, <C>&apos;1.0&apos;</C> sẽ là số 1, còn <C>&apos;yes&apos;</C> và{" "}
            <C>&apos;2024-01-01&apos;</C> được đặt trong dấu nháy vì các trình phân tích YAML 1.1,
            vẫn được nhiều công cụ dùng, đọc chúng thành boolean và ngày.
          </Item>
          <Item>
            <C>&apos;a: b&apos;</C> được đặt trong dấu nháy vì dấu hai chấm theo sau là dấu cách
            sẽ bắt đầu một mapping mới.
          </Item>
          <Item>
            Chuỗi, mảng và object rỗng được viết thành <C>&apos;&apos;</C>, <C>[]</C> và{" "}
            <C>{`{}`}</C>, để chúng không biến thành <C>null</C>.
          </Item>
        </List>
        <P>Một chuỗi có ngắt dòng trở thành một khối literal:</P>
        <Pre label="Chuỗi nhiều dòng">{`{"script":"echo one\\necho two"}

script: |-
  echo one
  echo two`}</Pre>
        <P>
          JSON không hợp lệ sẽ hiển thị thông báo của trình phân tích trong trình duyệt, ví dụ{" "}
          <C>Expected double-quoted property name in JSON at position 15 (line 1 column 16)</C>{" "}
          cho <C>{`{"name": "Ada",}`}</C> trên các trình duyệt dựa trên Chromium.
        </P>
      </Section>

      <Section title="Đọc YAML">
        <P>
          Chiều YAML sang JSON dùng một trình phân tích YAML 1.2 hoàn chỉnh (js-yaml với core
          schema). Danh sách mapping, collection kiểu flow và chú thích sau một giá trị đều hoạt
          động:
        </P>
        <Pre label="YAML">{`users:
  - name: Ada
    born: 1815
tags: [a, b]
port: "8080"
url: https://example.com # home`}</Pre>
        <Pre label="JSON">{`{
  "users": [
    {
      "name": "Ada",
      "born": 1815
    }
  ],
  "tags": [
    "a",
    "b"
  ],
  "port": "8080",
  "url": "https://example.com"
}`}</Pre>
        <SubSection title="Chuỗi khối, anchor và merge key">
          <P>
            <C>|</C> giữ nguyên ngắt dòng còn <C>&gt;</C> gộp các dòng thành một, nên{" "}
            <C>folded: &gt;</C> trên các dòng <C>one</C> và <C>two</C> cho ra{" "}
            <C>&quot;one two\n&quot;</C> trong khi <C>literal: |</C> cho ra{" "}
            <C>&quot;one\ntwo\n&quot;</C>. Anchor, alias và merge key <C>&lt;&lt;</C>, thường gặp
            trong các tệp Docker Compose và CI, đều được phân giải:
          </P>
          <Pre label="Merge key">{`base: &base
  image: node
  port: 80
web:
  <<: *base
  port: 8080`}</Pre>
          <Pre label="JSON">{`{
  "base": {
    "image": "node",
    "port": 80
  },
  "web": {
    "image": "node",
    "port": 8080
  }
}`}</Pre>
        </SubSection>
        <SubSection title="Giá trị được gán kiểu như thế nào">
          <List>
            <Item>
              Dấu nháy chỉ bị bỏ khi bao quanh toàn bộ giá trị, nên{" "}
              <C>title: &quot;It&apos;s fine&quot;</C> cho ra <C>&quot;It&apos;s fine&quot;</C>.
            </Item>
            <Item>
              Số không có dấu nháy là số: <C>version: 1.10</C> cho ra <C>1.1</C>. Hãy đặt nó trong
              dấu nháy, <C>&quot;1.10&quot;</C>, để giữ nguyên văn bản.
            </Item>
            <Item>
              Core schema của YAML 1.2 được sử dụng, nên <C>yes</C>, <C>no</C>, <C>on</C> và{" "}
              <C>off</C> vẫn là chuỗi, và các ngày như <C>2024-01-01</C> vẫn là chuỗi thay vì bị
              chuyển thành timestamp.
            </Item>
            <Item>
              <C>.inf</C> và <C>.nan</C> không có tương đương trong JSON và trở thành <C>null</C>.
            </Item>
          </List>
        </SubSection>
        <SubSection title="Lỗi">
          <P>
            Lỗi cú pháp nêu rõ dòng và cột, kèm các dòng gây lỗi được in bên dưới. Một khóa lặp lại
            trong cùng một mapping là lỗi, đúng như đặc tả YAML yêu cầu: <C>a: 1</C> theo sau bởi{" "}
            <C>a: 2</C> cho ra <C>Dòng 2, cột 1: duplicated mapping key</C>. Trường JSON chỉ chứa
            một giá trị, nên một tệp có nhiều document phân tách bằng <C>---</C> sẽ cho ra{" "}
            <C>expected a single document in the stream, but found more</C>;{" "}
            <ToolLink id="yaml-validator" locale="vi">
              Trình xác thực YAML
            </ToolLink>{" "}
            đọc những tệp như vậy thành một mảng.
          </P>
        </SubSection>
      </Section>

      <Section title="Riêng tư theo mặc định">
        <P>
          Cả hai chiều đều chạy trong trình duyệt của bạn. Công cụ không gửi yêu cầu mạng nào kèm
          đầu vào của bạn và không lưu trữ nó, nên các tệp cấu hình có hostname hay thiết lập nội
          bộ vẫn ở lại trên thiết bị của bạn. Dù vậy, hãy gỡ các bí mật như API key ra khỏi tệp
          trước khi dán nó vào bất cứ đâu trên một máy tính dùng chung.
        </P>
      </Section>

      <Section title="Công cụ liên quan">
        <List>
          <Item>
            <ToolLink id="json-formatter" locale="vi">
              Trình định dạng JSON
            </ToolLink>{" "}
            xác thực và định dạng đẹp phía JSON.
          </Item>
          <Item>
            <ToolLink id="yaml-validator" locale="vi">
              Trình xác thực YAML
            </ToolLink>{" "}
            kiểm tra một tệp YAML, kể cả tệp có nhiều document.
          </Item>
          <Item>
            <ToolLink id="toml-json" locale="vi">
              TOML sang JSON
            </ToolLink>{" "}
            xử lý định dạng cấu hình phổ biến còn lại.
          </Item>
          <Item>
            <ToolLink id="xml-json" locale="vi">
              XML sang JSON
            </ToolLink>{" "}
            và{" "}
            <ToolLink id="csv-json" locale="vi">
              CSV sang JSON
            </ToolLink>{" "}
            chuyển đổi dữ liệu từ các định dạng khác.
          </Item>
          <Item>
            <ToolLink id="text-comparer" locale="vi">
              Trình so sánh văn bản
            </ToolLink>{" "}
            cho thấy những gì đã thay đổi giữa hai phiên bản của một cấu hình.
          </Item>
        </List>
      </Section>
    </>
  ),
  faqs: [
    {
      question: "Làm sao chuyển JSON sang YAML?",
      answer:
        "Dán JSON vào trường JSON. Trường YAML sẽ được điền ngay khi bạn gõ, với thụt lề 2 dấu cách, object thành các khối key: value và mảng thành danh sách gạch đầu dòng. Các chuỗi có thể bị đổi kiểu, như \"1.0\" hay \"yes\", được đặt trong dấu nháy.",
    },
    {
      question: "Tôi có thể chuyển YAML sang JSON bằng công cụ này không?",
      answer:
        "Có. Gõ hoặc dán YAML vào trường YAML, hoặc nhấn Hoán đổi để đưa nó lên trên. Công cụ dùng một trình phân tích YAML 1.2 đầy đủ, nên danh sách mapping, kiểu flow như [a, b], chú thích, chuỗi khối | và >, anchor và merge key đều hoạt động. Khóa trùng lặp và lỗi cú pháp được báo kèm dòng và cột.",
    },
    {
      question: "Vì sao chuỗi của tôi bị đặt trong dấu nháy trong YAML?",
      answer:
        "Nếu không có dấu nháy, trình phân tích YAML sẽ đọc nó thành kiểu khác hoặc thành cú pháp YAML: \"1.0\" thành số, \"yes\" thành boolean trong YAML 1.1, \"2024-01-01\" thành ngày, \"a: b\" thành mapping lồng nhau. Dấu nháy giữ nó là chuỗi khi YAML được đọc lại.",
    },
    {
      question: "YAML có phải là tập cha của JSON không?",
      answer:
        "YAML 1.2 được thiết kế để JSON hợp lệ cũng là YAML hợp lệ, nên hầu hết trình phân tích YAML có thể đọc trực tiếp JSON. Chuyển sang YAML dạng khối chủ yếu là để dễ đọc hơn.",
    },
  ],
};
