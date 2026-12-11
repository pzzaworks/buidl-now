import type { ToolGuide } from "@/guides/types";
import { C, Item, List, P, Pre, Section, Table, ToolLink } from "@/guides/blocks";
import { wordFrequencySample } from "@/guides/en/word-frequency";

// The sample text and every count and percentage below are asserted in
// src/tools/__tests__/word-frequency-guide.test.tsx.

export const guide: ToolGuide = {
  heading: "Trình đếm tần suất từ",
  features: [
    "Đếm số lần mỗi từ xuất hiện ngay khi bạn gõ",
    "Danh sách xếp hạng kèm số lần, tỷ lệ phần trăm và thanh biểu đồ",
    "Bộ lọc tùy chọn cho 119 từ dừng tiếng Anh phổ biến",
    "Mặc định không phân biệt chữ hoa/thường, có tùy chọn phân biệt",
    "Bộ lọc độ dài từ tối thiểu",
    "Hoạt động với chữ cái có dấu và mọi hệ chữ viết",
    "Hiển thị từ 1 đến 500 từ đứng đầu",
  ],
  body: (
    <>
      <Section title="Đếm tần suất từ">
        <P>
          Dán văn bản vào <strong>Đầu vào văn bản</strong>. Số liệu cập nhật ngay khi bạn gõ. Hai ô
          hiển thị <strong>Tổng số từ</strong> và <strong>Từ riêng biệt</strong>, còn danh sách{" "}
          <strong>Tần suất từ</strong> xếp hạng các từ từ phổ biến nhất đến ít phổ biến nhất, mỗi
          từ kèm số lần xuất hiện, tỷ lệ trên tổng và một thanh biểu đồ được chia tỷ lệ theo từ
          đứng đầu.
        </P>
        <P>Bốn thiết lập định hình kết quả:</P>
        <List>
          <Item>
            <strong>Hiển thị N từ hàng đầu</strong>: số dòng cần liệt kê, mặc định 25, tối đa 500. Các
            số tổng ở trên luôn tính mọi từ.
          </Item>
          <Item>
            <strong>Độ dài từ tối thiểu</strong>: bỏ qua các từ ngắn hơn giá trị này, mặc định
            là 1.
          </Item>
          <Item>
            <strong>Bỏ qua các từ phổ biến (the, and, is, v.v.)</strong>, bật theo mặc định: loại
            bỏ 119 từ dừng tiếng Anh phổ biến.
          </Item>
          <Item>
            <strong>Phân biệt chữ hoa/thường</strong>, tắt theo mặc định: khi tắt, <C>Cat</C> và{" "}
            <C>cat</C> được đếm chung và liệt kê bằng chữ thường. Khi bật, chúng được đếm riêng và
            liệt kê đúng như cách viết.
          </Item>
        </List>
      </Section>

      <Section title="Một ví dụ minh họa">
        <Pre label="Văn bản">{wordFrequencySample}</Pre>
        <P>Với thiết lập mặc định, kết quả là tổng cộng 16 từ và 12 từ riêng biệt:</P>
        <Table
          caption="Các từ đứng đầu với thiết lập mặc định"
          head={["Hạng", "Từ", "Số lần", "Tỷ lệ"]}
          rows={[
            ["1", <C key="w">cat</C>, "2", "12.5%"],
            ["2", <C key="w">hat</C>, "2", "12.5%"],
            ["3", <C key="w">cats</C>, "2", "12.5%"],
            ["4", <C key="w">42</C>, "2", "12.5%"],
            ["5", <C key="w">sat</C>, "1", "6.3%"],
            ["6", <C key="w">mat</C>, "1", "6.3%"],
            ["7", <C key="w">cat&apos;s</C>, "1", "6.3%"],
          ]}
        />
        <P>Ví dụ này cho thấy một vài điều về cách đếm từ:</P>
        <List>
          <Item>
            <strong>Tỷ lệ phần trăm tính trên các từ được đếm.</strong> Từ dừng bị loại bỏ trước,
            nên 2 trên 16 là 12,5%. Bỏ chọn tùy chọn từ dừng và <C>the</C> sẽ lên vị trí đầu với 5
            trên 26 từ, tức 19,2%.
          </Item>
          <Item>
            <strong>Các từ đồng hạng giữ thứ tự xuất hiện đầu tiên.</strong> <C>cat</C>,{" "}
            <C>hat</C>, <C>cats</C> và <C>42</C> đều xuất hiện hai lần và được liệt kê theo thứ tự
            chúng xuất hiện lần đầu.
          </Item>
          <Item>
            <strong>Không có stemming.</strong> <C>cat</C>, <C>cats</C> và <C>cat&apos;s</C> là ba
            từ khác nhau, và <C>hat</C> với <C>hats</C> cũng vậy.
          </Item>
          <Item>
            <strong>Số được tính là từ</strong>, nên <C>42</C> xuất hiện trong danh sách. Nâng Độ
            dài từ tối thiểu lên 4 và chỉ còn lại <C>cats</C> (2), <C>cat&apos;s</C>,{" "}
            <C>cat-lovers</C>, <C>rule</C> và <C>hats</C>: 6 từ, 5 từ riêng biệt.
          </Item>
        </List>
      </Section>

      <Section title="Cách tách từ">
        <P>
          Các từ được tìm bằng phân đoạn từ Unicode, cùng quy tắc mà trình duyệt dùng để chọn một
          từ khi nhấp đúp. Chữ cái và chữ số thuộc mọi hệ chữ viết đều là một phần của từ, phần còn
          lại là dấu phân cách. Kết quả là:
        </P>
        <List>
          <Item>
            Dạng rút gọn và sở hữu cách được giữ nguyên: <C>cat&apos;s</C>, <C>don&apos;t</C>.
          </Item>
          <Item>
            Từ ghép có dấu gạch nối được giữ nguyên: <C>Cat-lovers</C> là một từ, được liệt kê là{" "}
            <C>cat-lovers</C>.
          </Item>
          <Item>
            Dấu câu như dấu phẩy, dấu chấm, dấu hai chấm và dấu ngoặc kép không bao giờ dính vào
            một từ.
          </Item>
          <Item>
            <strong>Chữ cái có dấu và các hệ chữ viết khác là một phần của từ.</strong>{" "}
            <C>Café naïve résumé café</C> cho ra <C>café</C> (2), <C>naïve</C> và <C>résumé</C>, còn{" "}
            <C>Привет мир, привет</C> cho ra <C>привет</C> (2) và <C>мир</C>. Một dấu được gõ dưới
            dạng dấu kết hợp riêng biệt vẫn được tính là cùng một từ với chữ cái dựng sẵn.
          </Item>
        </List>
      </Section>

      <Section title="Từ dừng và chữ hoa/thường">
        <P>
          Từ dừng là những từ ngắn, xuất hiện thường xuyên như mạo từ, đại từ, giới từ và trợ động
          từ (<C>the</C>, <C>and</C>, <C>is</C>, <C>of</C>, <C>you</C>, <C>would</C>). Lọc bỏ
          chúng giúp các từ chủ đề của văn bản nổi lên đầu, thường là điều bạn muốn khi kiểm tra
          từ khóa và phân tích nội dung. Danh sách này chỉ có tiếng Anh.
        </P>
        <P>
          Từ dừng được so khớp không phân biệt chữ hoa/thường, ngay cả khi bật{" "}
          <strong>Phân biệt chữ hoa/thường</strong>, nên một chữ <C>The</C> viết hoa ở đầu câu
          cũng bị lọc như <C>the</C>. Trong ví dụ trên, chế độ phân biệt chữ hoa/thường vẫn đếm 16
          từ, 12 từ riêng biệt; khác biệt duy nhất là <C>Cat-lovers</C> giữ lại chữ hoa của nó. Hãy
          bật phân biệt chữ hoa/thường khi bạn cần phân biệt tên riêng hoặc từ viết tắt với những
          từ thông thường.
        </P>
      </Section>

      <Section title="Dùng nó để làm gì">
        <List>
          <Item>Phát hiện những từ bị dùng quá nhiều trong bản nháp, README hoặc ghi chú phát hành.</Item>
          <Item>Kiểm tra xem một landing page hay bài viết thực sự nhấn mạnh những thuật ngữ nào.</Item>
          <Item>
            Tìm các giá trị phổ biến nhất trong một cột được dán vào, chẳng hạn mã trạng thái, tag
            hoặc tên event.
          </Item>
        </List>
        <P>
          Mọi thứ chạy trong trình duyệt của bạn ngay khi bạn gõ; văn bản không được gửi đi đâu và
          không được lưu trữ.
        </P>
      </Section>

      <Section title="Công cụ liên quan">
        <List>
          <Item>
            <ToolLink id="text-analyzer" locale="vi">
              Trình phân tích văn bản
            </ToolLink>{" "}
            để đếm ký tự, từ, câu và dòng.
          </Item>
          <Item>
            <ToolLink id="remove-duplicates" locale="vi">
              Loại bỏ dòng trùng lặp
            </ToolLink>{" "}
            để lấy các giá trị riêng biệt của một danh sách.
          </Item>
          <Item>
            <ToolLink id="line-sorter" locale="vi">
              Sắp xếp các dòng
            </ToolLink>{" "}
            từ A đến Z hoặc từ Z đến A.
          </Item>
          <Item>
            <ToolLink id="case-converter" locale="vi">
              Chuyển đổi kiểu chữ
            </ToolLink>{" "}
            trước khi đếm, nếu bạn muốn đếm có phân biệt chữ hoa/thường trên văn bản có cách viết
            hoa thống nhất.
          </Item>
        </List>
      </Section>
    </>
  ),
  faqs: [
    {
      question: "Làm thế nào để đếm số lần mỗi từ xuất hiện?",
      answer:
        "Dán văn bản vào ô nhập. Công cụ liệt kê mọi từ kèm số lần xuất hiện và tỷ lệ phần trăm trên tổng, từ phổ biến nhất trước, và cập nhật ngay khi bạn gõ.",
    },
    {
      question: "Từ dừng là gì?",
      answer:
        "Từ dừng là những từ rất phổ biến như the, and, is và of. Khi bật Bỏ qua các từ phổ biến, 119 từ dừng tiếng Anh bị loại khỏi số lần đếm và tỷ lệ phần trăm để các từ có ý nghĩa nổi bật lên.",
    },
    {
      question: "cat và cats có được đếm là cùng một từ không?",
      answer:
        "Không. Công cụ không stemming các từ, nên dạng số ít và số nhiều, dạng sở hữu như cat's và các biến thể khác được đếm riêng.",
    },
    {
      question: "Trình đếm từ có hoạt động với chữ cái có dấu không?",
      answer:
        "Có. Các từ được tìm bằng phân đoạn từ Unicode, nên café, naïve và các từ bằng chữ Kirin, chữ Hy Lạp hay các hệ chữ viết khác được đếm trọn vẹn. Danh sách từ dừng chỉ có tiếng Anh.",
    },
  ],
};
