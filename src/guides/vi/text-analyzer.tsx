import type { ToolGuide } from "@/guides/types";
import { C, Ext, Item, List, P, Pre, Section, Table, ToolLink } from "@/guides/blocks";

// Every statistic below is asserted in src/tools/__tests__/text-analyzer-guide.test.tsx.

export const guide: ToolGuide = {
  heading: "Trình phân tích văn bản: đếm từ, đếm ký tự và thời gian đọc",
  features: [
    "Đếm ký tự có và không tính khoảng trắng",
    "Đếm số dòng và số đoạn văn",
    "Đếm tổng số từ và số từ riêng biệt",
    "Độ dài từ trung bình và độ dài câu trung bình",
    "Tỷ lệ type-token (độ đa dạng từ vựng)",
    "Đếm từ bằng mọi ngôn ngữ, kể cả chữ có dấu và văn bản không có dấu cách",
    "Từ dài nhất và từ ngắn nhất",
    "Thời gian đọc với tốc độ 200 từ mỗi phút",
    "Tần suất của 15 chữ cái và chữ số xuất hiện nhiều nhất",
    "Cập nhật ngay khi bạn gõ, trong trình duyệt của bạn",
  ],
  body: (
    <>
      <Section title="Phân tích một văn bản">
        <P>
          Gõ hoặc dán vào <strong>Nhập văn bản để phân tích</strong>. Các số liệu thống kê xuất
          hiện bên dưới ô ngay khi có văn bản và cập nhật theo từng lần gõ phím; không có nút nào
          phải nhấn. Chúng được chia thành ba khối:
        </P>
        <List>
          <Item>
            <strong>Số liệu cơ bản</strong>: Ký tự, Ký tự (không tính khoảng trắng), Dòng và Đoạn
            văn.
          </Item>
          <Item>
            <strong>Thống kê từ</strong>: Tổng số từ, Từ riêng biệt, Độ dài từ trung bình, Tỷ lệ
            type-token, Từ dài nhất, Từ ngắn nhất, Độ dài câu trung bình và Thời gian đọc.
          </Item>
          <Item>
            <strong>Phân bố tần suất ký tự</strong>: 15 chữ cái và chữ số phổ biến nhất, mỗi mục
            có một thanh biểu đồ, số lần xuất hiện và tỷ lệ của nó trên tổng số chữ cái và chữ số.
          </Item>
        </List>
        <P>Đây là những gì công cụ báo cáo cho một văn bản ngắn gồm hai đoạn:</P>
        <Pre label="Nhập văn bản để phân tích">{`The quick brown fox jumps over the lazy dog. The dog sleeps!

A second paragraph.`}</Pre>
        <Table
          caption="Số liệu thống kê cho văn bản ví dụ"
          head={["Chỉ số", "Giá trị"]}
          rows={[
            ["Ký tự", "81"],
            ["Ký tự (không tính khoảng trắng)", "66"],
            ["Dòng", "3"],
            ["Đoạn văn", "2"],
            ["Tổng số từ", "15"],
            ["Từ riêng biệt", "12"],
            ["Độ dài từ trung bình", "4.20"],
            ["Tỷ lệ type-token", "80.0%"],
            ["Từ dài nhất", "paragraph (9 ký tự)"],
            ["Từ ngắn nhất", "a (1 ký tự)"],
            ["Độ dài câu trung bình", "5.0 từ"],
            ["Thời gian đọc", "1 phút"],
            ["Chữ cái xuất hiện nhiều nhất", "e 7 (11.1%), o 6 (9.5%), a 5 (7.9%)"],
          ]}
        />
      </Section>

      <Section title="Cách đếm từng con số">
        <Table
          caption="Quy tắc đếm"
          head={["Chỉ số", "Quy tắc"]}
          rows={[
            ["Ký tự", "Mọi ký tự đúng như bạn nhìn thấy, kể cả dấu cách và ngắt dòng; một emoji được tính là 1"],
            ["Ký tự (không tính khoảng trắng)", "Số ký tự trừ đi dấu cách, tab và ngắt dòng"],
            ["Dòng", "Số ngắt dòng cộng một, nên một ngắt dòng ở cuối sẽ thêm một dòng trống"],
            ["Đoạn văn", "Các khối được ngăn cách bởi ít nhất một dòng trống"],
            ["Từ", "Phân đoạn từ theo Unicode: chữ cái và chữ số thuộc mọi hệ chữ viết, với dấu nháy đơn, dấu gạch nối và dấu thập phân được giữ bên trong từ"],
            ["Từ riêng biệt", "Các từ khác nhau, không phân biệt hoa thường: The và the là một từ"],
            ["Câu", "Phân đoạn câu theo Unicode, nên 3.14, e.g. và các danh xưng như Mr. và Dr. không kết thúc câu"],
            ["Thời gian đọc", "Tổng số từ chia cho 200, làm tròn lên thành số phút nguyên"],
            ["Tần suất ký tự", "Chữ cái và chữ số thuộc mọi hệ chữ viết, quy về cùng kiểu chữ, lấy 15 mục đứng đầu"],
          ]}
        />
        <P>
          <strong>Tỷ lệ type-token</strong> là số từ riêng biệt (type) chia cho tổng số từ
          (token), tính theo phần trăm. Đây là một thước đo đơn giản cho{" "}
          <Ext href="https://en.wikipedia.org/wiki/Lexical_diversity">độ đa dạng từ vựng</Ext>, và
          không giống với{" "}
          <Ext href="https://en.wikipedia.org/wiki/Lexical_density">mật độ từ vựng</Ext>, vốn đếm
          các từ thực (danh từ, động từ, tính từ) so với tất cả các từ. Tỷ lệ này giảm khi văn bản
          dài hơn, vì các từ thông dụng lặp lại: 201 lần lặp của cùng một từ cho ra 0.5%. Chỉ nên
          so sánh nó giữa các văn bản có độ dài tương đương.
        </P>
      </Section>

      <Section title="Từ, câu và ký tự trong mọi ngôn ngữ">
        <P>
          Từ và câu được xác định theo quy tắc{" "}
          <Ext href="https://www.unicode.org/reports/tr29/">phân đoạn văn bản Unicode</Ext> mà các
          trình duyệt dùng để chọn từ và ngắt dòng, thông qua{" "}
          <Ext href="https://developer.mozilla.org/en-US/docs/Web/JavaScript/Reference/Global_Objects/Intl/Segmenter">
            Intl.Segmenter
          </Ext>
          . Ký tự cũng được đếm theo cùng cách, tức là theo những ký tự mà người đọc nhìn thấy.
          Một vài ví dụ:
        </P>
        <Table
          caption="Cách đếm các đầu vào thường gặp"
          head={["Đầu vào", "Kết quả", "Lý do"]}
          rows={[
            [<C key="i">{"don't e-mail"}</C>, "Tổng số từ 2, Từ dài nhất e-mail", "Dấu nháy đơn và dấu gạch nối bên trong từ giữ cho từ đó nguyên vẹn"],
            [<C key="i">café</C>, "Tổng số từ 1, Từ dài nhất café (4 ký tự)", "Chữ có dấu là chữ cái, dù được gõ dưới dạng dựng sẵn hay kèm dấu kết hợp"],
            [<C key="i">Привет мир</C>, "Tổng số từ 2, Thời gian đọc 1 phút", "Mọi hệ chữ viết đều được tính"],
            [<C key="i">你好世界，我是学生</C>, "Tổng số từ 4", "Tiếng Trung, tiếng Nhật và tiếng Thái được tách thành từ dù không có dấu cách"],
            [<C key="i">Pi is 3.14 e.g. here</C>, "Tổng số từ 5, Độ dài câu trung bình 5.0 từ", "Dấu thập phân hay chữ viết tắt không kết thúc câu"],
            [<C key="i">Mr. Smith met Dr. Jones. They talked.</C>, "Tổng số từ 7, Độ dài câu trung bình 3.5 từ", "Các danh xưng như Mr. và Dr. không kết thúc câu"],
            [<C key="i">😀 👍🏽</C>, "Ký tự 3, Ký tự (không tính khoảng trắng) 2", "Một emoji, kể cả có màu da, là một ký tự"],
            [<C key="i">{"one\\ntwo\\n"}</C>, "Dòng 3", "Ngắt dòng ở cuối bắt đầu một dòng thứ ba"],
          ]}
        />
        <P>
          Vì ký tự được đếm theo cách chúng hiển thị trên màn hình, các con số có thể thấp hơn{" "}
          <Ext href="https://developer.mozilla.org/en-US/docs/Web/JavaScript/Reference/Global_Objects/String/length">
            String length
          </Ext>{" "}
          của JavaScript hoặc giới hạn <C>maxlength</C> của HTML, vốn đếm theo đơn vị mã UTF-16,
          trong đó một emoji chiếm từ 2 đơn vị trở lên. Việc nhận diện câu hiểu được các chữ viết
          tắt tiếng Anh thông dụng; một chữ viết tắt lạ theo sau là chữ hoa vẫn có thể bắt đầu
          một câu mới.
        </P>
      </Section>

      <Section title="Thời gian đọc">
        <P>
          Thời gian đọc giả định tốc độ 200 từ mỗi phút và luôn làm tròn lên, nên từ 1 đến 200 từ
          hiển thị <strong>1 phút</strong> và 201 từ hiển thị <strong>2 phút</strong>. Văn bản
          không có từ nào đếm được hiển thị <strong>0 phút</strong>. Người trưởng thành đọc tiếng
          Anh thường đọc sách phi hư cấu nhanh hơn 200 từ mỗi phút một chút, nên hãy coi con số
          này là ước tính thận trọng cho một bài blog hay README, không phải một phép đo.
        </P>
      </Section>

      <Section title="Công cụ văn bản liên quan">
        <List>
          <Item>
            Để có bảng đầy đủ về tần suất xuất hiện của từng từ, hãy dùng{" "}
            <ToolLink id="word-frequency" locale="vi">
              tần suất từ
            </ToolLink>
            .
          </Item>
          <Item>
            Để cắt văn bản theo giới hạn ký tự, hãy dùng{" "}
            <ToolLink id="string-truncator" locale="vi">
              công cụ cắt chuỗi
            </ToolLink>
            .
          </Item>
          <Item>
            Để sắp xếp hoặc loại bỏ trùng lặp trong một danh sách, hãy dùng{" "}
            <ToolLink id="line-sorter" locale="vi">
              công cụ sắp xếp dòng
            </ToolLink>
            .
          </Item>
          <Item>
            Để lấp đầy bố cục bằng văn bản mẫu có độ dài xác định, hãy dùng{" "}
            <ToolLink id="lorem-ipsum" locale="vi">
              trình tạo Lorem Ipsum
            </ToolLink>
            .
          </Item>
          <Item>
            Để so sánh hai bản nháp, hãy dùng{" "}
            <ToolLink id="text-comparer" locale="vi">
              công cụ so sánh văn bản
            </ToolLink>
            .
          </Item>
        </List>
      </Section>

      <Section title="Riêng tư theo mặc định">
        <P>
          Mọi phép đếm đều diễn ra trong trình duyệt của bạn khi bạn gõ. Công cụ không gửi văn
          bản của bạn qua bất kỳ yêu cầu mạng nào và không lưu trữ nó, nên bản nháp, hợp đồng và
          tài liệu nội bộ vẫn nằm trên thiết bị của bạn.
        </P>
      </Section>
    </>
  ),
  faqs: [
    {
      question: "Làm thế nào để đếm từ và ký tự trong một văn bản?",
      answer:
        "Dán văn bản vào Nhập văn bản để phân tích. Ký tự, Ký tự (không tính khoảng trắng), Dòng, Đoạn văn và Tổng số từ xuất hiện ngay bên dưới ô và cập nhật khi bạn chỉnh sửa.",
    },
    {
      question: "Thời gian đọc được tính như thế nào?",
      answer:
        "Tổng số từ được chia cho tốc độ 200 từ mỗi phút và làm tròn lên thành số phút nguyên, nên mọi văn bản từ 1 đến 200 từ đều đọc trong 1 phút.",
    },
    {
      question: "Tỷ lệ type-token là gì?",
      answer:
        "Đó là số từ riêng biệt chia cho tổng số từ, hiển thị theo phần trăm, một thước đo độ đa dạng từ vựng. Nó giảm khi văn bản dài hơn, nên chỉ so sánh nó giữa các văn bản có độ dài tương đương.",
    },
    {
      question: "Tại sao số từ của tôi khác với số từ trong trình soạn thảo văn bản?",
      answer:
        "Công cụ này dùng phân đoạn từ theo Unicode thay vì tách theo dấu cách, nên dấu câu, gạch ngang và ký hiệu đứng riêng không được tính là từ, còn don't và e-mail mỗi cái được tính là một từ. Văn bản tiếng Trung và tiếng Nhật được tách thành các từ theo từ điển, trong khi một số trình soạn thảo văn bản tính mỗi ký tự là một từ.",
    },
    {
      question: "Emoji được đếm như thế nào?",
      answer:
        "Mỗi emoji là một ký tự. Công cụ đếm các ký tự bạn nhìn thấy (grapheme cluster), nên một emoji, một lá cờ hay một emoji có màu da đều chỉ được tính một lần, dù String length của JavaScript tính nó là hai hoặc nhiều hơn.",
    },
  ],
};
