import type { ToolGuide } from "@/guides/types";
import { C, Ext, Item, List, P, Pre, Section, ToolLink } from "@/guides/blocks";

// Every formatted and minified result below is asserted in
// src/tools/__tests__/js-formatter-guide.test.tsx.

export const guide: ToolGuide = {
  heading: "Trình định dạng và rút gọn JavaScript",
  features: [
    "Định dạng JavaScript, TypeScript và JSX theo phong cách mặc định của Prettier",
    "Rút gọn JavaScript bằng Terser: bỏ chú thích và khoảng trắng, rút ngắn tên cục bộ",
    "Xử lý đúng chuỗi, template literal, chú thích và mã không dùng dấu chấm phẩy",
    "Lỗi cú pháp được báo kèm dòng và cột",
    "Sao chép kết quả chỉ với một cú nhấp",
    "Chạy ngay trong trình duyệt của bạn",
  ],
  body: (
    <>
      <Section title="Định dạng hoặc rút gọn JavaScript">
        <P>
          Chọn <strong>Định dạng</strong> hoặc <strong>Rút gọn</strong>, dán mã vào{" "}
          <strong>Nhập JavaScript / TypeScript</strong> và nhấn <strong>Định dạng mã</strong>{" "}
          hoặc <strong>Rút gọn mã</strong>. Kết quả hiện trong <strong>Mã đã định dạng</strong>{" "}
          hoặc <strong>Mã đã rút gọn</strong> kèm nút sao chép. Chuyển chế độ sẽ xóa kết quả, còn{" "}
          <strong>Đặt lại</strong> xóa cả hai ô.
        </P>
        <Pre label="Đầu vào">{`
const greeting = 'Hello'; function sayHello() { console.log(greeting); }
`}</Pre>
        <Pre label="Mã đã định dạng">{`
const greeting = "Hello";
function sayHello() {
  console.log(greeting);
}
`}</Pre>
        <Pre label="Mã đã rút gọn">{`
const greeting="Hello";function sayHello(){console.log("Hello")}
`}</Pre>
      </Section>

      <Section title="Cách Định dạng hoạt động">
        <P>
          Định dạng phân tích mã bằng <Ext href="https://prettier.io/">Prettier</Ext> rồi in lại
          theo phong cách mặc định của Prettier: thụt lề 2 khoảng trắng, dấu nháy kép, dấu chấm
          phẩy ở cuối câu lệnh, dấu phẩy cuối ở những chỗ được phép và ngắt dòng ở 80 ký tự. Mã
          vừa trên một dòng sẽ giữ nguyên một dòng, còn các chuỗi lời gọi dài hơn sẽ được tách ra:
        </P>
        <Pre label="Mã đã định dạng">{`
const user = { name: "Ada", langs: ["en", "fr"] };
for (let i = 0; i < 3; i++) {
  log(i);
}
`}</Pre>
        <Pre label="Mã đã định dạng">{`
const items = [1, 2, 3]
  .map((n) => n * 2)
  .filter((n) => n > 2)
  .reduce((sum, n) => sum + n, 0);
`}</Pre>
        <P>
          Vì mã được phân tích cú pháp, văn bản bên trong chuỗi, template literal và biểu thức
          chính quy không bao giờ bị thay đổi, ngoại trừ kiểu dấu nháy, và các chú thích vẫn nằm ở
          chỗ bạn đã viết. Mã bỏ qua dấu chấm phẩy được đọc theo đúng cách một JavaScript engine
          đọc nó, nên phiên bản đã định dạng sẽ thêm dấu chấm phẩy vào đúng chỗ:
        </P>
        <Pre label="Đầu vào">{`
const url = "https://example.com/a" // home page
const label = \`Go to \${url}\`
let n = a
++b
`}</Pre>
        <Pre label="Mã đã định dạng">{`
const url = "https://example.com/a"; // home page
const label = \`Go to \${url}\`;
let n = a;
++b;
`}</Pre>
        <P>
          TypeScript và JSX cũng được định dạng. Trình phân tích TypeScript đọc được cả JavaScript
          thuần, và Babel sẽ đảm nhận những cú pháp chỉ nó mới biết, như kiểu Flow hay các đề xuất
          như toán tử pipeline.
        </P>
        <Pre label="Mã đã định dạng">{`
type User = { id: number; name?: string };
export function getName(user: User): string {
  return user.name ?? "anonymous";
}
`}</Pre>
      </Section>

      <Section title="Cách Rút gọn hoạt động">
        <P>
          Rút gọn chạy <Ext href="https://terser.org/">Terser</Ext> với thiết lập mặc định. Nó bỏ
          chú thích và khoảng trắng, đổi tên biến cục bộ và tham số thành tên ngắn, và viết lại mã
          đơn giản thành dạng tương đương ngắn hơn, ví dụ gộp các khai báo hoặc chèn trực tiếp một
          hằng số chỉ dùng một lần. Các tên khai báo ở cấp cao nhất được giữ nguyên, để các script
          khác vẫn gọi được chúng. Các chú thích khối bắt đầu bằng <C>{"/*!"}</C> hoặc chứa{" "}
          <C>@license</C>, <C>@preserve</C> hay <C>@copyright</C> được giữ lại.
        </P>
        <Pre label="Mã đã rút gọn">{`
function add(t,d){return t+d}const total=add(1,2);
`}</Pre>
        <P>
          Chuỗi và quy tắc dấu chấm phẩy đều được tôn trọng, nên ví dụ có URL và thiếu dấu chấm
          phẩy ở trên được rút gọn thành mã chạy được:
        </P>
        <Pre label="Mã đã rút gọn">{`
const url="https://example.com/a",label=\`Go to \${url}\`;let n=a;++b;
`}</Pre>
        <P>
          Rút gọn chỉ nhận JavaScript. Kiểu TypeScript ở đó là lỗi cú pháp, nên hãy định dạng
          TypeScript, hoặc biên dịch nó sang JavaScript trước, rồi mới rút gọn kết quả.
        </P>
      </Section>

      <Section title="Lỗi cú pháp">
        <P>
          Khi mã không thể phân tích được, sẽ không có kết quả nào được hiển thị. Thay vào đó, một
          thông báo lỗi nêu rõ vấn đề cùng dòng và cột của nó, ví dụ{" "}
          <C>Expression expected. (1:11)</C> từ Định dạng hoặc{" "}
          <C>Unexpected token: punc (;) (1:11)</C> từ Rút gọn với <C>const x = ;</C>.
        </P>
      </Section>

      <Section title="Riêng tư theo mặc định">
        <P>
          Prettier và Terser chạy trong trình duyệt của bạn. Mã không bị gửi lên máy chủ, không
          bị thực thi và không bị lưu trữ.
        </P>
      </Section>

      <Section title="Công cụ liên quan">
        <List>
          <Item>
            <ToolLink id="json-formatter" locale="vi">
              Trình định dạng JSON
            </ToolLink>{" "}
            cho JSON, công cụ này phân tích và xác thực nó.
          </Item>
          <Item>
            <ToolLink id="css-formatter" locale="vi">
              Trình định dạng CSS
            </ToolLink>{" "}
            và{" "}
            <ToolLink id="html-formatter" locale="vi">
              Trình định dạng HTML
            </ToolLink>{" "}
            cho phần còn lại của một trang.
          </Item>
          <Item>
            <ToolLink id="diff-viewer" locale="vi">
              Trình xem Diff
            </ToolLink>{" "}
            để so sánh kết quả với mã gốc của bạn.
          </Item>
          <Item>
            <ToolLink id="regex-tester" locale="vi">
              Trình kiểm tra regex
            </ToolLink>{" "}
            cho các biểu thức chính quy trong mã của bạn.
          </Item>
        </List>
      </Section>
    </>
  ),
  faqs: [
    {
      question: "Làm thế nào để định dạng JavaScript đã bị rút gọn?",
      answer:
        "Chọn Định dạng, dán mã và nhấn Định dạng mã. Prettier phân tích mã và in lại với thụt lề 2 khoảng trắng, dấu nháy kép và dấu chấm phẩy, ngắt dòng ở 80 ký tự. Lỗi cú pháp được báo kèm dòng và cột.",
    },
    {
      question: "Làm thế nào để rút gọn JavaScript?",
      answer:
        "Chọn Rút gọn, dán mã và nhấn Rút gọn mã. Terser bỏ chú thích và khoảng trắng, rút ngắn tên cục bộ và nén các biểu thức đơn giản. Chuỗi và mã không có dấu chấm phẩy được xử lý đúng.",
    },
    {
      question: "Trình định dạng có hỗ trợ TypeScript không?",
      answer:
        "Định dạng thì có: nó dùng trình phân tích TypeScript của Prettier, vốn đọc được cả JavaScript và JSX. Rút gọn chỉ nhận JavaScript, nên hãy biên dịch TypeScript sang JavaScript trước khi rút gọn.",
    },
    {
      question: "Rút gọn có đổi tên biến không?",
      answer:
        "Có, biến cục bộ và tham số được đặt tên ngắn. Các tên ở cấp cao nhất được giữ nguyên, nên các hàm và biến mà script khác sử dụng vẫn hoạt động bình thường.",
    },
  ],
};
