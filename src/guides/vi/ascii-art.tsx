import type { ToolGuide } from "@/guides/types";
import { C, Ext, Item, List, P, Pre, Section, Table, ToolLink } from "@/guides/blocks";
import { asciiArtExamples } from "@/guides/en/ascii-art";

// A code block trims its content, which would shift the first row of the art. Shown as a
// code comment instead, the way banners usually end up in source files.
const asComment = (art: string, marker: string) =>
  art
    .split("\n")
    .map((line) => `${marker} ${line}`.trimEnd())
    .filter((line) => line !== marker)
    .join("\n");

export const guide: ToolGuide = {
  heading: "Trình tạo văn bản ASCII art",
  features: [
    "Biến văn bản thành banner ASCII art ngay khi bạn gõ",
    "10 phông chữ FIGlet: Standard, Banner, Doom, Big, Slant, Small, Script, Mini, Block và Lean",
    "Kết quả là văn bản thuần để sao chép vào mã, README và terminal",
    "Khung xem trước nền tối",
    "Chạy trong trình duyệt của bạn",
  ],
  body: (
    <>
      <Section title="Tạo ASCII art từ văn bản">
        <P>
          Gõ một từ hoặc một dòng ngắn vào <strong>Nhập văn bản</strong> và chọn một phông chữ
          trong <strong>Kiểu phông chữ</strong>. Hình xuất hiện ngay khi bạn gõ trong{" "}
          <strong>Kết quả ASCII art</strong>, vốn có nút sao chép, và một lần nữa trong khung{" "}
          <strong>Xem trước</strong> với chữ sáng trên nền tối, gần giống cách nó hiển thị trong
          terminal. <strong>Đặt lại</strong> xóa văn bản và chuyển về phông Standard.
        </P>
        <P>
          Kết quả là văn bản thuần gồm các ký tự bàn phím thông thường như <C>_</C>, <C>|</C>,{" "}
          <C>/</C> và <C>#</C>, nên có thể dán ở bất cứ đâu hiển thị phông chữ đơn cách
          (monospace). Đây là <C>Hi</C> ở phông Standard, được dán vào một chú thích JavaScript:
        </P>
        <Pre label="Standard">{asComment(asciiArtExamples.standard, "//")}</Pre>
        <P>Cùng từ đó ở phông Small và Mini, dưới dạng chú thích shell:</P>
        <Pre label="Small">{asComment(asciiArtExamples.small, "#")}</Pre>
        <Pre label="Mini">{asComment(asciiArtExamples.mini, "#")}</Pre>
      </Section>

      <Section title="Các phông chữ">
        <P>
          Hình được vẽ bởi <Ext href="https://github.com/patorjk/figlet.js">figlet.js</Ext>, bản
          chuyển sang JavaScript của <Ext href="http://www.figlet.org/">FIGlet</Ext>, chương trình
          đã tạo banner chữ từ năm 1991. Mỗi phông là một tệp phông FIGlet định nghĩa từng ký tự
          thành một khối nhỏ gồm nhiều hàng, cùng các quy tắc cho phép những chữ cái cạnh nhau
          chồng lên nhau ra sao. Công cụ dùng khoảng cách mặc định của chính từng phông.
        </P>
        <Table
          caption="Mười phông chữ và chiều cao kết quả của chúng"
          head={["Phông", "Kiểu dáng", "Số dòng cho Hi"]}
          rows={[
            ["Standard", "Kiểu FIGlet cổ điển, vẽ bằng | và _", "6"],
            ["Small", "Phiên bản gọn của Standard", "5"],
            ["Mini", "Hai hàng nét, phông nhỏ nhất ở đây", "4"],
            ["Big", "Phiên bản cao hơn của Standard", "8"],
            ["Doom", "Chữ cao như Big, với các góc vát", "8"],
            ["Slant", "Chữ nghiêng sang phải, vẽ bằng / và _", "6"],
            ["Banner", "Chữ vẽ bằng ký tự #", "8"],
            ["Block", "Chữ vẽ bằng các nét _|", "8"],
            ["Lean", "Chữ nghiêng vẽ bằng các nét _/", "8"],
            ["Script", "Chữ mảnh, kiểu viết tay", "7"],
          ]}
        />
        <P>
          Số dòng bao gồm cả các hàng đệm trống mà một số phông thêm vào phía trên hoặc phía dưới
          chữ. Mọi phông đều rộng hơn văn bản thường, nên hãy kiểm tra độ rộng của văn bản dài trước
          khi dán vào một terminal ngắt dòng ở 80 cột.
        </P>
      </Section>

      <Section title="Những ký tự không hiển thị">
        <P>
          Phông FIGlet bao gồm các ký tự ASCII in được, và một số phông thêm vài chữ cái có dấu.
          Các ký tự mà phông không định nghĩa sẽ bị bỏ qua mà không báo lỗi:
        </P>
        <List>
          <Item>
            Emoji biến mất: trong <C>Hello 😀 World</C> chỉ có hai từ và các dấu cách quanh emoji
            được vẽ.
          </Item>
          <Item>
            Các ký hiệu ngoài ASCII, như <C>€</C> ở phông Standard, không cho ra kết quả nào khi
            chúng là đầu vào duy nhất.
          </Item>
          <Item>Các hệ chữ không phải Latinh như Kirin, Hy Lạp hay chữ Hán không được vẽ.</Item>
        </List>
        <P>
          Mỗi dòng của hình cũng cần phông chữ đơn cách để thẳng hàng. Ở phông chữ tỷ lệ, như trong
          hầu hết ứng dụng chat và trình soạn thảo văn bản, các chữ cái sẽ vỡ ra. Hãy bọc hình trong
          một khối mã (ba dấu backtick trong Markdown) khi bạn dán nó vào README, issue hoặc đoạn
          chat.
        </P>
      </Section>

      <Section title="Banner ASCII được dùng ở đâu">
        <List>
          <Item>
            <strong>Công cụ CLI và máy chủ</strong> in một banner khi khởi động, kèm tên và phiên
            bản.
          </Item>
          <Item>
            <strong>Tệp mã nguồn</strong> dùng chúng làm tiêu đề phần trong các tệp cấu hình dài
            hoặc làm chữ ký ở đầu một hợp đồng hay script.
          </Item>
          <Item>
            <strong>README</strong> dùng chúng làm logo dạng chữ hoạt động mà không cần hình ảnh.
          </Item>
          <Item>
            <strong>Log</strong> dùng chúng để đánh dấu điểm bắt đầu của một lần deploy hoặc một
            lần chạy test, để dễ tìm khi cuộn.
          </Item>
        </List>
        <P>
          Việc kết xuất diễn ra trong trình duyệt của bạn với các phông chữ được đóng gói sẵn trong
          trang; văn bản không được gửi đi đâu cả.
        </P>
      </Section>

      <Section title="Công cụ liên quan">
        <List>
          <Item>
            <ToolLink id="ascii-table" locale="vi">
              Bảng ASCII
            </ToolLink>{" "}
            để tra cứu mã ký tự.
          </Item>
          <Item>
            <ToolLink id="readme-generator" locale="vi">
              Trình tạo README
            </ToolLink>{" "}
            để dựng phần còn lại của README quanh banner của bạn.
          </Item>
          <Item>
            <ToolLink id="morse-code" locale="vi">
              Trình dịch mã Morse
            </ToolLink>{" "}
            và{" "}
            <ToolLink id="binary-text" locale="vi">
              trình chuyển đổi văn bản nhị phân
            </ToolLink>{" "}
            cho những cách viết văn bản khác.
          </Item>
        </List>
      </Section>
    </>
  ),
  faqs: [
    {
      question: "Làm sao tạo ASCII art từ văn bản?",
      answer:
        "Gõ văn bản của bạn, chọn một trong 10 phông chữ và sao chép kết quả từ Kết quả ASCII art. Hình cập nhật ngay khi bạn gõ.",
    },
    {
      question: "FIGlet là gì?",
      answer:
        "FIGlet là một chương trình từ năm 1991 vẽ các chữ cái lớn từ những ký tự thông thường bằng các tệp phông chữ. Công cụ này dùng figlet.js, một bản chuyển sang JavaScript, với 10 phông FIGlet được đóng gói sẵn.",
    },
    {
      question: "Vì sao một số ký tự không hiển thị?",
      answer:
        "Phông FIGlet chỉ định nghĩa ASCII in được và vài chữ cái bổ sung. Emoji, hầu hết ký hiệu ngoài ASCII và các hệ chữ không phải Latinh bị bỏ qua mà không báo lỗi.",
    },
    {
      question: "Vì sao ASCII art của tôi trông bị vỡ sau khi dán?",
      answer:
        "ASCII art cần phông chữ đơn cách. Hãy dán nó vào một khối mã hoặc terminal; ở phông chữ tỷ lệ, các cột sẽ không còn thẳng hàng.",
    },
  ],
};
