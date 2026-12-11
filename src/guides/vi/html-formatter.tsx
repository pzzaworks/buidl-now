import type { ToolGuide } from "@/guides/types";
import { C, Ext, Item, List, P, Pre, Section, ToolLink } from "@/guides/blocks";

// Every input and output below is asserted in
// src/tools/__tests__/html-formatter-guide.test.tsx.

export const guide: ToolGuide = {
  heading: "Trình định dạng HTML: làm đẹp hoặc rút gọn HTML trực tuyến",
  features: [
    "Định dạng HTML bằng Prettier, thụt 2 khoảng trắng cho mỗi cấp lồng",
    "Xử lý đúng phần tử inline, khối pre cùng script và style nội tuyến",
    "Rút gọn HTML bằng cách bỏ chú thích và khoảng trắng mà trình duyệt không hiển thị",
    "Báo markup sai cấu trúc kèm dòng và cột khi định dạng",
    "Sao chép kết quả chỉ với một cú nhấp",
    "Chạy ngay trong trình duyệt của bạn",
  ],
  body: (
    <>
      <Section title="Định dạng hoặc rút gọn HTML">
        <P>
          Chọn một chế độ ở phía trên, <strong>Định dạng</strong> hoặc <strong>Rút gọn</strong>,
          dán markup vào <strong>Nhập HTML</strong> rồi nhấn <strong>Định dạng HTML</strong> hoặc{" "}
          <strong>Rút gọn HTML</strong>. Kết quả xuất hiện bên dưới dưới dạng{" "}
          <strong>HTML đã định dạng</strong> hoặc <strong>HTML đã rút gọn</strong> kèm nút sao
          chép. Chuyển chế độ sẽ xóa kết quả trước đó, và <strong>Đặt lại</strong> làm trống cả
          hai trường.
        </P>
        <P>
          Định dạng phân tích markup bằng <Ext href="https://prettier.io/">Prettier</Ext> và thụt
          lề các phần tử con hai khoảng trắng. Các phần tử ngắn như tiêu đề hay mục danh sách được
          giữ trên một dòng. Các phần tử void, tức những phần tử mà{" "}
          <Ext href="https://html.spec.whatwg.org/multipage/syntax.html#void-elements">
            chuẩn HTML
          </Ext>{" "}
          định nghĩa không có thẻ đóng (<C>meta</C>, <C>img</C>, <C>br</C>, <C>input</C>,{" "}
          <C>link</C> và các phần tử còn lại), được kết thúc bằng <C>{" />"}</C>, và chú thích được
          giữ lại:
        </P>
        <Pre label="Đầu vào">{`<!DOCTYPE html><html><head><meta charset="utf-8"><title>Docs</title></head><body><!-- main --><main><h1>Hello</h1><ul><li>One</li><li>Two</li></ul></main></body></html>`}</Pre>
        <Pre label="Định dạng HTML">{`
<!DOCTYPE html>
<html>
  <head>
    <meta charset="utf-8" />
    <title>Docs</title>
  </head>
  <body>
    <!-- main -->
    <main>
      <h1>Hello</h1>
      <ul>
        <li>One</li>
        <li>Two</li>
      </ul>
    </main>
  </body>
</html>
`}</Pre>
        <P>
          Rút gọn trên cùng đầu vào đó sẽ bỏ chú thích và khoảng trắng giữa các thẻ, và giữ nguyên
          mọi thứ khác:
        </P>
        <Pre label="Rút gọn HTML">{`<!DOCTYPE html><html><head><meta charset="utf-8"><title>Docs</title></head><body><main><h1>Hello</h1><ul><li>One</li><li>Two</li></ul></main></body></html>`}</Pre>
      </Section>

      <Section title="Định dạng đọc markup của bạn như thế nào">
        <P>
          Vì markup được phân tích, trình định dạng biết phần tử nào là inline. Văn bản có liên kết
          và nhấn mạnh được giữ cùng nhau thành một đoạn và được ngắt dòng ở 80 ký tự, mà không
          thay đổi chỗ trình duyệt hiển thị khoảng trắng:
        </P>
        <Pre label="Định dạng HTML">{`
<div>
  <p>
    Read the <a href="/docs">documentation</a> and the
    <strong>changelog</strong> before you upgrade to the next major version of
    the library.
  </p>
</div>
`}</Pre>
        <P>
          Khi hai phần tử inline sát nhau không có khoảng trắng ở giữa, việc thêm ngắt dòng sẽ tạo
          ra một khoảng trắng nhìn thấy được. Vì vậy Prettier ngắt dòng bên trong thẻ, nên dấu{" "}
          <C>{">"}</C> chuyển xuống dòng tiếp theo. Trông có vẻ lạ, nhưng trang vẫn hiển thị y như
          trước:
        </P>
        <Pre label="Định dạng HTML">{`
<p>
  <span class="label label-primary">First label</span
  ><span class="label label-secondary">Second label</span>
</p>
`}</Pre>
        <P>
          Nội dung của <C>{"<script>"}</C> và <C>{"<style>"}</C> được định dạng như JavaScript và
          CSS, nên một dấu <C>{"<"}</C> trong script là phép so sánh, không phải thẻ. Nội dung{" "}
          <C>{"<pre>"}</C> giữ nguyên chính xác khoảng trắng; trình định dạng chỉ thêm một ngắt
          dòng ngay sau <C>{"<pre>"}</C>, điều mà trình duyệt bỏ qua:
        </P>
        <Pre label="Định dạng HTML">{`
<script>
  if (a < b) {
    go();
  }
</script>
<p>x</p>
`}</Pre>
        <Pre label="Định dạng HTML">{`
<pre>
a
   b</pre>
`}</Pre>
        <P>
          Markup mà trình phân tích không đọc được sẽ bị báo lỗi thay vì được định dạng. Với{" "}
          <C>{"<div><span>x</div>"}</C>, thông báo lỗi bắt đầu bằng{" "}
          <C>{'Unexpected closing tag "div".'}</C> và kết thúc bằng vị trí <C>(1:13)</C>. Tuy vậy,
          trình định dạng không phải là trình kiểm tra hợp lệ: hãy dùng{" "}
          <Ext href="https://validator.w3.org/nu/">W3C Nu HTML Checker</Ext> để kiểm tra đầy đủ.
        </P>
      </Section>

      <Section title="Rút gọn loại bỏ những gì">
        <P>
          Rút gọn đọc markup thành thẻ, văn bản và văn bản thô. Nó bỏ chú thích, gộp mỗi chuỗi
          khoảng trắng trong văn bản thành một khoảng trắng, và bỏ khoảng trắng nằm sát một thẻ cấp
          khối như <C>p</C>, <C>div</C>, <C>li</C> hay <C>body</C>, hoặc nằm giữa các phần tử của{" "}
          <C>head</C>, vì trình duyệt không hiển thị nó ở đó. Giữa các phần tử inline, một khoảng
          trắng được giữ lại để các từ không dính vào nhau:
        </P>
        <Pre label="Đầu vào">{`
<!-- nav -->
<p>
  <b>Bold</b> <i>italic</i>
</p>
`}</Pre>
        <Pre label="Rút gọn HTML">{`<p><b>Bold</b> <i>italic</i></p>`}</Pre>
        <P>
          Bên trong thẻ, khoảng trắng giữa các thuộc tính trở thành một khoảng trắng, còn giá trị
          thuộc tính được giữ đúng như đã viết. Nội dung của <C>pre</C>, <C>textarea</C>,{" "}
          <C>script</C>, <C>style</C> và <C>title</C> được sao chép nguyên vẹn, nên một khối{" "}
          <C>pre</C> chứa <C>a</C>, một ngắt dòng và một <C>b</C> thụt lề vẫn giữ y như cũ. Script
          và style nội tuyến không được rút gọn; nếu cần, hãy chạy chúng qua trình rút gọn{" "}
          <ToolLink id="js-formatter" locale="vi">
            JavaScript
          </ToolLink>{" "}
          hoặc{" "}
          <ToolLink id="css-formatter" locale="vi">
            CSS
          </ToolLink>{" "}
          trước.
        </P>
        <P>
          Rút gọn không kiểm tra markup, và nó xác định phần tử nào là inline dựa trên tên thẻ. Nếu
          CSS của bạn biến một phần tử inline thành khối hoặc ngược lại, hoặc đặt{" "}
          <C>white-space: pre</C> cho một phần tử không phải <C>pre</C>, hãy kiểm tra phần đó
          trong đầu ra.
        </P>
      </Section>

      <Section title="Khi nào nên định dạng và khi nào nên rút gọn">
        <P>
          Hãy định dạng để đọc markup không do bạn viết: mã nguồn trang, template được framework
          render, template email hay HTML sao chép từ công cụ dành cho nhà phát triển của trình
          duyệt. Đó cũng là cách nhanh để xem phần tử nào đóng ở đâu trước khi chỉnh sửa thủ công.
        </P>
        <P>
          Hãy rút gọn khi kích thước quan trọng hơn khả năng đọc, chẳng hạn một đoạn HTML lưu trong
          chuỗi JSON hoặc biến môi trường. Với trang production, nén gzip hoặc Brotli của máy chủ
          thường tiết kiệm nhiều hơn việc bỏ khoảng trắng, và các công cụ build có thể rút gọn
          script và style nội tuyến cùng lúc.
        </P>
      </Section>

      <Section title="Riêng tư theo mặc định">
        <P>
          Việc định dạng và rút gọn chạy trong trình duyệt của bạn. Công cụ không gửi markup của
          bạn đi đâu, không lưu trữ nó và không có liên kết chia sẻ, nên dán một template chứa URL
          nội bộ hay dữ liệu khách hàng cũng không làm lộ nó ra ngoài.
        </P>
      </Section>

      <Section title="Công cụ liên quan">
        <P>
          Để hiển thị HTML dưới dạng văn bản bên trong trang, hãy escape nó bằng{" "}
          <ToolLink id="html-encoder" locale="vi">
            bộ mã hóa HTML
          </ToolLink>
          . Để chuyển Markdown thành HTML, hãy dùng{" "}
          <ToolLink id="markdown-html" locale="vi">
            Markdown sang HTML
          </ToolLink>{" "}
          hoặc xem nó được render trực tiếp trong{" "}
          <ToolLink id="markdown-preview" locale="vi">
            Xem trước Markdown
          </ToolLink>
          . Với tài liệu XML và feed,{" "}
          <ToolLink id="xml-formatter" locale="vi">
            trình định dạng XML
          </ToolLink>{" "}
          còn kiểm tra xem đầu vào có đúng cấu trúc hay không.
        </P>
      </Section>
    </>
  ),
  faqs: [
    {
      question: "Làm sao làm đẹp HTML trực tuyến?",
      answer:
        "Chọn Định dạng, dán HTML vào ô nhập và nhấn Định dạng HTML. Prettier thụt lề hai khoảng trắng cho mỗi cấp lồng, giữ phần tử inline đi cùng văn bản của chúng và định dạng script cùng style nội tuyến, rồi bạn có thể sao chép kết quả.",
    },
    {
      question: "Trình định dạng HTML có kiểm tra tính hợp lệ của HTML không?",
      answer:
        "Định dạng báo những markup nó không phân tích được, như một thẻ đóng không khớp, kèm dòng và cột. Nó không phải trình kiểm tra hợp lệ đầy đủ; hãy dùng W3C Nu HTML Checker cho việc đó. Rút gọn không kiểm tra markup.",
    },
    {
      question: "Rút gọn HTML loại bỏ những gì?",
      answer:
        "Chú thích, khoảng trắng cạnh các thẻ cấp khối và giữa các phần tử của head, khoảng trắng thừa bên trong thẻ, và khoảng trắng lặp lại trong văn bản, vốn được gộp thành một khoảng trắng. Giá trị thuộc tính cùng nội dung của pre, textarea, script và style được giữ nguyên.",
    },
    {
      question: "Rút gọn HTML có thể làm hỏng trang của tôi không?",
      answer:
        "Nó giữ khoảng trắng mà trình duyệt hiển thị theo mặc định: một khoảng trắng giữa các phần tử inline và mọi thứ bên trong pre và textarea. Chỉ CSS thay đổi display hoặc white-space của một phần tử mới có thể khiến một khoảng trắng bị bỏ đi trở nên quan trọng.",
    },
    {
      question: "HTML của tôi có bị gửi lên máy chủ không?",
      answer:
        "Không. Việc định dạng và rút gọn diễn ra trong trình duyệt của bạn, và công cụ không tải lên hay lưu trữ markup.",
    },
  ],
};
