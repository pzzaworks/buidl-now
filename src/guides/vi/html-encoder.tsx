import type { ToolGuide } from "@/guides/types";
import { C, Ext, Item, List, P, Pre, Section, Table, ToolLink } from "@/guides/blocks";

// Every encoded and decoded value below is asserted in
// src/tools/__tests__/html-encoder-guide.test.tsx.

export const guide: ToolGuide = {
  heading: "Bộ mã hóa và giải mã HTML entity",
  features: [
    "Escape & < > \" ' và / thành HTML entity",
    "Giải mã chính các entity đó trở lại thành ký tự, cộng thêm &apos;, mỗi lần một lớp",
    "Hai ô đều sửa được, mã hóa và giải mã theo cả hai chiều",
    "Văn bản không phải ASCII được giữ nguyên",
    "Chạy ngay trong trình duyệt của bạn",
  ],
  body: (
    <>
      <Section title="Mã hóa hoặc giải mã HTML entity">
        <P>
          Công cụ có hai ô. Gõ hoặc dán vào <strong>Văn bản thuần</strong> và nhấn{" "}
          <strong>Mã hóa</strong> để điền phiên bản đã escape vào{" "}
          <strong>Văn bản đã mã hóa HTML</strong>. Dán văn bản đã escape vào ô dưới và nhấn{" "}
          <strong>Giải mã</strong> để lấy lại các ký tự ở ô trên. Cả hai ô đều sửa được, nên bạn có
          thể chuyển qua chuyển lại; <strong>Đặt lại</strong> xóa cả hai.
        </P>
        <Pre label="Văn bản thuần">{`
<a href="/search?q=1&lang=en">Tom's page</a>
`}</Pre>
        <Pre label="Văn bản đã mã hóa HTML">{`
&lt;a href=&quot;&#x2F;search?q=1&amp;lang=en&quot;&gt;Tom&#39;s page&lt;&#x2F;a&gt;
`}</Pre>
        <P>
          Khi dán vào một trang, phiên bản đã mã hóa hiển thị markup dưới dạng văn bản thay vì tạo
          ra một liên kết. Đó là cách tài liệu hiển thị mã nguồn HTML, và cách các template ngăn dữ
          liệu người dùng nhập biến thành thẻ.
        </P>
      </Section>

      <Section title="Những ký tự nào được mã hóa">
        <Table
          caption="Các ký tự mà bộ mã hóa thay thế"
          head={["Ký tự", "Entity", "Tại sao quan trọng"]}
          rows={[
            [<C key="c">&amp;</C>, <C key="e">{"&amp;"}</C>, "Mở đầu mọi entity, nên ký tự này ở dạng nguyên văn phải được escape trước tiên"],
            [<C key="c">&lt;</C>, <C key="e">{"&lt;"}</C>, "Mở đầu một thẻ"],
            [<C key="c">&gt;</C>, <C key="e">{"&gt;"}</C>, "Kết thúc một thẻ"],
            [<C key="c">&quot;</C>, <C key="e">{"&quot;"}</C>, "Kết thúc giá trị thuộc tính trong dấu nháy kép"],
            [<C key="c">&apos;</C>, <C key="e">{"&#39;"}</C>, "Kết thúc giá trị thuộc tính trong dấu nháy đơn"],
            [<C key="c">/</C>, <C key="e">{"&#x2F;"}</C>, "HTML không bắt buộc; được escape để cẩn thận hơn, vô hại"],
          ]}
        />
        <P>
          Mọi thứ khác đi qua mà không thay đổi, kể cả chữ có dấu, ký hiệu và emoji:{" "}
          <C>café © 2024 →</C> vẫn giữ nguyên y như cũ. Điều đó đúng với các trang được phục vụ ở
          dạng UTF-8, tức gần như mọi trang hiện nay. Công cụ không biến ký tự thành named entity
          như <C>{"&copy;"}</C> hay <C>{"&eacute;"}</C>.
        </P>
        <P>
          Các quy tắc về entity, còn gọi là tham chiếu ký tự (character reference), nằm trong{" "}
          <Ext href="https://html.spec.whatwg.org/multipage/syntax.html#character-references">
            HTML Living Standard
          </Ext>
          .
        </P>
      </Section>

      <Section title="Giải mã hiểu được những gì">
        <P>
          Giải mã đảo ngược đúng các entity của bộ mã hóa, cộng thêm <C>{"&apos;"}</C>:{" "}
          <C>{"&amp;"}</C>, <C>{"&lt;"}</C>, <C>{"&gt;"}</C>, <C>{"&quot;"}</C>, <C>{"&#39;"}</C>,{" "}
          <C>{"&#x2F;"}</C> và <C>{"&apos;"}</C>. Vì vậy{" "}
          <C>{"&lt;p&gt;Fish &amp; Chips&lt;&#x2F;p&gt;"}</C> trở thành{" "}
          <C>{"<p>Fish & Chips</p>"}</C>.
        </P>
        <P>Đây không phải là một bộ giải mã HTML entity đầy đủ. Những thứ sau được giữ nguyên:</P>
        <List>
          <Item>
            Các named entity khác, như <C>{"&copy;"}</C>, <C>{"&nbsp;"}</C> hoặc{" "}
            <C>{"&eacute;"}</C>.
          </Item>
          <Item>
            Tham chiếu số viết theo cách khác, như <C>{"&#60;"}</C>, <C>{"&#x27;"}</C> hoặc dạng
            chữ thường <C>{"&#x2f;"}</C>.
          </Item>
          <Item>
            Entity viết hoa thường khác, như <C>{"&QUOT;"}</C>.
          </Item>
        </List>
        <P>
          Giải mã gỡ bỏ đúng một lớp escape, nên nó là phép nghịch đảo của Mã hóa. Văn bản đã bị
          escape hai lần, <C>{"&amp;lt;b&amp;gt;"}</C>, trở thành <C>{"&lt;b&gt;"}</C>; giải mã
          kết quả đó thêm lần nữa cho ra <C>{"<b>"}</C>. Nhờ vậy dễ dàng thấy một giá trị đã bị
          escape bao nhiêu lần. Với tham chiếu số của bất kỳ ký tự nào,{" "}
          <ToolLink id="unicode-escape" locale="vi">
            công cụ Unicode escape
          </ToolLink>{" "}
          giải mã các dạng <C>{"&#x...;"}</C> và <C>{"&#...;"}</C> ở chế độ HTML của nó.
        </P>
      </Section>

      <Section title="Escape và XSS">
        <P>
          Cross-site scripting (XSS) xảy ra khi dữ liệu người dùng nhập lọt vào trang dưới dạng
          markup. Mã hóa dữ liệu nhập biến <C>{"<script>alert(1)</script>"}</C> thành{" "}
          <C>{"&lt;script&gt;alert(1)&lt;&#x2F;script&gt;"}</C>, thứ mà trình duyệt hiển thị dưới
          dạng văn bản và không bao giờ chạy.
        </P>
        <P>
          Kiểu escape này bảo vệ hai chỗ: văn bản giữa các thẻ, và giá trị thuộc tính nằm trong
          dấu nháy. Nó không làm cho dữ liệu nhập an toàn bên trong khối <C>{"<script>"}</C>, trình
          xử lý sự kiện như <C>onclick</C>, URL (một liên kết <C>javascript:</C> hoàn toàn không
          cần ký tự đặc biệt nào), CSS, hay thuộc tính không có dấu nháy.{" "}
          <Ext href="https://cheatsheetseries.owasp.org/cheatsheets/Cross_Site_Scripting_Prevention_Cheat_Sheet.html">
            OWASP XSS Prevention Cheat Sheet
          </Ext>{" "}
          trình bày quy tắc cho từng ngữ cảnh.
        </P>
        <P>
          Trong mã ứng dụng, hãy ưu tiên cơ chế escape mà framework làm sẵn cho bạn: React, Vue,
          Angular, Svelte và hầu hết các template engine phía máy chủ đều mặc định escape các giá
          trị được chèn vào. Hãy dùng công cụ này cho những việc lẻ tẻ, như viết ví dụ HTML vào tài
          liệu, chuẩn bị một đoạn mã cho ô nhập của CMS, hoặc kiểm tra một giá trị trông thế nào
          sau khi escape.
        </P>
      </Section>

      <Section title="Riêng tư theo mặc định">
        <P>
          Mã hóa và giải mã chỉ là những phép thay thế văn bản đơn giản trong trình duyệt của bạn.
          Công cụ không gửi gì qua mạng và không lưu gì cả.
        </P>
      </Section>

      <Section title="Công cụ liên quan">
        <List>
          <Item>
            <ToolLink id="url-encoder" locale="vi">
              Bộ mã hóa URL
            </ToolLink>{" "}
            cho các giá trị đặt trong URL hoặc query string.
          </Item>
          <Item>
            <ToolLink id="escape-unescape" locale="vi">
              Escape và unescape chuỗi
            </ToolLink>{" "}
            với các chuỗi gạch chéo ngược như <C>{"\\n"}</C> và <C>{'\\"'}</C>, như trong string
            literal.
          </Item>
          <Item>
            <ToolLink id="html-formatter" locale="vi">
              Trình định dạng HTML
            </ToolLink>{" "}
            để thụt lề markup trước khi bạn escape nó.
          </Item>
          <Item>
            <ToolLink id="markdown-html" locale="vi">
              Markdown sang HTML
            </ToolLink>{" "}
            để tạo ra markup ngay từ đầu.
          </Item>
        </List>
      </Section>
    </>
  ),
  faqs: [
    {
      question: "Làm thế nào để escape các ký tự đặc biệt của HTML?",
      answer:
        "Dán văn bản vào Văn bản thuần và nhấn Mã hóa. Các ký tự & < > \" ' và / được thay bằng &amp; &lt; &gt; &quot; &#39; và &#x2F;, còn mọi thứ khác được giữ nguyên.",
    },
    {
      question: "Làm thế nào để giải mã HTML entity?",
      answer:
        "Dán văn bản đã mã hóa vào Văn bản đã mã hóa HTML và nhấn Giải mã. Công cụ giải mã &amp; &lt; &gt; &quot; &#39; &#x2F; và &apos;. Các named entity và entity dạng số khác, như &copy; hay &#60;, được giữ nguyên.",
    },
    {
      question: "Mã hóa HTML có ngăn được XSS không?",
      answer:
        "Nó ngăn XSS trong văn bản giữa các thẻ và trong giá trị thuộc tính có dấu nháy. Nó không đủ bên trong khối script, thuộc tính trình xử lý sự kiện, URL, CSS hay thuộc tính không có dấu nháy, mỗi chỗ đều cần cách mã hóa hoặc kiểm tra riêng.",
    },
    {
      question: "Tại sao chữ có dấu và emoji không được mã hóa?",
      answer:
        "Chúng không có ý nghĩa đặc biệt nào trong HTML. Trên trang được phục vụ ở dạng UTF-8, chúng có thể xuất hiện nguyên dạng, nên công cụ chỉ escape những ký tự có thể làm thay đổi markup.",
    },
  ],
};
