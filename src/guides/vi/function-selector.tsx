import type { ToolGuide } from "@/guides/types";
import { C, Ext, Item, List, P, PageLink, Pre, Section, SubSection, Table, ToolLink } from "@/guides/blocks";

// Every selector and calldata value below is asserted in
// src/tools/__tests__/function-selector-guide.test.tsx, by typing the input into
// the real FunctionSelectorTool component.

export const guide: ToolGuide = {
  heading: "Trình tính Function Selector trong Solidity",
  features: [
    "Function selector 4 byte từ một chữ ký hoặc một khai báo Solidity đầy đủ",
    "Hiển thị chữ ký chuẩn đã được băm",
    "Cập nhật ngay khi bạn gõ, kèm nút Chuyển đổi để tính lại",
    "Báo lỗi rõ ràng cho đầu vào không phân tích được và tên struct",
    "Dùng được cho chữ ký của lỗi tùy chỉnh, vốn theo cùng công thức",
    "Kiểu tham số tuple (struct) và mảng",
    "Sao chép selector chỉ với một cú nhấp",
  ],
  body: (
    <>
      <Section title="Tính function selector">
        <P>
          Gõ một chữ ký hàm như <C>transfer(address,uint256)</C>, hoặc dán một khai báo đầy đủ như{" "}
          <C>function transfer(address to, uint256 amount) external returns (bool)</C>, vào trường{" "}
          <strong>Hàm</strong>. Khi bạn gõ, trường <strong>Chữ ký chuẩn</strong> hiển thị chính xác
          chuỗi được băm, ở đây là <C>transfer(address,uint256)</C>, còn trường{" "}
          <strong>Function selector (mã hóa 4 byte)</strong> hiển thị selector, <C>0xa9059cbb</C>.
          Cả hai đều có nút sao chép. <strong>Chuyển đổi</strong> tính lại đầu vào hiện tại và{" "}
          <strong>Đặt lại</strong> xóa mọi thứ.
        </P>
        <P>
          Đầu vào không phân tích được sẽ hiển thị lỗi thay cho selector. Một cái tên trơn như{" "}
          <C>transfer</C> cho ra{" "}
          <em>
            Chữ ký hàm không hợp lệ. Hãy dùng dạng như transfer(address,uint256) hoặc function
            transfer(address to, uint256 amount).
          </em>{" "}
          Chữ ký được phân tích bằng{" "}
          <Ext href="https://viem.sh/docs/abi/parseAbiItem">parseAbiItem của viem</Ext> và băm bằng{" "}
          <Ext href="https://viem.sh/docs/utilities/keccak256">keccak256</Ext> ngay trong trình
          duyệt của bạn; không có gì được gửi qua mạng.
        </P>
      </Section>

      <Section title="Selector được tính như thế nào">
        <P>
          <Ext href="https://docs.soliditylang.org/en/latest/abi-spec.html#function-selector">
            Đặc tả ABI của Solidity
          </Ext>{" "}
          định nghĩa selector là 4 byte đầu tiên của hash Keccak-256 của chữ ký chuẩn của hàm: tên
          hàm và danh sách kiểu tham số trong ngoặc đơn, phân tách bằng dấu phẩy, không có khoảng
          trắng. Kiểu trả về không thuộc về chữ ký này.
        </P>
        <Pre label="Selector">{`
selector = bytes4(keccak256("transfer(address,uint256)"))
         = 0xa9059cbb
`}</Pre>
        <P>Selector của các hàm ERC-20 và ERC-721 thông dụng, do công cụ tính ra:</P>
        <Table
          caption="Các function selector thông dụng"
          head={["Chữ ký", "Selector"]}
          rows={[
            [<C key="s">transfer(address,uint256)</C>, <C key="v">0xa9059cbb</C>],
            [<C key="s">approve(address,uint256)</C>, <C key="v">0x095ea7b3</C>],
            [<C key="s">transferFrom(address,address,uint256)</C>, <C key="v">0x23b872dd</C>],
            [<C key="s">balanceOf(address)</C>, <C key="v">0x70a08231</C>],
            [<C key="s">totalSupply()</C>, <C key="v">0x18160ddd</C>],
            [<C key="s">ownerOf(uint256)</C>, <C key="v">0x6352211e</C>],
          ]}
        />
        <P>
          Cùng công thức đó cho ra selector của lỗi tùy chỉnh:{" "}
          <C>InsufficientBalance(uint256,uint256)</C> là <C>0xcf479181</C>, còn <C>Error(string)</C>{" "}
          có sẵn, được dùng bởi <C>require(cond, &quot;message&quot;)</C>, là <C>0x08c379a0</C>.
          Event thì khác: topic của chúng là toàn bộ hash 32 byte, và{" "}
          <ToolLink id="event-topic" locale="vi">
            trình tính event topic
          </ToolLink>{" "}
          sẽ cho bạn giá trị đó.
        </P>
      </Section>

      <Section title="Khai báo được chuyển thành chữ ký chuẩn">
        <P>
          Băm một khai báo dưới dạng văn bản thô sẽ cho ra một selector trông hợp lệ nhưng sai:
          văn bản <C>function ownerOf(uint256 tokenId)</C>, chính là placeholder của trường, băm
          thành <C>0xa761a7bb</C>, chứ không phải <C>0x6352211e</C> của ERC-721. Vì vậy công cụ phân
          tích những gì bạn gõ và dựng lại chữ ký chuẩn trước khi băm. Mọi đầu vào dưới đây đều cho
          ra selector đúng:
        </P>
        <Table
          caption="Đầu vào, chữ ký chuẩn và selector mà công cụ trả về"
          head={["Đầu vào", "Chữ ký chuẩn", "Selector"]}
          rows={[
            [<C key="i">function ownerOf(uint256 tokenId)</C>, <C key="c">ownerOf(uint256)</C>, <C key="o">0x6352211e</C>],
            [<C key="i">ownerOf(uint256 tokenId)</C>, <C key="c">ownerOf(uint256)</C>, <C key="o">0x6352211e</C>],
            [<C key="i">transfer(address, uint256)</C>, <C key="c">transfer(address,uint256)</C>, <C key="o">0xa9059cbb</C>],
            [<C key="i">transfer(address,uint)</C>, <C key="c">transfer(address,uint256)</C>, <C key="o">0xa9059cbb</C>],
            [<C key="i">function balanceOf(address owner) external view returns (uint256)</C>, <C key="c">balanceOf(address)</C>, <C key="o">0x70a08231</C>],
            [<C key="i">error InsufficientBalance(uint256 available, uint256 required);</C>, <C key="c">InsufficientBalance(uint256,uint256)</C>, <C key="o">0xcf479181</C>],
          ]}
        />
        <SubSection title="Những gì trình phân tích làm và không làm">
          <List>
            <Item>
              Nó bỏ từ khóa <C>function</C> hoặc <C>error</C>, tên tham số,{" "}
              <C>memory</C>/<C>calldata</C>, <C>payable</C>, phạm vi truy cập (visibility), tính
              khả biến (mutability), <C>returns (...)</C>, khoảng trắng và dấu chấm phẩy ở cuối.
              Nếu không có từ khóa, đầu vào được đọc như một hàm.
            </Item>
            <Item>
              Nó mở rộng <C>uint</C> thành <C>uint256</C> và <C>int</C> thành <C>int256</C>.
            </Item>
            <Item>
              Tuple viết trực tiếp vẫn hoạt động: <C>
                function batch((address target, address token, uint256 amount, bytes data)[] calldata calls)
              </C>{" "}
              trở thành <C>batch((address,address,uint256,bytes)[])</C>, selector <C>0xc16ae7a4</C>.
            </Item>
            <Item>
              Nó không thấy được các định nghĩa kiểu của bạn. Một struct được viết bằng tên, như
              trong <C>function deposit(Order order)</C>, cho ra{" "}
              <em>
                Kiểu không xác định &quot;Order&quot;. Hãy viết struct dưới dạng tuple gồm các kiểu
                thành viên, ví dụ (address,uint256), và enum dưới dạng uint8.
              </em>{" "}
              Tương tự, hãy viết kiểu contract và interface thành <C>address</C>, còn kiểu giá trị
              do người dùng định nghĩa thì viết thành kiểu nền của nó.
            </Item>
            <Item>
              Event bị từ chối, vì topic của chúng là toàn bộ hash 32 byte; constructor,{" "}
              <C>fallback</C> và <C>receive</C> bị từ chối, vì chúng không có selector.
            </Item>
            <Item>
              Tên vẫn phân biệt chữ hoa chữ thường: <C>Transfer(address,uint256)</C> là{" "}
              <C>0x69ca02dd</C>, không phải <C>0xa9059cbb</C>.
            </Item>
          </List>
        </SubSection>
      </Section>

      <Section title="Selector trong calldata">
        <P>
          Calldata của một lời gọi hợp đồng là selector theo sau bởi các đối số được mã hóa ABI.
          Với <C>transfer(0xd8dA6BF26964aF9D7eEd9e03E53415D37aA96045, 1000000000000000000)</C>,
          các đối số được mã hóa bằng{" "}
          <ToolLink id="abi-encoder" locale="vi">
            bộ mã hóa ABI
          </ToolLink>{" "}
          (kiểu <C>address,uint256</C>) được nối vào sau <C>0xa9059cbb</C>:
        </P>
        <Pre label="Calldata của transfer">{`
0xa9059cbb                                                         selector
000000000000000000000000d8da6bf26964af9d7eed9e03e53415d37aa96045   to
0000000000000000000000000000000000000000000000000de0b6b3a7640000   amount = 10^18
`}</Pre>
        <P>
          Theo chiều ngược lại, từ 4 byte đầu của một calldata không rõ đến chữ ký, cần một cơ sở
          dữ liệu các chữ ký đã biết, vì hash không thể đảo ngược.{" "}
          <ToolLink id="method-id-finder" locale="vi">
            Trình tìm method ID
          </ToolLink>{" "}
          mở phép tìm kiếm đó trên 4byte.directory.
        </P>
        <SubSection title="Va chạm">
          <P>
            Bốn byte chỉ cho khoảng 4,3 tỷ giá trị khả dĩ, nên các chữ ký khác nhau có thể dùng
            chung một selector. <C>burn(uint256)</C> và <C>collate_propagate_storage(bytes16)</C>{" "}
            đều cho <C>0x42966c68</C>. Trình biên dịch từ chối hai hàm có cùng selector trong một
            hợp đồng, nhưng proxy và implementation của nó được biên dịch riêng: nếu một hàm của
            proxy trùng selector với một hàm của implementation, các lời gọi dành cho
            implementation sẽ rơi vào proxy. Hãy so sánh selector của cả hai bên khi bạn viết hoặc
            kiểm toán một proxy.
          </P>
        </SubSection>
      </Section>

      <Section title="Tính selector trong mã">
        <P>
          <C>toFunctionSelector</C> của viem cũng phân tích đầu vào trước, nên giống công cụ này,
          nó chấp nhận một khai báo hàm đầy đủ và chuẩn hóa nó:
        </P>
        <Pre label="TypeScript (viem)">{`
import { toFunctionSelector } from "viem";

toFunctionSelector("transfer(address,uint256)");          // 0xa9059cbb
toFunctionSelector("function ownerOf(uint256 tokenId)");  // 0x6352211e
`}</Pre>
        <P>
          Trong ethers v6, <C>id(signature).slice(0, 10)</C> băm văn bản nguyên trạng, nên nó cần
          dạng chuẩn; hãy sao chép từ trường <strong>Chữ ký chuẩn</strong>. Trong Solidity, hãy
          dùng thành viên <C>.selector</C> của một hàm, hoặc băm chuỗi chữ ký:
        </P>
        <Pre label="Solidity">{`
bytes4 a = IERC20.transfer.selector;                   // 0xa9059cbb
bytes4 b = bytes4(keccak256("transfer(address,uint256)"));
bytes memory data = abi.encodeWithSelector(a, to, amount);
`}</Pre>
        <P>
          Để băm các chuỗi khác hoặc byte thô, hãy dùng công cụ{" "}
          <ToolLink id="keccak-hash" locale="vi">
            hash Keccak-256
          </ToolLink>
          . Để biết tên của selector ở đầu một revert, hãy dùng{" "}
          <ToolLink id="revert-reason-decoder" locale="vi">
            bộ giải mã lý do revert
          </ToolLink>
          . Các công cụ hợp đồng khác có trong{" "}
          <PageLink href="/?category=web3" locale="vi">
            công cụ cho nhà phát triển Web3
          </PageLink>
          .
        </P>
      </Section>
    </>
  ),
  faqs: [
    {
      question: "Function selector trong Solidity được tính như thế nào?",
      answer:
        "Lấy chữ ký chuẩn, tức tên hàm và các kiểu tham số không có khoảng trắng hay tên, ví dụ transfer(address,uint256). Băm nó bằng Keccak-256 và giữ 4 byte đầu tiên. Với transfer(address,uint256), kết quả là 0xa9059cbb.",
    },
    {
      question: "Vì sao selector của tôi không khớp với selector trong giao dịch?",
      answer:
        "Gần như lúc nào chữ ký được băm cũng không ở dạng chuẩn. Tên tham số, từ khóa function, khoảng trắng hay uint thay cho uint256 đều làm thay đổi hash khi văn bản được băm nguyên trạng. Công cụ này phân tích khai báo và hiển thị chữ ký chuẩn mà nó đã băm, nên hãy so sánh chữ ký đó với những gì mã của bạn băm. Một struct phải được viết dưới dạng tuple gồm các kiểu thành viên, vì công cụ không thấy được định nghĩa của nó.",
    },
    {
      question: "Kiểu trả về có thuộc về function selector không?",
      answer:
        "Không. Selector chỉ bao gồm tên hàm và các kiểu tham số. Phạm vi truy cập, tính khả biến trạng thái và mệnh đề returns không được tính vào, nên việc thay đổi giá trị trả về của một hàm không làm thay đổi selector của nó.",
    },
    {
      question: "Hai hàm có thể có cùng selector không?",
      answer:
        "Có, 4 byte có thể va chạm: burn(uint256) và collate_propagate_storage(bytes16) đều có selector 0x42966c68. Solidity từ chối trường hợp trùng nhau trong cùng một hợp đồng, nhưng proxy và implementation của nó có thể trùng, đó là lý do các mẫu proxy kiểm tra điều này.",
    },
    {
      question: "Lỗi tùy chỉnh có dùng cùng công thức selector không?",
      answer:
        "Có. Selector của một lỗi tùy chỉnh là 4 byte đầu của keccak256 của chữ ký chuẩn của nó, nên InsufficientBalance(uint256,uint256) là 0xcf479181. Dữ liệu revert bắt đầu bằng selector đó, giống như calldata bắt đầu bằng selector của hàm.",
    },
  ],
};
