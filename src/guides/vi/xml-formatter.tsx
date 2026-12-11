import type { ToolGuide } from "@/guides/types";
import { C, Ext, Item, List, P, Pre, Section, SubSection, Table, ToolLink } from "@/guides/blocks";

// Every formatted output below is asserted against formatXml, and every broken
// example is checked against a real XML parser, in
// src/tools/__tests__/xml-formatter.test.tsx.

export const guide: ToolGuide = {
  heading: "Trình định dạng XML: làm đẹp và kiểm tra XML trực tuyến",
  features: [
    "Thụt lề XML với 2 dấu cách cho mỗi cấp",
    "Kiểm tra tính đúng cú pháp (well-formed) bằng trình phân tích XML của trình duyệt",
    "Hiển thị thông báo lỗi của trình phân tích thay cho kết quả khi XML bị lỗi",
    "Văn bản, phần CDATA, chú thích và nội dung hỗn hợp được giữ nguyên như khi viết",
    "Sao chép kết quả chỉ với một cú nhấp",
    "Chạy ngay trong trình duyệt của bạn",
  ],
  body: (
    <>
      <Section title="Định dạng XML trực tuyến">
        <P>
          Dán XML vào <strong>Đầu vào XML</strong> và nhấn <strong>Định dạng XML</strong>. Nếu tài
          liệu đúng cú pháp, ô <strong>XML đã định dạng</strong> sẽ hiển thị nó được thụt lề 2 dấu
          cách cho mỗi cấp, sẵn sàng để sao chép. Nếu không, bạn sẽ nhận được thông báo lỗi từ
          trình phân tích XML của trình duyệt thay cho kết quả, nên một tài liệu hỏng không bao
          giờ bị âm thầm “sửa”.
        </P>
        <P>
          Trình định dạng chỉ thay đổi khoảng trắng giữa các thẻ. Mỗi phần tử chỉ chứa các phần tử
          con sẽ được tách thành các dòng có thụt lề. Một phần tử chứa văn bản, một phần CDATA hoặc
          không chứa gì được sao chép đúng như khi viết, trên một dòng, nhờ vậy nội dung hỗn hợp
          như <C>{"<p>Hello <b>world</b>, again.</p>"}</C> cũng được giữ nguyên vẹn. Chú thích,
          chỉ thị xử lý (processing instruction), khai báo XML và DOCTYPE được sao chép nguyên
          văn, các thuộc tính giữ nguyên thứ tự và dấu ngoặc kép, còn các entity như{" "}
          <C>&amp;amp;</C> không bị giải mã.
        </P>
      </Section>

      <Section title="Cách định dạng XML">
        <List ordered>
          <Item>Dán XML của bạn, dù đã rút gọn hay thụt lề lộn xộn, vào Đầu vào XML.</Item>
          <Item>
            Nhấn <strong>Định dạng XML</strong>.
          </Item>
          <Item>
            Sao chép kết quả từ XML đã định dạng, hoặc đọc thông báo lỗi và sửa chỗ mà nó chỉ ra.{" "}
            <strong>Đặt lại</strong> xóa cả hai ô.
          </Item>
        </List>
        <P>Một yêu cầu SOAP nằm trên một dòng, trước và sau khi định dạng:</P>
        <Pre label="Đầu vào">{`
<?xml version="1.0" encoding="UTF-8"?><soap:Envelope xmlns:soap="http://schemas.xmlsoap.org/soap/envelope/"><soap:Body><m:GetPrice xmlns:m="https://example.com/prices"><m:Item>Apples</m:Item></m:GetPrice></soap:Body></soap:Envelope>
`}</Pre>
        <Pre label="XML đã định dạng">{`
<?xml version="1.0" encoding="UTF-8"?>
<soap:Envelope xmlns:soap="http://schemas.xmlsoap.org/soap/envelope/">
  <soap:Body>
    <m:GetPrice xmlns:m="https://example.com/prices">
      <m:Item>Apples</m:Item>
    </m:GetPrice>
  </soap:Body>
</soap:Envelope>
`}</Pre>
      </Section>

      <Section title="XML đúng cú pháp và XML hợp lệ">
        <P>
          Hai khái niệm này có nghĩa khác nhau trong{" "}
          <Ext href="https://www.w3.org/TR/xml/">đặc tả XML</Ext>, và công cụ này chỉ kiểm tra khái
          niệm thứ nhất.
        </P>
        <SubSection title="“Đúng cú pháp” (well-formed) nghĩa là gì">
          <P>
            Một tài liệu đúng cú pháp tuân theo các quy tắc cú pháp XML: có đúng một phần tử gốc,
            mỗi thẻ mở được đóng bằng một thẻ đóng tương ứng theo đúng thứ tự (hoặc được viết dưới
            dạng thẻ rỗng như <C>{"<item/>"}</C>), giá trị thuộc tính nằm trong dấu ngoặc kép, không
            có thuộc tính nào lặp lại trên cùng một thẻ, và <C>&amp;</C> cùng <C>&lt;</C> được
            escape trong văn bản. Công cụ kiểm tra điều này bằng <C>DOMParser</C> có sẵn trong
            trình duyệt trước khi định dạng.
          </P>
        </SubSection>
        <SubSection title="Xác thực theo schema (XSD/DTD) bổ sung thêm gì">
          <P>
            Một tài liệu hợp lệ là tài liệu đúng cú pháp và đồng thời khớp với một schema, XSD
            hoặc DTD, quy định những phần tử và thuộc tính nào được phép xuất hiện, theo thứ tự
            nào và với kiểu dữ liệu gì. Công cụ này không xác thực theo XSD hay DTD: một{" "}
            <C>{"<price>cheap</price>"}</C> đúng cú pháp vẫn được chấp nhận ngay cả khi schema của
            bạn yêu cầu một số thập phân. Hãy dùng một trình xác thực hiểu schema, chẳng hạn{" "}
            <C>xmllint --schema</C> hoặc IDE của bạn, cho bước đó.
          </P>
        </SubSection>
      </Section>

      <Section title="Các lỗi XML thường gặp và cách sửa">
        <P>
          Nội dung thông báo lỗi đến từ trình phân tích XML của trình duyệt, nên cách diễn đạt
          khác nhau giữa các trình duyệt. Ví dụ, một thẻ không khớp được báo là “mismatched tag” ở
          một số trình duyệt và là “opening and ending tag mismatch” ở các trình duyệt khác, còn
          “not well-formed” là thông báo chung cho một ký tự mà trình phân tích không chấp nhận ở
          vị trí đó, thường là một <C>&amp;</C> hoặc <C>&lt;</C> chưa được escape. Hầu hết thông
          báo đều kèm số dòng và số cột; hãy xem ở đó và ngay phía trước nó.
        </P>
        <Table
          caption="Các lỗi XML thường gặp, nguyên nhân và cách sửa"
          head={["Lỗi", "Ví dụ", "Cách sửa"]}
          rows={[
            [
              "Thẻ không khớp hoặc chưa đóng",
              <C key="e">{"<a><b></a>"}</C>,
              "Đóng các phần tử bên trong trước phần tử bên ngoài, theo thứ tự ngược với lúc mở",
            ],
            [
              "Dấu & chưa được escape",
              <C key="e">{"<a>x & y</a>"}</C>,
              <>
                Viết <C>&amp;amp;</C>
              </>,
            ],
            [
              "Dấu nhỏ hơn chưa được escape",
              <C key="e">{"<a>1 < 2</a>"}</C>,
              <>
                Viết <C>&amp;lt;</C> hoặc bọc văn bản trong một phần CDATA
              </>,
            ],
            [
              "Entity HTML",
              <C key="e">{"<a>&nbsp;</a>"}</C>,
              <>
                XML chỉ định nghĩa sẵn 5 entity; hãy dùng tham chiếu dạng số như{" "}
                <C>&amp;#160;</C>
              </>,
            ],
            [
              "Thiếu một phần tử gốc duy nhất",
              <C key="e">{"<a/><b/>"}</C>,
              "Bọc mọi thứ trong một phần tử gốc",
            ],
            [
              "Thuộc tính không có dấu ngoặc kép",
              <C key="e">{"<a x=1/>"}</C>,
              <>
                Đặt mọi giá trị trong dấu ngoặc kép: <C>{'x="1"'}</C>
              </>,
            ],
            [
              "Thuộc tính bị lặp",
              <C key="e">{'<a x="1" x="2"/>'}</C>,
              "Chỉ giữ lại một",
            ],
            [
              "Có văn bản trước khai báo XML",
              <C key="e">{' <?xml version="1.0"?>'}</C>,
              "Khai báo phải đứng đầu tiên tuyệt đối; hãy xóa mọi dấu cách hoặc dòng đứng trước nó",
            ],
          ]}
        />
      </Section>

      <Section title="Ví dụ">
        <P>Mỗi đầu vào dưới đây nằm trên một dòng; đầu ra chính xác là những gì Định dạng XML trả về.</P>
        <Pre label="Tài liệu XML đơn giản">{`
<root><item>Value</item></root>

<root>
  <item>Value</item>
</root>
`}</Pre>
        <Pre label="XML có thuộc tính">{`
<person id="1" name="John"><age>30</age></person>

<person id="1" name="John">
  <age>30</age>
</person>
`}</Pre>
        <Pre label="Cấu trúc lồng nhau">{`
<library><book><title>Example</title><author>John Doe</author></book></library>

<library>
  <book>
    <title>Example</title>
    <author>John Doe</author>
  </book>
</library>
`}</Pre>
        <P>Một mục RSS. Phần HTML bên trong CDATA được giữ nguyên:</P>
        <Pre label="Mục RSS">{`
<item><title>Release 2.0</title><link>https://example.com/blog/release-2</link><description><![CDATA[<p>New <b>diff</b> modes</p>]]></description><pubDate>Thu, 10 Dec 2026 09:00:00 GMT</pubDate><guid isPermaLink="false">release-2</guid></item>

<item>
  <title>Release 2.0</title>
  <link>https://example.com/blog/release-2</link>
  <description><![CDATA[<p>New <b>diff</b> modes</p>]]></description>
  <pubDate>Thu, 10 Dec 2026 09:00:00 GMT</pubDate>
  <guid isPermaLink="false">release-2</guid>
</item>
`}</Pre>
        <P>Một tệp build kiểu Maven. Chú thích được đặt trên một dòng riêng có thụt lề:</P>
        <Pre label="Maven pom.xml">{`
<project xmlns="http://maven.apache.org/POM/4.0.0"><modelVersion>4.0.0</modelVersion><groupId>com.example</groupId><artifactId>demo</artifactId><version>1.0.0</version><dependencies><!-- test only --><dependency><groupId>junit</groupId><artifactId>junit</artifactId><version>4.13.2</version><scope>test</scope></dependency></dependencies></project>

<project xmlns="http://maven.apache.org/POM/4.0.0">
  <modelVersion>4.0.0</modelVersion>
  <groupId>com.example</groupId>
  <artifactId>demo</artifactId>
  <version>1.0.0</version>
  <dependencies>
    <!-- test only -->
    <dependency>
      <groupId>junit</groupId>
      <artifactId>junit</artifactId>
      <version>4.13.2</version>
      <scope>test</scope>
    </dependency>
  </dependencies>
</project>
`}</Pre>
      </Section>

      <Section title="Chuyển XML sang JSON hoặc YAML">
        <P>
          Khi XML đã đúng cú pháp, bạn có thể{" "}
          <ToolLink id="xml-json" locale="vi">
            chuyển XML sang JSON
          </ToolLink>
          , rồi đổi JSON đó sang YAML bằng{" "}
          <ToolLink id="json-yaml" locale="vi">
            JSON sang YAML
          </ToolLink>
          . Nếu bạn làm việc trực tiếp với JSON,{" "}
          <ToolLink id="json-formatter" locale="vi">
            trình định dạng JSON
          </ToolLink>{" "}
          định dạng và xác thực nó theo cùng cách. Để xem điều gì đã thay đổi giữa hai phiên bản
          của một tệp, hãy định dạng cả hai rồi{" "}
          <ToolLink id="diff-viewer" locale="vi">
            so sánh hai tệp XML theo từng dòng
          </ToolLink>
          : khi hai bên có cùng cách thụt lề, chỉ những thay đổi thực sự mới hiện ra.
        </P>
      </Section>

      <Section title="Quyền riêng tư">
        <P>
          Việc phân tích và định dạng chạy trong trình duyệt của bạn bằng <C>DOMParser</C> có sẵn
          và JavaScript thuần. Công cụ không gửi XML của bạn qua bất kỳ yêu cầu mạng nào và không
          lưu trữ nó, nên bạn có thể dùng nó cho tệp cấu hình, payload SOAP hay tệp build có chứa
          hostname nội bộ, miễn là bạn tin tưởng thiết bị mình đang dùng.
        </P>
      </Section>
    </>
  ),
  faqs: [
    {
      question: "Làm thế nào để định dạng XML trực tuyến?",
      answer:
        "Dán XML của bạn vào Đầu vào XML và nhấn Định dạng XML. Nếu XML đúng cú pháp, ô XML đã định dạng sẽ hiển thị nó với thụt lề 2 dấu cách kèm nút sao chép; nếu không, bạn sẽ thấy thông báo lỗi của trình phân tích.",
    },
    {
      question: "Trình định dạng XML này có xác thực theo XSD không?",
      answer:
        "Không. Nó kiểm tra XML có đúng cú pháp hay không bằng trình phân tích XML của trình duyệt, nhưng không xác thực theo schema XSD hay DTD. Hãy dùng một trình xác thực hiểu schema như xmllint hoặc IDE của bạn cho việc đó.",
    },
    {
      question: "XML đúng cú pháp và XML hợp lệ khác nhau thế nào?",
      answer:
        "XML đúng cú pháp tuân theo các quy tắc cú pháp: một phần tử gốc, các thẻ khớp nhau và lồng đúng cách, thuộc tính có dấu ngoặc kép và ký tự đặc biệt được escape. XML hợp lệ là XML đúng cú pháp và đồng thời khớp với một schema (XSD hoặc DTD) quy định các phần tử, thuộc tính và kiểu được phép.",
    },
    {
      question: "Tại sao tôi gặp lỗi “mismatched tag” hoặc “not well-formed”?",
      answer:
        "Mismatched tag nghĩa là một thẻ đóng không khớp với phần tử được mở gần nhất, thường do các thẻ được đóng sai thứ tự hoặc thiếu một thẻ. Not well-formed thường chỉ ra một ký tự mà trình phân tích không chấp nhận ở vị trí đó, phổ biến nhất là & hoặc < chưa được escape trong văn bản; hãy viết &amp; và &lt; thay vào đó.",
    },
    {
      question: "XML của tôi có bị tải lên đâu không?",
      answer:
        "Không. XML được phân tích và định dạng bởi trình duyệt của bạn. Công cụ không gửi nó lên máy chủ và không lưu trữ nó.",
    },
    {
      question: "Làm thế nào để chuyển XML sang JSON?",
      answer:
        "Trước tiên hãy định dạng và kiểm tra XML tại đây, rồi dán nó vào công cụ chuyển XML sang JSON. Từ JSON, bạn có thể tiếp tục chuyển sang YAML bằng công cụ JSON sang YAML.",
    },
  ],
};
