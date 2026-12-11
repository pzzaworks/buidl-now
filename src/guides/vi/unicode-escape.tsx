import type { ToolGuide } from "@/guides/types";
import { C, Ext, Item, List, P, Section, Table, ToolLink } from "@/guides/blocks";

// Every escaped and decoded value below is asserted in
// src/tools/__tests__/unicode-escape-guide.test.tsx.

export const guide: ToolGuide = {
  heading: "Escape và unescape Unicode: \\u, \\U, CSS và HTML",
  features: [
    "Escape văn bản thành chuỗi JavaScript \\uXXXX, Python \\u / \\U, CSS \\XXXX hoặc HTML &#x...;",
    "Giải mã bốn định dạng đó ngược về văn bản",
    "Xử lý emoji và các ký tự khác trên U+FFFF, ở dạng cặp surrogate trong JavaScript",
    "Tùy chọn escape mọi ký tự, kể cả ASCII",
    "Chạy ngay trong trình duyệt",
  ],
  body: (
    <>
      <Section title="Escape hoặc unescape văn bản Unicode">
        <P>
          Chọn <strong>Mã hóa</strong> hoặc <strong>Giải mã</strong>, chọn một{" "}
          <strong>Định dạng escape</strong> (<strong>JavaScript</strong>, <strong>Python</strong>,{" "}
          <strong>CSS</strong> hoặc <strong>HTML</strong>), dán văn bản và nhấn nút{" "}
          <strong>Mã hóa</strong> hoặc <strong>Giải mã</strong> bên dưới ô nhập. Dòng bên dưới các
          nút định dạng cho biết cú pháp của định dạng đang chọn. Kết quả xuất hiện trong{" "}
          <strong>Kết quả đã escape</strong> hoặc <strong>Văn bản đã giải mã</strong> kèm nút sao
          chép.
        </P>
        <P>
          Khi mã hóa, các ký tự ASCII in được (từ khoảng trắng đến <C>~</C>, U+0020 đến U+007E)
          được giữ nguyên và mọi ký tự khác đều được escape, kể cả ngắt dòng và tab. Đánh dấu{" "}
          <strong>Mã hóa tất cả ký tự (bao gồm ASCII)</strong> để escape mọi ký tự.
        </P>
        <Table
          caption="Văn bản café 😀 theo sau là một ngắt dòng, được escape ở từng định dạng"
          head={["Định dạng", "Kết quả đã escape"]}
          rows={[
            ["JavaScript", <C key="o">{"caf\\u00e9 \\ud83d\\ude00\\u000a"}</C>],
            ["Python", <C key="o">{"caf\\u00e9 \\U0001f600\\u000a"}</C>],
            ["CSS", <C key="o">{"caf\\e9  \\1f600 \\a "}</C>],
            ["HTML", <C key="o">{"caf&#xe9; &#x1f600;&#xa;"}</C>],
          ]}
        />
        <P>
          Khi đánh dấu mã hóa tất cả, <C>Hi!</C> thành <C>{"\\u0048\\u0069\\u0021"}</C> trong
          JavaScript, <C>{"\\48 \\69 \\21 "}</C> trong CSS và <C>{"&#x48;&#x69;&#x21;"}</C> trong
          HTML.
        </P>
      </Section>

      <Section title="Bốn định dạng">
        <List>
          <Item>
            <strong>JavaScript</strong>: <C>{"\\u"}</C> và đúng bốn chữ số hex, là cú pháp của{" "}
            <Ext href="https://tc39.es/ecma262/#sec-literals-string-literals">
              string literal trong ECMAScript
            </Ext>{" "}
            và của chuỗi JSON (
            <Ext href="https://www.rfc-editor.org/rfc/rfc8259#section-7">RFC 8259</Ext>). Một ký
            tự trên U+FFFF không vừa trong bốn chữ số, nên nó được viết thành cặp surrogate
            UTF-16: 😀 (U+1F600) thành <C>{"\\ud83d\\ude00"}</C>.
          </Item>
          <Item>
            <strong>Python</strong>: <C>{"\\u"}</C> với bốn chữ số cho Basic Multilingual Plane và{" "}
            <C>{"\\U"}</C> với tám chữ số cho các ký tự nằm trên đó, như mô tả trong{" "}
            <Ext href="https://docs.python.org/3/reference/lexical_analysis.html#escape-sequences">
              các escape sequence của Python
            </Ext>
            . 😀 thành <C>{"\\U0001f600"}</C>.
          </Item>
          <Item>
            <strong>CSS</strong>: một dấu gạch chéo ngược và từ một đến sáu chữ số hex, theo sau là
            một khoảng trắng để kết thúc escape, theo{" "}
            <Ext href="https://www.w3.org/TR/css-syntax-3/#escaping">CSS Syntax Level 3</Ext>.
            Khoảng trắng đó thuộc về escape và không được hiển thị. Vì vậy trong{" "}
            <C>café 😀</C>, escape <C>{"\\e9"}</C> được theo sau bởi hai khoảng trắng trong kết quả
            của công cụ: một khoảng trắng kết thúc escape và một là khoảng trắng từ văn bản.
          </Item>
          <Item>
            <strong>HTML</strong>: một tham chiếu ký tự dạng số thập lục phân, gồm{" "}
            <C>{"&#x"}</C>, code point và <C>;</C>, như định nghĩa trong{" "}
            <Ext href="https://html.spec.whatwg.org/multipage/syntax.html#character-references">
              tiêu chuẩn HTML
            </Ext>
            .
          </Item>
        </List>
        <P>
          Cả bốn định dạng đều viết chữ số hex bằng chữ thường khi mã hóa và chấp nhận cả chữ hoa
          lẫn chữ thường khi giải mã.
        </P>
      </Section>

      <Section title="Giải mã chấp nhận những gì">
        <Table
          caption="Ví dụ giải mã"
          head={["Định dạng", "Đầu vào đã escape", "Văn bản đã giải mã"]}
          rows={[
            ["JavaScript", <C key="i">{"\\u0048\\u0069 \\ud83d\\ude00"}</C>, <C key="o">Hi 😀</C>],
            ["Python", <C key="i">{"\\U0001f600 caf\\u00e9"}</C>, <C key="o">😀 café</C>],
            ["CSS", <C key="i">{"caf\\e9 \\1F600 !"}</C>, <C key="o">café😀!</C>],
            ["HTML", <C key="i">{"&#x48;&#105; &#x1F600;"}</C>, <C key="o">Hi 😀</C>],
          ]}
        />
        <P>
          Các cặp surrogate trong đầu vào JavaScript được ghép lại thành một ký tự. Chế độ HTML
          đọc được cả tham chiếu thập lục phân (<C>{"&#x48;"}</C>) lẫn thập phân (
          <C>{"&#105;"}</C>). Bất cứ thứ gì định dạng đang chọn không nhận ra đều được giữ nguyên:
        </P>
        <List>
          <Item>
            Các dạng <C>{"\\u{1F600}"}</C> và <C>{"\\x41"}</C> của JavaScript, cùng các escape như{" "}
            <C>{"\\n"}</C>.
          </Item>
          <Item>
            Escape có tên của Python như <C>{"\\N{BULLET}"}</C>.
          </Item>
          <Item>
            Entity HTML có tên như <C>{"&amp;"}</C> hay <C>{"&eacute;"}</C>; hãy dùng{" "}
            <ToolLink id="html-encoder" locale="vi">bộ giải mã entity HTML</ToolLink> cho những
            entity thông dụng.
          </Item>
        </List>
        <P>
          Một chuỗi trỏ tới code point vượt quá U+10FFFF, chẳng hạn escape CSS{" "}
          <C>{"\\110000"}</C>, không thể giải mã được và kết quả hiển thị{" "}
          <C>Lỗi: Đầu vào không hợp lệ</C>.
        </P>
      </Section>

      <Section title="Công dụng thường gặp">
        <List>
          <Item>
            <strong>Tìm ký tự vô hình.</strong> Hãy mã hóa một chuỗi không chịu khớp, khi đó một
            khoảng trắng độ rộng bằng 0 sẽ hiện ra là <C>{"\\u200b"}</C>, một khoảng trắng không
            ngắt là <C>{"\\u00a0"}</C>.
          </Item>
          <Item>
            <strong>Tệp nguồn chỉ chứa ASCII.</strong> Một số công cụ build, tệp properties của
            Java và các hệ thống cũ cần văn bản không phải ASCII được viết thành escape{" "}
            <C>{"\\uXXXX"}</C>.
          </Item>
          <Item>
            <strong>Icon và nội dung trong CSS.</strong> Icon font và thuộc tính <C>content</C>{" "}
            thường tham chiếu ký tự bằng code point, chẳng hạn <C>{'content: "\\2192"'}</C> cho →.
          </Item>
          <Item>
            <strong>Đọc log và JSON.</strong> Các bộ serialize thường escape văn bản không phải
            ASCII; hãy giải mã để đọc bản gốc.
          </Item>
        </List>
        <P>
          Mã hóa chỉ escape các ký tự nằm ngoài ASCII in được. Nó không escape dấu nháy hay dấu
          gạch chéo ngược, nên tự kết quả chưa phải là một string literal hoàn chỉnh; để có điều
          đó, hãy dùng thêm{" "}
          <ToolLink id="escape-unescape" locale="vi">công cụ escape và unescape</ToolLink>.
        </P>
      </Section>

      <Section title="Riêng tư theo mặc định">
        <P>
          Việc escape và unescape chạy trong trình duyệt của bạn. Công cụ không gửi gì qua mạng và
          không lưu trữ gì.
        </P>
      </Section>

      <Section title="Công cụ liên quan">
        <List>
          <Item>
            <ToolLink id="url-encoder" locale="vi">Bộ mã hóa URL</ToolLink> cho các byte UTF-8 được
            mã hóa phần trăm.
          </Item>
          <Item>
            <ToolLink id="punycode" locale="vi">Trình chuyển đổi Punycode</ToolLink> cho tên miền
            quốc tế hóa.
          </Item>
          <Item>
            <ToolLink id="hex-text" locale="vi">Văn bản sang hex</ToolLink> và{" "}
            <ToolLink id="binary-text" locale="vi">văn bản sang nhị phân</ToolLink> để xem ở mức
            byte.
          </Item>
        </List>
      </Section>
    </>
  ),
  faqs: [
    {
      question: "Làm sao chuyển văn bản thành escape sequence \\u?",
      answer:
        "Chọn Mã hóa và định dạng JavaScript, dán văn bản rồi nhấn Mã hóa. Các ký tự nằm ngoài ASCII in được trở thành \\uXXXX, ví dụ é thành \\u00e9.",
    },
    {
      question: "Emoji được escape như thế nào trong JavaScript?",
      answer:
        "Thành một cặp surrogate UTF-16 gồm hai escape \\u, vì \\u nhận đúng bốn chữ số hex. 😀 (U+1F600) thành \\ud83d\\ude00. Trong Python, nó là \\U0001f600.",
    },
    {
      question: "Làm sao giải mã \\u0048\\u0069?",
      answer:
        "Chọn Giải mã và định dạng JavaScript hoặc Python, dán văn bản đã escape rồi nhấn Giải mã. \\u0048\\u0069 được giải mã thành Hi.",
    },
    {
      question: "Tại sao kết quả CSS có một khoảng trắng sau mỗi escape?",
      answer:
        "Trong CSS, một escape hex có thể dài tới sáu chữ số, và một khoảng trắng đơn đứng sau sẽ kết thúc escape đó. Khoảng trắng là một phần của escape và không được hiển thị trên trang.",
    },
  ],
};
