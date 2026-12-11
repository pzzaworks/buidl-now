import type { ToolGuide } from "@/guides/types";
import { C, Ext, Item, List, P, Pre, Section, Table, ToolLink } from "@/guides/blocks";

// Every color value below is asserted in
// src/tools/__tests__/color-palette-generator-guide.test.tsx, with Math.random
// fixed so the base color is #3B82F6.

export const guide: ToolGuide = {
  heading: "Trình tạo bảng màu: ngẫu nhiên, bổ sung, tương đồng và đơn sắc",
  features: [
    "Bảng màu ngẫu nhiên từ 2 đến 10 màu",
    "Bảng màu bổ sung, tương đồng và đơn sắc từ một màu gốc ngẫu nhiên",
    "Mỗi màu được hiển thị dưới dạng HEX, RGB và HSL",
    "Sao chép một mã HEX hoặc tất cả các mã, mỗi mã một dòng",
    "Chạy ngay trong trình duyệt của bạn",
  ],
  body: (
    <>
      <Section title="Tạo một bảng màu">
        <P>
          Chọn <strong>Loại bảng màu</strong>, rồi nhấn <strong>Tạo bảng màu</strong>. Mỗi màu
          xuất hiện dưới dạng một ô màu kèm mã HEX (chữ hoa), một giá trị <C>rgb()</C> và một giá
          trị <C>hsl()</C>. Nút tròn cạnh mã HEX sao chép riêng màu đó, còn{" "}
          <strong>Sao chép tất cả mã Hex</strong> sao chép mọi mã HEX trong bảng màu, mỗi mã một
          dòng, sẵn sàng cho một tệp design token hay một danh sách CSS custom property. Cả hai đều
          xác nhận việc sao chép: nút tròn hiện dấu tích và Sao chép tất cả mã Hex hiện{" "}
          <strong>Đã sao chép!</strong> trong hai giây.
        </P>
        <P>
          Mỗi lần nhấn đều bắt đầu từ một màu ngẫu nhiên mới, nên bạn không thể khóa một màu mình
          thích rồi tạo lại phần còn lại. Hãy sao chép những mã bạn muốn giữ trước khi tạo lại.
        </P>
        <Table
          caption="Các loại bảng màu và số màu mỗi loại tạo ra"
          head={["Loại bảng màu", "Số màu", "Cách tạo"]}
          rows={[
            ["Ngẫu nhiên", "2 đến 10", "Mỗi màu là một giá trị RGB ngẫu nhiên độc lập"],
            ["Bổ sung", "2", "Một màu gốc ngẫu nhiên và sắc độ đối diện với nó (cách 180 độ)"],
            ["Tương đồng", "3", "Một màu gốc ngẫu nhiên và các sắc độ cách 30 độ về mỗi phía"],
            ["Đơn sắc", "5", "Màu gốc và bốn mức độ sáng khác của cùng sắc độ"],
          ]}
        />
        <P>
          <strong>Số lượng màu (2-10)</strong> chỉ xuất hiện với Ngẫu nhiên và nhận một số nguyên
          từ 2 đến 10. Mọi giá trị khác, như 0, 1, 25, 2.5 hay ô trống, sẽ hiện{" "}
          <strong>Nhập một số nguyên từ 2 đến 10.</strong> bên dưới ô và vô hiệu hóa Tạo bảng màu
          cho đến khi được sửa, nên bạn không bao giờ nhận được số màu khác với số bạn yêu cầu.
        </P>
      </Section>

      <Section title="Cách từng loại bảng màu hoạt động">
        <P>
          Các phối màu là những phép xoay trên bánh xe màu HSL, trong đó sắc độ (hue) là một góc từ
          0 đến 360 độ, còn độ bão hòa và độ sáng là phần trăm. HSL được định nghĩa trong{" "}
          <Ext href="https://www.w3.org/TR/css-color-4/#the-hsl-notation">CSS Color Module Level 4</Ext>
          . Với cùng màu gốc <C>#3B82F6</C> (<C>hsl(217, 91%, 60%)</C>), công cụ tạo ra:
        </P>
        <Pre label="Bổ sung">{`
#3B82F6  rgb(59, 130, 246)  hsl(217, 91%, 60%)
#F6AF3C  rgb(246, 175, 60)  hsl(37, 91%, 60%)
`}</Pre>
        <Pre label="Tương đồng">{`
#3B82F6  rgb(59, 130, 246)  hsl(217, 91%, 60%)
#523CF6  rgb(82, 60, 246)   hsl(247, 91%, 60%)
#3CE0F6  rgb(60, 224, 246)  hsl(187, 91%, 60%)
`}</Pre>
        <Pre label="Đơn sắc">{`
#052861  hsl(217, 91%, 20%)
#0846AA  hsl(217, 91%, 35%)
#0B64F4  hsl(217, 91%, 50%)
#3B82F6  hsl(217, 91%, 60%)
#9EC1FA  hsl(217, 91%, 80%)
`}</Pre>
        <P>
          Bổ sung giữ nguyên độ bão hòa và độ sáng và xoay sắc độ 180 độ, từ 217 thành 37, nên một
          màu xanh dương sáng sẽ đi với một màu cam sáng tương đương. Tương đồng giữ nguyên độ bão
          hòa và độ sáng và dịch sắc độ +30 và -30 độ.
        </P>
        <P>
          Đơn sắc giữ nguyên sắc độ và độ bão hòa và bắt đầu từ các bậc độ sáng cố định 20, 35, 50,
          65 và 80 phần trăm. Màu gốc luôn thế chỗ bậc gần nhất với độ sáng của chính nó, nên nó
          xuất hiện trong bảng màu của chính mình và các sắc thái vẫn được sắp xếp từ tối đến sáng.
          Ở đây màu gốc ở 60% thay thế bậc 65%.
        </P>
        <P>
          Các màu được tạo bắt đầu từ giá trị HSL của màu gốc sau khi đã làm tròn thành số nguyên.
          Vì vậy khi chuyển ngược lại sang RGB, kết quả có thể lệch một bậc so với phép xoay chính
          xác về mặt toán học, điều không ảnh hưởng gì về mặt thị giác nhưng giải thích những khác
          biệt nhỏ so với các công cụ khác. Để kiểm tra bất kỳ mã HEX nào ở định dạng khác, hãy
          dùng{" "}
          <ToolLink id="color-converter" locale="vi">
            trình chuyển đổi màu
          </ToolLink>
          .
        </P>
      </Section>

      <Section title="Những cạm bẫy thường gặp">
        <List>
          <Item>
            <strong>Ngẫu nhiên nghĩa là ngẫu nhiên.</strong> Chế độ Ngẫu nhiên lấy từng kênh từ{" "}
            <C>Math.random()</C> mà không có quy tắc hài hòa nào, nên nó là nguồn ý tưởng nhanh chứ
            không phải một phối màu hoàn chỉnh. Hãy dùng một trong các chế độ khác khi các màu cần
            liên quan đến nhau.
          </Item>
          <Item>
            <strong>Độ tương phản không được kiểm tra.</strong> Các màu cạnh nhau trong bảng màu
            tương đồng có thể quá gần nhau để dùng cho chữ trên nền. Hãy kiểm tra các cặp chữ và nền
            với{" "}
            <Ext href="https://www.w3.org/TR/WCAG22/#contrast-minimum">
              mức tương phản tối thiểu của WCAG
            </Ext>{" "}
            (4.5:1 cho chữ thường) trước khi dùng.
          </Item>
          <Item>
            <strong>Màu gốc rất tối hoặc xám.</strong> Khi màu gốc có độ bão hòa thấp, mọi màu
            tương đồng và đơn sắc cũng đều gần với màu xám, vì độ bão hòa được sao chép nguyên vẹn.
          </Item>
          <Item>
            <strong>Số lượng chỉ áp dụng cho Ngẫu nhiên.</strong> Các chế độ khác luôn trả về 2, 3
            hoặc 5 màu, bất kể ô đó ghi gì trước khi bạn chuyển chế độ.
          </Item>
        </List>
      </Section>

      <Section title="Sử dụng các màu">
        <P>
          Sao chép tất cả mã Hex cho ra các dòng thuần như <C>#3B82F6</C>, có thể đưa thẳng vào
          danh sách CSS custom property hay một tệp theme. Từ đó, hãy tạo nền bằng{" "}
          <ToolLink id="gradient-generator" locale="vi">
            trình tạo gradient CSS
          </ToolLink>
          , một vòng focus có màu bằng{" "}
          <ToolLink id="box-shadow-generator" locale="vi">
            trình tạo box-shadow
          </ToolLink>
          , hoặc một biểu tượng trang web theo màu của bảng màu bằng{" "}
          <ToolLink id="favicon-generator" locale="vi">
            trình tạo favicon
          </ToolLink>
          . Để bắt đầu từ những màu bạn đã có trong ảnh chụp màn hình hay logo, hãy lấy mẫu chúng
          bằng{" "}
          <ToolLink id="image-color-picker" locale="vi">
            công cụ chọn màu từ ảnh
          </ToolLink>
          .
        </P>
      </Section>

      <Section title="Riêng tư theo mặc định">
        <P>
          Bảng màu được tạo bằng JavaScript trong trình duyệt của bạn. Công cụ không gửi yêu cầu
          mạng nào, không lưu gì và không có liên kết chia sẻ, nên không có thông tin gì về các màu
          bạn tạo rời khỏi thiết bị của bạn.
        </P>
      </Section>
    </>
  ),
  faqs: [
    {
      question: "Làm thế nào để tạo một bảng màu?",
      answer:
        "Chọn Ngẫu nhiên, Bổ sung, Tương đồng hoặc Đơn sắc trong Loại bảng màu và nhấn Tạo bảng màu. Mỗi màu được hiển thị dưới dạng HEX, RGB và HSL, và Sao chép tất cả mã Hex sao chép cả bảng màu, mỗi mã một dòng.",
    },
    {
      question: "Một bảng màu có thể có bao nhiêu màu?",
      answer:
        "Bảng màu Ngẫu nhiên có từ 2 đến 10 màu, đặt trong Số lượng màu. Bổ sung luôn cho 2 màu, Tương đồng cho 3 và Đơn sắc cho 5.",
    },
    {
      question: "Màu tương đồng và màu đơn sắc khác nhau thế nào?",
      answer:
        "Màu tương đồng có sắc độ lân cận, ở đây là cách 30 độ về mỗi phía của màu gốc, với cùng độ bão hòa và độ sáng. Màu đơn sắc có chung một sắc độ và độ bão hòa và chỉ khác nhau về độ sáng: màu gốc cộng với bốn trong các bậc 20, 35, 50, 65 và 80 phần trăm, trong đó màu gốc thay thế bậc gần nhất với độ sáng của chính nó.",
    },
    {
      question: "Màu bổ sung được tính như thế nào?",
      answer:
        "Sắc độ được xoay 180 độ trên bánh xe màu HSL trong khi độ bão hòa và độ sáng giữ nguyên, nên #3B82F6, hsl(217, 91%, 60%), cho ra #F6AF3C, hsl(37, 91%, 60%). Mỗi ô màu hiển thị giá trị HEX, RGB và HSL của riêng nó.",
    },
    {
      question: "Trình tạo bảng màu có kiểm tra độ tương phản màu không?",
      answer:
        "Không. Nó không đo độ tương phản giữa các màu, nên hãy kiểm tra các cặp chữ và nền với mức tối thiểu 4.5:1 của WCAG cho chữ thường trước khi dùng.",
    },
  ],
};
