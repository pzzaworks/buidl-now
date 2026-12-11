import type { ToolGuide } from "@/guides/types";
import { C, Ext, Item, List, P, Pre, Section, Table, ToolLink } from "@/guides/blocks";

// Every box-shadow and Tailwind value below is asserted in
// src/tools/__tests__/box-shadow-generator-guide.test.tsx.

export const guide: ToolGuide = {
  heading: "Trình tạo box-shadow CSS với nhiều lớp đổ bóng",
  features: [
    "Tối đa 5 lớp đổ bóng chồng lên nhau",
    "Độ lệch ngang và dọc, độ làm mờ, độ lan rộng, màu và độ mờ cho từng đổ bóng",
    "Đổ bóng inset",
    "Sáu mẫu có sẵn: Nhẹ, Vừa, Lớn, XL, Bóng trong và Viền",
    "Xem trước trực tiếp trên màu nền do bạn chọn",
    "Sao chép dưới dạng CSS hoặc giá trị tùy ý (arbitrary value) của Tailwind",
  ],
  body: (
    <>
      <Section title="Thiết kế một box shadow">
        <P>
          Bắt đầu từ một mẫu có sẵn hoặc từ đổ bóng hai lớp mặc định, rồi điều chỉnh từng đổ bóng
          trong <strong>Đổ bóng</strong>. Mỗi đổ bóng có thanh trượt cho độ lệch{" "}
          <strong>Ngang</strong> và <strong>Dọc</strong> (-50 đến 50px), <strong>Làm mờ</strong>{" "}
          (0 đến 100px) và <strong>Lan rộng</strong> (-50 đến 50px), một bộ chọn{" "}
          <strong>Màu</strong> kèm ô văn bản, một thanh trượt <strong>Độ mờ</strong> và một ô đánh
          dấu <strong>Bóng trong (inset)</strong>. <strong>Thêm đổ bóng</strong> thêm một lớp nữa, tối đa năm
          lớp, còn <strong>Xóa</strong> xóa một lớp khi vẫn còn nhiều hơn một lớp.
        </P>
        <P>
          <strong>Xem trước</strong> hiển thị một hình vuông bo góc màu trắng trên màu được đặt ở{" "}
          <strong>Nền xem trước</strong>, để bạn kiểm tra đổ bóng trông thế nào trên màu trang của
          mình. Bên dưới, <strong>Mã CSS</strong> chứa khai báo còn{" "}
          <strong>Giá trị tùy ý Tailwind</strong> chứa cùng đổ bóng đó dưới dạng một class
          Tailwind:
        </P>
        <Pre label="Đổ bóng mặc định">{`
box-shadow: 0px 4px 6px -1px rgba(0, 0, 0, 0.1), 0px 2px 4px -2px rgba(0, 0, 0, 0.1);
shadow-[0px_4px_6px_-1px_rgba(0,_0,_0,_0.1),_0px_2px_4px_-2px_rgba(0,_0,_0,_0.1)]
`}</Pre>
      </Section>

      <Section title="Các mẫu có sẵn">
        <P>
          Nhấp vào một mẫu sẽ thay thế toàn bộ các đổ bóng hiện tại. Các mẫu tạo độ nổi chồng hai
          lớp màu đen mềm, một lớp lớn được làm mờ và một lớp sát hơn, trông tự nhiên hơn so với
          một đổ bóng đơn lẻ.
        </P>
        <Table
          caption="Các mẫu box-shadow và CSS của chúng"
          head={["Mẫu", "Giá trị box-shadow"]}
          rows={[
            ["Nhẹ", <C key="v">0px 1px 3px 0px rgba(0, 0, 0, 0.1), 0px 1px 2px -1px rgba(0, 0, 0, 0.1)</C>],
            ["Vừa", <C key="v">0px 4px 6px -1px rgba(0, 0, 0, 0.1), 0px 2px 4px -2px rgba(0, 0, 0, 0.1)</C>],
            ["Lớn", <C key="v">0px 10px 15px -3px rgba(0, 0, 0, 0.1), 0px 4px 6px -4px rgba(0, 0, 0, 0.1)</C>],
            ["XL", <C key="v">0px 20px 25px -5px rgba(0, 0, 0, 0.1), 0px 8px 10px -6px rgba(0, 0, 0, 0.1)</C>],
            ["Bóng trong", <C key="v">inset 0px 2px 4px 0px rgba(0, 0, 0, 0.06)</C>],
            ["Viền", <C key="v">0px 0px 0px 3px rgba(59, 130, 246, 0.5)</C>],
          ]}
        />
        <P>
          Viền không có độ lệch và không làm mờ, chỉ có lan rộng, nên nó vẽ một vòng liền nét bám
          theo các góc bo của phần tử. Điều đó khiến nó thường được dùng làm chỉ báo focus. Khác
          với <C>border</C>, đổ bóng không chiếm chỗ trong bố cục, nên thêm nó không bao giờ làm
          xê dịch các phần tử bên cạnh.
        </P>
      </Section>

      <Section title="Cách các giá trị box-shadow hoạt động">
        <P>
          Cú pháp được định nghĩa trong{" "}
          <Ext href="https://www.w3.org/TR/css-backgrounds-3/#box-shadow">
            CSS Backgrounds and Borders Module Level 3
          </Ext>
          . Mỗi đổ bóng được viết thành <C>[inset] offset-x offset-y blur spread color</C>, và
          nhiều đổ bóng được phân tách bằng dấu phẩy.
        </P>
        <List>
          <Item>
            <strong>Độ lệch</strong> dịch đổ bóng sang phải và xuống dưới; giá trị âm dịch nó sang
            trái và lên trên.
          </Item>
          <Item>
            <strong>Làm mờ</strong> làm mềm cạnh. Giá trị này không thể âm, đó là lý do thanh
            trượt dừng ở 0.
          </Item>
          <Item>
            <strong>Lan rộng</strong> phóng to đổ bóng trước khi làm mờ; lan rộng âm sẽ thu nhỏ nó,
            giúp đổ bóng mềm không lộ ra ở hai bên phần tử.
          </Item>
          <Item>
            <strong>Bóng trong (inset)</strong> vẽ đổ bóng bên trong đường viền, như thể phần tử bị ấn lõm vào.
          </Item>
          <Item>
            <strong>Thứ tự</strong> có ý nghĩa: đổ bóng đầu tiên trong danh sách được vẽ trên
            cùng. Đổ bóng 1 trong công cụ là đổ bóng đầu tiên trong CSS.
          </Item>
        </List>
        <P>
          Màu và độ mờ được gộp thành một giá trị <C>rgba()</C>, nên một đổ bóng đen ở độ mờ 10%
          trở thành <C>rgba(0, 0, 0, 0.1)</C>. Một đổ bóng mới từ Thêm đổ bóng bắt đầu với{" "}
          <C>0px 4px 8px 0px rgba(0, 0, 0, 0.15)</C>.
        </P>
      </Section>

      <Section title="Định dạng màu">
        <P>
          Ô màu nhận bốn dạng HEX của CSS, có hoặc không có dấu <C>#</C> ở đầu: <C>#rgb</C>,{" "}
          <C>#rgba</C>, <C>#rrggbb</C> và <C>#rrggbbaa</C>. Mã ngắn được mở rộng, nên <C>#f00</C>{" "}
          trên mẫu Viền cho ra <C>0px 0px 0px 3px rgba(255, 0, 0, 0.5)</C>, giống hệt{" "}
          <C>#ff0000</C>. Kênh alpha trong mã được nhân với thanh trượt Độ mờ: <C>#ff000080</C>{" "}
          (alpha khoảng 50%) ở độ mờ 50% cho ra <C>rgba(255, 0, 0, 0.251)</C>.
        </P>
        <P>
          Mọi giá trị khác, như tên màu <C>red</C> hay một giá trị <C>rgb()</C>, sẽ hiện lỗi bên
          dưới ô và để trống các ô Mã CSS và Tailwind cho đến khi màu được sửa, nên bạn không bao
          giờ sao chép phải một đổ bóng sai màu. Hãy chuyển các định dạng khác sang HEX bằng{" "}
          <ToolLink id="color-converter" locale="vi">
            trình chuyển đổi màu
          </ToolLink>
          . Ô Nền xem trước cũng nhận các dạng tương tự.
        </P>
      </Section>

      <Section title="Dùng giá trị Tailwind">
        <P>
          Tên class Tailwind không được chứa khoảng trắng, nên công cụ thay mỗi khoảng trắng bằng
          một dấu gạch dưới, và Tailwind sẽ đổi các dấu gạch dưới trở lại thành khoảng trắng khi
          tạo CSS. Đây là cú pháp{" "}
          <Ext href="https://tailwindcss.com/docs/adding-custom-styles#using-arbitrary-values">
            giá trị tùy ý
          </Ext>
          , nên class hoạt động mà không cần thêm đổ bóng vào theme Tailwind của bạn. Hãy dán
          class nguyên vẹn: đổi các dấu gạch dưới trở lại thành khoảng trắng sẽ tách nó thành
          nhiều class hỏng.
        </P>
      </Section>

      <Section title="Những lỗi thường gặp">
        <List>
          <Item>
            <strong>Đổ bóng trông bẩn.</strong> Độ mờ đục cao cùng độ làm mờ lớn sẽ thành một lớp
            mù xám. Hai lớp ở độ mờ thấp, như trong các mẫu có sẵn, thường trông sạch hơn một đổ
            bóng đậm.
          </Item>
          <Item>
            <strong>Đổ bóng bị cắt.</strong> Phần tử cha có <C>overflow: hidden</C> sẽ cắt phần đổ
            bóng nằm ngoài nó. Hãy thêm padding cho phần tử cha hoặc chuyển đổ bóng lên phần tử
            cha.
          </Item>
          <Item>
            <strong>Đổ bóng cho chữ.</strong> <C>box-shadow</C> bám theo hộp của phần tử, không
            theo các glyph. Chữ cần <C>text-shadow</C>.
          </Item>
        </List>
      </Section>

      <Section title="Công cụ liên quan">
        <P>
          Đổ bóng bám theo <C>border-radius</C>, nên hãy tạo hình các góc trước bằng{" "}
          <ToolLink id="border-radius-generator" locale="vi">
            trình tạo border-radius
          </ToolLink>
          . Kết hợp thẻ với một nền từ{" "}
          <ToolLink id="gradient-generator" locale="vi">
            trình tạo gradient
          </ToolLink>
          , chọn màu thương hiệu cho một vòng có màu bằng{" "}
          <ToolLink id="color-palette-generator" locale="vi">
            trình tạo bảng màu
          </ToolLink>
          , và chỉnh gọn stylesheet cuối cùng bằng{" "}
          <ToolLink id="css-formatter" locale="vi">
            trình định dạng CSS
          </ToolLink>
          .
        </P>
      </Section>

      <Section title="Riêng tư theo mặc định">
        <P>
          Chuỗi đổ bóng được tạo và xem trước trong trình duyệt của bạn. Công cụ không gửi yêu cầu
          mạng nào và không lưu gì cả; tải lại trang sẽ đưa đổ bóng mặc định trở lại.
        </P>
      </Section>
    </>
  ),
  faqs: [
    {
      question: "Làm thế nào để thêm nhiều hơn một box shadow?",
      answer:
        "Nhấn Thêm đổ bóng để thêm một lớp nữa, tối đa năm lớp. Công cụ ghi chúng thành một giá trị box-shadow phân tách bằng dấu phẩy, và đổ bóng đầu tiên trong danh sách được vẽ trên cùng.",
    },
    {
      question: "Spread có tác dụng gì trong box-shadow?",
      answer:
        "Spread phóng to đổ bóng về mọi phía trước khi làm mờ, còn spread âm sẽ thu nhỏ nó. Khi không có độ lệch và không làm mờ, riêng spread sẽ vẽ một vòng liền nét, như trong mẫu Viền.",
    },
    {
      question: "Làm thế nào để dùng đổ bóng trong Tailwind CSS?",
      answer:
        "Sao chép ô Giá trị tùy ý Tailwind, ví dụ shadow-[0px_0px_0px_3px_rgba(59,_130,_246,_0.5)] cho mẫu Viền. Các dấu gạch dưới đại diện cho khoảng trắng và Tailwind đổi chúng trở lại khi tạo CSS.",
    },
    {
      question: "Tôi có thể nhập những định dạng màu nào cho đổ bóng?",
      answer:
        "Bất kỳ dạng HEX nào của CSS: #rgb, #rgba, #rrggbb hoặc #rrggbbaa, có hoặc không có dấu #. Kênh alpha trong mã được nhân với thanh trượt Độ mờ. Tên màu và giá trị rgb() sẽ hiện lỗi và các ô CSS vẫn trống cho đến khi bạn nhập một mã HEX.",
    },
  ],
};
