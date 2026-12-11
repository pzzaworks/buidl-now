import type { ToolGuide } from "@/guides/types";
import { C, Ext, Item, List, P, Pre, Section, Table, ToolLink } from "@/guides/blocks";

// Every output and error message below is asserted in
// src/tools/__tests__/json-to-table-guide.test.tsx (parser messages as produced by V8).

export const guide: ToolGuide = {
  heading: "JSON sang CSV: biến một mảng JSON thành bảng",
  features: [
    "Chuyển một mảng JSON gồm các object sang CSV phân tách bằng dấu phẩy",
    "Hàng tiêu đề được dựng từ mọi khóa tìm thấy trong bất kỳ object nào",
    "Khóa bị thiếu và giá trị null được ghi thành ô trống",
    "Giá trị chứa dấu phẩy, dấu nháy kép hoặc ngắt dòng được đặt trong dấu nháy và escape",
    "Mảng và object lồng nhau được ghi dưới dạng văn bản JSON, giá trị đơn thuần thành một cột value",
    "Hiển thị thông báo lỗi của trình phân tích JSON khi đầu vào không hợp lệ",
    "Sao chép CSV chỉ với một cú nhấp",
  ],
  body: (
    <>
      <Section title="Chuyển một mảng JSON sang CSV">
        <P>
          Dán một mảng JSON gồm các object vào <strong>Mảng JSON</strong> và nhấn{" "}
          <strong>Chuyển sang CSV</strong>. Mỗi object trở thành một hàng và mỗi khóa trở thành một
          cột. Kết quả xuất hiện trong <strong>Kết quả CSV</strong> kèm nút sao chép, sẵn sàng để
          dán vào bảng tính, một lần nhập cơ sở dữ liệu hoặc một ticket. <strong>Đặt lại</strong>{" "}
          xóa cả hai trường.
        </P>
        <P>
          Hàng tiêu đề là hợp của các khóa trong mọi object, theo thứ tự chúng xuất hiện lần đầu.
          Một object thiếu một khóa sẽ có ô trống ở cột đó, nên các bản ghi có cấu trúc khác nhau
          vẫn thẳng hàng:
        </P>
        <Pre label="Mảng JSON">{`[{"name":"Ada","born":1815,"languages":"English, French"},{"name":"Alan","born":1912,"field":"computing"}]`}</Pre>
        <Pre label="Kết quả CSV">{`name,born,languages,field
Ada,1815,"English, French",
Alan,1912,,computing`}</Pre>
        <P>
          Ada không có <C>field</C> còn Alan không có <C>languages</C>, nên cả hai hàng đều có một ô
          trống. Giá trị <C>English, French</C> chứa dấu phẩy, nên nó được bọc trong dấu nháy kép
          để nằm gọn trong một cột.
        </P>
      </Section>

      <Section title="Giá trị được ghi như thế nào">
        <P>
          Kết quả tuân theo các quy ước CSV phổ biến được mô tả trong{" "}
          <Ext href="https://www.rfc-editor.org/rfc/rfc4180">RFC 4180</Ext>: các trường được phân
          tách bằng dấu phẩy, một trường chứa dấu phẩy, dấu nháy kép, ngắt dòng hoặc dấu cách ở một
          trong hai đầu sẽ được bọc trong dấu nháy kép, và dấu nháy kép bên trong trường như vậy
          được nhân đôi. Tên tiêu đề cũng theo cùng quy tắc. Các hàng được phân tách bằng một ký tự
          line feed duy nhất.
        </P>
        <Table
          caption="Giá trị JSON xuất hiện thế nào trong kết quả CSV"
          head={["Giá trị JSON", "Ô CSV"]}
          rows={[
            [<C key="j">1815</C>, <C key="c">1815</C>],
            [<C key="j">&quot;Ada&quot;</C>, <C key="c">Ada</C>],
            [<C key="j">null</C>, "Ô trống"],
            ["Khóa không có trong object", "Ô trống"],
            [<C key="j">{`"say \\"hi\\""`}</C>, <C key="c">{`"say ""hi"""`}</C>],
            [<C key="j">{`"line1\\nline2"`}</C>, <span key="c">Được đặt trong dấu nháy, ngắt dòng được giữ bên trong dấu nháy</span>],
            [<C key="j">{`["a","b"]`}</C>, <C key="c">{`"[""a"",""b""]"`}</C>],
            [<C key="j">{`{"x":1}`}</C>, <C key="c">{`"{""x"":1}"`}</C>],
          ]}
        />
        <P>
          Số và boolean được ghi dưới dạng văn bản, nên bảng tính sẽ quyết định cách đọc chúng khi
          bạn nhập tệp. Chuỗi được ghi không có dấu nháy bao quanh trừ khi chúng cần đến.
        </P>
      </Section>

      <Section title="Lỗi và các trường hợp đặc biệt">
        <List>
          <Item>
            <strong>Không phải mảng.</strong> Một object đơn như <C>{`{"name":"Ada"}`}</C> hiển thị{" "}
            <C>Đầu vào phải là một mảng JSON</C>. Hãy bọc nó trong dấu ngoặc vuông để có một bảng
            một hàng.
          </Item>
          <Item>
            <strong>Mảng rỗng.</strong> <C>[]</C> hiển thị <C>Mảng trống</C>, vì không có hàng nào
            để dựng tiêu đề.
          </Item>
          <Item>
            <strong>JSON không hợp lệ.</strong> Công cụ hiển thị thông báo của chính trình phân tích
            trong trình duyệt. Với <C>{`[{"name": "Ada",}]`}</C>, các trình duyệt dựa trên Chromium
            báo{" "}
            <C>Expected double-quoted property name in JSON at position 16 (line 1 column 17)</C>.
            Hãy chạy nó qua{" "}
            <ToolLink id="json-formatter" locale="vi">
              Trình định dạng JSON
            </ToolLink>{" "}
            trước nếu nguyên nhân chưa rõ ràng.
          </Item>
          <Item>
            <strong>Object và mảng lồng nhau.</strong> Công cụ không tách dữ liệu lồng nhau thành
            các cột phụ. Mỗi giá trị lồng nhau được ghi thành văn bản JSON gọn trong ô của nó, nên
            không mất gì và một chương trình có thể phân tích lại. Để đưa một trường lồng nhau thành
            cột riêng, hãy trích nó ra trước bằng{" "}
            <ToolLink id="json-path" locale="vi">
              JSON path
            </ToolLink>
            .
          </Item>
          <Item>
            <strong>Ngắt dòng bên trong giá trị.</strong> Một chuỗi có ký tự xuống dòng được đặt
            trong dấu nháy, nên ngắt dòng vẫn nằm trong một ô khi bảng tính hoặc trình phân tích
            CSV đọc tệp.
          </Item>
          <Item>
            <strong>Dấu phẩy trong khóa.</strong> Tên tiêu đề được đặt trong dấu nháy giống như giá
            trị, nên <C>{`[{"city, country":"London, UK"}]`}</C> cho ra tiêu đề{" "}
            <C>&quot;city, country&quot;</C> và hàng <C>&quot;London, UK&quot;</C>.
          </Item>
          <Item>
            <strong>Mảng các giá trị đơn thuần.</strong> Một mảng như <C>[1,2,3]</C> cho ra một cột{" "}
            <C>value</C> duy nhất với mỗi phần tử một hàng. Trong một mảng trộn lẫn như{" "}
            <C>{`[{"name":"Ada"},"Alan"]`}</C>, các object điền vào cột riêng của chúng còn giá trị
            đơn thuần đi vào cột <C>value</C>: <C>name,value</C>, rồi <C>Ada,</C> và <C>,Alan</C>.
          </Item>
        </List>
        <Pre label="Giá trị lồng nhau, dấu nháy và ngắt dòng">{`[{"id":1,"tags":["a","b"],"meta":{"x":1},"quote":"say \\"hi\\"","note":"line1\\nline2","n":null}]

id,tags,meta,quote,note,n
1,"[""a"",""b""]","{""x"":1}","say ""hi""","line1
line2",`}</Pre>
        <Pre label="Mảng các giá trị đơn thuần">{`[1,2,3]

value
1
2
3`}</Pre>
      </Section>

      <Section title="Mở CSV trong bảng tính">
        <P>
          Kết quả luôn được phân tách bằng dấu phẩy. Excel ở những vùng dùng dấu phẩy làm dấu thập
          phân, như phần lớn châu Âu, sẽ chờ dấu chấm phẩy khi bạn mở trực tiếp một tệp{" "}
          <C>.csv</C>. Trong trường hợp đó, hãy dùng hộp thoại nhập (Data, From Text/CSV) và chọn
          dấu phẩy làm ký tự phân tách, hoặc chuyển đổi bằng{" "}
          <ToolLink id="csv-json" locale="vi">
            CSV sang JSON
          </ToolLink>
          , công cụ có thể ghi kết quả phân tách bằng dấu chấm phẩy hoặc tab từ cùng dữ liệu JSON
          đó.
        </P>
        <P>
          Google Sheets và LibreOffice tự động nhận diện dấu phẩy khi bạn dán hoặc nhập văn bản.
        </P>
      </Section>

      <Section title="Chạy trong trình duyệt của bạn">
        <P>
          Việc phân tích và chuyển đổi diễn ra trong trình duyệt của bạn bằng <C>JSON.parse</C>{" "}
          có sẵn. Công cụ không gửi yêu cầu mạng nào kèm dữ liệu của bạn và không lưu trữ nó, nên
          có thể dùng cho các bản xuất chứa hồ sơ khách hàng hoặc trường nội bộ, trên một thiết bị
          bạn tin tưởng.
        </P>
      </Section>

      <Section title="Công cụ liên quan">
        <List>
          <Item>
            <ToolLink id="csv-json" locale="vi">
              CSV sang JSON
            </ToolLink>{" "}
            chuyển đổi theo cả hai chiều và cho phép bạn chọn dấu phẩy, dấu chấm phẩy hoặc tab.
          </Item>
          <Item>
            <ToolLink id="json-formatter" locale="vi">
              Trình định dạng JSON
            </ToolLink>{" "}
            xác thực và định dạng đẹp đầu vào trước khi bạn chuyển đổi.
          </Item>
          <Item>
            <ToolLink id="json-yaml" locale="vi">
              JSON sang YAML
            </ToolLink>{" "}
            và{" "}
            <ToolLink id="json-toon" locale="vi">
              JSON sang TOON
            </ToolLink>{" "}
            chuyển cùng dữ liệu đó sang các định dạng văn bản khác.
          </Item>
        </List>
      </Section>
    </>
  ),
  faqs: [
    {
      question: "Làm sao chuyển JSON sang CSV?",
      answer:
        "Dán một mảng JSON gồm các object vào trường Mảng JSON và nhấn Chuyển sang CSV. Mỗi object trở thành một hàng và mọi khóa tìm thấy trong bất kỳ object nào đều trở thành một cột. Sao chép kết quả từ Kết quả CSV.",
    },
    {
      question: "Vì sao công cụ báo Đầu vào phải là một mảng JSON?",
      answer:
        "Đầu vào được phân tích là JSON nhưng không phải mảng, thường là một object đơn. Hãy bọc nó trong dấu ngoặc vuông, ví dụ [{\"name\":\"Ada\"}], hoặc tách mảng ra khỏi một phản hồi lớn hơn trước.",
    },
    {
      question: "Object và mảng lồng nhau sẽ ra sao?",
      answer:
        "Chúng được ghi dưới dạng văn bản JSON gọn trong một ô, ví dụ {\"x\":1}, được đặt trong dấu nháy và các dấu nháy bên trong được nhân đôi. Không mất gì, nhưng chúng không được tách thành các cột riêng; hãy trích các trường lồng nhau ra trước nếu bạn cần chúng thành cột riêng.",
    },
    {
      question: "Nếu các object của tôi có khóa khác nhau thì sao?",
      answer:
        "Tiêu đề chứa mọi khóa xuất hiện trong bất kỳ object nào, theo thứ tự xuất hiện lần đầu. Các hàng thiếu một khóa sẽ có ô trống ở cột đó, và giá trị null cũng được ghi thành ô trống.",
    },
  ],
};
