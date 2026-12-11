import type { ToolGuide } from "@/guides/types";
import { C, Ext, Item, List, P, Pre, Section, ToolLink } from "@/guides/blocks";

// Every formatted query and error below is asserted in
// src/tools/__tests__/sql-formatter-guide.test.tsx.

export const guide: ToolGuide = {
  heading: "Trình định dạng SQL: đặt mỗi mệnh đề trên một dòng riêng",
  features: [
    "Định dạng truy vấn cho SQL chuẩn, PostgreSQL, MySQL, MariaDB, SQLite, SQL Server, Oracle PL/SQL, BigQuery, Snowflake và nhiều hơn nữa",
    "Bắt đầu mỗi mệnh đề trên một dòng riêng và thụt lề nội dung của nó 2 khoảng trắng",
    "Viết hoa từ khóa SQL và giữ các từ khóa nhiều từ như LEFT JOIN đi liền nhau",
    "Giữ nguyên string literal, định danh trong dấu nháy và comment đúng như đã viết",
    "Báo lỗi với những truy vấn mà phương ngữ đã chọn không đọc được",
    "Sao chép kết quả chỉ với một cú nhấp",
    "Chạy trong trình duyệt của bạn",
  ],
  body: (
    <>
      <Section title="Định dạng một truy vấn SQL">
        <P>
          Chọn cơ sở dữ liệu của bạn trong <strong>Phương ngữ SQL</strong>, dán truy vấn vào{" "}
          <strong>Đầu vào SQL</strong> rồi nhấn <strong>Định dạng SQL</strong>. Kết quả xuất hiện
          trong <strong>SQL đã định dạng</strong> kèm nút sao chép; <strong>Đặt lại</strong> xóa cả
          hai ô. Một truy vấn một dòng lấy từ log hay ORM trở nên dễ đọc ngay khi nhìn qua:
        </P>
        <Pre label="Đầu vào SQL">{`
select status, count(*) as total from orders group by status having count(*) > 5 order by total desc
`}</Pre>
        <Pre label="SQL đã định dạng">{`
SELECT
  status,
  count(*) AS total
FROM
  orders
GROUP BY
  status
HAVING
  count(*) > 5
ORDER BY
  total DESC
`}</Pre>
      </Section>

      <Section title="Trình định dạng làm gì">
        <P>
          Việc định dạng được thực hiện bởi thư viện mã nguồn mở{" "}
          <Ext href="https://github.com/sql-formatter-org/sql-formatter">sql-formatter</Ext>, thư
          viện này tách truy vấn thành các token theo quy tắc của phương ngữ đã chọn trước khi thay
          đổi bất kỳ khoảng trắng nào.
        </P>
        <List>
          <Item>
            Mỗi từ khóa mệnh đề (<C>SELECT</C>, <C>FROM</C>, <C>WHERE</C>, <C>GROUP BY</C>,{" "}
            <C>ORDER BY</C> và các từ khóa khác) bắt đầu một dòng, và nội dung mệnh đề được thụt lề
            hai khoảng trắng, mỗi dòng một cột hoặc một điều kiện.
          </Item>
          <Item>
            Các từ khóa như <C>AS</C>, <C>DESC</C> và <C>TRUE</C> được viết hoa. Tên hàm như{" "}
            <C>count</C> cùng tên bảng và tên cột của bạn giữ nguyên kiểu chữ.
          </Item>
          <Item>
            Phép join nằm trên một dòng cùng điều kiện của nó, danh sách ngắn nằm trên cùng dòng,
            còn truy vấn con được thụt lề bên trong cặp ngoặc của nó:
          </Item>
        </List>
        <Pre label="SQL đã định dạng">{`
SELECT
  u.name,
  o.total
FROM
  users u
  LEFT JOIN orders o ON o.user_id = u.id
WHERE
  o.total > 100
`}</Pre>
        <Pre label="SQL đã định dạng">{`
SELECT
  name,
  (
    SELECT
      count(*)
    FROM
      orders o
    WHERE
      o.user_id = u.id
  ) AS orders
FROM
  users u
`}</Pre>
        <P>
          Nhiều câu lệnh phân tách bằng <C>;</C> được định dạng lần lượt, cách nhau bởi một dòng
          trống. Từ khóa SQL không phân biệt chữ hoa chữ thường, nên viết hoa chúng không thay đổi
          gì đối với cơ sở dữ liệu; hãy xem chẳng hạn tài liệu về{" "}
          <Ext href="https://www.postgresql.org/docs/current/sql-syntax-lexical.html">
            cấu trúc từ vựng của PostgreSQL
          </Ext>
          .
        </P>
      </Section>

      <Section title="Chuỗi và comment được giữ nguyên">
        <P>
          String literal, định danh trong dấu nháy và comment là những token đơn lẻ, nên các từ và
          dấu phẩy bên trong chúng không bao giờ bị viết hoa hay bị tách. Một truy vấn so sánh với{" "}
          <C>{`'where are you, and why'`}</C> giữ nguyên giá trị đó:
        </P>
        <Pre label="SQL đã định dạng">{`
SELECT
  *
FROM
  notes
WHERE
  body = 'where are you, and why'
`}</Pre>
        <P>
          Một comment dòng <C>--</C> giữ lại ngắt dòng của nó, nên code phía sau vẫn có hiệu lực ở
          dòng tiếp theo:
        </P>
        <Pre label="Đầu vào SQL">{`
select id from posts where public = 1 -- comment
and draft = 0
`}</Pre>
        <Pre label="SQL đã định dạng">{`
SELECT
  id
FROM
  posts
WHERE
  public = 1 -- comment
  AND draft = 0
`}</Pre>
      </Section>

      <Section title="Chọn phương ngữ">
        <P>
          Các cơ sở dữ liệu khác nhau ở cách đặt định danh trong dấu nháy và cách viết placeholder,
          nên hãy chọn phương ngữ mà truy vấn được viết cho. <strong>SQL chuẩn</strong> chấp nhận
          placeholder <C>?</C>, nhưng không chấp nhận <C>$1</C> đánh số của PostgreSQL; khi chọn{" "}
          <strong>PostgreSQL</strong>, <C>select * from t where id = $1 and x = ?</C> được định
          dạng thành:
        </P>
        <Pre label="SQL đã định dạng">{`
SELECT
  *
FROM
  t
WHERE
  id = $1
  AND x = ?
`}</Pre>
        <P>
          Định danh trong dấu backtick của MySQL như <C>`name`</C> và định danh trong ngoặc vuông
          của SQL Server như <C>[name]</C> hoạt động với phương ngữ tương ứng của chúng. Placeholder
          được giữ nguyên, nên bạn có thể định dạng truy vấn ORM trước rồi thay giá trị vào sau.
        </P>
      </Section>

      <Section title="Lỗi">
        <P>
          Khi phương ngữ đã chọn không đọc được truy vấn, công cụ hiển thị lỗi kèm dòng và cột thay
          vì kết quả. Ở <strong>SQL chuẩn</strong>, truy vấn <C>$1</C> ở trên cho ra:
        </P>
        <Pre label="Lỗi">{`
Parse error: Unexpected "$1 and x =" at line 1 column 28.
`}</Pre>
        <P>
          Chuỗi hoặc ngoặc chưa đóng cũng được báo theo cách tương tự. Tuy nhiên trình định dạng
          không phải là trình kiểm tra hợp lệ: nó chỉ kiểm tra những gì cần thiết để trình bày truy
          vấn, nên một truy vấn thiếu tên bảng hoặc có cột không xác định vẫn có thể được định dạng.
          Hãy chạy truy vấn trong cơ sở dữ liệu của bạn để kiểm tra.
        </P>
      </Section>

      <Section title="Riêng tư theo mặc định">
        <P>
          Việc định dạng chạy trong trình duyệt của bạn. Truy vấn không được gửi lên máy chủ, không
          được thực thi và không được lưu trữ, nên tên bảng, tên cột và các giá trị trong đó vẫn ở
          trên máy của bạn.
        </P>
      </Section>

      <Section title="Công cụ liên quan">
        <List>
          <Item>
            <ToolLink id="json-formatter" locale="vi">
              Trình định dạng JSON
            </ToolLink>{" "}
            cho kết quả truy vấn trả về dưới dạng JSON.
          </Item>
          <Item>
            <ToolLink id="csv-json" locale="vi">
              CSV sang JSON
            </ToolLink>{" "}
            cho các tập kết quả đã xuất.
          </Item>
          <Item>
            <ToolLink id="text-comparer" locale="vi">
              Trình so sánh văn bản
            </ToolLink>{" "}
            để đối chiếu truy vấn đã định dạng với bản gốc.
          </Item>
          <Item>
            <ToolLink id="epoch-converter" locale="vi">
              Trình chuyển đổi Epoch
            </ToolLink>{" "}
            cho các cột timestamp.
          </Item>
        </List>
      </Section>
    </>
  ),
  faqs: [
    {
      question: "Làm thế nào để định dạng một truy vấn SQL?",
      answer:
        "Chọn phương ngữ SQL, dán truy vấn rồi nhấn Định dạng SQL. Mỗi mệnh đề như SELECT, FROM, WHERE, GROUP BY và ORDER BY bắt đầu một dòng, nội dung của nó được thụt lề hai khoảng trắng và các từ khóa được viết hoa.",
    },
    {
      question: "Trình định dạng SQL có kiểm tra tính hợp lệ của truy vấn không?",
      answer:
        "Chỉ một phần. Một truy vấn mà phương ngữ đã chọn không đọc được, chẳng hạn chuỗi hoặc ngoặc chưa đóng hay cú pháp của cơ sở dữ liệu khác, sẽ được báo kèm dòng và cột. Bảng bị thiếu, cột không xác định và các lỗi khác mà cơ sở dữ liệu sẽ phát hiện thì không được kiểm tra.",
    },
    {
      question: "Việc định dạng có thể thay đổi chức năng truy vấn của tôi không?",
      answer:
        "Không. Chỉ khoảng trắng và kiểu chữ của từ khóa thay đổi. String literal, định danh trong dấu nháy và comment được giữ đúng như đã viết, và một comment dòng -- giữ lại ngắt dòng của nó, nên code phía sau không bị biến thành comment.",
    },
    {
      question: "Những phương ngữ SQL nào được hỗ trợ?",
      answer:
        "SQL chuẩn, PostgreSQL, MySQL, MariaDB, SQLite, SQL Server (T-SQL), Oracle PL/SQL, BigQuery, Snowflake, Amazon Redshift, DuckDB, Spark SQL, Trino / Presto, Hive và Db2. Hãy chọn phương ngữ mà truy vấn được viết cho để các định danh, placeholder và từ khóa của nó được nhận diện.",
    },
  ],
};
