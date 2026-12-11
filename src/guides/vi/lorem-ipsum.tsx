import type { ToolGuide } from "@/guides/types";
import { C, Ext, Item, List, P, Pre, Section, Table, ToolLink } from "@/guides/blocks";

// The fixed parts of the output below (the classic opening, sentence and paragraph
// lengths, count handling) are asserted in src/tools/__tests__/lorem-ipsum-guide.test.tsx.

export const guide: ToolGuide = {
  heading: "Trình tạo Lorem Ipsum: văn bản giữ chỗ theo đoạn văn, câu hoặc từ",
  features: [
    "Tạo văn bản giữ chỗ dưới dạng đoạn văn, câu hoặc từ",
    "Chọn số lượng cần tạo, từ 1 đến 100",
    "Tùy chọn mở đầu kinh điển: Lorem ipsum dolor sit amet",
    "Sao chép văn bản đã tạo chỉ với một cú nhấp",
    "Chạy ngay trong trình duyệt",
  ],
  body: (
    <>
      <Section title="Tạo văn bản giữ chỗ">
        <P>
          Đặt <strong>Số lượng</strong>, chọn <strong>Loại</strong> (
          <strong>Đoạn văn</strong>, <strong>Câu</strong> hoặc <strong>Từ</strong>) và nhấn{" "}
          <strong>Tạo Lorem Ipsum</strong>. Kết quả xuất hiện trong{" "}
          <strong>Văn bản đã tạo</strong> kèm nút sao chép. Trang mở ra với 3 đoạn văn được chọn
          sẵn và tùy chọn <strong>Bắt đầu bằng &quot;Lorem ipsum dolor sit amet&quot;</strong>{" "}
          được đánh dấu, nên chỉ một cú nhấp là bạn có ba đoạn văn mở đầu theo cách quen thuộc.
        </P>
        <P>
          Mỗi lần nhấn sẽ tạo văn bản mới. Các từ được chọn ngẫu nhiên từ vốn từ của đoạn văn kinh
          điển (62 từ Latinh như <C>dolor</C>, <C>tempor</C> và <C>exercitation</C>), nên kết quả
          trông giống Lorem Ipsum nhưng không lặp lại nguyên văn đoạn gốc.
        </P>
      </Section>

      <Section title="Đoạn văn, câu và từ">
        <Table
          caption="Mỗi loại tạo ra gì"
          head={["Loại", "Số lượng nghĩa là", "Hình dạng kết quả"]}
          rows={[
            [
              "Đoạn văn",
              "Số đoạn văn",
              "Mỗi đoạn 3 đến 6 câu, các đoạn cách nhau bằng một dòng trống",
            ],
            [
              "Câu",
              "Số câu",
              "Mỗi câu 5 đến 14 từ, từ đầu tiên viết hoa, kết thúc bằng dấu chấm, nối với nhau bằng một khoảng trắng",
            ],
            [
              "Từ",
              "Số từ",
              "Các từ cách nhau bằng khoảng trắng, từ đầu tiên viết hoa và có dấu chấm ở cuối",
            ],
          ]}
        />
        <P>
          Các câu ngẫu nhiên không chứa dấu phẩy, và cùng một từ có thể xuất hiện hai lần liên
          tiếp. Điều đó không sao khi kiểm tra bố cục, nhưng có nghĩa là nhìn gần thì văn bản sẽ
          không giống văn xuôi thật.
        </P>
      </Section>

      <Section title="Câu mở đầu kinh điển">
        <P>
          Khi đánh dấu <strong>Bắt đầu bằng &quot;Lorem ipsum dolor sit amet&quot;</strong>, kết
          quả bắt đầu bằng câu đầu tiên nổi tiếng. Bạn nhận được bao nhiêu phần của câu đó tùy
          thuộc vào loại:
        </P>
        <List>
          <Item>
            <strong>Câu</strong>: câu đầu tiên luôn là{" "}
            <C>Lorem ipsum dolor sit amet, consectetur adipiscing elit.</C> và các câu còn lại là
            ngẫu nhiên. Số lượng 1 cho ra đúng câu đó.
          </Item>
          <Item>
            <strong>Đoạn văn</strong>: đoạn đầu tiên bắt đầu bằng cùng câu đó, theo sau là ba câu
            ngẫu nhiên. Các đoạn sau hoàn toàn ngẫu nhiên.
          </Item>
          <Item>
            <strong>Từ</strong>: năm từ đầu tiên lấy từ câu mở đầu và được cắt theo số lượng, nên
            3 từ cho ra <C>Lorem ipsum dolor.</C> và 5 từ cho ra{" "}
            <C>Lorem ipsum dolor sit amet.</C> Từ 6 từ trở đi, các từ ngẫu nhiên nối tiếp sau dấu
            phẩy của câu gốc:
          </Item>
        </List>
        <Pre label="Từ, số lượng 7 (hai từ cuối là ngẫu nhiên)">{`Lorem ipsum dolor sit amet, lorem lorem.`}</Pre>
        <P>
          Bỏ đánh dấu tùy chọn này để nhận văn bản ngẫu nhiên ngay từ từ đầu tiên, rất hữu ích khi
          nhiều phần giữ chỗ trên cùng một trang không nên bắt đầu giống nhau.
        </P>
      </Section>

      <Section title="Giới hạn số lượng">
        <P>
          Số lượng phải là số nguyên từ 1 đến 100. Ô trống, <C>0</C>, số âm, phân số như{" "}
          <C>2.5</C> hoặc số lớn hơn 100 được gõ tay sẽ hiển thị{" "}
          <strong>Nhập một số nguyên từ 1 đến 100.</strong> bên dưới ô, và không có văn bản nào
          được tạo. Nếu cần hơn 100 đoạn văn, hãy tạo hai lần rồi ghép kết quả lại.
        </P>
      </Section>

      <Section title="Lorem Ipsum đến từ đâu">
        <P>
          Lorem Ipsum là tiếng Latinh bị xáo trộn, lấy từ tác phẩm <em>De finibus bonorum et
          malorum</em> của Cicero (45 TCN). Nó lan rộng như văn bản lấp chỗ trống qua các tờ chữ
          chuyển Letraset vào thập niên 1960 và sau đó là phần mềm dàn trang trên máy tính, và đến
          nay vẫn là văn bản giữ chỗ mặc định trong nhiều công cụ thiết kế. Vì không đọc được,
          người xem sẽ đánh giá kiểu chữ và bố cục thay vì nội dung. Xem{" "}
          <Ext href="https://en.wikipedia.org/wiki/Lorem_ipsum">Lorem ipsum trên Wikipedia</Ext>{" "}
          để biết lịch sử và đoạn văn gốc.
        </P>
        <P>
          Văn bản giữ chỗ có những hạn chế. Nội dung thật thường dài hơn hoặc ngắn hơn, dùng từ
          dài hơn trong một số ngôn ngữ, và có tiêu đề, danh sách và liên kết. Trước khi ra mắt,
          hãy thay hết mọi phần giữ chỗ: để sót Lorem Ipsum trên trang đang chạy là lỗi phổ biến,
          và trình đọc màn hình sẽ đọc nó thành những âm vô nghĩa.
        </P>
      </Section>

      <Section title="Công cụ liên quan">
        <List>
          <Item>
            Kiểm tra độ dài, số từ và thời gian đọc của văn bản giữ chỗ hoặc nội dung thật bằng{" "}
            <ToolLink id="text-analyzer" locale="vi">trình phân tích văn bản</ToolLink>.
          </Item>
          <Item>
            Cắt văn bản theo số ký tự cố định bằng{" "}
            <ToolLink id="string-truncator" locale="vi">công cụ cắt chuỗi</ToolLink>.
          </Item>
          <Item>
            Nếu cần định danh ngẫu nhiên hoặc chuỗi thử nghiệm thay vì văn xuôi, hãy dùng{" "}
            <ToolLink id="random-string-generator" locale="vi">trình tạo chuỗi ngẫu nhiên</ToolLink>.
          </Item>
          <Item>
            Thả văn bản vào một bản nháp Markdown và kiểm tra kết quả bằng{" "}
            <ToolLink id="markdown-preview" locale="vi">xem trước Markdown</ToolLink>.
          </Item>
        </List>
      </Section>

      <Section title="Riêng tư theo mặc định">
        <P>
          Văn bản được tạo trong trình duyệt của bạn bằng <C>Math.random()</C> của JavaScript.
          Không có gì bị gửi tới máy chủ hay được lưu trữ. <C>Math.random()</C> dùng cho văn bản
          lấp chỗ thì ổn nhưng không dùng được cho bất cứ thứ gì bí mật, như mật khẩu hay khóa.
        </P>
      </Section>
    </>
  ),
  faqs: [
    {
      question: "Làm sao tạo văn bản Lorem Ipsum?",
      answer:
        "Nhập số lượng, chọn Đoạn văn, Câu hoặc Từ, rồi nhấn Tạo Lorem Ipsum. Văn bản xuất hiện trong Văn bản đã tạo kèm nút sao chép. Nhấn nút lần nữa để có một phiên bản ngẫu nhiên mới.",
    },
    {
      question: "Một đoạn văn được tạo dài bao nhiêu?",
      answer:
        "Mỗi đoạn ngẫu nhiên có 3 đến 6 câu, và mỗi câu có 5 đến 14 từ. Đoạn đầu tiên có câu mở đầu kinh điển gồm 4 câu: Lorem ipsum dolor sit amet, consectetur adipiscing elit. theo sau là ba câu ngẫu nhiên.",
    },
    {
      question: "Tôi có thể nhận văn bản không bắt đầu bằng Lorem ipsum không?",
      answer:
        "Có. Bỏ đánh dấu Bắt đầu bằng \"Lorem ipsum dolor sit amet\" trước khi tạo, và kết quả sẽ ngẫu nhiên ngay từ từ đầu tiên.",
    },
    {
      question: "Lorem Ipsum có nghĩa là gì?",
      answer:
        "Đó là tiếng Latinh bị xáo trộn từ tác phẩm De finibus bonorum et malorum của Cicero, viết năm 45 TCN. Hầu hết các từ là tiếng Latinh, một số bị cắt ngắn, và văn bản được tạo không có nghĩa gì, và đó chính là mục đích: người đọc tập trung vào bố cục thay vì nội dung.",
    },
  ],
};
