import type { ToolGuide } from "@/guides/types";
import { C, Ext, Item, List, P, Pre, Section, Table, ToolLink } from "@/guides/blocks";

// Every output and error message below is asserted in
// src/tools/__tests__/json-toon-guide.test.tsx.

export const guide: ToolGuide = {
  heading: "Bộ chuyển đổi JSON sang TOON cho prompt LLM",
  features: [
    "Chuyển JSON sang TOON ngay khi bạn gõ, theo đặc tả TOON",
    "Mảng các đối tượng có cùng khóa được viết thành một dòng tiêu đề cộng các hàng dữ liệu",
    "Chuyển mọi tài liệu TOON trở lại JSON, có kiểm tra độ dài và hàng",
    "Giữ thứ tự khóa và giữ các giá trị trong ngoặc kép như \"007\" ở dạng chuỗi",
    "Nút Hoán đổi để biến kết quả thành đầu vào và chuyển đổi theo chiều ngược lại",
  ],
  body: (
    <>
      <Section title="Chuyển JSON sang TOON">
        <P>
          Dán JSON vào ô <strong>JSON</strong> và ô <strong>TOON</strong> bên dưới sẽ được điền
          ngay khi bạn gõ. Chiều ngược lại cũng hoạt động: gõ TOON vào ô phía dưới và JSON sẽ được
          dựng lại, định dạng đẹp với thụt lề 2 dấu cách. Nút tròn <strong>Hoán đổi</strong> đảo
          chiều chuyển đổi: TOON chuyển lên trên làm đầu vào, và JSON bên dưới được chuyển đổi lại
          từ TOON đó. Bên dưới các ô, <strong>Về định dạng TOON</strong> tóm tắt ý tưởng đằng sau
          định dạng này.
        </P>
        <P>
          Mức tiết kiệm lớn nhất đến từ các mảng đối tượng có chung toàn bộ khóa. Thay vì lặp lại
          mọi khóa trong mọi đối tượng, các khóa được khai báo một lần, theo sau là mỗi đối tượng
          một hàng giá trị:
        </P>
        <Pre label="JSON">{`{"users":[{"id":1,"name":"Ada","role":"admin"},{"id":2,"name":"Bob","role":"user"}]}`}</Pre>
        <Pre label="TOON">{`users[2]{id,name,role}:
  1,Ada,admin
  2,Bob,user`}</Pre>
        <P>
          <C>[2]</C> là số hàng và <C>{`{id,name,role}`}</C> liệt kê các trường. JSON ở trên dài
          84 ký tự kể cả khi đã rút gọn; phiên bản TOON dài 50. Token không phải là ký tự, nhưng
          với một mô hình ngôn ngữ, các khóa, dấu ngoặc kép và dấu ngoặc nhọn lặp lại của JSON tốn
          token ở mọi hàng, và đó chính là thứ TOON loại bỏ.
        </P>
      </Section>

      <Section title="TOON là gì">
        <P>
          TOON, Token-Oriented Object Notation, là một cách mã hóa dạng văn bản cho mô hình dữ liệu
          JSON, dùng để truyền dữ liệu có cấu trúc cho các mô hình ngôn ngữ lớn. Nó kết hợp thụt lề
          kiểu YAML cho đối tượng với các hàng kiểu CSV cho mảng đồng nhất. Định dạng được mô tả
          trong <Ext href="https://github.com/toon-format/spec/blob/main/SPEC.md">đặc tả TOON</Ext>
          , và công cụ này chuyển đổi bằng bản triển khai tham chiếu của nó,{" "}
          <Ext href="https://github.com/toon-format/toon">toon-format/toon</Ext>, tuân theo phiên
          bản 4.4 của đặc tả.
        </P>
        <P>
          Mức tiết kiệm phụ thuộc vào hình dạng dữ liệu. Các mảng dài gồm những bản ghi phẳng có
          cùng khóa thu gọn được nhiều nhất. Các đối tượng lồng sâu hay các mảng mà mỗi phần tử có
          khóa khác nhau thì lợi ít, và với chúng JSON rút gọn thông thường cũng gọn không kém.
        </P>
      </Section>

      <Section title="JSON trở thành TOON như thế nào">
        <P>
          Dạng của mỗi giá trị được suy ra từ hình dạng của nó, như đặc tả yêu cầu. Các khóa giữ
          thứ tự như trong JSON, và các cột của bảng theo thứ tự khóa của đối tượng đầu tiên:
        </P>
        <Pre label="Mảng cấp cao nhất">{`[{"sku":"A1","qty":2,"price":9.99},{"sku":"B2","qty":1,"price":14.5}]

[2]{sku,qty,price}:
  A1,2,9.99
  B2,1,14.5`}</Pre>
        <Table
          caption="Các hình dạng JSON và TOON mà công cụ này viết ra"
          head={["JSON", "TOON"]}
          rows={[
            [<C key="j">{`{"city":"London"}`}</C>, <C key="t">city: London</C>],
            [<C key="j">{`{"tags":["math","poetry"]}`}</C>, <C key="t">tags[2]: math,poetry</C>],
            [<C key="j">{`{"empty":[]}`}</C>, <C key="t">empty: []</C>],
            [<C key="j">{`{"obj":{}}`}</C>, <C key="t">obj:</C>],
            [<C key="j">{`[{"a":1},{"b":2}]`}</C>, <C key="t">{`[2]: rồi đến - a: 1 và - b: 2`}</C>],
          ]}
        />
        <P>
          Đối tượng lồng nhau được thụt lề 2 dấu cách, giống YAML. Một mảng mà các đối tượng có
          khóa khác nhau trở thành một danh sách với mỗi phần tử một mục <C>- </C>, trường đầu tiên
          nằm trên dòng có dấu gạch:
        </P>
        <Pre label="Đối tượng có khóa khác nhau">{`[2]:
  - a: 1
  - b: 2`}</Pre>
        <P>
          Có thêm hai dạng bảng giúp tiết kiệm chỗ với các bản ghi có cấu trúc. Khi một cột chứa
          các đối tượng có cùng khóa, những khóa đó được đưa vào tiêu đề và hàng vẫn phẳng. Một đối
          tượng có giá trị là các đối tượng đồng nhất trở thành bảng có khóa, được đánh dấu bằng
          dấu hai chấm trong <C>[2:]</C>, với khóa của mục ở đầu mỗi hàng:
        </P>
        <Pre label="Trường lồng nhau và hàng có khóa">{`{"orders":[{"id":1,"customer":{"name":"Ada","country":"DK"},"total":99},{"id":2,"customer":{"name":"Bob","country":"UK"},"total":149}]}

orders[2]{id,customer{name,country},total}:
  1,Ada,DK,99
  2,Bob,UK,149

{"users":{"alice":{"age":30,"city":"Berlin"},"bob":{"age":25,"city":"Oslo"}}}

users[2:]{age,city}:
  alice: 30,Berlin
  bob: 25,Oslo`}</Pre>
        <List>
          <Item>
            Chuỗi chỉ được đặt trong ngoặc kép khi nếu không nó sẽ bị đọc thành thứ khác: chuỗi
            rỗng, chuỗi trông giống số, <C>true</C>, <C>false</C> hoặc <C>null</C>, chuỗi chứa dấu
            phẩy, dấu hai chấm, dấu ngoặc kép, ngoặc vuông hoặc ngoặc nhọn, và chuỗi bắt đầu bằng{" "}
            <C>-</C> hoặc <C>#</C>. Vì vậy{" "}
            <C>{`[{"id":"007","note":"a, b"},{"id":"008","note":""}]`}</C> cho ra các hàng{" "}
            <C>&quot;007&quot;,&quot;a, b&quot;</C> và <C>&quot;008&quot;,&quot;&quot;</C>, còn{" "}
            <C>{`{"flag":"true"}`}</C> cho ra <C>flag: &quot;true&quot;</C>.
          </Item>
          <Item>
            Một đối tượng JSON rỗng cho ra một tài liệu TOON rỗng, như đặc tả yêu cầu.
          </Item>
        </List>
      </Section>

      <Section title="Chuyển TOON trở lại JSON">
        <P>
          Ô TOON đọc được mọi tài liệu TOON: các dòng khóa-giá trị như <C>name: Ada</C>, đối tượng
          lồng nhau, mảng nội dòng, danh sách và cả hai dạng bảng. Số không có ngoặc kép,{" "}
          <C>true</C>, <C>false</C> và <C>null</C> trở thành kiểu JSON tương ứng; mọi thứ khác vẫn
          là chuỗi.
        </P>
        <Pre label="TOON sang JSON">{`users[2]{id,name,role}:
  1,Ada,admin
  2,Bob,user

{
  "users": [
    {
      "id": 1,
      "name": "Ada",
      "role": "admin"
    },
    {
      "id": 2,
      "name": "Bob",
      "role": "user"
    }
  ]
}`}</Pre>
        <List>
          <Item>
            Giá trị trong ngoặc kép vẫn là chuỗi, và số có số 0 ở đầu cũng vậy: các hàng{" "}
            <C>&quot;007&quot;,&quot;a, b&quot;</C> và <C>008,</C> cho ra{" "}
            <C>{`{"id": "007", "note": "a, b"}`}</C> và <C>{`{"id": "008", "note": ""}`}</C>.
          </Item>
          <Item>
            Bộ đọc hoạt động ở chế độ nghiêm ngặt, như đặc tả yêu cầu theo mặc định. Các hàng dựa
            vào thụt lề 2 dấu cách, và độ dài đã khai báo cùng độ rộng của hàng đều được kiểm tra.
          </Item>
        </List>
        <Table
          caption="Đầu vào TOON bị lỗi và thông báo nó tạo ra"
          head={["Đầu vào", "Thông báo"]}
          rows={[
            [
              <C key="i">users[3]{"{id,name}"}: với 2 hàng</C>,
              <C key="m">Không thể phân tích TOON: Line 3: Expected 3 tabular rows, but got 2</C>,
            ],
            [
              <C key="i">1,Ada,x bên dưới users[2]{"{id,name}"}:</C>,
              <C key="m">Không thể phân tích TOON: Line 2: Expected 2 tabular row values, but got 3</C>,
            ],
            [
              <C key="i">name: Ada rồi đến name: Bob</C>,
              <C key="m">Không thể phân tích TOON: Line 2: Duplicate sibling key &quot;name&quot;</C>,
            ],
          ]}
        />
      </Section>

      <Section title="Riêng tư theo mặc định">
        <P>
          Việc chuyển đổi chạy trong trình duyệt của bạn và không gửi yêu cầu mạng nào, nên dữ
          liệu bạn đang chuẩn bị cho prompt không được gửi đi đâu cho đến khi chính bạn dán nó vào
          một mô hình.
        </P>
      </Section>

      <Section title="Công cụ liên quan">
        <List>
          <Item>
            <ToolLink id="json-formatter" locale="vi">
              Trình định dạng JSON
            </ToolLink>{" "}
            kiểm tra và rút gọn JSON, làm mốc để so sánh với TOON.
          </Item>
          <Item>
            <ToolLink id="csv-json" locale="vi">
              CSV sang JSON
            </ToolLink>{" "}
            biến dữ liệu xuất từ bảng tính thành các mảng đối tượng, loại dữ liệu mà TOON nén tốt
            nhất.
          </Item>
          <Item>
            <ToolLink id="json-yaml" locale="vi">
              JSON sang YAML
            </ToolLink>{" "}
            là lựa chọn thay thế dựa trên thụt lề cho dữ liệu lồng nhau.
          </Item>
          <Item>
            <ToolLink id="text-analyzer" locale="vi">
              Trình phân tích văn bản
            </ToolLink>{" "}
            đếm ký tự và từ trong kết quả.
          </Item>
        </List>
      </Section>
    </>
  ),
  faqs: [
    {
      question: "TOON là gì?",
      answer:
        "TOON, Token-Oriented Object Notation, là một cách mã hóa dạng văn bản gọn nhẹ cho dữ liệu JSON dùng trong prompt cho mô hình ngôn ngữ. Nó viết các mảng đối tượng có cùng khóa thành một dòng tiêu đề liệt kê các trường, chẳng hạn users[2]{id,name,role}:, theo sau là mỗi đối tượng một hàng phân tách bằng dấu phẩy.",
    },
    {
      question: "TOON nhỏ hơn JSON bao nhiêu?",
      answer:
        "Tùy vào dữ liệu. Các mảng lớn gồm những đối tượng phẳng có khóa giống hệt nhau thu gọn được nhiều nhất vì các khóa chỉ được viết một lần. Trong ví dụ trên trang này, 84 ký tự JSON đã rút gọn trở thành 50 ký tự TOON. Dữ liệu lồng nhau hoặc không đồng đều tiết kiệm được ít hơn nhiều.",
    },
    {
      question: "Tôi có thể chuyển TOON trở lại JSON không?",
      answer:
        "Có. Gõ hoặc dán TOON vào ô TOON và JSON sẽ xuất hiện phía trên. Bộ đọc tuân theo đặc tả TOON ở chế độ nghiêm ngặt, nên số hàng sai, một hàng có quá nhiều ô hoặc một khóa bị lặp sẽ hiện lỗi kèm số dòng.",
    },
    {
      question: "Kết quả có tương thích với các trình phân tích TOON khác không?",
      answer:
        "Có. Công cụ dùng bản triển khai tham chiếu của đặc tả TOON, phiên bản 4.4, nên kết quả dùng dạng tiêu đề chuẩn, giữ thứ tự khóa và viết các mảng giá trị thuần ở dạng nội dòng, chẳng hạn tags[2]: math,poetry.",
    },
  ],
};
