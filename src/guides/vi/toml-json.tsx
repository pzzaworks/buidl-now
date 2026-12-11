import type { ToolGuide } from "@/guides/types";
import { C, Ext, Item, List, P, Pre, Section, Table, ToolLink } from "@/guides/blocks";

// Every conversion and error message below is asserted in
// src/tools/__tests__/toml-json-guide.test.tsx.

export const guide: ToolGuide = {
  heading: "Chuyển đổi TOML sang JSON, và JSON ngược lại sang TOML",
  features: [
    "TOML sang JSON ngay khi bạn gõ, thụt lề 2 khoảng trắng",
    "JSON sang TOML ngay khi bạn gõ, có bảng và mảng bảng",
    "Phân tích TOML 1.0, bao gồm mảng nhiều kiểu, thời gian cục bộ và số nguyên 64 bit",
    "Lỗi phân tích trích dẫn dòng có vấn đề với dấu mũ chỉ ngay vị trí lỗi",
    "Nút hoán đổi để đổi chỗ nội dung của hai trường",
    "Chạy ngay trong trình duyệt của bạn",
  ],
  body: (
    <>
      <Section title="Chuyển đổi TOML và JSON theo cả hai chiều">
        <P>
          Dán TOML vào trường <strong>TOML</strong> và trường <strong>JSON</strong> bên dưới được
          điền ngay khi bạn gõ, thụt lề 2 khoảng trắng. Chiều ngược lại cũng được: sửa JSON thì
          TOML được viết lại. Nút tròn <strong>Hoán đổi</strong> đổi chỗ hai đoạn văn bản mà không
          chuyển đổi chúng. Khi văn bản bạn đang gõ không phân tích được, lỗi xuất hiện giữa hai
          trường và bên kia giữ kết quả hợp lệ gần nhất.
        </P>
        <Pre label="TOML (Cargo.toml)">{`
[package]
name = "my-app"
version = "0.1.0"
edition = "2021"

[dependencies]
serde = { version = "1.0", features = ["derive"] }
`}</Pre>
        <Pre label="JSON">{`
{
  "package": {
    "name": "my-app",
    "version": "0.1.0",
    "edition": "2021"
  },
  "dependencies": {
    "serde": {
      "version": "1.0",
      "features": [
        "derive"
      ]
    }
  }
}
`}</Pre>
        <P>
          Mỗi header <C>[table]</C> trở thành một đối tượng JSON lồng nhau, và các bảng nội tuyến
          như <C>{"{ version = \"1.0\" }"}</C> cũng trở thành đối tượng. Một mảng bảng, được viết
          bằng các header <C>[[servers]]</C> lặp lại, trở thành một mảng JSON gồm các đối tượng.
        </P>
      </Section>

      <Section title="JSON sang TOML">
        <P>
          Các giá trị đơn giản đứng trước, sau đó là một <C>[section]</C> cho mỗi đối tượng lồng
          nhau, và mảng đối tượng trở thành các khối <C>[[array]]</C>:
        </P>
        <Pre label="JSON">{`
{"name":"app","port":8080,"debug":false,"tags":["web","api"],"database":{"host":"localhost","pool":5}}
`}</Pre>
        <Pre label="TOML">{`
name = "app"
port = 8080
debug = false
tags = [ "web", "api" ]

[database]
host = "localhost"
pool = 5
`}</Pre>
        <P>
          Số được ghi thành chữ số thuần, nên <C>8080</C> vẫn là <C>8080</C>. TOML không có null,
          nên một <C>null</C> ở bất kỳ đâu trong JSON sẽ dừng việc chuyển đổi kèm một thông báo nêu
          đúng vị trí đó, ví dụ{" "}
          <C>TOML không có giá trị null. Hãy xóa servers[0].ip hoặc gán cho nó một giá trị.</C>{" "}
          Hãy xóa khóa đó hoặc gán cho nó một giá trị, chẳng hạn một chuỗi rỗng.
        </P>
      </Section>

      <Section title="Kiểu TOML ánh xạ sang JSON như thế nào">
        <P>
          TOML có nhiều kiểu hơn JSON, nên một số giá trị đổi dạng khi chuyển ra. Trình phân tích
          là <Ext href="https://github.com/squirrelchat/smol-toml">smol-toml</Ext>, cài đặt{" "}
          <Ext href="https://toml.io/en/v1.0.0">TOML 1.0</Ext>, bao gồm cả mảng trộn nhiều kiểu như{" "}
          <C>{`a = [1, "x"]`}</C>.
        </P>
        <Table
          caption="Giá trị TOML và JSON mà công cụ này tạo ra"
          head={["TOML", "JSON"]}
          rows={[
            [<C key="t">released = 1979-05-27T07:32:00Z</C>, <C key="j">{`"released": "1979-05-27T07:32:00.000Z"`}</C>],
            [<C key="t">off = 1979-05-27T00:32:00-07:00</C>, <C key="j">{`"off": "1979-05-27T00:32:00.000-07:00"`}</C>],
            [<C key="t">local = 1979-05-27T07:32:00</C>, <C key="j">{`"local": "1979-05-27T07:32:00.000"`}</C>],
            [<C key="t">day = 1979-05-27</C>, <C key="j">{`"day": "1979-05-27"`}</C>],
            [<C key="t">start = 07:32:00</C>, <C key="j">{`"start": "07:32:00.000"`}</C>],
            [<C key="t">hex = 0xff</C>, <C key="j">{`"hex": 255`}</C>],
            [<C key="t">under = 1_000_000</C>, <C key="j">{`"under": 1000000`}</C>],
            [<C key="t">big = 9007199254740993</C>, <C key="j">{`"big": 9007199254740993`}</C>],
            [<C key="t">inf = inf</C>, <C key="j">{`"inf": null`}</C>],
          ]}
        />
        <P>
          Ngày và giờ trở thành chuỗi giữ nguyên dạng gốc: date-time có offset giữ offset của nó,
          còn date-time, ngày và giờ cục bộ vẫn là cục bộ, có thêm mili giây. <C>inf</C> và{" "}
          <C>nan</C> không có dạng JSON nên được xuất thành <C>null</C>.
        </P>
        <P>
          Số nguyên TOML là 64 bit, nên các giá trị như <C>-9223372036854775808</C> được ghi vào
          JSON với đầy đủ mọi chữ số. Nhiều trình đọc JSON, kể cả <C>JSON.parse</C> của
          JavaScript, làm tròn số nguyên lớn hơn 2^53, nên hãy đọc những giá trị như vậy bằng một
          trình phân tích giữ được số nguyên lớn hoặc coi chúng là văn bản.
        </P>
      </Section>

      <Section title="Lỗi và trường hợp đặc biệt">
        <P>
          Lỗi TOML nêu vấn đề trước, rồi trích dẫn các dòng xung quanh kèm số dòng và một dấu mũ
          dưới cột bị lỗi:
        </P>
        <Pre label="Lỗi TOML">{`Invalid TOML document: unfinished string

1:  name = "unterminated
           ^`}</Pre>
        <P>
          Định nghĩa cùng một khóa hai lần, như <C>a = 1</C> rồi đến <C>a = 2</C>, cho ra{" "}
          <C>Invalid TOML document: trying to redefine an already defined table or value</C>.
        </P>
        <List>
          <Item>
            <strong>Cấp cao nhất.</strong> Tài liệu TOML luôn là một bảng, nên JSON phải là một
            đối tượng. <C>[1,2]</C> cho ra{" "}
            <C>Tài liệu TOML là một bảng, vì vậy JSON phải là một đối tượng.</C>
          </Item>
          <Item>
            <strong>Số thực trông như số nguyên.</strong> <C>{`{"n":1.0}`}</C> trở thành{" "}
            <C>n = 1</C>, một số nguyên, vì JSON không giữ khác biệt giữa 1.0 và 1.
          </Item>
          <Item>
            <strong>Khóa có dấu chấm.</strong> <C>a.b.c = 1</C> được mở rộng thành các đối tượng
            lồng nhau: <C>{`{"a": {"b": {"c": 1}}}`}</C>.
          </Item>
        </List>
        <P>
          JSON không hợp lệ hiển thị thông báo từ chính trình phân tích của trình duyệt, ví dụ{" "}
          <C>{`Unexpected token '}', "{"bad":}" is not valid JSON`}</C>.{" "}
          <ToolLink id="json-formatter" locale="vi">
            Trình định dạng JSON
          </ToolLink>{" "}
          giúp tìm ra chỗ lỗi.
        </P>
      </Section>

      <Section title="TOML xuất hiện ở đâu">
        <P>
          <C>Cargo.toml</C> của Rust, <C>pyproject.toml</C> của Python, <C>foundry.toml</C> của
          Foundry, cấu hình Hugo và Netlify đều là TOML. Chuyển một tệp như vậy sang JSON là cách
          nhanh để thấy cấu trúc thật của nó, kiểm tra một khóa có dấu chấm như <C>a.b.c = 1</C>{" "}
          được mở rộng thành gì, hoặc đưa các giá trị vào một script chỉ đọc JSON. Với cấu hình
          YAML, hãy dùng{" "}
          <ToolLink id="json-yaml" locale="vi">
            JSON sang YAML
          </ToolLink>{" "}
          hoặc kiểm tra cú pháp bằng{" "}
          <ToolLink id="yaml-validator" locale="vi">
            trình kiểm tra YAML
          </ToolLink>
          .
        </P>
      </Section>

      <Section title="Quyền riêng tư">
        <P>
          Việc phân tích và chuyển đổi chạy trong trình duyệt của bạn. Công cụ không gửi gì qua
          mạng và không giữ lại gì, nên các tệp cấu hình chứa hostname hay khóa vẫn nằm trên thiết
          bị của bạn. Hãy xóa bí mật thật khỏi tệp cấu hình trước khi dán nó vào bất kỳ đâu bạn
          không kiểm soát.
        </P>
      </Section>
    </>
  ),
  faqs: [
    {
      question: "Làm sao chuyển TOML sang JSON?",
      answer:
        "Dán TOML vào trường TOML. JSON xuất hiện bên dưới ngay khi bạn gõ, với bảng thành đối tượng lồng nhau và mảng bảng thành mảng đối tượng.",
    },
    {
      question: "Trình chuyển đổi hỗ trợ phiên bản TOML nào?",
      answer:
        "TOML 1.0. Mảng trộn nhiều kiểu như [1, \"x\"], thời gian cục bộ như 07:32:00 và số nguyên 64 bit đều được đọc, và số nguyên lớn hơn 2^53 giữ đầy đủ mọi chữ số trong JSON.",
    },
    {
      question: "Giá trị null sẽ ra sao khi chuyển JSON sang TOML?",
      answer:
        "TOML không có null, nên việc chuyển đổi dừng lại kèm thông báo nêu tên giá trị null đầu tiên, như servers[0].ip. Hãy xóa khóa đó hoặc gán cho nó một giá trị, khi đó TOML sẽ xuất hiện.",
    },
    {
      question: "Ngày tháng TOML được chuyển sang JSON như thế nào?",
      answer:
        "Chúng trở thành chuỗi giữ nguyên dạng gốc. Một date-time có offset như 1979-05-27T00:32:00-07:00 cho ra 1979-05-27T00:32:00.000-07:00, và một ngày thuần vẫn là 1979-05-27.",
    },
    {
      question: "Tệp cấu hình của tôi có bị gửi lên máy chủ không?",
      answer: "Không. Việc chuyển đổi chạy trong trình duyệt của bạn, và công cụ không tải lên hay lưu trữ dữ liệu bạn nhập.",
    },
  ],
};
