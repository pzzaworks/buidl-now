import type { ToolGuide } from "@/guides/types";
import { C, Ext, Item, List, P, Pre, Section, Table, ToolLink } from "@/guides/blocks";

// Every border-radius and Tailwind value below is asserted in
// src/tools/__tests__/border-radius-generator-guide.test.tsx.

export const guide: ToolGuide = {
  heading: "Trình tạo CSS border-radius cho góc bo tròn",
  features: [
    "Một thanh trượt cho mỗi góc, hoặc liên kết cả bốn góc",
    "Đơn vị px, % và rem, tự quy đổi khi bạn chuyển",
    "12 mẫu có sẵn, từ góc vuông đến hình blob và hình chiếc lá",
    "Cách viết tắt border-radius ngắn nhất, từ một đến bốn giá trị",
    "Thuộc tính riêng cho từng góc và một class Tailwind",
    "Xem trước trực tiếp với màu và kích thước tùy chỉnh",
  ],
  body: (
    <>
      <Section title="Bo tròn các góc của một phần tử">
        <P>
          Chọn <strong>Đơn vị</strong> (px, % hoặc rem) rồi kéo các thanh trượt{" "}
          <strong>Trên trái</strong>, <strong>Trên phải</strong>, <strong>Dưới trái</strong> và{" "}
          <strong>Dưới phải</strong>. Khi <strong>Liên kết tất cả các góc</strong> được đánh dấu,
          di chuyển bất kỳ thanh trượt nào cũng đặt cả bốn góc về giá trị đó; bỏ đánh dấu để tạo
          hình từng góc riêng. Các thanh trượt đi tới 100 với px và %, theo số nguyên, và tới 10
          với rem theo bước 0,125rem, nên các giá trị như <C>0.375rem</C> và <C>0.5rem</C> đều có
          trên thanh trượt.
        </P>
        <P>
          Khung <strong>Xem trước</strong> hiển thị một hình vuông có <strong>Màu xem trước</strong>,
          rộng từ 50 đến 250px tùy theo <strong>Kích thước xem trước</strong>. Kết quả có ba dạng.
          Với giá trị khởi đầu 12px ở mọi góc:
        </P>
        <Pre label="Mã CSS / Thuộc tính từng góc / Class Tailwind">{`
border-radius: 12px;

border-top-left-radius: 12px;
border-top-right-radius: 12px;
border-bottom-left-radius: 12px;
border-bottom-right-radius: 12px;

rounded-[12px]
`}</Pre>
      </Section>

      <Section title="Cách viết tắt được tạo ra như thế nào">
        <P>
          <C>border-radius</C> nhận từ một đến bốn giá trị, được định nghĩa trong{" "}
          <Ext href="https://www.w3.org/TR/css-backgrounds-3/#border-radius">
            CSS Backgrounds and Borders Module Level 3
          </Ext>
          . Giá trị bị thiếu được sao chép từ góc đối diện, và công cụ luôn viết dạng ngắn nhất
          cho ra cùng một hình dạng:
        </P>
        <Table
          caption="Các dạng viết tắt của border-radius"
          head={["Số giá trị", "Góc", "Ví dụ từ công cụ"]}
          rows={[
            ["1", "Cả bốn góc", <C key="e">12px</C>],
            [
              "2",
              "Trên trái và dưới phải, sau đó trên phải và dưới trái",
              <C key="e">30px 70px</C>,
            ],
            [
              "3",
              "Trên trái, sau đó trên phải và dưới trái, sau đó dưới phải",
              <C key="e">20px 12px 4px</C>,
            ],
            [
              "4",
              "Trên trái, trên phải, dưới phải, dưới trái (theo chiều kim đồng hồ)",
              <C key="e">20px 12px 4px 0px</C>,
            ],
          ]}
        />
        <P>
          Hãy chú ý thứ tự. Dạng bốn giá trị chạy theo chiều kim đồng hồ từ góc trên trái, nhưng
          các thanh trượt trên màn hình được bố trí dạng lưới, với Dưới trái đứng trước Dưới phải.
          Hãy đọc tên góc, chứ không phải vị trí thanh trượt, khi bạn đối chiếu chúng với CSS.
        </P>
        <P>
          Khi các góc khác nhau, ô Tailwind liệt kê một class cho mỗi góc, ví dụ{" "}
          <C>rounded-tl-[20px] rounded-tr-[12px] rounded-br-[4px] rounded-bl-[0px]</C>.
        </P>
      </Section>

      <Section title="Mẫu có sẵn">
        <Table
          caption="Các mẫu có sẵn và CSS chúng tạo ra"
          head={["Mẫu", "border-radius"]}
          rows={[
            ["none, sm, md, lg, xl, 2xl", <C key="v">0px, 4px, 8px, 12px, 16px, 24px</C>],
            ["full", <C key="v">9999px</C>],
            ["pill", <C key="v">9999px</C>],
            ["blob-1", <C key="v">30% 70%</C>],
            ["blob-2", <C key="v">60% 40%</C>],
            ["ticket", <C key="v">8px 8px 0px 0px</C>],
            ["leaf", <C key="v">0% 50%</C>],
          ]}
        />
        <P>
          Mỗi mẫu đặt cả đơn vị riêng lẫn các giá trị của nó, bất kể đơn vị nào được chọn trước
          đó, nên ticket luôn cho ra <C>8px 8px 0px 0px</C>. Các hình blob và leaf dùng % để giữ
          nguyên tỷ lệ ở mọi kích thước phần tử; các mẫu khác dùng px. Full và pill cho ra cùng một
          CSS: full trùng với tên <C>rounded-full</C> của Tailwind, còn pill gọi theo hình dạng mà
          nó tạo ra trên một phần tử rộng.
        </P>
        <P>
          Các mẫu có bốn góc bằng nhau giữ nguyên <strong>Liên kết tất cả các góc</strong> như bạn
          đã đặt. Blob-1, blob-2, ticket và leaf có các góc không bằng nhau, nên chúng bỏ đánh dấu
          tùy chọn này: lần di chuyển thanh trượt tiếp theo khi đó chỉ thay đổi góc đó thay vì làm
          phẳng hình dạng về một giá trị. Sau ticket, di chuyển Trên trái tới 16 cho ra{" "}
          <C>16px 8px 0px 0px</C>.
        </P>
      </Section>

      <Section title="Hình viên thuốc, hình tròn và phần trăm">
        <P>
          Bán kính dạng phần trăm được đo theo kích thước của chính phần tử: theo chiều ngang là so
          với chiều rộng và theo chiều dọc là so với chiều cao. Trên hình vuông xem trước,{" "}
          <C>50%</C> tạo ra hình tròn, nhưng trên một nút bấm rộng nó tạo ra hình elip, không phải
          hình viên thuốc. Để có hình viên thuốc thực sự với hai cạnh thẳng và hai đầu tròn, mẫu
          pill dùng một độ dài rất lớn, <C>9999px</C>. Khi đường cong của các góc kề nhau sẽ chồng
          lên nhau, trình duyệt thu nhỏ mọi bán kính cho đến khi chúng vừa, như mô tả trong quy
          tắc{" "}
          <Ext href="https://www.w3.org/TR/css-backgrounds-3/#corner-overlap">corner overlap</Ext>{" "}
          của đặc tả, nên mỗi đầu trở thành một nửa hình tròn.
        </P>
      </Section>

      <Section title="Chuyển đổi đơn vị">
        <P>
          Đổi đơn vị sẽ quy đổi bán kính để góc giữ nguyên kích thước. px và rem được quy đổi theo
          cỡ chữ gốc mặc định 16px: giá trị khởi đầu <C>12px</C> trở thành <C>0.75rem</C> và quy
          đổi ngược lại cũng vậy. Một giá trị phần trăm phụ thuộc vào kích thước phần tử, điều mà
          công cụ không thể biết, nên % được quy đổi theo hình vuông xem trước: <C>12px</C> là{" "}
          <C>8%</C> của khung xem trước mặc định 150px, và là <C>6%</C> khi{" "}
          <strong>Kích thước xem trước</strong> là 200px. Hãy đặt Kích thước xem trước bằng kích
          thước phần tử của bạn trước khi chuyển sang hoặc từ % nếu bạn muốn khớp chính xác.
        </P>
        <P>
          Phần trăm bị giới hạn ở mức tối đa 100% của thanh trượt, nên <C>9999px</C> của mẫu pill
          trở thành <C>100%</C>, vẽ ra hình tròn hoặc elip thay vì hình viên thuốc. Hãy giữ hình
          viên thuốc ở px hoặc rem.
        </P>
      </Section>

      <Section title="Lỗi thường gặp">
        <List>
          <Item>
            <strong>rem và cỡ chữ gốc tùy chỉnh.</strong> Việc quy đổi giữa px và rem giả định cỡ
            chữ gốc là 16px. Nếu trang của bạn đặt <C>font-size</C> khác trên <C>html</C>, bán
            kính rem sẽ lớn hơn hoặc nhỏ hơn giá trị px mà nó được quy đổi từ đó.
          </Item>
          <Item>
            <strong>Góc hình elip.</strong> Cú pháp dấu gạch chéo, chẳng hạn <C>50% / 30%</C>, đặt
            bán kính ngang và dọc khác nhau. Đó là CSS hợp lệ nhưng công cụ này không tạo ra nó.
          </Item>
          <Item>
            <strong>Nội dung tràn ra ngoài.</strong> Góc bo tròn không cắt các phần tử con như hình
            ảnh. Hãy thêm <C>overflow: hidden</C> vào phần tử được bo tròn, hoặc bo tròn cả phần
            tử con.
          </Item>
        </List>
      </Section>

      <Section title="Công cụ liên quan">
        <P>
          Một <C>box-shadow</C> đi theo các góc bo tròn, nên tiếp theo hãy thêm chiều sâu bằng{" "}
          <ToolLink id="box-shadow-generator" locale="vi">
            trình tạo box-shadow
          </ToolLink>
          . Tô màu cho hình bằng{" "}
          <ToolLink id="gradient-generator" locale="vi">
            trình tạo gradient
          </ToolLink>
          , hoặc tạo một biểu tượng trang web bo tròn bằng{" "}
          <ToolLink id="favicon-generator" locale="vi">
            trình tạo favicon
          </ToolLink>
          , công cụ có thanh trượt bán kính góc riêng.
        </P>
      </Section>

      <Section title="Riêng tư theo mặc định">
        <P>
          CSS được tạo và xem trước trong trình duyệt của bạn. Công cụ không gửi yêu cầu mạng nào
          và không lưu trữ gì; tải lại trang sẽ đặt nó về 12px.
        </P>
      </Section>
    </>
  ),
  faqs: [
    {
      question: "Làm thế nào để chỉ bo tròn một số góc?",
      answer:
        "Bỏ đánh dấu Liên kết tất cả các góc và di chuyển thanh trượt của từng góc bạn muốn bo tròn. Ô Mã CSS khi đó hiển thị cách viết tắt border-radius ngắn nhất, ví dụ 8px 8px 0px 0px để chỉ bo tròn hai góc trên.",
    },
    {
      question: "Bốn giá trị của border-radius theo thứ tự nào?",
      answer:
        "Theo chiều kim đồng hồ từ góc trên trái: trên trái, trên phải, dưới phải, dưới trái. Với hai giá trị, giá trị đầu là trên trái và dưới phải, còn giá trị thứ hai là trên phải và dưới trái.",
    },
    {
      question: "Làm thế nào để tạo nút hình viên thuốc bằng border-radius?",
      answer:
        "Dùng một độ dài rất lớn như 9999px, chính là giá trị mà mẫu pill cho ra. Trình duyệt thu nhỏ các bán kính sẽ chồng lên nhau, nên hai đầu trở thành nửa hình tròn. 50% cho ra hình elip trên một phần tử rộng, không phải hình viên thuốc.",
    },
    {
      question: "Tôi có thể sao chép border radius dưới dạng class Tailwind không?",
      answer:
        "Có. Ô Class Tailwind hiển thị một class giá trị tùy ý như rounded-[12px] khi mọi góc bằng nhau, hoặc mỗi góc một class rounded-tl, rounded-tr, rounded-br và rounded-bl khi chúng khác nhau.",
    },
  ],
};
