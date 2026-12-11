import type { ToolGuide } from "@/guides/types";
import { C, Ext, Item, List, P, PageLink, Pre, Section, SubSection, Table, ToolLink } from "@/guides/blocks";

// Every conversion below is asserted in src/tools/__tests__/eth-unit-converter-guide.test.tsx,
// against the rendered tool and against viem's parseEther, parseGwei, formatEther and formatGwei.
const exampleRows = [
  ["1", "1000000000", "1000000000000000000", "Một ether"],
  ["0.01", "10000000", "10000000000000000", "Một lần chuyển nhỏ"],
  ["0.00000002", "20", "20000000000", "Gas price 20 gwei"],
  ["0.000021", "21000", "21000000000000", "21.000 gas với giá 1 gwei, phí của một giao dịch chuyển thông thường"],
  ["0.000000000000000001", "0.000000001", "1", "Số lượng nhỏ nhất có thể"],
].map(([eth, gwei, wei, note]) => [
  <C key="eth">{eth}</C>,
  <C key="gwei">{gwei}</C>,
  <C key="wei">{wei}</C>,
  note,
]);

export const guide: ToolGuide = {
  heading: "Trình chuyển đổi đơn vị ETH: Wei, Gwei và Ether",
  features: [
    "Chuyển đổi giữa wei, gwei và ETH theo cả hai chiều ngay khi bạn gõ",
    "Tính toán số nguyên chính xác trên giá trị bigint, không làm tròn số thực dấu phẩy động",
    "Đầu vào nghiêm ngặt: giá trị không hợp lệ và phần lẻ nhỏ hơn một wei sẽ hiển thị lỗi",
    "Không có giới hạn trên, đến tận và vượt qua giá trị tối đa của uint256",
    "Nút sao chép trên mỗi trường và một nút Đặt lại",
  ],
  body: (
    <>
      <Section title="Chuyển đổi wei, gwei và ETH">
        <P>
          Trình chuyển đổi có ba trường: <strong>Wei</strong>, <strong>Gwei (Shannon)</strong> và{" "}
          <strong>ETH (Ether)</strong>. Gõ một số lượng vào bất kỳ trường nào và hai trường còn
          lại cập nhật sau mỗi lần gõ phím; không có nút chuyển đổi. Mỗi trường có một nút sao
          chép, và <strong>Đặt lại</strong> đưa cả ba về <C>0</C>. Xóa trống một trường cũng có
          tác dụng tương tự.
        </P>
        <P>
          Phép tính dùng <C>parseUnits</C> của viem với 18 và 9 chữ số thập phân (chính là việc mà{" "}
          <C>parseEther</C> và <C>parseGwei</C> làm) cùng <C>formatEther</C> và <C>formatGwei</C>,
          vốn làm việc trên các số nguyên <C>bigint</C> tính bằng wei. Đầu vào được kiểm tra trước,
          nên viem không bao giờ phải làm tròn. Kết quả chính xác ở mọi kích thước và không bao giờ
          dính sai số dấu phẩy động. Mọi thứ chạy trong trình duyệt của bạn, không có yêu cầu mạng
          nào.
        </P>
      </Section>

      <Section title="Các mệnh giá của Ethereum">
        <P>
          Wei là đơn vị nhỏ nhất của ether và là đơn vị duy nhất mà giao thức biết đến: số dư, giá
          trị và phí đều được lưu dưới dạng số nguyên wei. Gwei và ether là đơn vị hiển thị, được
          định nghĩa trên{" "}
          <Ext href="https://ethereum.org/en/developers/docs/intro-to-ether/#denominations">
            ethereum.org
          </Ext>{" "}
          dưới dạng lũy thừa của mười:
        </P>
        <Table
          head={["Đơn vị", "Theo wei", "Theo ETH", "Cách dùng điển hình"]}
          rows={[
            ["wei", <C key="w">1</C>, <C key="e">10^-18</C>, "Giá trị thô trong giao dịch, hợp đồng và phản hồi RPC"],
            ["gwei (shannon)", <C key="w">10^9</C>, <C key="e">10^-9</C>, "Gas price và phí"],
            ["ether (ETH)", <C key="w">10^18</C>, <C key="e">1</C>, "Số dư và số lượng hiển thị cho người dùng"],
          ]}
        />
        <P>
          Cũng có những tên cũ hơn như szabo (10^12 wei) và finney (10^15 wei), nhưng ngày nay
          chúng hiếm khi được dùng và công cụ chỉ cung cấp ba đơn vị ở trên.
        </P>
        <SubSection title="Các chuyển đổi thường gặp">
          <P>Gõ bất kỳ giá trị nào từ một cột và công cụ điền vào hai cột còn lại:</P>
          <Table head={["ETH", "Gwei", "Wei", "Ý nghĩa"]} rows={exampleRows} />
        </SubSection>
      </Section>

      <Section title="Các trường chấp nhận gì">
        <List>
          <Item>
            <strong>Số thập phân thông thường, không âm.</strong> Trường ETH và Gwei nhận chữ số và
            tối đa một dấu chấm, kể cả đầu vào dở dang như <C>1.</C> hoặc <C>.5</C> khi bạn đang
            gõ. Trường Wei chỉ nhận chữ số, vì không có gì nhỏ hơn một wei.
          </Item>
          <Item>
            <strong>Đầu vào không hợp lệ sẽ hiển thị lỗi.</strong> Ký hiệu khoa học (<C>1e18</C>),
            dấu phân cách hàng nghìn hoặc dấu phẩy thập phân (<C>1,5</C>), dấu trừ (<C>-0.5</C>)
            hay khoảng trắng ở đầu sẽ giữ nguyên văn bản của bạn trong trường, đánh dấu nó là không
            hợp lệ và hiển thị{" "}
            <C>Nhập một số thập phân không âm chỉ gồm chữ số và tối đa một dấu chấm.</C> bên dưới.
            Hai trường còn lại bị xóa cho đến khi giá trị hợp lệ trở lại. Trong trường Wei, một dấu
            chấm, một dấu âm dương hoặc hex <C>0x</C> sẽ hiển thị{" "}
            <C>Wei phải là số nguyên không âm chỉ gồm chữ số.</C> Để chuyển đổi một giá trị hex từ
            phản hồi RPC, trước tiên hãy đổi nó sang thập phân bằng{" "}
            <ToolLink id="number-base" locale="vi">
              trình chuyển đổi hệ cơ số
            </ToolLink>
            .
          </Item>
          <Item>
            <strong>Quá nhiều chữ số thập phân là lỗi, không bị làm tròn.</strong> ETH có 18 chữ số
            thập phân và gwei có 9, và không tồn tại gì nhỏ hơn một wei. Gõ{" "}
            <C>0.0000000000000000015</C> ETH (19 chữ số) và công cụ hiển thị{" "}
            <C>Quá nhiều chữ số thập phân: ETH có tối đa 18 chữ số. Không thể biểu diễn số nhỏ hơn bằng wei.</C>{" "}
            thay vì kết quả; <C>0.0000000005</C> gwei hiển thị cùng thông báo cho Gwei với tối đa
            là 9. <C>parseEther</C> và <C>parseGwei</C> của viem sẽ âm thầm làm tròn chúng thành 2
            wei và 1 wei. Số 0 ở cuối không được tính: <C>1.0000000000</C> gwei là{" "}
            <C>1000000000</C> wei.
          </Item>
          <Item>
            <strong>Không có giới hạn trên.</strong> Giá trị <C>uint256</C> lớn nhất, 2^256 - 1 wei,
            được chuyển thành{" "}
            <C>115792089237316195423570985008687907853269984665640564039457.584007913129639935</C> ETH
            mà không mất một chữ số nào.
          </Item>
        </List>
      </Section>

      <Section title="Vì sao tính toán với wei cần số nguyên, không phải số thực">
        <P>
          Một <C>number</C> trong JavaScript là số thực dấu phẩy động 64 bit. Nó chỉ lưu chính xác
          số nguyên đến 2^53 - 1 (<C>9007199254740991</C>), tức khoảng 0,009 ETH tính theo wei.
          Vượt quá đó, các chữ số bị mất:{" "}
          <C>Number(&quot;1000000000000000001&quot;)</C> là <C>1000000000000000000</C>. Phân số
          thập phân cũng không chính xác, nên nhân trước rồi chuyển đổi sau sẽ cho ra số wei sai:
        </P>
        <Pre label="TypeScript">{`
BigInt(1.1 * 1e18)   // 1100000000000000128n  (128 wei too many)
parseEther("1.1")    // 1100000000000000000n  (exact)
`}</Pre>
        <P>
          Hãy giữ số lượng dưới dạng chuỗi khi nhập và hiển thị, và dưới dạng <C>bigint</C> (hoặc{" "}
          <C>uint256</C> trong Solidity) cho mọi thứ khác. Đây là cách tiếp cận mà trình chuyển đổi
          sử dụng, nên kết quả của nó an toàn để dán vào một giao dịch hay một bài test.
        </P>
      </Section>

      <Section title="Chuyển đổi đơn vị trong code">
        <P>
          Với <Ext href="https://viem.sh/docs/utilities/parseEther">viem</Ext>, đây là những phép
          chuyển đổi giống như công cụ thực hiện:
        </P>
        <Pre label="TypeScript (viem)">{`
import { formatEther, formatGwei, parseEther, parseGwei } from "viem";

parseEther("0.01");            // 10000000000000000n
parseGwei("20");               // 20000000000n
formatEther(21000000000000n);  // "0.000021"
formatGwei(1n);                // "0.000000001"
`}</Pre>
        <P>
          Solidity có{" "}
          <Ext href="https://docs.soliditylang.org/en/latest/units-and-global-variables.html#ether-units">
            hậu tố đơn vị ether
          </Ext>{" "}
          cho các literal số: <C>1 ether == 1e18</C>, <C>1 gwei == 1e9</C> và <C>1 wei == 1</C>.
          Các hậu tố <C>finney</C> và <C>szabo</C> đã bị loại bỏ trong Solidity 0.7.0. Với Foundry,{" "}
          <C>cast to-wei 0.01 ether</C> và <C>cast from-wei 21000000000000</C> thực hiện các phép
          chuyển đổi tương tự trên dòng lệnh.
        </P>
      </Section>

      <Section title="Công cụ liên quan">
        <List>
          <Item>
            Token ERC-20 có số chữ số thập phân riêng, thường không phải 18 (USDC dùng 6). Hãy
            dùng{" "}
            <ToolLink id="token-decimals-converter" locale="vi">
              trình chuyển đổi token decimals
            </ToolLink>{" "}
            cho chúng.
          </Item>
          <Item>
            Để chuyển một gas price tính bằng gwei thành phí theo ETH và USD, hãy dùng{" "}
            <ToolLink id="gas-estimator" locale="vi">
              trình ước tính giá gas
            </ToolLink>
            .
          </Item>
          <Item>
            Để đọc <C>value</C> hoặc <C>gasPrice</C> dạng hex từ một giao dịch thô, hãy dùng{" "}
            <ToolLink id="transaction-decoder" locale="vi">
              trình giải mã giao dịch
            </ToolLink>{" "}
            hoặc{" "}
            <ToolLink id="number-base" locale="vi">
              trình chuyển đổi hệ cơ số
            </ToolLink>
            .
          </Item>
        </List>
        <P>
          Để xem thêm, hãy tham khảo{" "}
          <PageLink href="/?category=web3" locale="vi">
            tất cả công cụ lập trình Web3
          </PageLink>
          .
        </P>
      </Section>
    </>
  ),
  faqs: [
    {
      question: "Một ETH bằng bao nhiêu wei?",
      answer:
        "Một ETH bằng 10^18 wei, tức 1.000.000.000.000.000.000 wei. Wei là đơn vị nhỏ nhất của ether, và mọi số lượng on-chain đều được lưu dưới dạng số nguyên wei.",
    },
    {
      question: "Một ETH bằng bao nhiêu gwei?",
      answer:
        "Một ETH bằng 10^9 gwei, tức 1.000.000.000 gwei, và một gwei bằng 10^9 wei. Gwei là đơn vị thường dùng để báo gas price.",
    },
    {
      question: "Điều gì xảy ra nếu tôi nhập nhiều chữ số thập phân hơn mức đơn vị cho phép?",
      answer:
        "Trình chuyển đổi hiển thị lỗi thay vì làm tròn, vì không tồn tại gì nhỏ hơn một wei. ETH cho phép tối đa 18 chữ số thập phân và gwei tối đa 9, nên 0.0000000000000000015 ETH hoặc 0.0000000005 gwei sẽ bị từ chối. parseEther và parseGwei của viem sẽ làm tròn chúng thành 2 wei và 1 wei.",
    },
    {
      question: "Tôi có thể dùng trình chuyển đổi này cho token ERC-20 không?",
      answer:
        "Chỉ với token có 18 chữ số thập phân, như DAI hoặc WETH. Các token như USDC (6 chữ số thập phân) hay WBTC (8 chữ số thập phân) cần một trình chuyển đổi cho phép đặt số chữ số thập phân, chẳng hạn trình chuyển đổi token decimals.",
    },
  ],
};
