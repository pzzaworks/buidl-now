import type { ToolGuide } from "@/guides/types";
import { C, Ext, Item, List, P, PageLink, Pre, Section, SubSection, Table, ToolLink } from "@/guides/blocks";

// Every conversion below is asserted in src/tools/__tests__/token-decimals-converter-guide.test.tsx,
// against the rendered tool and, where they agree, against viem's parseUnits and formatUnits.
const tokenRows = [
  ["USDC, USDT", "6", "100", "100000000"],
  ["WBTC", "8", "0.1", "10000000"],
  ["DAI, WETH", "18", "1.5", "1500000000000000000"],
].map(([token, decimals, human, raw]) => [
  token,
  decimals,
  <C key="human">{human}</C>,
  <C key="raw">{raw}</C>,
]);

export const guide: ToolGuide = {
  heading: "Trình chuyển đổi decimals của token: số lượng dễ đọc sang đơn vị thô",
  features: [
    "Chuyển số lượng token dễ đọc sang đơn vị số nguyên thô",
    "Chuyển đơn vị thô ngược lại thành số lượng dễ đọc",
    "Mọi giá trị decimals từ 0 đến 77",
    "Chuyển đổi bigint chính xác bằng parseUnits và formatUnits của viem, không dùng số dấu phẩy động",
    "Thông báo lỗi rõ ràng cho đầu vào không hợp lệ và khi có nhiều chữ số thập phân hơn token cho phép",
    "Nút sao chép cho cả hai kết quả",
  ],
  body: (
    <>
      <Section title="Chuyển số lượng token sang đơn vị thô và ngược lại">
        <P>
          Đặt <strong>Decimals</strong> bằng giá trị <C>decimals()</C> của token (mặc định là 18),
          rồi dùng một trong hai chiều:
        </P>
        <List ordered>
          <Item>
            <strong>Dễ đọc → Thô</strong>: gõ số lượng vào <strong>Số lượng (Dễ đọc)</strong> và
            nhấn <strong>Chuyển sang dạng Thô</strong>. Kết quả hiện trong{" "}
            <strong>Số lượng Thô (dạng Wei)</strong>.
          </Item>
          <Item>
            <strong>Thô → Dễ đọc</strong>: nhấn <strong>Chuyển sang dạng Dễ đọc</strong>. Nút này
            đọc ô <strong>Số lượng Thô (dạng Wei)</strong>, ô mà bạn cũng có thể sửa hoặc dán trực
            tiếp vào, ví dụ với kết quả của <C>balanceOf</C>, và ghi kết quả vào{" "}
            <strong>Số lượng dạng Dễ đọc</strong>.
          </Item>
        </List>
        <P>
          Kết quả không tự cập nhật khi bạn đổi decimals; hãy nhấn nút lần nữa.{" "}
          <strong>Đặt lại</strong> xóa các số lượng và đặt decimals về lại 18. Việc chuyển đổi dùng{" "}
          <C>parseUnits</C> và <C>formatUnits</C> của viem trên các giá trị <C>bigint</C>, nên
          chính xác với số có độ dài bất kỳ. Đầu vào không hợp lệ sẽ hiện thông báo lỗi bên dưới
          nút thay vì kết quả. Công cụ chạy trong trình duyệt của bạn mà không gửi yêu cầu mạng nào.
        </P>
      </Section>

      <Section title="Token decimals là gì">
        <P>
          Hợp đồng ERC-20 lưu mọi số dư và số lượng chuyển dưới dạng số nguyên không dấu. Hàm tùy
          chọn <C>decimals()</C> của{" "}
          <Ext href="https://eips.ethereum.org/EIPS/eip-20">ERC-20</Ext> cho ví và ứng dụng biết
          đặt dấu thập phân ở đâu khi hiển thị số nguyên đó. Tiêu chuẩn đánh dấu nó là tùy chọn và
          chỉ nhằm tăng tính tiện dụng; <C>balanceOf</C>, <C>transfer</C> và <C>approve</C> luôn
          nhận và trả về số nguyên thô.
        </P>
        <Pre label="Công thức">{`
raw   = human × 10^decimals
human = raw ÷ 10^decimals
`}</Pre>
        <SubSection title="Decimals của các token phổ biến">
          <P>
            Đây là decimals của các hợp đồng chính trên Ethereum mainnet, kèm một phép chuyển đổi
            mà công cụ cho ra với mỗi token:
          </P>
          <Table head={["Token", "Decimals", "Số lượng dễ đọc", "Số lượng thô"]} rows={tokenRows} />
          <P>
            Theo chiều ngược lại, giá trị thô <C>1234567</C> với 6 decimals là <C>1.234567</C>, và
            giá trị thô <C>1</C> với 18 decimals là <C>0.000000000000000001</C>. Các phiên bản
            bridge hoặc triển khai lại của một token trên chuỗi khác có thể dùng decimals khác với
            bản gốc, nên hãy đọc <C>decimals()</C> từ đúng hợp đồng mà bạn đang làm việc.
          </P>
        </SubSection>
      </Section>

      <Section title="Cách trình chuyển đổi xử lý các trường hợp đặc biệt">
        <List>
          <Item>
            <strong>Chỉ số thập phân thông thường, không âm.</strong> Hãy dùng chữ số và tối đa một
            dấu chấm; các dạng thiếu như <C>1.</C> và <C>.5</C> vẫn được chấp nhận. Mọi thứ khác,
            như <C>1,5</C>, <C>1e3</C>, <C>1.2.3</C> hay <C>-0.5</C>, sẽ hiện lỗi{" "}
            <C>Nhập một số thập phân không âm chỉ gồm chữ số và tối đa một dấu chấm, ví dụ 1.5.</C>{" "}
            và để trống kết quả. Ô giá trị thô chỉ nhận chữ số, nên <C>1.5</C>, <C>-1</C> hay{" "}
            <C>0x10</C> ở đó sẽ hiện{" "}
            <C>Nhập số lượng thô dưới dạng số nguyên không âm chỉ gồm chữ số.</C>
          </Item>
          <Item>
            <strong>Chữ số thập phân thừa là lỗi, không bao giờ bị cắt âm thầm.</strong>{" "}
            <C>1.2345678</C> với 6 decimals hiện{" "}
            <C>Quá nhiều chữ số thập phân: token này có 6 decimals. Hãy xóa các chữ số thừa; bộ chuyển đổi không làm tròn.</C>{" "}
            thay vì kết quả, và <C>1.9</C> với 0 decimals cũng vậy. <C>parseUnits</C> của viem sẽ
            làm tròn cùng đầu vào đó thành <C>1234568</C>; trình chuyển đổi buộc bạn tự chọn các
            chữ số. Số 0 ở cuối không được tính: <C>1.50000000</C> với 6 decimals là{" "}
            <C>1500000</C>.
          </Item>
          <Item>
            <strong>Số 0 bị lược bỏ.</strong> Khi chuyển sang dạng dễ đọc, các số 0 ở cuối phần
            thập phân và các số 0 ở đầu giá trị thô bị bỏ đi: giá trị thô <C>1000000</C> với 6
            decimals là <C>1</C>, và giá trị thô <C>000123</C> với 2 decimals là <C>1.23</C>.
          </Item>
          <Item>
            <strong>Decimals là số nguyên từ 0 đến 77.</strong> Mọi giá trị khác, kể cả một phân số
            như <C>6.5</C>, sẽ hiện <C>Số thập phân không hợp lệ (0-77)</C>. Giới hạn 77 xuất phát
            từ <C>uint256</C>: giá trị tối đa của nó, 2^256 - 1, có 78 chữ số (khoảng 1.16 ×
            10^77), nên ở 77 decimals một token chỉ có thể chứa tối đa khoảng 1.16 token nguyên.
          </Item>
        </List>
      </Section>

      <Section title="Những lỗi thường gặp với decimals">
        <List>
          <Item>
            <strong>Mặc định là 18.</strong> Gửi <C>parseEther(&quot;100&quot;)</C> vào một lệnh
            chuyển USDC nghĩa là yêu cầu 100 × 10^12 USDC. Hãy luôn dùng decimals của chính token
            đó.
          </Item>
          <Item>
            <strong>So sánh giá trị thô của các token khác nhau.</strong> Giá trị thô{" "}
            <C>1000000</C> là 1 USDC nhưng chỉ là 0.000000000001 WETH. Hãy đưa cả hai về đơn vị dễ
            đọc, hoặc quy về cùng decimals, trước khi so sánh hay chia chúng.
          </Item>
          <Item>
            <strong>Số dấu phẩy động.</strong> <C>amount * 10 ** decimals</C> trên một{" "}
            <C>number</C> JavaScript sẽ mất độ chính xác với token 18 decimals. Hãy giữ số lượng ở
            dạng chuỗi và <C>bigint</C>, như công cụ này và viem vẫn làm.
          </Item>
          <Item>
            <strong>Chia quá sớm trong Solidity.</strong> Phép chia số nguyên cắt bỏ phần dư, nên
            hãy nhân trước rồi mới chia khi quy đổi một số lượng giữa các decimals.
          </Item>
        </List>
      </Section>

      <Section title="Chuyển đổi trong mã">
        <P>
          Với <Ext href="https://viem.sh/docs/utilities/parseUnits">viem</Ext>, hãy đọc decimals
          từ hợp đồng rồi truyền vào <C>parseUnits</C> và <C>formatUnits</C>:
        </P>
        <Pre label="TypeScript (viem)">{`
import { erc20Abi, formatUnits, parseUnits } from "viem";

const decimals = await client.readContract({
  address: token,
  abi: erc20Abi,
  functionName: "decimals",
});

parseUnits("100", 6);          // 100000000n
formatUnits(1234567n, 6);      // "1.234567"
parseUnits("1.2345678", 6);    // 1234568n (viem rounds; this tool shows an error)
`}</Pre>
        <P>Trong Solidity, hãy quy đổi bằng decimals của token, nhân trước:</P>
        <Pre label="Solidity">{`
uint256 raw = 100 * 10 ** IERC20Metadata(token).decimals();
`}</Pre>
      </Section>

      <Section title="Công cụ liên quan">
        <List>
          <Item>
            Với chính ETH, có wei và gwei hiển thị cạnh nhau, hãy dùng{" "}
            <ToolLink id="eth-unit-converter" locale="vi">
              trình chuyển đổi đơn vị ETH
            </ToolLink>
            .
          </Item>
          <Item>
            Để đưa một giá trị thô vào calldata, ví dụ cho <C>transfer(address,uint256)</C>, hãy
            dùng{" "}
            <ToolLink id="abi-encoder" locale="vi">
              bộ mã hóa ABI
            </ToolLink>
            ; để đọc lại nó từ một giao dịch, hãy dùng{" "}
            <ToolLink id="transaction-decoder" locale="vi">
              trình giải mã giao dịch
            </ToolLink>
            .
          </Item>
        </List>
        <P>
          Xem thêm{" "}
          <PageLink href="/?category=web3" locale="vi">
            tất cả công cụ dành cho nhà phát triển Web3
          </PageLink>
          .
        </P>
      </Section>
    </>
  ),
  faqs: [
    {
      question: "Decimals của token ERC-20 là gì?",
      answer:
        "Decimals cho ví biết đặt dấu thập phân ở đâu. Token lưu số lượng dưới dạng số nguyên, và với 6 decimals thì giá trị thô 1000000 được hiển thị là 1 token. Hàm decimals() chỉ ảnh hưởng đến cách hiển thị; phép tính trong hợp đồng luôn dùng số nguyên thô.",
    },
    {
      question: "USDC, WBTC và DAI có bao nhiêu decimals?",
      answer:
        "Trên Ethereum mainnet, USDC và USDT có 6 decimals, WBTC có 8, còn DAI và WETH có 18. Các phiên bản trên chuỗi khác có thể khác, nên hãy đọc decimals() từ hợp đồng bạn dùng.",
    },
    {
      question: "Làm thế nào để chuyển số lượng token sang giá trị thô?",
      answer:
        "Nhân số lượng với 10 mũ decimals của token. 100 USDC với 6 decimals là 100000000, và 1.5 DAI với 18 decimals là 1500000000000000000. Trình chuyển đổi ở trên làm việc này một cách chính xác, không có lỗi số dấu phẩy động.",
    },
    {
      question: "Điều gì xảy ra nếu tôi nhập nhiều chữ số thập phân hơn token cho phép?",
      answer:
        "Trình chuyển đổi này hiện lỗi thay vì kết quả, nên 1.2345678 với 6 decimals bị từ chối chứ không bị cắt thành 1234567 hay làm tròn. parseUnits của viem âm thầm làm tròn cùng đầu vào đó thành 1234568, nên hãy kiểm tra các chữ số trước khi chuyển đổi.",
    },
  ],
};
