import type { ToolGuide } from "@/guides/types";
import { C, Ext, Item, List, P, PageLink, Pre, Section, SubSection, Table, ToolLink } from "@/guides/blocks";

// The accepted inputs, error messages, search URL, selectors and decoded values
// below are asserted in src/tools/__tests__/method-id-finder-guide.test.tsx against
// the real MethodIdFinderTool, FunctionSelectorTool and AbiEncoderTool components.

export const guide: ToolGuide = {
  heading: "Tra cứu Method ID: từ selector 4 byte đến chữ ký hàm",
  features: [
    "Tra cứu method ID 4 byte trên 4byte.directory trong một tab mới",
    "Chấp nhận ID có hoặc không có tiền tố 0x hay 0X, viết hoa hay viết thường đều được",
    "Kiểm tra ID có đúng 8 ký tự hex trước khi tìm kiếm",
    "Tìm kiếm mẫu chỉ với một cú nhấp cho transfer, approve và transferFrom của ERC-20",
  ],
  body: (
    <>
      <Section title="Tra cứu một method ID 4 byte">
        <P>
          Dán method ID vào trường <strong>Method ID (4 byte)</strong> rồi nhấn{" "}
          <strong>Tìm trên 4byte.directory</strong>. Một tab trình duyệt mới sẽ mở trang tìm kiếm
          của <Ext href="https://www.4byte.directory/">4byte.directory</Ext> cho ID đó, liệt kê các
          chữ ký hàm mà mọi người đã đăng ký cho nó. Công cụ không tự lấy hay hiển thị kết quả; kết
          quả nằm trên trang vừa mở.
        </P>
        <P>
          ID có thể viết có hoặc không có tiền tố <C>0x</C> hay <C>0X</C>, chữ hoa hay chữ thường,
          và khoảng trắng xung quanh sẽ được cắt bỏ. Công cụ luôn tìm theo dạng chữ thường, nên{" "}
          <C>0xa9059cbb</C>, <C>a9059cbb</C> và <C>0XA9059CBB</C> đều mở{" "}
          <C>https://www.4byte.directory/signatures/?bytes4_signature=0xa9059cbb</C>. Các nút dưới{" "}
          <strong>Ví dụ phổ biến</strong> điền vào trường ID của <C>transfer</C>, <C>approve</C>{" "}
          hoặc <C>transferFrom</C> của ERC-20 và chạy ngay cùng một lượt tìm kiếm.{" "}
          <strong>Đặt lại</strong> xóa trường nhập và mọi lỗi.
        </P>
        <SubSection title="Lỗi đầu vào">
          <Table
            caption="Các đầu vào bị công cụ từ chối"
            head={["Đầu vào", "Thông báo"]}
            rows={[
              ["Trường trống", "Vui lòng nhập method ID"],
              [<C key="i">0xa9059cb</C>, "Định dạng method ID không hợp lệ. Phải là 4 byte (8 ký tự hex)"],
              ["Toàn bộ calldata (hơn 8 ký tự hex)", "Định dạng method ID không hợp lệ. Phải là 4 byte (8 ký tự hex)"],
              [<C key="i">0x0xa9059cbb</C>, "Cùng thông báo: chỉ một tiền tố được bỏ đi"],
              [<C key="i">transfer(address,uint256)</C>, "Cùng thông báo: hãy dùng công cụ function selector cho chiều này"],
            ]}
          />
          <P>
            Nếu bạn đã sao chép toàn bộ input data của một giao dịch, chỉ giữ lại 10 ký tự đầu
            tiên (<C>0x</C> cộng 8 chữ số hex).
          </P>
        </SubSection>
      </Section>

      <Section title="Thứ gì được gửi đi, và gửi cho ai">
        <P>
          Không có gì rời khỏi trang khi bạn đang gõ. Khi bạn nhấn Tìm hoặc một ví dụ, trình duyệt
          mở 4byte.directory với method ID nằm trong địa chỉ, nên trang đó nhận được ID và thấy lượt
          truy cập của bạn như mọi lần tải trang khác. Không có gì khác từ trang được gửi kèm.
        </P>
      </Section>

      <Section title="Method ID đến từ đâu">
        <P>
          Method ID, hay function selector, là 4 byte đầu tiên trong calldata của một lời gọi hợp
          đồng. Nó là phần đầu của hash Keccak-256 của chữ ký chuẩn tắc của hàm, như được định
          nghĩa trong{" "}
          <Ext href="https://docs.soliditylang.org/en/latest/abi-spec.html#function-selector">
            đặc tả Solidity ABI
          </Ext>
          . Hash không thể đảo ngược, nên tìm chữ ký cho một ID nghĩa là tra cứu nó trong một bộ
          sưu tập các chữ ký mà ai đó đã hash sẵn. Đây là những ID bạn sẽ gặp nhiều nhất:
        </P>
        <Table
          caption="Các method ID ERC-20 thường gặp"
          head={["Method ID", "Chữ ký"]}
          rows={[
            [<C key="i">0xa9059cbb</C>, <C key="s">transfer(address,uint256)</C>],
            [<C key="i">0x095ea7b3</C>, <C key="s">approve(address,uint256)</C>],
            [<C key="i">0x23b872dd</C>, <C key="s">transferFrom(address,address,uint256)</C>],
            [<C key="i">0x70a08231</C>, <C key="s">balanceOf(address)</C>],
          ]}
        />
        <P>
          Block explorer hiển thị input data của một giao dịch; nếu thay vào đó bạn có giao dịch
          thô đã ký,{" "}
          <ToolLink id="transaction-decoder" locale="vi">
            trình giải mã giao dịch
          </ToolLink>{" "}
          sẽ trích xuất trường data của nó.
        </P>
      </Section>

      <Section title="Đọc kết quả: xung đột và mục giả mạo">
        <P>
          4byte.directory là một cơ sở dữ liệu công khai do người dùng đóng góp, và 4 byte chỉ cho
          phép khoảng 4,3 tỷ giá trị. Vì vậy một ID có thể có nhiều chữ ký:{" "}
          <C>burn(uint256)</C> và <C>collate_propagate_storage(bytes16)</C> đều hash ra{" "}
          <C>0x42966c68</C>. Chữ ký cũng có thể được cố ý tạo ra để khớp với một ID đã biết và
          khiến một lời gọi trông vô hại. Hãy coi kết quả là một ứng viên, rồi kiểm tra nó:
        </P>
        <List ordered>
          <Item>
            Tính lại ID từ ứng viên bằng{" "}
            <ToolLink id="function-selector" locale="vi">
              công cụ tính function selector
            </ToolLink>
            .
          </Item>
          <Item>
            Giải mã các đối số với các kiểu tham số của ứng viên (phần tiếp theo). Một ứng viên sai
            thường không giải mã được hoặc cho ra những giá trị vô nghĩa, như một địa chỉ có các
            byte 0 ở đầu.
          </Item>
          <Item>
            Khi hợp đồng đã được xác minh trên block explorer, mã nguồn hoặc ABI của nó mới là
            nguồn có thẩm quyền, không phải cơ sở dữ liệu.
          </Item>
        </List>
        <P>
          Không có kết quả không có nghĩa là lời gọi không hợp lệ, chỉ là chưa ai gửi chữ ký đó.
          Hãy kiểm tra cả loại hash bạn đang có: dữ liệu revert bắt đầu bằng một error selector 4
          byte (hãy thử{" "}
          <ToolLink id="revert-reason-decoder" locale="vi">
            trình giải mã lý do revert
          </ToolLink>
          ), còn một log topic 32 byte là hash của event (xem{" "}
          <ToolLink id="event-topic" locale="vi">
            trình tính event topic
          </ToolLink>
          ).
        </P>
      </Section>

      <Section title="Giải mã các đối số khi bạn đã biết chữ ký">
        <P>
          Calldata là method ID theo sau là các đối số được mã hóa ABI. Lấy ví dụ lời gọi{" "}
          <C>transfer</C> này:
        </P>
        <Pre label="Calldata">{`
0xa9059cbb
000000000000000000000000d8da6bf26964af9d7eed9e03e53415d37aa96045
0000000000000000000000000000000000000000000000000de0b6b3a7640000
`}</Pre>
        <P>
          Bỏ 4 byte đầu, đặt <C>0x</C> trước phần còn lại, rồi giải mã nó trong{" "}
          <ToolLink id="abi-encoder" locale="vi">
            bộ giải mã ABI
          </ToolLink>{" "}
          với các kiểu <C>address,uint256</C>:
        </P>
        <Pre label="Giá trị đã giải mã">{`
[
  "0xd8dA6BF26964aF9D7eEd9e03E53415D37aA96045",
  "1000000000000000000"
]
`}</Pre>
        <P>
          Nếu bạn để nguyên method ID, bộ giải mã đọc mọi word lệch 4 byte và trả về kết quả vô
          nghĩa mà không báo lỗi, ở đây là địa chỉ{" "}
          <C>0x00000000d8DA6bF26964af9D7eED9e03e53415d3</C> và một số có 77 chữ số.
        </P>
        <P>
          Trong code, <C>decodeFunctionData</C> của viem khớp ID và giải mã các đối số trong một
          bước khi bạn có ABI:
        </P>
        <Pre label="TypeScript (viem)">{`
import { decodeFunctionData, parseAbi } from "viem";

const { functionName, args } = decodeFunctionData({
  abi: parseAbi(["function transfer(address to, uint256 amount)"]),
  data: calldata,
});
// "transfer", ["0xd8dA6BF26964aF9D7eEd9e03E53415D37aA96045", 1000000000000000000n]
`}</Pre>
        <P>
          Thêm nhiều công cụ đọc giao dịch khác trong{" "}
          <PageLink href="/?category=web3" locale="vi">
            công cụ lập trình Web3
          </PageLink>
          .
        </P>
      </Section>
    </>
  ),
  faqs: [
    {
      question: "Làm thế nào để tìm hàm đứng sau một method ID 4 byte?",
      answer:
        "Dán ID, ví dụ 0xa9059cbb, vào công cụ và nhấn Tìm trên 4byte.directory. Một tab mới mở các kết quả khớp của cơ sở dữ liệu cho ID đó, ở đây là transfer(address,uint256). Hãy xác nhận kết quả với mã nguồn đã xác minh của hợp đồng nếu có.",
    },
    {
      question: "Tại sao một method ID lại có nhiều chữ ký?",
      answer:
        "Method ID chỉ là 4 byte của một hash Keccak-256, nên các chữ ký khác nhau có thể xung đột, và cơ sở dữ liệu chấp nhận mọi chữ ký hash ra ID đó, kể cả những chữ ký được tạo ra để bắt chước các hàm đã biết. burn(uint256) và collate_propagate_storage(bytes16) đều cho ra 0x42966c68.",
    },
    {
      question: "Công cụ này có gửi dữ liệu của tôi đi đâu không?",
      answer:
        "Chỉ khi bạn nhấn Tìm hoặc một ví dụ: trình duyệt mở 4byte.directory với method ID trong URL, nên trang đó nhận được ID. Việc kiểm tra hợp lệ diễn ra trên trang và không có gì được gửi đi khi bạn đang gõ.",
    },
    {
      question: "Nếu 4byte.directory không có kết quả khớp thì sao?",
      answer:
        "Chữ ký đơn giản là chưa được gửi lên. Hãy tìm mã nguồn hoặc ABI đã xác minh của hợp đồng trên block explorer, kiểm tra xem 4 byte đó có phải là error selector từ dữ liệu revert thay vì một hàm không, hoặc đoán một chữ ký và so sánh selector của nó bằng công cụ tính function selector.",
    },
  ],
};
