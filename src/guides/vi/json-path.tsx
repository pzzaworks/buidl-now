import type { ToolGuide } from "@/guides/types";
import { C, Ext, P, Pre, Section, Table, ToolLink } from "@/guides/blocks";

// Every path, result and message below is asserted in
// src/tools/__tests__/json-path-guide.test.tsx (the parser message as produced by V8).

export const guide: ToolGuide = {
  heading: "Trình tìm JSON Path: trích xuất giá trị bằng JSONPath",
  features: [
    "Ký pháp dấu chấm và ngoặc vuông cho thuộc tính",
    "Chỉ số mảng, kể cả chỉ số âm đếm từ cuối",
    "Ký tự đại diện cho mọi phần tử hoặc thuộc tính",
    "Duyệt đệ quy với ..",
    "Cắt mảng với [start:end:step] và hợp như [0,2]",
    "Biểu thức lọc và hàm theo RFC 9535, chẳng hạn [?@.price < 10]",
    "Báo lỗi rõ ràng cho đường dẫn không hợp lệ thay vì trả về kết quả rỗng",
    "Số kết quả khớp và các kết quả ở dạng JSON đã định dạng",
    "Chạy ngay trong trình duyệt",
  ],
  body: (
    <>
      <Section title="Trích xuất giá trị từ JSON">
        <P>
          Dán một tài liệu vào <strong>Dữ liệu JSON</strong>, nhập biểu thức vào{" "}
          <strong>Biểu thức đường dẫn</strong> và nhấn <strong>Trích xuất giá trị</strong>. Công
          cụ cho biết có bao nhiêu giá trị khớp, ví dụ <strong>Tìm thấy 3 kết quả</strong>, và
          hiển thị chúng dưới <strong>Giá trị đã trích xuất</strong> kèm nút sao chép. Nếu chỉ có
          một kết quả, chính giá trị đó được in ra; nếu có nhiều, chúng được in thành một mảng
          JSON. <strong>Đặt lại</strong> xóa mọi thứ.
        </P>
        <P>Tất cả ví dụ trên trang này đều dùng tài liệu sau:</P>
        <Pre label="Dữ liệu JSON">{`
{
  "store": {
    "books": [
      { "title": "Dune", "author": "Frank Herbert", "price": 9.99 },
      { "title": "Neuromancer", "author": "William Gibson", "price": 7.5 },
      { "title": "Snow Crash", "author": "Neal Stephenson", "price": 12 }
    ],
    "bicycle": { "color": "red", "price": 19.95 }
  }
}
`}</Pre>
        <Pre label="$.store.books[*].title">{`
[
  "Dune",
  "Neuromancer",
  "Snow Crash"
]
`}</Pre>
      </Section>

      <Section title="Cú pháp đường dẫn được hỗ trợ">
        <P>
          JSONPath khởi đầu là một đề xuất không chính thức của Stefan Goessner và được chuẩn hóa
          trong <Ext href="https://www.rfc-editor.org/rfc/rfc9535">RFC 9535</Ext>. Công cụ đánh
          giá đường dẫn bằng{" "}
          <Ext href="https://github.com/jg-rp/json-p3">json-p3</Ext>, một bản triển khai đầy đủ
          tiêu chuẩn, bao gồm hợp, cắt mảng có bước nhảy, bộ lọc và các hàm lọc tiêu chuẩn:
        </P>
        <Table
          caption="Cú pháp JSONPath, kèm kết quả trên tài liệu ví dụ"
          head={["Cú pháp", "Ý nghĩa", "Ví dụ", "Kết quả"]}
          rows={[
            [<C key="s">$</C>, "Gốc; có thể bỏ qua ở đầu đường dẫn", <C key="e">$</C>, "Toàn bộ tài liệu"],
            [<C key="s">.name</C>, "Một thuộc tính", <C key="e">store.bicycle.color</C>, <C key="r">&quot;red&quot;</C>],
            [<C key="s">[&apos;name&apos;]</C>, "Một thuộc tính viết bằng ngoặc vuông", <C key="e">$[&apos;store&apos;][&apos;bicycle&apos;].color</C>, <C key="r">&quot;red&quot;</C>],
            [<C key="s">[n]</C>, "Một phần tử mảng, đếm từ 0", <C key="e">$.store.books[0].title</C>, <C key="r">&quot;Dune&quot;</C>],
            [<C key="s">[-n]</C>, "Một phần tử đếm từ cuối", <C key="e">$.store.books[-1].title</C>, <C key="r">&quot;Snow Crash&quot;</C>],
            [<C key="s">[*]</C>, "Mọi phần tử hoặc giá trị thuộc tính", <C key="e">$.store.books[*].title</C>, "3 kết quả"],
            [<C key="s">[start:end]</C>, "Một lát cắt; không gồm end", <C key="e">$.store.books[0:2].title</C>, <C key="r">Dune, Neuromancer</C>],
            [<C key="s">[start:]</C>, "Một lát cắt đến hết mảng", <C key="e">$.store.books[-2:].title</C>, <C key="r">Neuromancer, Snow Crash</C>],
            [<C key="s">[start:end:step]</C>, "Một lát cắt lấy cứ mỗi step phần tử một lần", <C key="e">$.store.books[0:3:2].title</C>, <C key="r">Dune, Snow Crash</C>],
            [<C key="s">[::-1]</C>, "Bước âm sẽ đi ngược lại", <C key="e">$.store.books[::-1].title</C>, <C key="r">Snow Crash, Neuromancer, Dune</C>],
            [<C key="s">[a,b]</C>, "Hợp của nhiều bộ chọn", <C key="e">$.store.books[0,2].title</C>, <C key="r">Dune, Snow Crash</C>],
            [<C key="s">[&apos;a&apos;,&apos;b&apos;]</C>, "Hợp của các thuộc tính", <C key="e">$.store.bicycle[&apos;color&apos;,&apos;price&apos;]</C>, <C key="r">&quot;red&quot;, 19.95</C>],
            [<C key="s">..name</C>, "Thuộc tính ở bất kỳ độ sâu nào", <C key="e">$..price</C>, <C key="r">9.99, 7.5, 12, 19.95</C>],
            [<C key="s">[?filter]</C>, "Các phần tử thỏa điều kiện lọc", <C key="e">$.store.books[?@.price &lt; 10].title</C>, <C key="r">Dune, Neuromancer</C>],
          ]}
        />
        <P>
          Hãy dùng ký pháp ngoặc vuông cho các khóa chứa dấu chấm, khoảng trắng hoặc ký tự khác
          vốn sẽ kết thúc tên, chẳng hạn <C>$[&apos;content-type&apos;]</C>. Duyệt đệ quy liệt
          kê <C>$..price</C> thành giá của ba cuốn sách rồi đến giá của chiếc xe đạp.
        </P>
      </Section>

      <Section title="Biểu thức lọc">
        <P>
          Bộ lọc giữ lại các phần tử mảng, hoặc giá trị thành viên của object, thỏa điều kiện của
          nó. Bên trong bộ lọc, <C>@</C> là phần tử đang được kiểm tra. Điều kiện so sánh bằng{" "}
          <C>==</C>, <C>!=</C>, <C>&lt;</C>, <C>&lt;=</C>, <C>&gt;</C> và <C>&gt;=</C>, kết hợp
          bằng <C>&amp;&amp;</C>, <C>||</C> và <C>!</C>, và có thể đặt trong ngoặc tròn, nên dạng
          cũ <C>[?(@.price &lt; 10)]</C> cũng dùng được.
        </P>
        <Table
          caption="Ví dụ bộ lọc trên tài liệu ví dụ"
          head={["Đường dẫn", "Kết quả"]}
          rows={[
            [<C key="p">$.store.books[?@.price &lt; 10].title</C>, <C key="r">Dune, Neuromancer</C>],
            [<C key="p">$.store.books[?@.price &lt; 10 &amp;&amp; @.author == &apos;Frank Herbert&apos;].title</C>, <C key="r">&quot;Dune&quot;</C>],
            [<C key="p">$.store.books[?length(@.title) &gt; 5].title</C>, <C key="r">Neuromancer, Snow Crash</C>],
            [<C key="p">$.store.books[?match(@.author, &apos;N.*&apos;)].title</C>, <C key="r">&quot;Snow Crash&quot;</C>],
            [<C key="p">$..[?@.price &gt; 15]</C>, <C key="r">{`{ "color": "red", "price": 19.95 }`}</C>],
          ]}
        />
        <P>
          Các hàm tiêu chuẩn là <C>length()</C>, <C>count()</C>, <C>match()</C> (toàn bộ chuỗi
          phải khớp với biểu thức chính quy), <C>search()</C> (chỉ cần một phần khớp) và{" "}
          <C>value()</C>. Biểu thức JavaScript không được thực thi, nên đường dẫn không thể chạy
          mã trong trang.
        </P>
      </Section>

      <Section title="Lỗi và kết quả rỗng">
        <P>
          Đường dẫn không tuân theo RFC 9535 sẽ bị từ chối với{" "}
          <strong>Biểu thức đường dẫn không hợp lệ:</strong> kèm lý do, thay vì lặng lẽ không trả
          về gì. Dùng dấu chấm cho chỉ số mảng là một ví dụ; hãy viết <C>$.store.books[0]</C>{" "}
          thay vì <C>$.store.books.0</C>, vốn sẽ hiển thị:
        </P>
        <Pre label="Lỗi">{`Biểu thức đường dẫn không hợp lệ: expected a shorthand selector, found INTEGER LITERAL ("0")`}</Pre>
        <P>
          Hàm không xác định như <C>first()</C> cho ra &quot;unknown function
          &apos;first&apos;&quot;, và một hàm được dùng ở chỗ cần câu trả lời đúng hoặc sai, chẳng
          hạn <C>[?count(@.price)]</C>, cho ra &quot;result of count() must be compared&quot;.
        </P>
        <P>
          JSON được phân tích bằng <C>JSON.parse</C> của trình duyệt, nên đầu vào không hợp lệ sẽ
          hiển thị thông báo riêng của trình phân tích. Ví dụ, dấu nháy đơn cho ra thông báo sau
          trên các trình duyệt dựa trên Chromium:
        </P>
        <Pre label="Lỗi">{`Expected property name or '}' in JSON at position 1 (line 1 column 2)`}</Pre>
        <P>
          Nếu JSON không phân tích được, hãy sửa nó bằng{" "}
          <ToolLink id="json-formatter" locale="vi">trình định dạng JSON</ToolLink> trước. Ô JSON
          trống sẽ hiển thị <strong>Vui lòng nhập dữ liệu JSON</strong> và đường dẫn trống sẽ hiển
          thị <strong>Vui lòng nhập biểu thức đường dẫn</strong>. Một đường dẫn hợp lệ nhưng không
          trỏ tới gì, như <C>$.missing</C>, không phải là lỗi: nó hiển thị{" "}
          <strong>Tìm thấy 0 kết quả</strong>. Tên thuộc tính phân biệt chữ hoa chữ thường, nên{" "}
          <C>$.Store</C> không tìm thấy gì trong ví dụ.
        </P>
      </Section>

      <Section title="Riêng tư theo mặc định">
        <P>
          Việc phân tích và đánh giá đường dẫn chạy trong trình duyệt của bạn. Công cụ không gửi
          JSON của bạn qua mạng và không lưu trữ nó, nên các phản hồi API chứa token, hồ sơ người
          dùng hay mã định danh nội bộ vẫn nằm trên thiết bị của bạn.
        </P>
      </Section>

      <Section title="Công cụ liên quan">
        <P>
          Để xem một mảng object dưới dạng hàng và cột, hãy dùng{" "}
          <ToolLink id="json-to-table" locale="vi">JSON sang bảng</ToolLink>. Chuyển đổi dữ liệu
          đã trích xuất bằng <ToolLink id="json-yaml" locale="vi">JSON sang YAML</ToolLink> hoặc{" "}
          <ToolLink id="csv-json" locale="vi">CSV sang JSON</ToolLink>, hoặc so sánh hai phản hồi
          bằng <ToolLink id="text-comparer" locale="vi">công cụ so sánh văn bản</ToolLink>. Với
          metadata của hợp đồng,{" "}
          <ToolLink id="nft-metadata-validator" locale="vi">trình kiểm tra metadata NFT</ToolLink>{" "}
          kiểm tra các trường mà các marketplace đọc.
        </P>
      </Section>
    </>
  ),
  faqs: [
    {
      question: "Làm sao dùng JSONPath để lấy một giá trị từ JSON?",
      answer:
        "Dán JSON, nhập một đường dẫn như $.store.books[0].title và nhấn Trích xuất giá trị. Công cụ hiển thị số kết quả khớp và các giá trị khớp ở dạng JSON đã định dạng.",
    },
    {
      question: "$.. có nghĩa là gì trong JSONPath?",
      answer:
        "Hai dấu chấm là duyệt đệ quy: $..price tìm mọi thuộc tính price ở bất kỳ độ sâu nào của tài liệu. Trên tài liệu ví dụ, nó liệt kê giá của ba cuốn sách, rồi đến giá của chiếc xe đạp.",
    },
    {
      question: "Công cụ này có hỗ trợ biểu thức lọc JSONPath không?",
      answer:
        "Có. Bộ lọc tuân theo RFC 9535: $.store.books[?@.price < 10].title trả về Dune và Neuromancer, và dạng cũ [?(@.price < 10)] có ngoặc tròn cũng dùng được. Các hàm tiêu chuẩn length, count, match, search và value đều có sẵn. Bộ lọc không hợp lệ sẽ hiển thị lỗi thay vì kết quả rỗng.",
    },
    {
      question: "Tôi có cần bắt đầu đường dẫn bằng $ không?",
      answer:
        "Không. Dấu $ ở đầu là tùy chọn, nên store.bicycle.color và $.store.bicycle.color cho cùng một kết quả.",
    },
    {
      question: "JSON của tôi có bị gửi lên máy chủ không?",
      answer: "Không. JSON được phân tích và truy vấn trong trình duyệt của bạn, không bị tải lên hay lưu trữ.",
    },
  ],
};
