import type { ToolGuide } from "@/guides/types";
import { C, Ext, Item, List, P, Pre, Section, Table, ToolLink } from "@/guides/blocks";

// Every parsed result and error message below is asserted in
// src/tools/__tests__/yaml-validator-guide.test.tsx.

export const guide: ToolGuide = {
  heading: "Trình xác thực YAML: kiểm tra YAML và xem nó dưới dạng JSON",
  features: [
    "Kiểm tra YAML 1.2 và hiển thị kết quả phân tích dưới dạng JSON",
    "Mapping, list, list gồm các mapping và flow collection",
    "Chuỗi khối dạng literal và folded (| và >)",
    "Anchor, alias và merge key <<",
    "Nhiều tài liệu phân tách bằng --- được hiển thị thành một mảng JSON",
    "Khóa trùng lặp và lỗi cú pháp được báo kèm dòng và cột",
    "Sao chép JSON chỉ với một cú nhấp",
  ],
  body: (
    <>
      <Section title="Xác thực YAML">
        <P>
          Dán YAML vào <strong>Đầu vào YAML</strong> và nhấn <strong>Xác thực YAML</strong>. Một
          dải thông báo <strong>YAML hợp lệ</strong> màu xanh lá nghĩa là văn bản đã được phân
          tích, và kết quả hiện bên dưới trong <strong>Phân tích thành JSON</strong>, thụt lề 2
          khoảng trắng và sẵn sàng để sao chép. Một dải thông báo <strong>YAML không hợp lệ</strong>{" "}
          màu đỏ đi kèm một thông báo nêu rõ dòng và cột, cùng các dòng xung quanh chỗ có vấn đề.{" "}
          <strong>Đặt lại</strong> xóa mọi thứ.
        </P>
        <Pre label="Đầu vào YAML">{`
server:
  host: localhost
  port: 8080
  debug: true
db: ~
`}</Pre>
        <Pre label="Phân tích thành JSON">{`
{
  "server": {
    "host": "localhost",
    "port": 8080,
    "debug": true
  },
  "db": null
}
`}</Pre>
        <P>
          Xem JSON là cách nhanh nhất để xác nhận YAML có đúng ý bạn hay không: ở đây <C>8080</C>{" "}
          đã thành số, <C>true</C> thành boolean và <C>~</C> thành null, còn thụt lề đã biến{" "}
          <C>host</C>, <C>port</C> và <C>debug</C> thành con của <C>server</C>.
        </P>
      </Section>

      <Section title="Những gì trình xác thực hiểu được">
        <P>
          Công cụ phân tích bằng js-yaml, một bản triển khai đầy đủ của{" "}
          <Ext href="https://yaml.org/spec/1.2.2/">đặc tả YAML 1.2</Ext>, dùng core schema cộng
          thêm merge key <C>&lt;&lt;</C>. Như vậy là đủ cho những gì manifest Kubernetes, workflow
          GitHub Actions và tệp Docker Compose sử dụng:
        </P>
        <List>
          <Item>
            <strong>List</strong>: <C>hobbies:</C> theo sau là <C>{"  - reading"}</C> và{" "}
            <C>{"  - coding"}</C> cho ra <C>{`"hobbies": ["reading", "coding"]`}</C>. List gồm các
            mapping, list ở cấp cao nhất và list được viết cùng mức thụt lề với khóa của nó cũng
            đều dùng được.
          </Item>
          <Item>
            <strong>Flow collection</strong>: <C>tags: [a, b]</C> cho ra một mảng và{" "}
            <C>{"limits: {cpu: 1, memory: 512Mi}"}</C> cho ra một object.
          </Item>
          <Item>
            <strong>Chú thích</strong>: mọi thứ từ dấu <C>#</C> đứng sau một khoảng trắng đến cuối
            dòng đều bị bỏ qua, nên <C>port: 8080 # comment</C> cho ra số <C>8080</C>.
          </Item>
          <Item>
            <strong>Chuỗi khối</strong>: <C>|</C> giữ nguyên ngắt dòng còn <C>&gt;</C> gộp các
            dòng thành một, nên <C>&gt;</C> trên các dòng <C>line one</C> và <C>line two</C> cho ra{" "}
            <C>&quot;line one line two\n&quot;</C>.
          </Item>
          <Item>
            <strong>Anchor và merge key</strong>: <C>&lt;&lt;: *base</C> sao chép các khóa của
            mapping được gắn anchor <C>&amp;base</C>, và các khóa viết cạnh nó sẽ được ưu tiên.
          </Item>
          <Item>
            <strong>Nhiều tài liệu</strong>: một dòng <C>---</C> bắt đầu một tài liệu mới. Một tài
            liệu được hiển thị bằng giá trị JSON của nó; <C>a: 1</C>, <C>---</C>, <C>b: 2</C> được
            hiển thị thành <C>{`[{"a": 1}, {"b": 2}]`}</C> kèm ghi chú{" "}
            <C>2 tài liệu, hiển thị dưới dạng mảng JSON</C>.
          </Item>
        </List>
        <P>
          Bất kỳ giá trị YAML nào cũng là một tài liệu hợp lệ, nên một câu bình thường như{" "}
          <C>just text</C> vẫn hợp lệ và được phân tích thành chuỗi{" "}
          <C>&quot;just text&quot;</C>.
        </P>
      </Section>

      <Section title="Thông báo lỗi">
        <P>
          Lỗi đến từ trình phân tích và được hiển thị kèm dòng và cột đếm từ 1, theo sau là các
          dòng xung quanh chỗ có vấn đề với một dấu mũ ngay dưới vị trí chính xác. Với <C>a: 1</C>{" "}
          theo sau là <C>a: 2</C>:
        </P>
        <Pre label="YAML không hợp lệ">{`Line 2, column 1: duplicated mapping key

 1 | a: 1
 2 | a: 2
-----^`}</Pre>
        <Table
          caption="Các thông báo lỗi thường gặp và nguyên nhân"
          head={["Đầu vào", "Thông báo"]}
          rows={[
            [
              <>
                <C>a: 1</C>, rồi <C>a: 2</C>
              </>,
              <C key="m">Dòng 2, cột 1: duplicated mapping key</C>,
            ],
            [<C key="y">a: b: c</C>, <C key="m">Dòng 1, cột 5: bad indentation of a mapping entry</C>],
            [
              <>
                <C>a:</C>, <C>{"  b: 1"}</C>, rồi <C>{" c: 2"}</C>
              </>,
              <C key="m">Dòng 3, cột 2: bad indentation of a mapping entry</C>,
            ],
            [
              <C key="y">key: [1, 2</C>,
              <C key="m">Dòng 2, cột 1: unexpected end of the stream within a flow collection</C>,
            ],
            [
              <C key="y">name: &quot;unterminated</C>,
              <C key="m">
                Dòng 2, cột 1: unexpected end of the stream within a double quoted scalar
              </C>,
            ],
            [<C key="y">a: *missing</C>, <C key="m">Dòng 1, cột 12: unidentified alias &quot;missing&quot;</C>],
          ]}
        />
        <P>
          Khóa trùng lặp bị từ chối vì đặc tả YAML cấm điều đó; nhiều trình phân tích lại âm thầm
          giữ giá trị cuối cùng, khiến lỗi bị che giấu trong các tệp cấu hình dài. Một thông báo
          trỏ ra ngoài phần cuối của đầu vào, chẳng hạn dòng 2 của một tệp chỉ có một dòng, nghĩa
          là trình phân tích đã đến cuối trong khi vẫn còn thứ gì đó đang mở, thường là một dấu
          ngoặc hoặc dấu nháy.
        </P>
      </Section>

      <Section title="Những bất ngờ về kiểu dữ liệu cần lưu ý">
        <P>
          YAML đoán kiểu dữ liệu dựa trên hình dạng của giá trị, và kết quả JSON làm cho những phỏng
          đoán đó hiện rõ. Các giá trị không có dấu nháy trông giống số sẽ thành số, điều khiến
          nhiều người vấp phải với những giá trị thực ra là văn bản:
        </P>
        <Table
          caption="Các giá trị bị đổi kiểu"
          head={["YAML", "Được phân tích thành", "Cách sửa"]}
          rows={[
            [<C key="y">version: 1.10</C>, <C key="p">1.1</C>, <C key="f">{`version: "1.10"`}</C>],
            [<C key="y">zip: 01234</C>, <C key="p">1234</C>, <C key="f">{`zip: "01234"`}</C>],
            [<C key="y">hex: 0x1F</C>, <C key="p">31</C>, <C key="f">{`hex: "0x1F"`}</C>],
          ]}
        />
        <P>
          Các từ như <C>yes</C>, <C>no</C>, <C>on</C> và <C>off</C> vẫn là chuỗi ở đây, đúng như
          YAML 1.2, và ngày tháng như <C>2024-01-01</C> cũng vẫn là chuỗi. Các trình phân tích YAML
          1.1 cũ hơn, vẫn còn phổ biến trong một số công cụ, đọc chúng thành boolean và ngày tháng,
          nên hãy đặt chúng trong dấu nháy nếu một tệp được dùng chung giữa nhiều công cụ. Dấu nháy
          chỉ bị bỏ khi bao quanh toàn bộ giá trị: <C>title: &quot;It&apos;s fine&quot;</C> cho ra{" "}
          <C>&quot;It&apos;s fine&quot;</C>.
        </P>
      </Section>

      <Section title="Riêng tư theo mặc định">
        <P>
          Việc phân tích chạy trong trình duyệt của bạn. YAML không bị tải lên hay lưu trữ, nên cấu
          hình có hostname, cổng hay thông tin đăng nhập vẫn nằm trên máy của bạn. Dù vậy, hãy xóa
          các secret thật trước khi dán cấu hình vào bất cứ đâu.
        </P>
      </Section>

      <Section title="Công cụ liên quan">
        <List>
          <Item>
            <ToolLink id="json-yaml" locale="vi">
              Trình chuyển đổi JSON sang YAML
            </ToolLink>{" "}
            để chuyển đổi theo cả hai chiều ngay khi bạn gõ.
          </Item>
          <Item>
            <ToolLink id="json-formatter" locale="vi">
              Trình định dạng JSON
            </ToolLink>{" "}
            để xác thực và định dạng kết quả JSON.
          </Item>
          <Item>
            <ToolLink id="toml-json" locale="vi">
              Trình chuyển đổi TOML sang JSON
            </ToolLink>{" "}
            cho các tệp cấu hình TOML.
          </Item>
          <Item>
            <ToolLink id="xml-formatter" locale="vi">
              Trình định dạng XML
            </ToolLink>{" "}
            cho cấu hình XML.
          </Item>
          <Item>
            <ToolLink id="text-comparer" locale="vi">
              Trình so sánh văn bản
            </ToolLink>{" "}
            để so sánh hai phiên bản của một tệp cấu hình.
          </Item>
        </List>
      </Section>
    </>
  ),
  faqs: [
    {
      question: "Làm thế nào để xác thực YAML trực tuyến?",
      answer:
        "Dán YAML và nhấn Xác thực YAML. Nếu phân tích thành công, công cụ hiển thị YAML hợp lệ cùng kết quả dưới dạng JSON; nếu không, nó hiển thị YAML không hợp lệ kèm dòng và cột của chỗ có vấn đề cùng các dòng xung quanh.",
    },
    {
      question: "Trình xác thực có hỗ trợ list YAML không?",
      answer:
        "Có. List dạng khối với dấu gạch đầu dòng, list gồm các mapping, list ở cấp cao nhất và flow list như [a, b] đều được phân tích và hiển thị thành mảng JSON.",
    },
    {
      question: "Công cụ có phát hiện khóa trùng lặp không?",
      answer:
        "Có. Một khóa lặp lại trong cùng một mapping được báo là duplicated mapping key kèm dòng và cột, vì đặc tả YAML không cho phép điều đó.",
    },
    {
      question: "Tại sao số phiên bản của tôi đổi từ 1.10 thành 1.1?",
      answer:
        "Giá trị 1.10 không có dấu nháy trông giống số, nên nó được phân tích thành số 1.1. Hãy đặt trong dấu nháy những giá trị thực ra là văn bản, như số phiên bản, mã ZIP và chuỗi hex.",
    },
    {
      question: "Tôi có thể xác thực một tệp chứa nhiều tài liệu YAML không?",
      answer:
        "Có. Các tài liệu phân tách bằng --- đều được phân tích, và kết quả được hiển thị thành một mảng JSON với mỗi tài liệu là một phần tử.",
    },
  ],
};
