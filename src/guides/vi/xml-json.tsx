import type { ToolGuide } from "@/guides/types";
import { C, Ext, Item, List, P, Pre, Section, Table, ToolLink } from "@/guides/blocks";

// Every output below is asserted in src/tools/__tests__/xml-json-guide.test.tsx.

export const guide: ToolGuide = {
  heading: "Trình chuyển đổi XML sang JSON, và JSON ngược về XML",
  features: [
    "Chuyển XML sang JSON ngay khi bạn gõ, bằng trình phân tích XML của trình duyệt",
    "Thuộc tính được ánh xạ thành object @attributes, văn bản đi cùng thuộc tính hoặc phần tử con thành #text",
    "Các phần tử con lặp lại được gom thành mảng",
    "Chuyển JSON ngược về XML có thụt lề và được escape",
    "Hiển thị báo cáo của trình phân tích cho XML sai cú pháp",
    "Nút hoán đổi để đảo chiều chuyển đổi",
  ],
  body: (
    <>
      <Section title="Chuyển XML sang JSON">
        <P>
          Dán XML vào ô <strong>XML</strong> và ô <strong>JSON</strong> bên dưới sẽ được điền ngay
          khi bạn gõ, định dạng đẹp với thụt lề 2 khoảng trắng. Chiều ngược lại cũng dùng được:
          sửa JSON thì XML sẽ được dựng lại. Nút tròn <strong>Hoán đổi</strong> giữa hai ô đảo
          chiều chuyển đổi: ô đang ở dưới chuyển lên trên làm nguồn và được chuyển đổi lại, nên ô
          bên dưới luôn khớp với ô bên trên.
        </P>
        <Pre label="XML">{`<book id="42" lang="en"><title>Dune</title><author>Frank Herbert</author><tag>scifi</tag><tag>classic</tag></book>`}</Pre>
        <Pre label="JSON">{`{
  "book": {
    "@attributes": {
      "id": "42",
      "lang": "en"
    },
    "title": "Dune",
    "author": "Frank Herbert",
    "tag": [
      "scifi",
      "classic"
    ]
  }
}`}</Pre>
      </Section>

      <Section title="XML được ánh xạ sang JSON như thế nào">
        <P>
          XML và JSON không có cùng mô hình dữ liệu: XML có thuộc tính, văn bản xen lẫn và các
          phần tử có thứ tự với tên lặp lại, còn JSON có object, mảng và giá trị có kiểu. Không có
          một cách ánh xạ chuẩn duy nhất giữa hai định dạng. Công cụ này dùng các quy tắc sau:
        </P>
        <Table
          caption="Quy tắc ánh xạ XML sang JSON"
          head={["XML", "JSON"]}
          rows={[
            ["Phần tử gốc", "Một object có một khóa duy nhất, là tên của phần tử gốc"],
            ["Phần tử chỉ chứa văn bản", <span key="t">Một chuỗi: <C>{`"title": "Dune"`}</C></span>],
            ["Phần tử rỗng", <span key="e">Một chuỗi rỗng: <C>{`<b/>`}</C> cho ra <C>{`"b": ""`}</C></span>],
            ["Thuộc tính", <span key="a">Một object <C>@attributes</C> gồm các chuỗi</span>],
            ["Văn bản trong phần tử có thuộc tính hoặc phần tử con", <span key="x">Một khóa <C>#text</C></span>],
            ["Phần tử con xuất hiện một lần", "Một khóa chứa giá trị của nó"],
            ["Phần tử con lặp lại", "Một khóa chứa mảng các giá trị"],
          ]}
        />
        <Pre label="Văn bản đi cùng thuộc tính">{`<price currency="EUR">9.99</price>

{
  "price": {
    "@attributes": {
      "currency": "EUR"
    },
    "#text": "9.99"
  }
}`}</Pre>
        <P>
          Mọi giá trị đều là chuỗi, kể cả các số như <C>&quot;9.99&quot;</C> và{" "}
          <C>&quot;42&quot;</C>, vì XML không có kiểu số. Nếu cần số, hãy tự chuyển đổi chúng
          trong code của bạn.
        </P>
      </Section>

      <Section title="Các trường hợp đặc biệt cần lưu ý">
        <List>
          <Item>
            <strong>Một phần tử hay nhiều phần tử.</strong> Phần tử con xuất hiện một lần là một
            giá trị, còn cùng phần tử con đó xuất hiện hai lần là một mảng. Code đọc JSON nên chấp
            nhận cả hai, nếu không một feed chỉ có một <C>&lt;tag&gt;</C> sẽ làm nó hỏng.
          </Item>
          <Item>
            <strong>Nội dung xen lẫn.</strong> Văn bản nằm giữa các phần tử con được đưa vào{" "}
            <C>#text</C>, mỗi đoạn được cắt khoảng trắng và nối với nhau bằng một dấu cách:{" "}
            <C>{`<p>Hello <b>world</b>!</p>`}</C> thành{" "}
            <C>{`{"p": {"#text": "Hello !", "b": "world"}}`}</C>. Vị trí của văn bản so với các
            phần tử con không được giữ lại, nên cách ánh xạ này hợp với XML chứa dữ liệu hơn là
            với tài liệu như XHTML.
          </Item>
          <Item>
            <strong>Comment và CDATA.</strong> Comment bị bỏ qua. Nội dung CDATA được giữ dưới
            dạng văn bản thường: <C>{`<a><![CDATA[x < y]]></a>`}</C> cho ra{" "}
            <C>{`"a": "x < y"`}</C>.
          </Item>
          <Item>
            <strong>Khoảng trắng.</strong> Văn bản được cắt khoảng trắng ở cả hai đầu.
          </Item>
          <Item>
            <strong>Namespace.</strong> Tên có tiền tố như <C>soap:Body</C> được giữ nguyên như
            khi viết, và các khai báo <C>xmlns</C> xuất hiện như thuộc tính thông thường.
          </Item>
          <Item>
            <strong>XML sai cú pháp.</strong> Thông báo bắt đầu bằng <C>XML không hợp lệ:</C>, theo
            sau là báo cáo riêng của trình duyệt, nêu rõ vấn đề, chẳng hạn một thẻ chưa đóng. Cách
            diễn đạt khác nhau giữa Chrome, Firefox và Safari.
          </Item>
        </List>
        <P>
          Trình phân tích là{" "}
          <Ext href="https://developer.mozilla.org/en-US/docs/Web/API/DOMParser">DOMParser</Ext>{" "}
          của trình duyệt ở chế độ XML, vốn bắt buộc tài liệu phải đúng cú pháp (well-formed) như
          định nghĩa trong <Ext href="https://www.w3.org/TR/xml/">XML 1.0</Ext>. Để tìm đúng dòng
          bị lỗi cú pháp, hãy đưa tài liệu qua{" "}
          <ToolLink id="xml-formatter" locale="vi">trình định dạng XML</ToolLink>.
        </P>
      </Section>

      <Section title="Chuyển JSON sang XML">
        <P>
          Gõ vào ô JSON sẽ dựng lại XML với thụt lề 2 khoảng trắng, theo cùng các quy tắc nhưng
          theo chiều ngược lại: <C>@attributes</C> thành thuộc tính, <C>#text</C> thành văn bản,
          mảng thành các phần tử lặp lại và <C>null</C> thành thẻ tự đóng. Trong văn bản,{" "}
          <C>&amp;</C>, <C>&lt;</C> và <C>&gt;</C> được viết thành <C>&amp;amp;</C>,{" "}
          <C>&amp;lt;</C> và <C>&amp;gt;</C>, còn giá trị thuộc tính cũng escape <C>&quot;</C>{" "}
          thành <C>&amp;quot;</C>, nên kết quả luôn đúng cú pháp.
        </P>
        <Pre label="JSON sang XML">{`{"book":{"@attributes":{"id":"42"},"title":"Dune","tag":["scifi","classic"],"price":{"@attributes":{"currency":"EUR"},"#text":"9.99"},"draft":null}}

<book id="42">
  <title>Dune</title>
  <tag>scifi</tag>
  <tag>classic</tag>
  <price currency="EUR">9.99</price>
  <draft />
</book>`}</Pre>
        <Pre label="Văn bản và thuộc tính được escape">{`{"note":{"@attributes":{"title":"\\"Q&A\\""},"text":"x < y & z"}}

<note title="&quot;Q&amp;A&quot;">
  <text>x &lt; y &amp; z</text>
</note>`}</Pre>
        <List>
          <Item>
            XML chỉ có một phần tử gốc. Một object JSON có một khóa cấp cao nhất sẽ dùng khóa đó
            làm phần tử gốc. Nếu có nhiều khóa cấp cao nhất, hoặc một khóa chứa mảng, các phần tử
            sẽ được bọc trong <C>&lt;root&gt;</C>: <C>{`{"a":1,"b":2}`}</C> cho ra{" "}
            <C>{`<root>`}</C> chứa <C>{`<a>1</a>`}</C> và <C>{`<b>2</b>`}</C>. Một mảng ở cấp cao
            nhất cũng được bọc theo cách đó, với một <C>&lt;item&gt;</C> cho mỗi phần tử.
          </Item>
          <Item>
            <C>#text</C> đi cùng các phần tử con được viết trên một dòng riêng trước chúng:{" "}
            <C>{`{"p":{"#text":"Hello !","b":"world"}}`}</C> cho ra <C>{`<p>`}</C> với dòng{" "}
            <C>Hello !</C> theo sau là <C>{`<b>world</b>`}</C>.
          </Item>
          <Item>Khóa phải là tên XML hợp lệ; khóa có khoảng trắng sẽ tạo ra thẻ không hợp lệ.</Item>
        </List>
      </Section>

      <Section title="Chạy ngay trong trình duyệt">
        <P>
          Cả hai chiều đều chạy trong trình duyệt của bạn; XML được phân tích bằng trình phân tích
          có sẵn của trình duyệt và không có gì bị gửi tới máy chủ hay được lưu trữ.
        </P>
      </Section>

      <Section title="Công cụ liên quan">
        <List>
          <Item>
            <ToolLink id="xml-formatter" locale="vi">Trình định dạng XML</ToolLink> thụt lề XML và
            kiểm tra xem nó có đúng cú pháp không.
          </Item>
          <Item>
            <ToolLink id="json-formatter" locale="vi">Trình định dạng JSON</ToolLink> kiểm tra phía
            JSON, và <ToolLink id="json-path" locale="vi">JSON path</ToolLink> lấy từng giá trị ra
            khỏi kết quả.
          </Item>
          <Item>
            <ToolLink id="json-yaml" locale="vi">JSON sang YAML</ToolLink> và{" "}
            <ToolLink id="csv-json" locale="vi">CSV sang JSON</ToolLink> xử lý các định dạng dữ
            liệu khác.
          </Item>
        </List>
      </Section>
    </>
  ),
  faqs: [
    {
      question: "Làm sao chuyển XML sang JSON?",
      answer:
        "Dán XML vào ô XML và JSON sẽ hiện ra bên dưới ngay khi bạn gõ. Thuộc tính được đưa vào một object @attributes, các phần tử lặp lại thành mảng và các phần tử chỉ chứa văn bản thành chuỗi.",
    },
    {
      question: "Thuộc tính XML được biểu diễn trong JSON như thế nào?",
      answer:
        "Dưới khóa @attributes trong object của phần tử, ở dạng chuỗi. Nếu phần tử còn có văn bản, văn bản được đặt dưới khóa #text ngay bên cạnh.",
    },
    {
      question: "Tại sao số lại là chuỗi trong kết quả JSON?",
      answer:
        "XML không có kiểu dữ liệu cho nội dung phần tử hay thuộc tính, nên mọi giá trị đều là văn bản. Công cụ giữ chúng ở dạng chuỗi thay vì đoán giá trị nào là số.",
    },
    {
      question: "Tại sao một trường lúc là mảng, lúc lại không?",
      answer:
        "Phần tử con xuất hiện một lần trở thành một giá trị đơn, còn phần tử xuất hiện nhiều hơn một lần trở thành mảng. Code đọc JSON nên xử lý được cả hai dạng.",
    },
    {
      question: "Tôi có thể chuyển JSON ngược về XML không?",
      answer:
        "Có. Gõ hoặc dán JSON vào ô JSON, hoặc nhấn Hoán đổi để đưa JSON lên trên. Một khóa cấp cao nhất duy nhất trở thành phần tử gốc, nhiều khóa được bọc trong phần tử <root>, và &, < và > trong giá trị được escape để XML luôn đúng cú pháp.",
    },
  ],
};
