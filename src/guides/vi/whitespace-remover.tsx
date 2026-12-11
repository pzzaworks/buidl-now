import type { ToolGuide } from "@/guides/types";
import { C, Ext, Item, List, P, Pre, Section, Table, ToolLink } from "@/guides/blocks";
import { whitespaceExample } from "@/guides/en/whitespace-remover";

// Spaces and tabs are invisible in a code block, so the example shows them as · and →.
const visible = (text: string) => text.replace(/ /g, "·").replace(/\t/g, "→");

export const guide: ToolGuide = {
  heading: "Trình loại bỏ khoảng trắng: cắt, gộp hoặc xóa dấu cách",
  features: [
    "Cắt khoảng trắng ở đầu và cuối mỗi dòng",
    "Xóa toàn bộ khoảng trắng, kể cả tab và ngắt dòng",
    "Chuẩn hóa: gộp các chuỗi khoảng trắng liên tiếp và bỏ dòng trống",
    "Xử lý được tab và dấu cách không ngắt (non-breaking space)",
    "Sao chép kết quả chỉ với một cú nhấp",
    "Chạy ngay trong trình duyệt của bạn",
  ],
  body: (
    <>
      <Section title="Ba cách dọn dẹp khoảng trắng">
        <P>
          Dán văn bản vào <strong>Văn bản đầu vào</strong> rồi nhấn một trong ba nút. Mỗi nút đều
          bắt đầu từ đầu vào gốc của bạn, nên bạn có thể thử lần lượt từng nút và so sánh. Kết quả
          hiện trong <strong>Kết quả</strong> kèm nút sao chép; <strong>Đặt lại</strong> xóa mọi
          thứ.
        </P>
        <Table
          caption="Mỗi nút làm gì"
          head={["Nút", "Thay đổi gì", "Giữ lại gì"]}
          rows={[
            [
              <strong key="b">Cắt bỏ dòng</strong>,
              "Xóa dấu cách và tab ở đầu và cuối mỗi dòng",
              "Ngắt dòng, dòng trống và khoảng cách bên trong dòng",
            ],
            [
              <strong key="b">Xóa tất cả</strong>,
              "Xóa mọi ký tự khoảng trắng: dấu cách, tab và ngắt dòng",
              "Chỉ các ký tự nhìn thấy được, dính liền nhau",
            ],
            [
              <strong key="b">Chuẩn hóa</strong>,
              "Cắt từng dòng, biến mọi chuỗi khoảng trắng liên tiếp thành một dấu cách và xóa dòng trống",
              "Mỗi dòng đầu vào không trống thành một dòng, cách nhau bằng một dấu cách",
            ],
          ]}
        />
      </Section>

      <Section title="Ví dụ cho từng chế độ">
        <P>
          Đầu vào dưới đây có bốn dấu cách liên tiếp giữa các từ, dấu cách ở cuối dòng, một dòng
          trống và một tab ở đầu cũng như ở giữa dòng thứ ba. Để thấy được các ký tự vô hình,{" "}
          <C>·</C> đánh dấu một dấu cách và <C>→</C> đánh dấu một tab:
        </P>
        <Pre label="Đầu vào">{visible(whitespaceExample.input)}</Pre>
        <Pre label="Cắt bỏ dòng">{visible(whitespaceExample.trimLines)}</Pre>
        <Pre label="Xóa tất cả">{visible(whitespaceExample.removeAll)}</Pre>
        <Pre label="Chuẩn hóa">{visible(whitespaceExample.normalize)}</Pre>
        <P>
          Cắt bỏ dòng để nguyên bốn dấu cách và tab ở giữa, đồng thời giữ lại dòng trống. Chuẩn
          hóa thay cả hai bằng một dấu cách duy nhất và bỏ dòng trống. Xóa tất cả nối mọi thứ
          thành một từ.
        </P>
      </Section>

      <Section title="Những ký tự nào được coi là khoảng trắng">
        <P>
          Công cụ dùng chính định nghĩa của JavaScript: <C>trim()</C> cho hai đầu dòng và lớp biểu
          thức chính quy <C>\s</C> cho mọi thứ còn lại. Cả hai đều bao gồm dấu cách, tab, line
          feed, carriage return, form feed, tab dọc, dấu cách không ngắt (U+00A0) và các ký tự
          phân cách khoảng trắng Unicode khác. Danh sách đầy đủ có trong{" "}
          <Ext href="https://tc39.es/ecma262/#sec-white-space">
            bảng khoảng trắng của ECMAScript
          </Ext>{" "}
          và trên{" "}
          <Ext href="https://developer.mozilla.org/en-US/docs/Web/JavaScript/Reference/Regular_expressions/Character_classes">
            trang về lớp ký tự của MDN
          </Ext>
          .
        </P>
        <P>
          Dấu cách không ngắt là lý do phổ biến khiến văn bản sao chép từ trang web hay trình soạn
          thảo văn bản không khớp: chúng trông như dấu cách bình thường nhưng là một ký tự khác.
          Cả ba chế độ đều coi chúng là khoảng trắng, nên Chuẩn hóa biến hai dấu cách không ngắt
          liên tiếp thành một dấu cách thường.
        </P>
        <P>
          Dấu cách độ rộng bằng 0 (U+200B) <strong>không</strong> phải là khoảng trắng trong
          JavaScript và được giữ nguyên ở mọi chế độ. Nếu một giá trị vẫn không khớp sau khi làm
          sạch, rất có thể nguyên nhân là một ký tự vô hình như thế này;{" "}
          <ToolLink id="unicode-escape" locale="vi">
            công cụ escape Unicode
          </ToolLink>{" "}
          sẽ hiển thị nó thành{" "}
          <C>​</C>.
        </P>
      </Section>

      <Section title="Khi nào dùng chế độ nào">
        <List>
          <Item>
            <strong>Cắt bỏ dòng</strong> cho danh sách và giá trị cấu hình được sao chép kèm thụt
            lề thừa hoặc dấu cách ở cuối, khi cấu trúc dòng phải giữ nguyên chính xác.
          </Item>
          <Item>
            <strong>Chuẩn hóa</strong> cho văn xuôi và các đoạn văn được sao chép: dấu cách đôi,
            tab và dòng trống biến mất, nhưng các từ vẫn tách rời nhau.
          </Item>
          <Item>
            <strong>Xóa tất cả</strong> cho các giá trị không bao giờ được chứa khoảng trắng, như
            chuỗi hex, một khối Base64 hay địa chỉ ví bị tách thành nhiều dòng. Đừng dùng nó cho
            câu văn, vì các từ sẽ dính liền nhau.
          </Item>
        </List>
        <P>
          Không chế độ nào xử lý thụt lề của code một cách thông minh: Chuẩn hóa và Cắt bỏ dòng
          xóa thụt lề đầu dòng, điều này làm hỏng Python hoặc YAML. Với code, hãy dùng một trình
          định dạng.
        </P>
      </Section>

      <Section title="Riêng tư theo mặc định">
        <P>
          Cả ba thao tác đều chạy trong trình duyệt của bạn. Công cụ không gửi văn bản của bạn qua
          bất kỳ yêu cầu mạng nào và không lưu trữ nó.
        </P>
      </Section>

      <Section title="Công cụ liên quan">
        <List>
          <Item>
            <ToolLink id="remove-duplicates" locale="vi">
              Xóa các dòng trùng lặp
            </ToolLink>{" "}
            sau khi cắt, để những dòng chỉ khác nhau bởi một dấu cách ở cuối được gộp làm một.
          </Item>
          <Item>
            <ToolLink id="text-analyzer" locale="vi">
              Đếm ký tự và từ
            </ToolLink>{" "}
            trước và sau khi làm sạch.
          </Item>
          <Item>
            <ToolLink id="slug-generator" locale="vi">
              Biến tiêu đề thành slug URL
            </ToolLink>
            , việc này cũng thay thế dấu cách.
          </Item>
          <Item>
            <ToolLink id="case-converter" locale="vi">
              Đổi kiểu chữ hoa thường
            </ToolLink>{" "}
            của văn bản đã làm sạch.
          </Item>
        </List>
      </Section>
    </>
  ),
  faqs: [
    {
      question: "Làm thế nào để xóa dấu cách thừa giữa các từ?",
      answer:
        "Dán văn bản và nhấn Chuẩn hóa. Mọi chuỗi dấu cách hoặc tab liên tiếp trở thành một dấu cách, từng dòng được cắt và các dòng trống bị xóa.",
    },
    {
      question: "Làm thế nào để xóa toàn bộ khoảng trắng, kể cả ngắt dòng?",
      answer:
        "Nhấn Xóa tất cả. Nút này xóa mọi ký tự khoảng trắng, gồm dấu cách, tab, ngắt dòng và dấu cách không ngắt, rồi nối phần còn lại thành một dòng.",
    },
    {
      question: "Cắt bỏ dòng có xóa dòng trống không?",
      answer:
        "Không. Cắt bỏ dòng chỉ xóa khoảng trắng ở đầu và cuối mỗi dòng và giữ lại dòng trống. Chuẩn hóa mới xóa dòng trống.",
    },
    {
      question: "Tại sao văn bản của tôi vẫn còn ký tự vô hình sau khi làm sạch?",
      answer:
        "Có lẽ đó là dấu cách độ rộng bằng 0 (U+200B) hoặc một ký tự định dạng tương tự. JavaScript không coi chúng là khoảng trắng, nên không chế độ nào xóa chúng.",
    },
  ],
};
