import type { ToolGuide } from "@/guides/types";
import { C, Ext, Item, List, P, Pre, Section, Table, ToolLink } from "@/guides/blocks";

// Every match list, copied text and error message below is asserted in
// src/tools/__tests__/regex-tester-guide.test.tsx (messages as produced by V8).

export const guide: ToolGuide = {
  heading: "Trình kiểm tra regex: thử biểu thức chính quy JavaScript trực tuyến",
  features: [
    "Thử một mẫu trên văn bản bằng chính engine regex JavaScript của trình duyệt",
    "Các cờ g, i, m, s, u và những cờ khác mà JavaScript hỗ trợ",
    "Mọi kết quả khớp kèm vị trí và các nhóm bắt (capture group)",
    "Thông báo lỗi của engine cho mẫu hoặc cờ không hợp lệ",
    "Sao chép tất cả kết quả khớp dưới dạng văn bản",
    "Chạy ngay trong trình duyệt của bạn",
  ],
  body: (
    <>
      <Section title="Kiểm tra một biểu thức chính quy">
        <P>
          Gõ một mẫu vào <strong>Mẫu biểu thức chính quy</strong> mà không có hai dấu gạch chéo
          bao quanh, đặt <strong>Cờ</strong> (mặc định là <C>g</C>) và dán văn bản của bạn vào{" "}
          <strong>Chuỗi kiểm tra</strong>. Kết quả làm mới ngay khi bất kỳ trường nào trong ba
          trường thay đổi, dù bạn gõ, dán hay xóa.
        </P>
        <P>
          Bên dưới <strong>Kết quả khớp</strong>, bạn nhận được số lượng và mỗi kết quả khớp một
          mục: văn bản khớp, <strong>Vị trí</strong> của nó (chỉ số ký tự trong chuỗi kiểm tra,
          bắt đầu từ 0) và, khi mẫu có nhóm bắt, các <strong>Nhóm</strong> dưới dạng <C>$1</C>,{" "}
          <C>$2</C> và cứ thế tiếp tục. Khi không có gì khớp, bạn sẽ thấy{" "}
          <strong>Không tìm thấy kết quả khớp</strong>.
        </P>
        <Pre label="Mẫu, cờ và chuỗi kiểm tra">{`
(\\w+)@(\\w+)\\.com      flags: g
alice@example.com, bob@test.com
`}</Pre>
        <Pre label="Kết quả khớp (2)">{`
Match 1: "alice@example.com"
Position: 0
Groups: $1="alice", $2="example"
Match 2: "bob@test.com"
Position: 19
Groups: $1="bob", $2="test"
`}</Pre>
        <P>
          Nút sao chép bên cạnh số lượng sẽ đưa toàn bộ danh sách vào clipboard của bạn, mỗi kết
          quả khớp một dòng:
        </P>
        <Pre label="Văn bản được sao chép">{`
Match 1: "alice@example.com" (Position: 0) [Groups: $1="alice", $2="example"]
Match 2: "bob@test.com" (Position: 19) [Groups: $1="bob", $2="test"]
`}</Pre>
      </Section>

      <Section title="Cờ">
        <P>
          Mẫu được biên dịch bằng <C>RegExp</C> của JavaScript, nên cú pháp và các cờ chính là
          của{" "}
          <Ext href="https://developer.mozilla.org/en-US/docs/Web/JavaScript/Guide/Regular_expressions">
            biểu thức chính quy JavaScript
          </Ext>
          , được định nghĩa trong{" "}
          <Ext href="https://tc39.es/ecma262/#sec-regexp-regular-expression-objects">
            đặc tả ECMAScript
          </Ext>
          . Một mẫu chạy được ở đây sẽ chạy y hệt trong Node.js và trong code trình duyệt.
        </P>
        <Table
          caption="Các cờ regex và tác dụng của chúng, kèm kết quả từ công cụ này"
          head={["Cờ", "Tác dụng", "Ví dụ"]}
          rows={[
            [
              <C key="f">g</C>,
              "Tìm mọi kết quả khớp. Không có cờ này, chỉ kết quả khớp đầu tiên được liệt kê.",
              "Mẫu email ở trên cho 2 kết quả khớp khi có g và 1 khi không có.",
            ],
            [
              <C key="f">i</C>,
              "Không phân biệt chữ hoa và chữ thường.",
              <span key="e">
                <C>error</C> với <C>gi</C> khớp Error, error và ERROR.
              </span>,
            ],
            [
              <C key="f">m</C>,
              <span key="d">
                <C>^</C> và <C>$</C> khớp tại mọi ngắt dòng, không chỉ ở đầu và cuối.
              </span>,
              <span key="e">
                <C>^\w+</C> trên hai dòng: 1 kết quả khớp với <C>g</C>, 2 với <C>gm</C>.
              </span>,
            ],
            [
              <C key="f">s</C>,
              <span key="d">
                <C>.</C> cũng khớp với ngắt dòng.
              </span>,
              <span key="e">
                <C>a.c</C> chỉ tìm thấy <C>a</C>, ký tự xuống dòng, <C>c</C> khi có <C>s</C>.
              </span>,
            ],
            [<C key="f">u</C>, "Chế độ Unicode: code point, escape \\u{...} và escape thuộc tính như \\p{L}.", "-"],
          ]}
        />
        <P>
          Engine cũng chấp nhận <C>y</C> (sticky), <C>d</C> (chỉ số khớp) và <C>v</C> (chế độ
          Unicode sets mới hơn) trên những trình duyệt hỗ trợ chúng. Những chữ cái mà nó không
          biết sẽ gây ra lỗi.
        </P>
      </Section>

      <Section title="Lỗi và những điều bất ngờ">
        <Table
          caption="Mẫu và cờ không hợp lệ cùng thông báo được hiển thị"
          head={["Đầu vào", "Thông báo (Chromium, Node.js)"]}
          rows={[
            [<C key="i">(abc</C>, <C key="m">Invalid regular expression: /(abc/g: Unterminated group</C>],
            [<C key="i">flags gx</C>, <C key="m">{"Invalid flags supplied to RegExp constructor 'gx'"}</C>],
          ]}
        />
        <P>
          Thông báo đến từ trình duyệt, nên Firefox và Safari diễn đạt khác đi. Một vài điều khác
          đáng biết:
        </P>
        <List>
          <Item>
            <strong>Nhóm có tên được đánh số.</strong>{" "}
            <C>{"(?<year>\\d{4})-(?<month>\\d{2})"}</C> trên <C>v2024-05 and 2025-11</C> liệt kê{" "}
            <C>$1=&quot;2024&quot;, $2=&quot;05&quot;</C>; tên nhóm không được hiển thị.
          </Item>
          <Item>
            <strong>Các nhóm không tham gia khớp</strong> được đánh dấu <C>(không khớp)</C>:{" "}
            <C>(a)(b)?</C> trên <C>a ab</C> cho <C>$1=&quot;a&quot;, $2 (không khớp)</C> với kết
            quả khớp đầu tiên và <C>$1=&quot;a&quot;, $2=&quot;b&quot;</C> với kết quả thứ hai. Một
            nhóm khớp với chuỗi rỗng được hiển thị là <C>&quot;&quot;</C>, nên hai trường hợp này
            vẫn phân biệt được.
          </Item>
          <Item>
            <strong>Chỉ escape một lần.</strong> Gõ mẫu như khi bạn viết giữa hai dấu gạch chéo:{" "}
            <C>\d+</C>, không phải <C>\\d+</C> với dấu gạch chéo ngược kép mà bạn cần khi viết
            trong chuỗi ở mã nguồn.
          </Item>
          <Item>
            <strong>Kết quả khớp rỗng cũng được liệt kê.</strong> Những mẫu có thể không khớp gì,
            như <C>a*</C> hay <C>^</C>, cũng khớp với chuỗi rỗng giữa các ký tự. Công cụ tiến thêm
            một ký tự sau mỗi kết quả khớp rỗng, giống như <C>String.prototype.matchAll</C>, nên{" "}
            <C>a*</C> trên <C>baac</C> cho 4 kết quả khớp: <C>&quot;&quot;</C> tại 0,{" "}
            <C>&quot;aa&quot;</C> tại 1, <C>&quot;&quot;</C> tại 3 và <C>&quot;&quot;</C> tại 4.
            Với <C>u</C> hoặc <C>v</C>, nó tiến thêm cả một code point, nên một emoji không bao
            giờ bị tách đôi.
          </Item>
          <Item>
            <strong>Kết quả dài bị giới hạn.</strong> Số lượng bao gồm mọi kết quả khớp, nhưng chỉ
            1,000 kết quả đầu tiên được liệt kê và sao chép, kèm một ghi chú cho biết điều đó.
          </Item>
        </List>
      </Section>

      <Section title="Mẫu cho dữ liệu Web3">
        <P>
          Một cách nhanh để lấy các giá trị hex ra khỏi log, trace hay trang explorer là dùng một
          lớp ký tự có độ dài cố định. <C>0x[0-9a-fA-F]{"{40}"}</C> tìm địa chỉ EVM:
        </P>
        <Pre label="Chuỗi kiểm tra">{`
to 0x52908400098527886E0F7030069857D2E4169EE7 ok
`}</Pre>
        <Pre label="Kết quả khớp (1)">{`
Match 1: "0x52908400098527886E0F7030069857D2E4169EE7"
Position: 3
`}</Pre>
        <P>
          Dùng <C>{"0x[0-9a-fA-F]{64}"}</C> cho hash giao dịch và storage slot, và{" "}
          <C>{"0x[0-9a-fA-F]{8}"}</C> cho function selector. Regex chỉ kiểm tra hình dạng: để xác
          minh checksum của một địa chỉ, hãy dùng{" "}
          <ToolLink id="address-checksum" locale="vi">
            công cụ checksum địa chỉ
          </ToolLink>
          .
        </P>
      </Section>

      <Section title="Công cụ liên quan và quyền riêng tư">
        <P>
          Cần một mẫu khởi đầu cho email, URL hay ngày tháng?{" "}
          <ToolLink id="regex-generator" locale="vi">
            Trình tạo regex
          </ToolLink>{" "}
          dựng sẵn các mẫu thông dụng kèm lời giải thích. Để dọn dẹp những dòng bạn đã khớp, hãy
          sắp xếp và loại bỏ trùng lặp bằng{" "}
          <ToolLink id="line-sorter" locale="vi">
            công cụ sắp xếp dòng
          </ToolLink>
          .
        </P>
        <P>
          Mẫu và chuỗi kiểm tra được engine JavaScript trong trình duyệt của bạn xử lý. Công cụ
          không gửi chúng qua bất kỳ yêu cầu mạng nào và không lưu trữ gì, nên bạn có thể thử trên
          các dòng log thật.
        </P>
      </Section>
    </>
  ),
  faqs: [
    {
      question: "Trình kiểm tra này dùng phiên bản regex nào?",
      answer:
        "JavaScript. Mẫu được biên dịch bằng RegExp của trình duyệt, nên cú pháp, cờ và thông báo lỗi giống hệt như trong JavaScript trên trình duyệt và Node.js. Lookbehind, nhóm có tên và escape thuộc tính Unicode đều hoạt động trên các trình duyệt hiện nay.",
    },
    {
      question: "Tại sao regex của tôi chỉ tìm thấy kết quả khớp đầu tiên?",
      answer:
        "Thiếu cờ g. Không có g, chỉ kết quả khớp đầu tiên được liệt kê. Trường Cờ mặc định là g, nên hãy kiểm tra xem nó có bị xóa mất không.",
    },
    {
      question: "Làm thế nào để khớp qua nhiều dòng?",
      answer:
        "Thêm m để ^ và $ khớp tại đầu và cuối mỗi dòng, và thêm s để dấu chấm cũng khớp với ngắt dòng.",
    },
    {
      question: "Vị trí trong kết quả có nghĩa là gì?",
      answer:
        "Đó là chỉ số (bắt đầu từ 0) của ký tự đầu tiên của kết quả khớp trong chuỗi kiểm tra. Vị trí 0 là ký tự đầu tiên.",
    },
    {
      question: "Chuỗi kiểm tra của tôi có bị gửi lên máy chủ không?",
      answer:
        "Không. Việc so khớp chạy trong trình duyệt của bạn bằng chính engine regex của nó, và công cụ không gửi đi hay lưu trữ những gì bạn gõ.",
    },
  ],
};
