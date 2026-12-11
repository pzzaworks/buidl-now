import type { ToolGuide } from "@/guides/types";
import { C, Ext, Item, List, P, Pre, Section, ToolLink } from "@/guides/blocks";

// Every formatted and minified result below is asserted in
// src/tools/__tests__/css-formatter-guide.test.tsx.

export const guide: ToolGuide = {
  heading: "Trình định dạng và rút gọn CSS",
  features: [
    "Định dạng CSS bằng Prettier: mỗi khai báo một dòng, các khối lồng nhau được thụt lề",
    "Rút gọn CSS bằng cách xóa comment và những khoảng trắng mà CSS bỏ qua",
    "Giữ nguyên chuỗi, giá trị url() và các khoảng trắng có ý nghĩa trong selector",
    "Báo lỗi cú pháp kèm dòng và cột khi định dạng",
    "Sao chép kết quả chỉ với một cú nhấp",
    "Chạy trong trình duyệt của bạn",
  ],
  body: (
    <>
      <Section title="Định dạng hoặc rút gọn CSS">
        <P>
          Chọn <strong>Định dạng</strong> hoặc <strong>Rút gọn</strong> ở phía trên, dán stylesheet
          vào <strong>Nhập CSS</strong> rồi nhấn nút bên dưới, nút này có cùng tên với chế độ. Kết
          quả xuất hiện trong <strong>CSS đã định dạng</strong> hoặc{" "}
          <strong>CSS đã rút gọn</strong> kèm nút sao chép. Chuyển chế độ sẽ xóa kết quả, còn{" "}
          <strong>Đặt lại</strong> xóa cả hai ô.
        </P>
        <Pre label="Nhập CSS">{`
/* nav */ .nav a:hover,.nav a:focus{color:#fff;padding:4px 8px}
`}</Pre>
        <Pre label="CSS đã định dạng">{`
/* nav */
.nav a:hover,
.nav a:focus {
  color: #fff;
  padding: 4px 8px;
}
`}</Pre>
      </Section>

      <Section title="Cách Định dạng hoạt động">
        <P>
          Định dạng phân tích stylesheet bằng <Ext href="https://prettier.io/">Prettier</Ext> rồi
          in lại: mỗi selector trong danh sách trên một dòng riêng, mỗi khai báo trên một dòng riêng
          với một khoảng trắng sau dấu hai chấm và dấu chấm phẩy ở cuối, và mỗi cấp lồng nhau được
          thụt lề thêm hai khoảng trắng. Điều đó bao gồm cả các rule bên trong <C>@media</C> và{" "}
          <C>@supports</C>, cũng như CSS nesting gốc:
        </P>
        <Pre label="CSS đã định dạng">{`
@media (max-width: 600px) {
  .card {
    padding: 8px;
  }
  .title {
    font-size: 18px;
  }
}
`}</Pre>
        <Pre label="CSS đã định dạng">{`
.card {
  padding: 8px;
  &:hover {
    color: red;
  }
}
`}</Pre>
        <P>
          Comment được giữ lại. Chuỗi và giá trị <C>url()</C> được giữ đúng như đã viết, nên một
          dấu chấm phẩy bên trong <C>{`content: "a;b"`}</C> hay một data URL vẫn nằm nguyên chỗ:
        </P>
        <Pre label="CSS đã định dạng">{`
a::before {
  content: "a;b";
}
.icon {
  background: url("data:image/svg+xml;utf8,<svg></svg>");
}
`}</Pre>
        <P>
          Vì stylesheet được phân tích cú pháp, CSS không hợp lệ sẽ bị báo lỗi thay vì được định
          dạng: <C>{".a { color: red"}</C> hiển thị <C>CssSyntaxError: Unclosed block (1:1)</C>.
        </P>
      </Section>

      <Section title="Rút gọn xóa những gì">
        <P>
          Rút gọn đọc stylesheet theo từng token. Nó xóa comment, kể cả comment giấy phép được đánh
          dấu bằng <C>{"/*!"}</C>, ngắt dòng và thụt lề, đồng thời xóa khoảng trắng quanh{" "}
          <C>{"{"}</C>, <C>{"}"}</C>, <C>;</C>, <C>,</C>, <C>{">"}</C> và <C>~</C>, sau <C>:</C>{" "}
          và <C>(</C>, và trước <C>)</C> và <C>!</C>. Các chuỗi khoảng trắng khác trở thành một
          khoảng trắng duy nhất, nên các giá trị như <C>4px 8px</C> và các khoảng trắng mà{" "}
          <C>calc()</C> cần quanh <C>+</C> và <C>-</C> vẫn giữ được dấu phân cách.
        </P>
        <Pre label="Nhập CSS">{`
@media (max-width: 600px) { .card { padding: 8px; } .title { font-size: 18px } }
`}</Pre>
        <Pre label="CSS đã rút gọn">{`
@media (max-width:600px){.card{padding:8px;}.title{font-size:18px}}
`}</Pre>
        <P>
          Chuỗi, giá trị <C>url()</C> và ký tự được thoát được sao chép nguyên vẹn. Khoảng trắng
          trước dấu hai chấm được giữ lại, vì trong selector nó là descendant combinator:{" "}
          <C>.list :first-child</C> (bất kỳ phần tử con đầu tiên nào bên trong <C>.list</C>) không
          giống với <C>.list:first-child</C>.
        </P>
        <Pre label="CSS đã rút gọn">{`
.list :first-child{margin:0}.list *:first-child{margin:0}
`}</Pre>
        <P>
          Rút gọn không kiểm tra cú pháp và không viết lại giá trị: màu, đơn vị, số 0 và dấu chấm
          phẩy cuối cùng của một rule được giữ như đã viết, và các rule trùng lặp không được gộp
          lại. Các công cụ build như <Ext href="https://cssnano.github.io/cssnano/">cssnano</Ext>{" "}
          hoặc <Ext href="https://lightningcss.dev/">Lightning CSS</Ext> làm được nhiều hơn và
          thường tiết kiệm hơn. Ngoài ra máy chủ còn nén CSS bằng gzip hoặc Brotli, vốn thu gọn
          khoảng trắng lặp lại rất tốt, nên việc rút gọn quan trọng nhất với style nội tuyến và
          những môi trường bị giới hạn kích thước.
        </P>
      </Section>

      <Section title="Khoảng trắng trong CSS hoạt động thế nào">
        <P>
          Bên ngoài chuỗi, CSS coi mọi chuỗi khoảng trắng, tab và ngắt dòng như một khoảng trắng
          duy nhất, và quanh dấu ngoặc nhọn, dấu chấm phẩy và dấu phẩy thì khoảng trắng là tùy
          chọn. Đó là lý do cả hai chế độ có thể tự do thay đổi cách trình bày mà không làm thay đổi
          ý nghĩa. Ngoại lệ là descendant combinator, nơi khoảng trắng trong selector tự nó là một
          toán tử, và các toán tử <C>+</C> và <C>-</C> trong <C>calc()</C>, vốn cần khoảng trắng
          xung quanh. Các quy tắc này nằm trong{" "}
          <Ext href="https://www.w3.org/TR/css-syntax-3/">CSS Syntax Module Level 3</Ext>.
        </P>
      </Section>

      <Section title="Riêng tư theo mặc định">
        <P>
          Việc định dạng và rút gọn chạy trong trình duyệt của bạn. Công cụ không gửi gì qua mạng
          và không lưu trữ gì.
        </P>
      </Section>

      <Section title="Công cụ liên quan">
        <List>
          <Item>
            <ToolLink id="html-formatter" locale="vi">
              Trình định dạng HTML
            </ToolLink>{" "}
            và{" "}
            <ToolLink id="js-formatter" locale="vi">
              trình định dạng JavaScript
            </ToolLink>{" "}
            cho phần còn lại của trang.
          </Item>
          <Item>
            <ToolLink id="color-converter" locale="vi">
              Trình chuyển đổi màu
            </ToolLink>{" "}
            cho các giá trị HEX, RGB và HSL.
          </Item>
          <Item>
            <ToolLink id="box-shadow-generator" locale="vi">
              Trình tạo box shadow
            </ToolLink>
            ,{" "}
            <ToolLink id="gradient-generator" locale="vi">
              trình tạo gradient
            </ToolLink>{" "}
            và{" "}
            <ToolLink id="border-radius-generator" locale="vi">
              trình tạo border radius
            </ToolLink>{" "}
            để viết khai báo một cách trực quan.
          </Item>
        </List>
      </Section>
    </>
  ),
  faqs: [
    {
      question: "Làm thế nào để định dạng CSS trực tuyến?",
      answer:
        "Chọn Định dạng, dán CSS rồi nhấn Định dạng. Prettier đặt mỗi khai báo trên một dòng riêng, thụt lề các khối lồng nhau 2 khoảng trắng và giữ nguyên comment, chuỗi và giá trị url() như đã viết.",
    },
    {
      question: "Làm thế nào để rút gọn CSS?",
      answer:
        "Chọn Rút gọn, dán CSS rồi nhấn Rút gọn. Comment, ngắt dòng và những khoảng trắng mà CSS bỏ qua sẽ bị xóa, trong khi chuỗi, giá trị url() và khoảng trắng của descendant selector được giữ lại.",
    },
    {
      question: "Trình định dạng có kiểm tra tính hợp lệ của CSS không?",
      answer:
        "Định dạng thì có: nó phân tích stylesheet và hiển thị lỗi cú pháp, chẳng hạn một khối chưa đóng, kèm dòng và cột. Rút gọn không kiểm tra cú pháp.",
    },
    {
      question: "Việc rút gọn có thể làm hỏng CSS của tôi không?",
      answer:
        "Nó được thiết kế để không làm vậy. Nó chỉ xóa comment và những khoảng trắng mà CSS bỏ qua, và giữ lại chuỗi, giá trị url(), descendant combinator đứng trước pseudo-class và các khoảng trắng mà calc() cần.",
    },
  ],
};
