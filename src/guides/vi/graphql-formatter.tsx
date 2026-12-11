import type { ToolGuide } from "@/guides/types";
import { C, Ext, Item, List, P, Pre, Section, Table, ToolLink } from "@/guides/blocks";

// Every input and output below is asserted in
// src/tools/__tests__/graphql-formatter-guide.test.tsx.

export const guide: ToolGuide = {
  heading: "Trình định dạng GraphQL: thụt lề query và schema",
  features: [
    "Định dạng query, mutation, fragment và định nghĩa schema GraphQL bằng Prettier",
    "Mỗi field một dòng, thụt 2 khoảng trắng cho mỗi cấp",
    "Chuỗi và chú thích # được giữ đúng như đã viết",
    "Báo lỗi cú pháp kèm dòng và cột",
    "Sao chép kết quả chỉ với một cú nhấp",
    "Chạy ngay trong trình duyệt của bạn",
  ],
  body: (
    <>
      <Section title="Định dạng một query GraphQL">
        <P>
          Dán query, mutation, subscription, fragment hoặc schema vào{" "}
          <strong>Truy vấn / lược đồ GraphQL</strong> rồi nhấn <strong>Định dạng GraphQL</strong>. Kết
          quả xuất hiện trong <strong>GraphQL đã định dạng</strong> kèm nút sao chép, và{" "}
          <strong>Đặt lại</strong> xóa cả hai trường. Công cụ hữu ích nhất với các query một dòng
          sao chép từ log mạng, lệnh cURL hoặc phần thân yêu cầu JSON:
        </P>
        <Pre label="Đầu vào">{`query GetUser($id:ID!){user(id:$id){name,email,posts(first:5){title}}}`}</Pre>
        <Pre label="Định dạng GraphQL">{`
query GetUser($id: ID!) {
  user(id: $id) {
    name
    email
    posts(first: 5) {
      title
    }
  }
}
`}</Pre>
      </Section>

      <Section title="Trình định dạng thay đổi những gì">
        <P>
          Công cụ phân tích tài liệu và in lại nó bằng bộ in GraphQL của{" "}
          <Ext href="https://prettier.io/docs/">Prettier</Ext>, nên bố cục phụ thuộc vào cấu trúc
          của query chứ không phụ thuộc vào cách nó được gõ:
        </P>
        <List>
          <Item>
            mỗi field của một selection set nằm trên một dòng riêng, dù đầu vào phân tách chúng
            bằng khoảng trắng, ngắt dòng hay{" "}
            <Ext href="https://spec.graphql.org/October2021/#sec-Insignificant-Commas">
              dấu phẩy không mang ý nghĩa
            </Ext>
            ;
          </Item>
          <Item>mỗi cấp ngoặc nhọn được thụt lề 2 khoảng trắng;</Item>
          <Item>
            đối số và định nghĩa biến nằm trên một dòng, ngăn cách bằng <C>, </C>, khi còn vừa 80
            ký tự, và mỗi cái một dòng khi không vừa;
          </Item>
          <Item>
            dấu hai chấm có một khoảng trắng phía sau, và dấu ngoặc nhọn mở có một khoảng trắng
            phía trước.
          </Item>
        </List>
        <Pre label="Đầu vào">{`query Search($term: String!, $first: Int = 10, $after: String, $orderBy: SearchOrder) { search(term: $term, first: $first, after: $after, orderBy: $orderBy) { id } }`}</Pre>
        <Pre label="Định dạng GraphQL">{`
query Search(
  $term: String!
  $first: Int = 10
  $after: String
  $orderBy: SearchOrder
) {
  search(term: $term, first: $first, after: $after, orderBy: $orderBy) {
    id
  }
}
`}</Pre>
        <P>
          Giá trị chuỗi và chú thích được giữ đúng như đã viết. Dấu hai chấm hay dấu phẩy bên
          trong chuỗi là một phần của giá trị, và một chú thích <C>#</C> vẫn nằm trên dòng riêng
          của nó, hoặc ở cuối dòng mà nó được viết:
        </P>
        <Pre label="Đầu vào">{`
# get user
query { user { id } # the id
 name }
`}</Pre>
        <Pre label="Định dạng GraphQL">{`
# get user
query {
  user {
    id
  } # the id
  name
}
`}</Pre>
        <Pre label="Định dạng GraphQL">{`
mutation {
  visit(url: "https://example.com", note: "a: b, c") {
    id
  }
}
`}</Pre>
      </Section>

      <Section title="Lỗi cú pháp">
        <P>
          Một tài liệu không đúng cú pháp GraphQL sẽ không được định dạng. Thay vào đó, thông báo
          lỗi nêu vấn đề kèm dòng và cột, ví dụ{" "}
          <C>{"Syntax Error: Expected Name, found <EOF>. (1:15)"}</C> cho{" "}
          <C>{"query { user {"}</C> chưa hoàn chỉnh, hoặc{" "}
          <C>{'Syntax Error: Unexpected "}". (1:32)'}</C> khi thừa một dấu ngoặc nhọn đóng. Một
          lựa chọn field đứng riêng, như <C>{"posts(first: 5) { title }"}</C>, cũng không phải là
          một tài liệu; hãy bọc nó trong <C>{"query { ... }"}</C> trước.
        </P>
        <P>
          Công cụ chỉ kiểm tra cú pháp. Nó không biết schema của bạn, nên một field viết sai chính
          tả hay một đối số bị thiếu vẫn được định dạng mà không có cảnh báo. Máy chủ của bạn hoặc
          một GraphQL IDE mới kiểm tra query dựa trên schema.
        </P>
      </Section>

      <Section title="Tóm lược về tài liệu GraphQL">
        <P>
          <Ext href="https://spec.graphql.org/October2021/">Đặc tả GraphQL</Ext> định nghĩa hai
          loại tài liệu mà công cụ này có thể định dạng. Tài liệu thực thi chứa các operation và
          fragment. Ngôn ngữ định nghĩa schema (SDL) mô tả các kiểu mà một máy chủ cung cấp.
        </P>
        <Table
          caption="Các từ khóa GraphQL thường gặp"
          head={["Từ khóa", "Loại", "Mục đích"]}
          rows={[
            [<C key="k">query</C>, "Operation", "Đọc dữ liệu; có thể bỏ từ khóa với query ẩn danh"],
            [<C key="k">mutation</C>, "Operation", "Thay đổi dữ liệu và trả về kết quả"],
            [<C key="k">subscription</C>, "Operation", "Nhận một luồng kết quả khi sự kiện xảy ra"],
            [<C key="k">fragment</C>, "Thực thi", "Một selection set dùng lại được, chèn vào bằng ...Name"],
            [<C key="k">type</C>, "Schema", "Một kiểu đối tượng có các field"],
            [<C key="k">input</C>, "Schema", "Một kiểu đối tượng dùng làm đối số"],
            [<C key="k">enum</C>, "Schema", "Một tập cố định các giá trị được phép"],
            [<C key="k">interface</C>, "Schema", "Các field mà nhiều kiểu đối tượng dùng chung"],
          ]}
        />
        <P>Định nghĩa schema cũng được đặt mỗi field một dòng, giống selection set:</P>
        <Pre label="Định dạng GraphQL">{`
type User {
  id: ID!
  name: String!
  email: String
  posts: [Post!]!
}
`}</Pre>
      </Section>

      <Section title="Riêng tư theo mặc định">
        <P>
          Việc định dạng chạy trong trình duyệt của bạn. Công cụ không gửi query của bạn tới bất
          kỳ endpoint GraphQL nào hay bất kỳ đâu khác, và không lưu trữ nó, nên các query chứa ID,
          token trong đối số hay tên field nội bộ vẫn nằm trên thiết bị của bạn.
        </P>
      </Section>

      <Section title="Công cụ liên quan">
        <P>
          Phản hồi GraphQL là JSON: hãy định dạng chúng bằng{" "}
          <ToolLink id="json-formatter" locale="vi">
            trình định dạng JSON
          </ToolLink>{" "}
          và trích xuất các field lồng nhau bằng{" "}
          <ToolLink id="json-path" locale="vi">
            trình tìm JSON Path
          </ToolLink>
          . Với query cơ sở dữ liệu, hãy dùng{" "}
          <ToolLink id="sql-formatter" locale="vi">
            trình định dạng SQL
          </ToolLink>
          , và với mã resolver, hãy dùng{" "}
          <ToolLink id="js-formatter" locale="vi">
            trình định dạng JavaScript
          </ToolLink>
          .
        </P>
      </Section>
    </>
  ),
  faqs: [
    {
      question: "Làm sao định dạng một query GraphQL trực tuyến?",
      answer:
        "Dán query vào ô nhập và nhấn Định dạng GraphQL. Công cụ phân tích nó và in ra mỗi field một dòng, thụt hai khoảng trắng cho mỗi cấp, rồi bạn có thể sao chép kết quả.",
    },
    {
      question: "Tại sao các đối số của tôi nằm trên một dòng?",
      answer:
        "Đối số và định nghĩa biến nằm trên một dòng khi dòng đó còn vừa 80 ký tự. Danh sách dài hơn được tách ra, mỗi đối số một dòng.",
    },
    {
      question: "Trình định dạng GraphQL có kiểm tra tính hợp lệ của query không?",
      answer:
        "Nó kiểm tra cú pháp: tài liệu không hợp lệ hiển thị lỗi kèm dòng và cột thay vì kết quả. Nó không kiểm tra field hay đối số dựa trên schema; hãy dùng máy chủ GraphQL hoặc IDE của bạn cho việc đó.",
    },
    {
      question: "Trình định dạng có thể làm thay đổi query của tôi không?",
      answer:
        "Chỉ bố cục của nó. Chuỗi, chú thích, tên và giá trị được giữ đúng như đã viết, nên query đã định dạng mang ý nghĩa y hệt bản gốc.",
    },
    {
      question: "Query GraphQL của tôi có bị gửi đi đâu không?",
      answer:
        "Không. Query được định dạng trong trình duyệt của bạn và không được gửi tới máy chủ GraphQL hay lưu trữ.",
    },
  ],
};
