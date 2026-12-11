import type { ToolGuide } from "@/guides/types";
import { C, Ext, Item, List, P, Pre, Section, Table, ToolLink } from "@/guides/blocks";

// Every encoded and decoded value below is asserted in
// src/tools/__tests__/url-encoder-guide.test.tsx.

export const guide: ToolGuide = {
  heading: "Bộ mã hóa và giải mã URL (percent-encoding)",
  features: [
    "Percent-encode văn bản để dùng trong một thành phần URL",
    "Giải mã văn bản đã percent-encode trở lại thành ký tự đọc được",
    "Mã hóa UTF-8 cho chữ có dấu, ký tự CJK và emoji",
    "Hai ô đều sửa được, mã hóa và giải mã theo cả hai chiều",
    "Chạy ngay trong trình duyệt của bạn",
  ],
  body: (
    <>
      <Section title="Mã hóa hoặc giải mã một thành phần URL">
        <P>
          Gõ vào <strong>Văn bản đã giải mã</strong> và nhấn <strong>Mã hóa</strong> để điền vào{" "}
          <strong>Văn bản đã mã hóa URL</strong>. Dán một giá trị đã mã hóa vào ô dưới và nhấn{" "}
          <strong>Giải mã</strong> để lấy văn bản đọc được ở ô trên. Cả hai ô đều sửa được;{" "}
          <strong>Đặt lại</strong> xóa chúng.
        </P>
        <Table
          caption="Ví dụ mã hóa URL"
          head={["Đã giải mã", "Đã mã hóa"]}
          rows={[
            [<C key="d">Hello World! How are you?</C>, <C key="e">Hello%20World!%20How%20are%20you%3F</C>],
            [<C key="d">a+b=c&amp;d/e?f#g</C>, <C key="e">a%2Bb%3Dc%26d%2Fe%3Ff%23g</C>],
            [<C key="d">café 😀</C>, <C key="e">caf%C3%A9%20%F0%9F%98%80</C>],
          ]}
        />
        <P>
          Công cụ dùng{" "}
          <Ext href="https://developer.mozilla.org/en-US/docs/Web/JavaScript/Reference/Global_Objects/encodeURIComponent">
            encodeURIComponent()
          </Ext>{" "}
          và{" "}
          <Ext href="https://developer.mozilla.org/en-US/docs/Web/JavaScript/Reference/Global_Objects/decodeURIComponent">
            decodeURIComponent()
          </Ext>{" "}
          của JavaScript. Nó được thiết kế để xử lý từng phần của URL một lần: giá trị của một
          tham số query, một đoạn path hoặc một fragment.
        </P>
      </Section>

      <Section title="Percent-encoding hoạt động như thế nào">
        <P>
          Một URL chỉ được chứa một tập ký tự ASCII giới hạn, và một số trong đó, như <C>?</C>,{" "}
          <C>&amp;</C>, <C>=</C>, <C>/</C> và <C>#</C>, tạo nên cấu trúc của nó. Percent-encoding,
          được định nghĩa trong{" "}
          <Ext href="https://www.rfc-editor.org/rfc/rfc3986#section-2.1">RFC 3986</Ext>, ghi mọi
          byte khác thành <C>%</C> theo sau là hai chữ số hex. Văn bản trước tiên được chuyển
          thành các byte UTF-8, nên <C>é</C> (2 byte) trở thành <C>%C3%A9</C> và emoji <C>😀</C>{" "}
          (4 byte) trở thành <C>%F0%9F%98%80</C>.
        </P>
        <P>
          Được giữ nguyên: <C>A-Z</C>, <C>a-z</C>, <C>0-9</C> và <C>{"- _ . ! ~ * ' ( )"}</C>.
          Mọi ký tự khác đều được mã hóa, kể cả tất cả các ký tự cấu trúc, và đó chính là mục
          đích: một giá trị như <C>a+b=c&amp;d</C> được giữ nguyên là một tham số thay vì bị tách
          thành nhiều tham số.
        </P>
        <P>
          RFC 3986 chỉ liệt kê <C>- _ . ~</C> là luôn an toàn. Năm ký tự bổ sung{" "}
          <C>{"! * ' ( )"}</C> được phép ở hầu hết mọi nơi nhưng có ý nghĩa dành riêng trong một
          số scheme. Nếu một API ký yêu cầu bằng cách mã hóa RFC 3986 nghiêm ngặt, như OAuth 1.0 và
          AWS Signature Version 4, hãy mã hóa cả năm ký tự đó.
        </P>
      </Section>

      <Section title="Khoảng trắng: %20 hay +?">
        <P>
          Công cụ này ghi khoảng trắng thành <C>%20</C> và giải mã <C>+</C> thành dấu cộng nguyên
          văn: <C>a+b%20c</C> được giải mã thành <C>a+b c</C>. Điều đó đúng với path và với hầu
          hết các API.
        </P>
        <P>
          Biểu mẫu HTML và <C>URLSearchParams</C> dùng một định dạng khác,{" "}
          <Ext href="https://url.spec.whatwg.org/#application/x-www-form-urlencoded">
            application/x-www-form-urlencoded
          </Ext>
          , trong đó khoảng trắng được ghi thành <C>+</C>. Để giải mã một query string sao chép từ
          một lần gửi biểu mẫu, hãy thay mỗi <C>+</C> bằng khoảng trắng trước, hoặc giải mã nó
          trong mã:
        </P>
        <Pre label="JavaScript">{`
new URLSearchParams("q=hello+world&lang=en").get("q"); // "hello world"
encodeURIComponent("hello world");                     // "hello%20world"
`}</Pre>
      </Section>

      <Section title="Những lỗi thường gặp">
        <List>
          <Item>
            <strong>Mã hóa cả một URL.</strong> Vì công cụ cũng mã hóa <C>:</C>, <C>/</C> và{" "}
            <C>?</C>, nên <C>https://example.com/a b?q=1</C> trở thành{" "}
            <C>https%3A%2F%2Fexample.com%2Fa%20b%3Fq%3D1</C>, không còn là một liên kết hoạt động
            được nữa. Hãy chỉ mã hóa các giá trị bạn chèn vào, rồi mới ghép URL lại.
          </Item>
          <Item>
            <strong>Đầu vào sai định dạng khi giải mã.</strong> Một dấu <C>%</C> đứng riêng như
            trong <C>100%</C>, một chuỗi bị cắt cụt như <C>%E0%A4%A</C>, hay một byte không phải
            UTF-8 hợp lệ như dạng Latin-1 cũ <C>caf%E9</C> đều không thể giải mã. Khi đó ô Văn bản
            đã giải mã bị xóa trống thay vì hiển thị lỗi.
          </Item>
          <Item>
            <strong>Mã hóa hai lần.</strong> Mã hóa một giá trị đã được mã hóa sẽ biến <C>%20</C>{" "}
            thành <C>%2520</C>. Nếu bạn thấy <C>%25</C> trong một URL, hãy giải mã một lần và kiểm
            tra xem nó có bị mã hóa hai lần không.
          </Item>
        </List>
      </Section>

      <Section title="Riêng tư theo mặc định">
        <P>
          Việc mã hóa và giải mã chạy trong trình duyệt của bạn bằng các hàm JavaScript có sẵn.
          Công cụ không gửi gì qua mạng và không lưu gì cả, điều quan trọng khi URL chứa token,
          tham số có chữ ký hay địa chỉ email.
        </P>
      </Section>

      <Section title="Công cụ liên quan">
        <List>
          <Item>
            <ToolLink id="html-encoder" locale="vi">
              Bộ mã hóa HTML entity
            </ToolLink>{" "}
            cho văn bản đặt bên trong HTML thay vì URL.
          </Item>
          <Item>
            <ToolLink id="base64-text" locale="vi">
              Bộ mã hóa Base64
            </ToolLink>{" "}
            cho văn bản an toàn với dữ liệu nhị phân.
          </Item>
          <Item>
            <ToolLink id="punycode" locale="vi">
              Trình chuyển đổi Punycode
            </ToolLink>{" "}
            cho tên miền quốc tế, vốn dùng cách mã hóa riêng thay vì percent-encoding.
          </Item>
          <Item>
            <ToolLink id="slug-generator" locale="vi">
              Trình tạo slug
            </ToolLink>{" "}
            cho các path URL dễ đọc hoàn toàn không cần mã hóa.
          </Item>
        </List>
      </Section>
    </>
  ),
  faqs: [
    {
      question: "Làm thế nào để mã hóa URL một chuỗi?",
      answer:
        "Gõ chuỗi vào Văn bản đã giải mã và nhấn Mã hóa. Mọi ký tự ngoại trừ chữ cái, chữ số và - _ . ! ~ * ' ( ) đều được thay bằng % và giá trị hex của các byte UTF-8 của nó, nên khoảng trắng trở thành %20.",
    },
    {
      question: "Tại sao dấu + vẫn là + khi tôi giải mã?",
      answer:
        "Trong percent-encoding, + là một dấu cộng nguyên văn. Chỉ cách mã hóa biểu mẫu HTML mới dùng + cho khoảng trắng. Hãy thay + bằng khoảng trắng trước khi giải mã dữ liệu biểu mẫu, hoặc dùng URLSearchParams trong mã.",
    },
    {
      question: "Tôi có nên mã hóa cả một URL bằng công cụ này không?",
      answer:
        "Không. Công cụ cũng mã hóa : / ? & = và #, làm hỏng cấu trúc URL. Hãy mã hóa riêng từng giá trị tham số hoặc đoạn path rồi mới ghép thành URL.",
    },
    {
      question: "Tại sao kết quả giải mã lại trống?",
      answer:
        "Đầu vào không phải percent-encoding hợp lệ: một dấu % không có hai chữ số hex theo sau, một chuỗi bị cắt cụt, hoặc các byte không phải UTF-8 hợp lệ. Hãy sửa đầu vào và nhấn Giải mã lần nữa.",
    },
  ],
};
