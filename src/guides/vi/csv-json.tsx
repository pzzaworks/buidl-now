import type { ToolGuide } from "@/guides/types";
import { C, Ext, Item, List, P, Pre, Section, Table, ToolLink } from "@/guides/blocks";

// Every output and error message below is asserted in
// src/tools/__tests__/csv-json-guide.test.tsx.

export const guide: ToolGuide = {
  heading: "Chuyển đổi CSV sang JSON, và JSON ngược lại sang CSV",
  features: [
    "Chuyển CSV thành mảng JSON gồm các đối tượng ngay khi bạn gõ",
    "Chuyển mảng JSON gồm các đối tượng ngược lại thành CSV",
    "Dấu phân tách là dấu phẩy, dấu chấm phẩy hoặc tab",
    "Hàng đầu tiên làm tiêu đề, hoặc tự tạo tên column1, column2",
    "Trường trong ngoặc kép có chứa dấu phân tách, ngoặc kép nhân đôi và ngắt dòng",
    "Nút hoán đổi để đảo chiều chuyển đổi",
  ],
  body: (
    <>
      <Section title="Chuyển CSV sang JSON">
        <P>
          Dán CSV vào trường <strong>CSV</strong> và một mảng JSON sẽ xuất hiện trong trường{" "}
          <strong>JSON</strong> ngay khi bạn gõ, mỗi hàng là một đối tượng, được định dạng đẹp với
          thụt lề 2 khoảng trắng. Chỉnh sửa trường JSON sẽ chuyển đổi theo chiều ngược lại. Hai
          nhóm tùy chọn nằm phía trên các trường:
        </P>
        <List>
          <Item>
            <strong>Dấu phân tách</strong>: <strong>Dấu phẩy (,)</strong>,{" "}
            <strong>Dấu chấm phẩy (;)</strong> hoặc <strong>Tab</strong>. Tùy chọn này áp dụng cho
            cả hai chiều.
          </Item>
          <Item>
            <strong>Hàng đầu tiên</strong>: <strong>Chứa tiêu đề</strong> dùng dòng đầu tiên làm
            tên thuộc tính; <strong>Không có tiêu đề</strong> coi nó là dữ liệu và đặt tên các cột
            là <C>column1</C>, <C>column2</C>, v.v.
          </Item>
        </List>
        <P>
          Đổi một tùy chọn sẽ chuyển đổi lại từ trường bạn chỉnh sửa gần nhất. Nút tròn{" "}
          <strong>Hoán đổi</strong> đảo chiều chuyển đổi: trường đang ở dưới chuyển lên trên làm
          nguồn và được chuyển đổi lại, nên trường bên dưới luôn khớp với trường bên trên. Hoán
          đổi <C>{`name,note`}</C> và <C>{`Ada," hi, there "`}</C> sẽ đưa mảng JSON lên trên và
          ghi lại đúng hai dòng CSV đó ở bên dưới.
        </P>
        <Pre label="CSV">{`name,city,note
Ada,London,"says ""hi"""
"Turing, Alan",Wilmslow,`}</Pre>
        <Pre label="JSON">{`[
  {
    "name": "Ada",
    "city": "London",
    "note": "says \\"hi\\""
  },
  {
    "name": "Turing, Alan",
    "city": "Wilmslow",
    "note": ""
  }
]`}</Pre>
      </Section>

      <Section title="Quy tắc dùng ngoặc kép trong CSV">
        <P>
          CSV không có chuẩn chặt chẽ, nhưng hầu hết công cụ tuân theo{" "}
          <Ext href="https://www.rfc-editor.org/rfc/rfc4180">RFC 4180</Ext>: một trường chứa dấu
          phân tách hoặc dấu ngoặc kép được bao trong ngoặc kép, và dấu ngoặc kép bên trong được
          viết hai lần. Trình chuyển đổi đọc và ghi các trường theo cách đó, như ví dụ trên cho
          thấy: <C>&quot;Turing, Alan&quot;</C> vẫn là một giá trị và{" "}
          <C>&quot;says &quot;&quot;hi&quot;&quot;&quot;</C> trở thành <C>says &quot;hi&quot;</C>.
        </P>
        <P>
          Tùy chọn dấu chấm phẩy dành cho các tệp xuất từ bảng tính ở những vùng dùng dấu phẩy làm
          dấu thập phân. Khi chọn <strong>Dấu chấm phẩy (;)</strong>, dấu phẩy thập phân vẫn nằm
          trong giá trị của chúng:
        </P>
        <Pre label="Dấu chấm phẩy (;)">{`name;price
Tea;1,50
Cake;3,20

[
  {
    "name": "Tea",
    "price": "1,50"
  },
  {
    "name": "Cake",
    "price": "3,20"
  }
]`}</Pre>
      </Section>

      <Section title="Trường hợp đặc biệt">
        <Table
          caption="Cách trình chuyển đổi xử lý CSV bất thường"
          head={["Đầu vào", "Kết quả"]}
          rows={[
            ["Mọi giá trị", <span key="s">Một chuỗi, kể cả số: <C>&quot;1815&quot;</C></span>],
            ["Khoảng trắng quanh giá trị không có ngoặc kép", "Bị cắt bỏ"],
            ["Khoảng trắng bên trong giá trị có ngoặc kép", <span key="q">Được giữ: <C>&quot; Ada &quot;</C> vẫn là <C>&quot; Ada &quot;</C></span>],
            ["Hàng có ít ô hơn tiêu đề", <span key="f">Các ô thiếu trở thành <C>&quot;&quot;</C></span>],
            ["Hàng có nhiều ô hơn tiêu đề", <span key="m">Được giữ dưới <C>column3</C>, <C>column4</C>, v.v., theo vị trí của chúng</span>],
            ["Ngắt dòng bên trong trường có ngoặc kép", "Được giữ bên trong giá trị"],
            ["Dòng trống và kết thúc dòng kiểu Windows (CRLF)", "Dòng trống bị bỏ qua, CRLF hoạt động như LF"],
            ["Dấu ngoặc kép không bao giờ được đóng", <C key="u">Dấu ngoặc kép chưa đóng: trường trong ngoặc kép bắt đầu ở dòng 2 không bao giờ kết thúc</C>],
            ["Đầu vào rỗng hoặc chỉ có khoảng trắng", <C key="e">Dữ liệu CSV trống</C>],
          ]}
        />
        <P>
          Ngắt dòng rất quan trọng với các tệp xuất có cột văn bản tự do như bình luận hay địa
          chỉ. Một trường có ngoặc kép có thể trải qua nhiều dòng mà vẫn cho ra một giá trị:
        </P>
        <Pre label="Ngắt dòng trong ngoặc kép">{`name,bio
Ada,"line one
line two"
Alan,computing

[
  {
    "name": "Ada",
    "bio": "line one\\nline two"
  },
  {
    "name": "Alan",
    "bio": "computing"
  }
]`}</Pre>
        <P>
          Các ô vượt quá tiêu đề không bị bỏ đi. Hàng <C>1,2,3</C> dưới tiêu đề <C>a,b</C> cho ra{" "}
          <C>{`{"a": "1", "b": "2", "column3": "3"}`}</C>, nên một hàng có dấu phân tách không nằm
          trong ngoặc kép sẽ nổi bật lên thay vì âm thầm làm mất dữ liệu. Nếu một dấu ngoặc kép
          mở một trường mà không bao giờ đóng, trình chuyển đổi dừng lại và báo dòng nơi dấu ngoặc
          kép bắt đầu, thay vì đọc phần còn lại của tệp thành một giá trị.
        </P>
      </Section>

      <Section title="Chuyển JSON sang CSV">
        <P>
          Dán một mảng JSON gồm các đối tượng vào trường JSON. Hàng tiêu đề liệt kê mọi khóa tìm
          thấy trong bất kỳ đối tượng nào, theo thứ tự xuất hiện đầu tiên, và đối tượng không có
          khóa đó nhận một ô trống. Các giá trị chứa dấu phân tách, dấu ngoặc kép, ngắt dòng hoặc
          khoảng trắng ở đầu hay cuối được đặt trong ngoặc kép, nên đọc lại CSV sẽ cho đúng các
          chuỗi ban đầu.
        </P>
        <Pre label="JSON sang CSV">{`[{"name":"Ada","born":1815,"tags":["math","poetry"]},{"name":"Alan","field":"computing","meta":{"x":1}}]

name,born,tags,field,meta
Ada,1815,"[""math"",""poetry""]",,
Alan,,,computing,"{""x"":1}"`}</Pre>
        <P>
          Mảng và đối tượng lồng nhau được ghi thành văn bản JSON gọn trong một ô, nên không mất
          dữ liệu nào; đọc lại CSV đó sẽ cho văn bản JSON dưới dạng chuỗi. Các phần tử mảng không
          phải đối tượng, như <C>[1,&quot;two&quot;,null]</C>, được đưa vào cột <C>value</C>, mỗi
          phần tử một hàng, và một giá trị rỗng trong tệp chỉ có một cột được ghi thành{" "}
          <C>&quot;&quot;</C> để hàng đó không bị nhầm là dòng trống. Khi chọn <strong>Tab</strong>,{" "}
          <C>{`[{"name":"Ada","born":1815}]`}</C> cho ra tiêu đề phân tách bằng tab <C>name</C>,{" "}
          <C>born</C> và hàng <C>Ada</C>, <C>1815</C>, có thể dán thẳng vào các ô của bảng tính.
        </P>
        <P>
          Một giá trị JSON không phải mảng sẽ hiển thị <C>JSON phải là một mảng các đối tượng</C>,
          mảng rỗng hiển thị <C>Mảng JSON trống</C>, còn JSON không hợp lệ hiển thị thông báo từ
          trình phân tích của trình duyệt.
        </P>
      </Section>

      <Section title="Riêng tư theo mặc định">
        <P>
          Việc phân tích và chuyển đổi chạy trong trình duyệt của bạn. Công cụ không tải lên hay
          lưu trữ dữ liệu, nên phù hợp với các tệp xuất chứa hồ sơ khách hàng hoặc số liệu nội bộ,
          trên một thiết bị bạn tin tưởng.
        </P>
      </Section>

      <Section title="Công cụ liên quan">
        <List>
          <Item>
            <ToolLink id="json-to-table" locale="vi">
              JSON sang CSV
            </ToolLink>{" "}
            là trình chuyển đổi một chiều có nút Chuyển đổi và đầu ra phân tách bằng dấu phẩy.
          </Item>
          <Item>
            <ToolLink id="json-formatter" locale="vi">
              Trình định dạng JSON
            </ToolLink>{" "}
            kiểm tra tính hợp lệ của JSON trước khi bạn chuyển đổi, và{" "}
            <ToolLink id="json-path" locale="vi">
              JSON path
            </ToolLink>{" "}
            trích xuất mảng từ một phản hồi lớn hơn.
          </Item>
          <Item>
            <ToolLink id="json-yaml" locale="vi">
              JSON sang YAML
            </ToolLink>{" "}
            và{" "}
            <ToolLink id="json-toon" locale="vi">
              JSON sang TOON
            </ToolLink>{" "}
            ghi cùng các bản ghi đó ở định dạng khác.
          </Item>
          <Item>
            <ToolLink id="remove-duplicates" locale="vi">
              Loại bỏ trùng lặp
            </ToolLink>{" "}
            và{" "}
            <ToolLink id="line-sorter" locale="vi">
              trình sắp xếp dòng
            </ToolLink>{" "}
            giúp dọn dẹp một cột giá trị.
          </Item>
        </List>
      </Section>
    </>
  ),
  faqs: [
    {
      question: "Làm sao chuyển CSV sang JSON?",
      answer:
        "Dán CSV vào trường CSV. Khi chọn Chứa tiêu đề, hàng đầu tiên cho tên thuộc tính và mỗi hàng tiếp theo trở thành một đối tượng trong mảng JSON. Chọn Dấu chấm phẩy (;) hoặc Tab nếu tệp của bạn dùng dấu phân tách khác.",
    },
    {
      question: "Tại sao số lại là chuỗi trong đầu ra JSON?",
      answer:
        "CSV không có kiểu dữ liệu, nên trình chuyển đổi giữ mọi giá trị dưới dạng chuỗi, ví dụ \"1815\". Hãy tự chuyển các trường cần thiết sang số trong mã của bạn.",
    },
    {
      question: "Nếu CSV của tôi không có hàng tiêu đề thì sao?",
      answer:
        "Chọn Không có tiêu đề. Khi đó hàng đầu tiên được coi là dữ liệu và các thuộc tính được đặt tên column1, column2, v.v., cho đến hàng rộng nhất.",
    },
    {
      question: "Trình chuyển đổi có xử lý dấu phẩy và ngoặc kép bên trong giá trị không?",
      answer:
        "Có. Một giá trị được bao trong ngoặc kép có thể chứa dấu phân tách, và hai dấu ngoặc kép bên trong đại diện cho một dấu. Một giá trị có ngoặc kép cũng có thể trải qua nhiều dòng mà vẫn là một giá trị.",
    },
    {
      question: "Tôi có thể chuyển JSON sang CSV ở đây không?",
      answer:
        "Có. Dán một mảng JSON gồm các đối tượng vào trường JSON. Tiêu đề liệt kê mọi khóa từ bất kỳ đối tượng nào, giá trị thiếu để trống, mảng và đối tượng lồng nhau được ghi thành văn bản JSON, và dấu phân tách đã chọn được sử dụng. Hoán đổi đưa trường JSON lên trên.",
    },
  ],
};
