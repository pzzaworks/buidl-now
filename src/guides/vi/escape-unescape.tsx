import type { ToolGuide } from "@/guides/types";
import { C, Ext, Item, List, P, Pre, Section, Table, ToolLink } from "@/guides/blocks";

// Every input and output below is asserted in
// src/tools/__tests__/escape-unescape-guide.test.tsx.

export const guide: ToolGuide = {
  heading: "Escape và unescape chuỗi cho JSON và JavaScript",
  features: [
    "Chế độ chuỗi JSON: kết quả được JSON.parse chấp nhận, dấu nháy đơn giữ nguyên",
    "Chế độ chuỗi JavaScript: kết quả dùng được bên trong literal '...' hoặc \"...\"",
    "Unescape là phép nghịch đảo chính xác của Escape, nên mọi chuỗi đều đi và về nguyên vẹn",
    "Unescape \\uXXXX ở cả hai chế độ, cùng \\xHH, \\u{...} và \\0 ở chế độ JavaScript",
    "Báo lỗi rõ ràng kèm vị trí của chuỗi thoát không hợp lệ",
    "Chạy trong trình duyệt của bạn",
  ],
  body: (
    <>
      <Section title="Escape hoặc unescape một chuỗi">
        <P>
          Chọn <strong>Chuỗi JSON</strong> hoặc <strong>Chuỗi JavaScript</strong> ở trên cùng, dán
          văn bản vào <strong>Văn bản nhập</strong>, rồi nhấn <strong>Escape</strong> để biến các ký
          tự đặc biệt thành chuỗi có dấu gạch chéo ngược, hoặc <strong>Unescape</strong> để biến các
          chuỗi đó trở lại thành ký tự thật. Kết quả xuất hiện trong <strong>Kết quả</strong> kèm
          nút sao chép. Đổi chế độ sẽ xóa kết quả; <strong>Đặt lại</strong> xóa cả hai trường.
        </P>
        <P>
          Escape là việc bạn cần làm trước khi đặt văn bản vào trong một chuỗi có dấu nháy: một
          dòng log trong fixture JSON, một thông điệp nhiều dòng trong hằng số JavaScript, hoặc một
          đường dẫn Windows trong giá trị cấu hình. Unescape là chiều ngược lại, dành cho khi bạn
          sao chép một chuỗi ra khỏi tệp JSON, mã nguồn hoặc log và muốn đọc nó với các ngắt dòng
          thật.
        </P>
        <Pre label="Văn bản nhập">{`
He said "hi"
	it's C:\\temp
`}</Pre>
        <Pre label="Kết quả (Chuỗi JSON, Escape)">{`
He said \\"hi\\"\\n\\tit's C:\\\\temp
`}</Pre>
        <Pre label="Kết quả (Chuỗi JavaScript, Escape)">{`
He said \\"hi\\"\\n\\tit\\'s C:\\\\temp
`}</Pre>
        <P>
          Ngắt dòng trở thành <C>\n</C>, tab trở thành <C>\t</C>, dấu nháy kép được thêm dấu gạch
          chéo ngược và dấu gạch chéo ngược đơn trong đường dẫn được nhân đôi. Chỉ chế độ JavaScript
          mới escape dấu nháy đơn: JSON không có chuỗi thoát <C>\&apos;</C>, và trình phân tích JSON
          sẽ từ chối nó.
        </P>
      </Section>

      <Section title="Hai chế độ">
        <Table
          caption="Mỗi chế độ escape những gì"
          head={["Ký tự", "Chuỗi JSON", "Chuỗi JavaScript"]}
          rows={[
            ["Dấu gạch chéo ngược", <C key="j">\\</C>, <C key="s">\\</C>],
            ["Dấu nháy kép", <C key="j">\&quot;</C>, <C key="s">\&quot;</C>],
            ["Dấu nháy đơn", "giữ nguyên", <C key="s">\&apos;</C>],
            ["Xuống dòng (line feed), về đầu dòng (carriage return), tab", <C key="j">\n \r \t</C>, <C key="s">\n \r \t</C>],
            ["Backspace, form feed", <C key="j">\b \f</C>, <C key="s">\b \f</C>],
            ["Tab dọc", <C key="j">\u000b</C>, <C key="s">\v</C>],
            ["Các ký tự điều khiển khác, như U+0001", <C key="j">\u0001</C>, <C key="s">\x01</C>],
            ["Ký tự phân cách dòng và đoạn (U+2028, U+2029)", "giữ nguyên", <C key="s">\u2028 \u2029</C>],
          ]}
        />
        <P>
          Chế độ JSON tuân theo{" "}
          <Ext href="https://www.rfc-editor.org/rfc/rfc8259#section-7">RFC 8259</Ext> và cho kết
          quả giống <C>JSON.stringify</C> nhưng không có dấu nháy bao quanh. Chế độ JavaScript tuân
          theo quy tắc literal chuỗi trong{" "}
          <Ext href="https://tc39.es/ecma262/#sec-literals-string-literals">ECMAScript</Ext>, và kết
          quả của nó dùng được bên trong cả dấu nháy đơn lẫn dấu nháy kép. Ở cả hai chế độ, mọi ký
          tự khác đều đi qua không thay đổi: <C>café 🚀 `tick`</C> sau khi escape vẫn là đúng văn
          bản đó. Với template literal, dấu backtick và <C>{"${"}</C> không được escape.
        </P>
      </Section>

      <Section title="Unescape">
        <P>
          Unescape đọc văn bản một lần từ trái sang phải, nên một dấu gạch chéo ngược đã escape luôn
          là một đơn vị. Điều đó làm nó trở thành phép nghịch đảo chính xác của Escape:{" "}
          <C>C:\new</C> escape thành <C>C:\\new</C>, và unescape <C>C:\\new</C> trả lại{" "}
          <C>C:\new</C>, chứ không phải một ngắt dòng. Ngắt dòng thật và các ký tự chưa escape khác
          trong đầu vào được giữ nguyên.
        </P>
        <Pre label="Văn bản nhập (Unescape)">{`
Line 1\\nLine 2\\t\\"quoted\\"
`}</Pre>
        <Pre label="Kết quả">{`
Line 1
Line 2	"quoted"
`}</Pre>
        <P>
          Cả hai chế độ đều giải mã <C>\uXXXX</C>, nên <C>caf\u00e9</C> trở thành <C>café</C> và cặp
          surrogate <C>\ud83d\ude80</C> trở thành <C>🚀</C>. Chế độ JavaScript còn chấp nhận{" "}
          <C>\xHH</C>, <C>{"\\u{...}"}</C>, <C>\v</C>, <C>\0</C> và <C>\&apos;</C>:{" "}
          <C>{"\\x41 \\u00e9 \\u{1F680}"}</C> trở thành <C>A é 🚀</C>.
        </P>
        <P>
          Một chuỗi mà cú pháp đã chọn không định nghĩa sẽ được báo kèm vị trí thay vì bị đoán bừa.
          Ở chế độ JSON, <C>\x41</C> hiển thị{" "}
          <C>Chuỗi thoát \x không hợp lệ tại vị trí 1.</C> và <C>{"it\\'s"}</C> hiển thị{" "}
          <C>Chuỗi thoát \&apos; không hợp lệ tại vị trí 3.</C> Điều tương tự xảy ra với một{" "}
          <C>\u00e</C> chưa đầy đủ, một dấu gạch chéo ngược đơn độc ở cuối, và các chuỗi thoát bát
          phân kiểu cũ như <C>\1</C> ở chế độ JavaScript.
        </P>
      </Section>

      <Section title="Giới hạn">
        <List>
          <Item>
            <strong>Văn bản không phải ASCII không được escape.</strong> Cả hai chế độ giữ nguyên
            chữ cái có dấu và emoji, điều hợp lệ trong JSON và JavaScript dùng UTF-8. Hãy dùng{" "}
            <ToolLink id="unicode-escape" locale="vi">
              Bộ mã hóa Unicode Escape
            </ToolLink>{" "}
            để biến chúng thành các chuỗi <C>\uXXXX</C>.
          </Item>
          <Item>
            <strong>Không dành cho HTML hay URL.</strong> Chuỗi thoát bằng dấu gạch chéo ngược
            chẳng có ý nghĩa gì với trình duyệt. Với markup, hãy dùng{" "}
            <ToolLink id="html-encoder" locale="vi">
              Bộ mã hóa/giải mã HTML
            </ToolLink>
            , còn với query string, hãy dùng{" "}
            <ToolLink id="url-encoder" locale="vi">
              Bộ mã hóa/giải mã URL
            </ToolLink>
            .
          </Item>
        </List>
      </Section>

      <Section title="Công cụ liên quan">
        <P>
          Để kiểm tra một tài liệu JSON có chuỗi đã escape có hợp lệ không, hãy dán nó vào{" "}
          <ToolLink id="json-formatter" locale="vi">
            Trình định dạng JSON
          </ToolLink>
          . Để xem các byte thô của một chuỗi, kể cả các ký tự vô hình, hãy chuyển đổi nó bằng{" "}
          <ToolLink id="hex-text" locale="vi">
            hex sang văn bản
          </ToolLink>
          , và để mã hóa toàn bộ chuỗi khi truyền tải, hãy dùng{" "}
          <ToolLink id="base64-text" locale="vi">
            Văn bản Base64
          </ToolLink>
          .
        </P>
      </Section>

      <Section title="Quyền riêng tư">
        <P>
          Escape và unescape chạy trong trình duyệt của bạn. Công cụ không gửi đi hay lưu trữ văn
          bản của bạn, nên các dòng log và giá trị cấu hình chứa chi tiết nội bộ vẫn ở lại trên
          thiết bị của bạn.
        </P>
      </Section>
    </>
  ),
  faqs: [
    {
      question: "Làm sao escape một chuỗi cho JSON?",
      answer:
        "Chọn Chuỗi JSON, dán văn bản vào Văn bản nhập và nhấn Escape. Dấu gạch chéo ngược được nhân đôi, dấu nháy kép được thêm dấu gạch chéo ngược và các ký tự điều khiển như ngắt dòng trở thành \\n hoặc \\uXXXX. Dấu nháy đơn giữ nguyên, nên kết quả hợp lệ bên trong một chuỗi JSON.",
    },
    {
      question: "Làm sao escape một chuỗi cho JavaScript?",
      answer:
        "Chọn Chuỗi JavaScript và nhấn Escape. Dấu gạch chéo ngược, cả hai loại dấu nháy và các ký tự điều khiển đều được escape, nên kết quả dùng được bên trong một literal chuỗi dùng dấu nháy đơn hoặc dấu nháy kép.",
    },
    {
      question: "Làm sao biến \\n thành ngắt dòng thật?",
      answer:
        "Dán văn bản đã escape và nhấn Unescape. Mỗi chuỗi thoát được thay bằng ký tự mà nó đại diện, còn một dấu gạch chéo ngược đã escape theo sau là n vẫn là một dấu gạch chéo ngược và chữ n.",
    },
    {
      question: "Vì sao Unescape báo chuỗi thoát không hợp lệ?",
      answer:
        "Văn bản chứa một chuỗi có dấu gạch chéo ngược mà chế độ đã chọn không định nghĩa, như \\x41 hoặc \\' ở chế độ JSON. Hãy chuyển sang Chuỗi JavaScript nếu văn bản đến từ mã nguồn JavaScript, hoặc sửa chuỗi tại vị trí được báo.",
    },
  ],
};
