import type { ToolGuide } from "@/guides/types";
import { C, Ext, Item, List, P, Pre, Section, SubSection, Table, ToolLink } from "@/guides/blocks";

// Every result shown below is asserted against compareLists in
// src/tools/__tests__/list-comparer.test.tsx.

export const guide: ToolGuide = {
  heading: "So sánh danh sách: tìm điểm khác nhau giữa hai danh sách",
  features: [
    "Các mục chỉ có trong danh sách 1, chỉ có trong danh sách 2 và có trong cả hai",
    "Mỗi dòng một mục, khoảng trắng ở hai đầu được cắt bỏ và dòng trống được bỏ qua",
    "Mục trùng lặp chỉ được liệt kê một lần trong mỗi kết quả",
    "Số lượng mục cho từng kết quả",
    "Sao chép từng kết quả chỉ với một cú nhấp",
    "Chạy ngay trong trình duyệt của bạn",
  ],
  body: (
    <>
      <Section title="So sánh hai danh sách">
        <P>
          Dán một danh sách vào <strong>Danh sách 1</strong> và danh sách kia vào{" "}
          <strong>Danh sách 2</strong>, mỗi dòng một mục, rồi nhấn <strong>So sánh danh sách</strong>.
          Bạn nhận được ba kết quả, mỗi kết quả kèm số lượng mục và nút sao chép:{" "}
          <strong>Chỉ trong Danh sách 1</strong>, <strong>Chỉ trong Danh sách 2</strong> và{" "}
          <strong>Trong cả hai danh sách</strong>.
        </P>
        <P>Các quy tắc đơn giản và chính xác:</P>
        <List>
          <Item>
            Mỗi dòng là một mục. Dấu cách và tab ở đầu và cuối dòng được cắt bỏ.
          </Item>
          <Item>Dòng trống được bỏ qua.</Item>
          <Item>
            So khớp là chính xác và phân biệt chữ hoa chữ thường: <C>Bob@example.com</C> và{" "}
            <C>bob@example.com</C> là hai mục khác nhau.
          </Item>
          <Item>
            Các mục trùng lặp được loại khỏi kết quả. Mỗi kết quả liệt kê một mục một lần, theo thứ tự
            nó xuất hiện lần đầu trong danh sách của nó (Trong cả hai danh sách theo thứ tự của danh
            sách 1).
          </Item>
        </List>
        <P>
          Việc so sánh chạy trong trình duyệt của bạn; công cụ không gửi đi hay lưu trữ danh sách của
          bạn.
        </P>
      </Section>

      <Section title="Cách so sánh hai danh sách trong 3 bước">
        <List ordered>
          <Item>Dán danh sách thứ nhất vào Danh sách 1, mỗi dòng một mục.</Item>
          <Item>Dán danh sách thứ hai vào Danh sách 2.</Item>
          <Item>
            Nhấn <strong>So sánh danh sách</strong>, rồi sao chép kết quả bạn cần bằng biểu tượng sao
            chép cạnh tiêu đề của nó. <strong>Đặt lại</strong> xóa cả hai danh sách.
          </Item>
        </List>
      </Section>

      <Section title="Chỉ trong danh sách 1, chỉ trong danh sách 2, trong cả hai">
        <P>
          Ba kết quả là các phép toán tập hợp cơ bản. Nếu A là danh sách 1 và B là danh sách 2,{" "}
          <strong>Chỉ trong Danh sách 1</strong> là hiệu A trừ B,{" "}
          <strong>Chỉ trong Danh sách 2</strong> là B trừ A, và{" "}
          <strong>Trong cả hai danh sách</strong> là giao của A và B. Hai kết quả “chỉ trong” gộp lại
          tạo thành hiệu đối xứng: mọi mục có mặt trong đúng một trong hai danh sách.
        </P>
        <Pre label="Ví dụ">{`
List 1: apple, banana, orange   (one per line)
List 2: banana, grape, orange

Only in List 1 (1): apple
Only in List 2 (1): grape
In Both Lists (2):  banana, orange
`}</Pre>
        <P>
          Trong biểu đồ Venn, <C>apple</C> chỉ nằm trong vòng tròn bên trái, <C>grape</C> chỉ nằm
          trong vòng tròn bên phải, còn <C>banana</C> và <C>orange</C> nằm ở phần giao nhau.
        </P>
      </Section>

      <Section title="Các cách dùng phổ biến">
        <P>
          Những việc điển hình: tìm những người đăng ký bản tin bị thiếu trong một bản xuất từ CRM,
          những SKU có trong báo cáo kho nhưng không có trong cửa hàng, hoặc những tên người dùng đã
          tham gia hay rời nhóm giữa hai lần xuất dữ liệu. Đây là một danh sách email với những lộn
          xộn thường gặp: một dấu cách thừa, một mục lặp lại và chữ hoa chữ thường khác nhau:
        </P>
        <Pre label="Danh sách email">{`
List 1:
alice@example.com
Bob@example.com
  alice@example.com
carol@example.com

List 2:
bob@example.com
carol@example.com
dave@example.com

Only in List 1 (2): alice@example.com, Bob@example.com
Only in List 2 (2): bob@example.com, dave@example.com
In Both Lists (1):  carol@example.com
`}</Pre>
        <P>
          Bản trùng lặp thụt lề của <C>alice@example.com</C> được cắt khoảng trắng và chỉ liệt kê một
          lần, nhưng <C>Bob@example.com</C> và <C>bob@example.com</C> không khớp vì khác chữ hoa chữ
          thường. Xem các mẹo bên dưới để biết cách khắc phục.
        </P>
        <SubSection title="So sánh các cột Excel hoặc Google Sheets">
          <P>
            Chọn một cột trong bảng tính, sao chép và dán nó vào Danh sách 1; làm tương tự với cột
            còn lại cho Danh sách 2. Mỗi ô sẽ nằm trên một dòng riêng, và ký tự xuống dòng kiểu
            Windows cũng được xử lý vì mọi dòng đều được cắt khoảng trắng. Hãy sao chép từng cột một:
            nếu bạn sao chép nhiều cột, mỗi hàng được dán thành một dòng với tab giữa các ô, và cả
            hàng trở thành một mục duy nhất.
          </P>
        </SubSection>
        <SubSection title="So sánh danh sách địa chỉ ví">
          <P>
            So sánh một allowlist với danh sách người nắm giữ token hoặc người nhận airdrop cũng hoạt
            động theo cách tương tự, chỉ có một điểm cần lưu ý. Địa chỉ Ethereum thường được viết ở
            định dạng chữ hoa chữ thường xen kẽ của{" "}
            <Ext href="https://eips.ethereum.org/EIPS/eip-55">checksum EIP-55</Ext>, trong khi nhiều
            bản xuất dùng chữ thường. <C>0x5aAeb6053F3E94C9b9A09f33669435E7Ef1BeAed</C> và dạng chữ
            thường của nó là cùng một địa chỉ nhưng khác văn bản, nên chúng không khớp. Hãy chuyển cả
            hai danh sách sang chữ thường bằng{" "}
            <ToolLink id="case-converter" locale="vi">
              trình chuyển đổi kiểu chữ
            </ToolLink>{" "}
            trước. Để kiểm tra hoặc tạo dạng có checksum của một địa chỉ, hãy dùng{" "}
            <ToolLink id="address-checksum" locale="vi">
              công cụ checksum địa chỉ
            </ToolLink>
            .
          </P>
        </SubSection>
      </Section>

      <Section title="Mẹo để có kết quả gọn gàng">
        <Table
          caption="Các vấn đề thường gặp và cách khắc phục"
          head={["Vấn đề", "Cách khắc phục"]}
          rows={[
            [
              "Cùng một mục nhưng khác chữ hoa chữ thường",
              <>
                <ToolLink id="case-converter" locale="vi">
                  Chuẩn hóa kiểu chữ
                </ToolLink>{" "}
                của cả hai danh sách trước
              </>,
            ],
            [
              "Danh sách phân tách bằng dấu phẩy trên một dòng",
              "Thay mỗi dấu phẩy bằng một ký tự xuống dòng trong trình soạn thảo trước; cả một dòng được tính là một mục",
            ],
            [
              "Cần kết quả theo thứ tự bảng chữ cái",
              <>
                Dán kết quả vào{" "}
                <ToolLink id="line-sorter" locale="vi">
                  trình sắp xếp dòng
                </ToolLink>
              </>,
            ],
            [
              "Mục trùng lặp bên trong một danh sách",
              <>
                Kết quả đã được loại trùng sẵn; để làm sạch một danh sách đơn lẻ, hãy dùng{" "}
                <ToolLink id="remove-duplicates" locale="vi">
                  công cụ xóa mục trùng lặp
                </ToolLink>
              </>,
            ],
          ]}
        />
        <P>
          Chỉ dấu cách ở hai đầu dòng được cắt bỏ. Dấu cách bên trong một mục vẫn được tính, nên{" "}
          <C>New  York</C> có hai dấu cách sẽ không khớp với <C>New York</C>.
        </P>
      </Section>

      <Section title="So sánh danh sách và so sánh văn bản">
        <P>
          So sánh danh sách bỏ qua thứ tự và vị trí: nó chỉ hỏi một mục có tồn tại trong danh sách
          kia hay không. Đó là điều bạn cần với các tập hợp như email, ID hay địa chỉ. Khi thứ tự quan
          trọng, ví dụ hai phiên bản của một tài liệu, một hợp đồng hay một tệp cấu hình, hãy dùng{" "}
          <ToolLink id="text-comparer" locale="vi">
            công cụ so sánh văn bản có tính đến thứ tự
          </ToolLink>
          , công cụ này tô sáng ngay tại chỗ các từ hoặc ký tự được thêm vào và bị xóa đi.
        </P>
      </Section>
    </>
  ),
  faqs: [
    {
      question: "Làm thế nào để so sánh hai danh sách và tìm điểm khác nhau?",
      answer:
        "Dán mỗi danh sách vào ô của nó, mỗi dòng một mục, rồi nhấn So sánh danh sách. Chỉ trong Danh sách 1 và Chỉ trong Danh sách 2 hiển thị các mục không có trong danh sách kia, mỗi kết quả kèm số lượng và nút sao chép.",
    },
    {
      question: "Làm thế nào để tìm các mục có trong cả hai danh sách?",
      answer:
        "Sau khi bạn nhấn So sánh danh sách, kết quả Trong cả hai danh sách hiển thị mọi mục xuất hiện ở cả hai danh sách, mỗi mục một lần, theo thứ tự của danh sách 1. Đây là phần giao của hai danh sách.",
    },
    {
      question: "Việc so sánh có phân biệt chữ hoa chữ thường không?",
      answer:
        "Có. Các mục phải khớp chính xác, nên Apple và apple là khác nhau. Nếu chữ hoa chữ thường không quan trọng, hãy chuyển cả hai danh sách về cùng một kiểu chữ bằng trình chuyển đổi kiểu chữ trước.",
    },
    {
      question: "Tôi có thể so sánh các danh sách phân tách bằng dấu phẩy không?",
      answer:
        "Không trực tiếp: mỗi dòng là một mục, nên một dòng phân tách bằng dấu phẩy được coi là một mục duy nhất. Hãy thay các dấu phẩy bằng ký tự xuống dòng trước, ví dụ bằng chức năng tìm và thay thế trong trình soạn thảo.",
    },
    {
      question: "Làm thế nào để so sánh hai cột Excel trực tuyến?",
      answer:
        "Sao chép một cột từ Excel hoặc Google Sheets và dán vào Danh sách 1, rồi dán cột còn lại vào Danh sách 2 và nhấn So sánh danh sách. Mỗi ô trở thành một dòng; hãy sao chép từng cột một, vì một hàng nhiều cột được coi là một mục duy nhất.",
    },
    {
      question: "Các mục trùng lặp có bị loại bỏ không?",
      answer:
        "Có, trong kết quả. Nếu một mục xuất hiện nhiều lần trong một danh sách, nó chỉ được liệt kê một lần trong kết quả mà nó thuộc về. Đầu vào của bạn không bị thay đổi.",
    },
  ],
};
