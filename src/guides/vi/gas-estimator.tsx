import type { ToolGuide } from "@/guides/types";
import { C, Ext, Item, List, P, PageLink, Pre, Section, SubSection, Table, ToolLink } from "@/guides/blocks";

// Every result below is asserted in src/tools/__tests__/gas-estimator-guide.test.tsx against
// the rendered tool, with the ETH amounts cross-checked against viem's parseGwei and formatEther.
// ETH prices here are example inputs, not market data.
const exampleRows = [
  ["Chuyển ETH (21,000)", "20", "$2,500", "420,000", "0.00042", "$1.05"],
  ["Chuyển ERC20 (65,000)", "50", "$2,500", "3,250,000", "0.00325", "$8.13"],
  ["Swap trên DEX (150,000)", "100", "$2,500", "15,000,000", "0.015", "$37.50"],
  ["Tương tác hợp đồng (200,000)", "30", "$2,000", "6,000,000", "0.006", "$12.00"],
].map(([type, gwei, price, totalGwei, totalEth, totalUsd]) => [
  type,
  gwei,
  price,
  <C key="g">{totalGwei}</C>,
  <C key="e">{totalEth}</C>,
  <C key="u">{totalUsd}</C>,
]);

export const guide: ToolGuide = {
  heading: "Trình tính phí gas Ethereum",
  features: [
    "Phí giao dịch tính bằng gwei, ETH và USD từ gas limit, gas price và giá ETH",
    "Gas limit đặt sẵn cho chuyển ETH, chuyển ERC-20, swap trên DEX, chuyển NFT và gọi hợp đồng",
    "Gas price đặt sẵn ở mức 10, 20, 50 và 100 gwei",
    "Gas limit tùy chỉnh (không bắt buộc)",
    "Tính toán chính xác bằng bigint, nên phí L2 rất nhỏ không bao giờ hiển thị thành 0",
    "Kết quả cập nhật ngay khi bạn gõ",
  ],
  body: (
    <>
      <Section title="Ước tính phí giao dịch">
        <P>Chọn loại giao dịch, nhập gas price và giá ETH, rồi đọc kết quả:</P>
        <List ordered>
          <Item>
            <strong>Loại giao dịch</strong> đặt một gas limit điển hình:{" "}
            <strong>Chuyển ETH</strong> 21.000, <strong>Chuyển ERC20</strong> 65.000,{" "}
            <strong>Chuyển NFT</strong> 100.000, <strong>Swap trên DEX</strong> 150.000 và{" "}
            <strong>Tương tác hợp đồng</strong> 200.000.
          </Item>
          <Item>
            <strong>Gas Price (Gwei)</strong> là giá cho mỗi đơn vị gas. Các nút bên dưới điền sẵn{" "}
            <strong>Thấp</strong> (10), <strong>Trung bình</strong> (20), <strong>Cao</strong> (50)
            hoặc <strong>Rất cao</strong> (100).
          </Item>
          <Item>
            <strong>Giá ETH (USD)</strong> quy đổi phí sang đô la.
          </Item>
          <Item>
            <strong>Gas limit tùy chỉnh (tùy chọn)</strong> thay thế limit đặt sẵn khi bạn biết con
            số thực tế, ví dụ từ <C>eth_estimateGas</C> hoặc một giao dịch trước đó. Placeholder của
            nó hiển thị giá trị đặt sẵn mà nó thay thế, chẳng hạn <C>Mặc định: 21,000</C>.
          </Item>
        </List>
        <P>
          <strong>Gas Limit</strong>, <strong>Tổng Gwei</strong>, <strong>Tổng ETH</strong> và{" "}
          <strong>Tổng USD</strong> cập nhật ngay khi bạn gõ. <strong>Đặt lại</strong> quay về một
          giao dịch chuyển ETH ở 20 gwei và $2.500, không có limit tùy chỉnh.
        </P>
        <P>
          Công cụ không tra cứu bất cứ thứ gì. Gas price và giá ETH là những con số bạn tự nhập, và
          các giá trị ban đầu 20 gwei và $2.500 chỉ là mặc định, không phải dữ liệu mạng hay thị
          trường hiện tại. Phép tính chạy trong trình duyệt của bạn mà không có yêu cầu mạng nào.
        </P>
      </Section>

      <Section title="Cách tính phí">
        <Pre label="Công thức">{`
fee (gwei) = gas limit × gas price (gwei)
fee (ETH)  = fee (gwei) ÷ 10^9
fee (USD)  = fee (ETH) × ETH price
`}</Pre>
        <SubSection title="Ví dụ cụ thể">
          <P>Với các đầu vào ví dụ này, công cụ hiển thị:</P>
          <Table
            head={["Loại giao dịch", "Gwei", "Giá ETH", "Tổng Gwei", "Tổng ETH", "Tổng USD"]}
            rows={exampleRows}
          />
          <P>
            Một giao dịch chuyển ETH thông thường ở 20 gwei tốn 420.000 gwei, tức 0,00042 ETH, bất
            kể ETH đáng giá bao nhiêu. Chỉ cột đô la phụ thuộc vào giá ETH mà bạn nhập.
          </P>
        </SubSection>
      </Section>

      <Section title="Gas price theo EIP-1559">
        <P>
          Từ <Ext href="https://eips.ethereum.org/EIPS/eip-1559">EIP-1559</Ext>, một giao dịch không
          đặt một gas price duy nhất. Nó đặt <C>maxFeePerGas</C> và <C>maxPriorityFeePerGas</C>, và
          giá cho mỗi đơn vị gas mà nó thực sự trả là base fee của khối cộng với priority fee (tiền
          tip), không bao giờ vượt quá <C>maxFeePerGas</C>. Base fee bị đốt còn tiền tip thuộc về
          người đề xuất khối.
        </P>
        <P>
          Công cụ này chỉ có một trường <strong>Gas Price (Gwei)</strong>. Để ước tính một giao dịch
          sẽ tốn bao nhiêu, hãy nhập base fee cộng với tiền tip bạn định trả. Để xem mức tối đa nó có
          thể tốn, hãy nhập <C>maxFeePerGas</C> của bạn.{" "}
          <Ext href="https://ethereum.org/en/developers/docs/gas/">Trang về gas của ethereum.org</Ext>{" "}
          giải thích thị trường phí sâu hơn.
        </P>
        <SubSection title="Gas limit và gas đã dùng">
          <P>
            Bạn trả cho lượng gas mà giao dịch thực sự dùng, không phải cho limit của nó; phần chưa
            dùng không bị tính phí. Limit chỉ giới hạn mức có thể chi, và một giao dịch hết gas sẽ
            revert nhưng vẫn phải trả cho lượng gas đã dùng. Công cụ nhân với limit, nên với một
            limit tùy chỉnh rộng rãi, nó hiển thị mức trần thay vì mức phí khả năng cao sẽ trả.
          </P>
          <P>
            Chỉ có 21.000 gas của một giao dịch chuyển ETH thông thường đến một địa chỉ không có code
            là cố định. Các giá trị đặt sẵn khác chỉ là mức điển hình ước chừng: một giao dịch chuyển
            ERC-20, swap hay chuyển NFT thật sẽ dùng nhiều hơn hoặc ít hơn tùy vào hợp đồng, lộ trình
            và trạng thái storage. Ghi vào một storage slot đang bằng 0, chẳng hạn lần chuyển đầu
            tiên đến một người nắm giữ mới, tốn nhiều hơn so với cập nhật một slot đã có giá trị.
          </P>
        </SubSection>
      </Section>

      <Section title="Độ chính xác và giới hạn">
        <List>
          <Item>
            <strong>Mọi tổng đều được tính từ phí chính xác tính bằng wei.</strong> Công cụ nhân gas
            limit với gas price dưới dạng wei <C>bigint</C>, giống <C>parseGwei</C> của viem, và chỉ
            làm tròn khi định dạng con số để hiển thị. Vì vậy tổng ETH và tổng USD luôn mô tả cùng
            một số tiền: ở 0,5 gwei một giao dịch chuyển hiển thị <C>0.0000105</C> ETH, và ở $2.500
            con số đó là $0,02625, hiển thị thành <C>$0.03</C>.
          </Item>
          <Item>
            <strong>Tổng ETH là chính xác.</strong> Nó hiển thị mọi chữ số đến tận wei, nên gas price
            rất thấp, vốn phổ biến trên L2, không bao giờ bị làm tròn mất: một giao dịch chuyển ở 0,1
            gwei là 2.100 gwei và hiển thị <C>0.0000021</C> ETH, còn ở 0,001 gwei nó hiển thị{" "}
            <C>0.000000021</C> ETH.
          </Item>
          <Item>
            <strong>
              Tổng USD được làm tròn đến cent, hoặc đến 3 chữ số có nghĩa khi dưới một cent.
            </strong>{" "}
            Giao dịch chuyển 0,1 gwei ở $2.000 hiển thị <C>$0.0042</C> thay vì $0,00, và giao dịch
            chuyển 0,001 gwei ở $2.500 hiển thị <C>$0.0000525</C>. Các số tiền từ một cent trở lên
            được làm tròn nửa lên đến hai chữ số thập phân.
          </Item>
          <Item>
            <strong>Tổng Gwei giữ mọi chữ số thập phân</strong>, với dấu phân cách hàng nghìn theo
            định dạng số của trình duyệt: 0,123456 gwei × 21.000 hiển thị <C>2,592.576</C> ở định
            dạng tiếng Anh. Gas price có hơn 9 chữ số thập phân được làm tròn đến wei gần nhất, như{" "}
            <C>parseGwei</C> vẫn làm.
          </Item>
          <Item>
            <strong>Gas limit tùy chỉnh là số nguyên.</strong> Phần thập phân bị cắt bỏ (
            <C>21000.9</C> được dùng như 21.000), và một giá trị trống, bằng 0 hoặc âm sẽ quay về giá
            trị đặt sẵn.
          </Item>
          <Item>
            <strong>Giá để trống được tính là 0.</strong> Xóa gas price hoặc giá ETH sẽ cho tổng bằng
            0 thay vì báo lỗi. Giá âm hoặc sai định dạng cũng được tính là 0.
          </Item>
          <Item>
            <strong>Phí dữ liệu L1 không được tính.</strong> Các rollup như Optimism, Arbitrum hay
            Base còn thu phí cho việc đăng dữ liệu giao dịch lên Ethereum, ngoài gas thực thi trên L2.
            Công cụ chỉ tính gas nhân với gas price.
          </Item>
        </List>
      </Section>

      <Section title="Lấy giá trị thật trong code">
        <P>
          Để có ước tính chính xác, hãy hỏi một node lượng gas mà lệnh gọi cần và các mức phí được
          đề xuất hiện tại. Với{" "}
          <Ext href="https://viem.sh/docs/actions/public/estimateFeesPerGas">viem</Ext>:
        </P>
        <Pre label="TypeScript (viem)">{`
import { formatEther } from "viem";

const gas = await client.estimateGas({ account, to, value, data });
const { maxFeePerGas, maxPriorityFeePerGas } = await client.estimateFeesPerGas();

// Upper bound for the fee, in ETH
formatEther(gas * maxFeePerGas);
`}</Pre>
        <P>
          Với Foundry, <C>cast gas-price</C> và <C>cast base-fee</C> đọc giá hiện tại, còn{" "}
          <C>cast estimate</C> trả về lượng gas mà một lệnh gọi sẽ dùng. Hãy dán các con số đó vào
          công cụ để quy đổi chúng sang ETH và USD.
        </P>
      </Section>

      <Section title="Công cụ liên quan">
        <List>
          <Item>
            Quy đổi gas price hoặc phí giữa wei, gwei và ETH bằng{" "}
            <ToolLink id="eth-unit-converter" locale="vi">
              trình chuyển đổi đơn vị ETH
            </ToolLink>
            .
          </Item>
          <Item>
            Đọc các trường gas limit và phí của một giao dịch đã ký bằng{" "}
            <ToolLink id="transaction-decoder" locale="vi">
              trình giải mã giao dịch
            </ToolLink>
            .
          </Item>
        </List>
        <P>
          Để xem thêm, hãy tham khảo{" "}
          <PageLink href="/?category=web3" locale="vi">
            tất cả công cụ cho nhà phát triển Web3
          </PageLink>
          .
        </P>
      </Section>
    </>
  ),
  faqs: [
    {
      question: "Phí giao dịch Ethereum được tính như thế nào?",
      answer:
        "Nhân lượng gas mà giao dịch dùng với giá cho mỗi đơn vị gas. Ở 20 gwei, một giao dịch chuyển ETH thông thường dùng 21.000 gas tốn 420.000 gwei, tức 0,00042 ETH. Theo EIP-1559, giá cho mỗi đơn vị gas là base fee cộng với priority fee.",
    },
    {
      question: "Một giao dịch chuyển ETH dùng bao nhiêu gas?",
      answer:
        "Một giao dịch chuyển ETH thông thường đến một địa chỉ không có code dùng đúng 21.000 gas. Chuyển đến hợp đồng, chuyển ERC-20 và swap dùng nhiều hơn, và lượng gas phụ thuộc vào hợp đồng.",
    },
    {
      question: "Công cụ ước tính gas này có dùng gas price hoặc giá ETH theo thời gian thực không?",
      answer:
        "Không. Bạn tự nhập gas price và giá ETH; các giá trị mặc định 20 gwei và 2.500 USD chỉ là giá trị khởi đầu. Công cụ không gửi yêu cầu mạng nào.",
    },
    {
      question: "Tôi có phải trả cho toàn bộ gas limit không?",
      answer:
        "Không. Bạn trả cho lượng gas thực sự đã dùng, phần còn lại của limit không bị tính phí. Nếu một giao dịch hết gas, nó sẽ revert và vẫn phải trả cho lượng gas đã tiêu thụ.",
    },
  ],
};
