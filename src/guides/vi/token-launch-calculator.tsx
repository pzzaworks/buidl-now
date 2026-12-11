import type { ToolGuide } from "@/guides/types";
import { C, Ext, Item, List, P, PageLink, Pre, Section, SubSection, Table, ToolLink } from "@/guides/blocks";

// Every result below is asserted in src/tools/__tests__/token-launch-calculator-guide.test.tsx
// against the rendered tool. All supplies, ETH amounts and prices are example inputs.
const exampleRows = [
  ["1,000,000,000", "30", "10", "300,000,000", "0.0000000333", "10.00", "33.33", "20.0000"],
  ["100,000,000", "40", "75", "40,000,000", "0.0000018750", "75.00", "187.50", "150.0000"],
  ["1,000,000", "35", "10", "350,000", "0.0000285714", "10.00", "28.57", "20.0000"],
].map((row) => row.map((cell, index) => (index < 3 ? cell : <C key={index}>{cell}</C>)));

export const guide: ToolGuide = {
  heading: "Trình tính phát hành token: giá ban đầu, vốn hóa thị trường và FDV",
  features: [
    "Số token cho liquidity pool từ tổng cung và tỷ lệ phân bổ",
    "Giá khởi điểm mỗi token từ lượng ETH và token trong pool",
    "Vốn hóa thị trường ban đầu và giá trị pha loãng hoàn toàn tính bằng ETH",
    "Tổng giá trị của vị thế thanh khoản ban đầu",
    "Thanh phân phối token cho phần phân bổ vào pool, kèm cảnh báo khi nằm ngoài 0-100%",
    "Giá mục tiêu tùy chọn, kèm lượng ETH cần để pool bắt đầu ở mức giá đó",
  ],
  body: (
    <>
      <Section title="Lên kế hoạch các con số cho một đợt ra mắt token">
        <P>
          Điền các trường và nhấn <strong>Tính toán chỉ số ra mắt</strong>:
        </P>
        <List>
          <Item>
            <strong>Tổng cung token</strong>: mọi token sẽ từng tồn tại.
          </Item>
          <Item>
            <strong>Phân bổ pool thanh khoản (%)</strong>: phần nguồn cung được đưa vào pool. Ngay
            khi bạn gõ, một thanh <strong>Phân phối token</strong> sẽ hiển thị cách chia, ví dụ{" "}
            <C>Pool thanh khoản: 30%</C> và <C>Còn lại: 70.0%</C>.
          </Item>
          <Item>
            <strong>Lượng ETH cho thanh khoản</strong>: lượng ETH bạn ghép cặp với số token đó.
          </Item>
          <Item>
            <strong>Giá ban đầu mong muốn (ETH mỗi token)</strong>: tùy chọn, xem ghi chú bên dưới.
          </Item>
        </List>
        <P>
          Kết quả gồm <strong>Token cho pool thanh khoản</strong>,{" "}
          <strong>Giá thực tế mỗi token (ETH)</strong>,{" "}
          <strong>Vốn hóa thị trường ban đầu (ETH)</strong>,{" "}
          <strong>Giá trị pha loãng hoàn toàn (ETH)</strong> và{" "}
          <strong>Giá trị token LP (ETH)</strong>, theo sau là các công thức đã dùng và một danh
          sách kiểm tra ra mắt ngắn. Kết quả không tự làm mới khi bạn sửa một trường; hãy nhấn nút
          lại lần nữa. <strong>Đặt lại máy tính</strong> xóa mọi thứ. Mọi giá trị đều tính bằng
          ETH: công cụ không lấy giá ETH, và nó chạy trong trình duyệt của bạn mà không gửi yêu cầu
          mạng nào.
        </P>
        <SubSection title="Giá mong muốn là tùy chọn">
          <P>
            Bạn có thể để trống <strong>Giá ban đầu mong muốn</strong>; kết quả không phụ thuộc vào
            nó. Giá bạn nhận được luôn là lượng ETH chia cho số token trong pool. Khi bạn nhập một
            giá mục tiêu, kết quả còn hiển thị thêm <strong>ETH cần cho giá mong muốn</strong>, được
            tính ngược lại theo <C>ETH = target price × tokens for pool</C>. Ví dụ, 300.000.000
            token trong pool ở mức 0,00000005 ETH cần <C>15.0000</C> ETH, và nhập 15 ETH sẽ hiển
            thị giá <C>0.0000000500</C>. Giá mục tiêu bằng 0 hoặc âm sẽ hiển thị{" "}
            <C>Giá khởi điểm mong muốn phải là số dương. Các kết quả khác không phụ thuộc vào giá trị này.</C>{" "}
            và các kết quả khác vẫn được giữ nguyên.
          </P>
        </SubSection>
      </Section>

      <Section title="Mỗi con số được tính như thế nào">
        <Pre label="Công thức">{`
tokensForPool = totalSupply × allocation% / 100
price         = ethAmount / tokensForPool
marketCap     = tokensForPool × price        (always equals ethAmount)
FDV           = totalSupply × price          (equals ethAmount × 100 / allocation%)
lpValue       = ethAmount × 2
`}</Pre>
        <SubSection title="Ví dụ minh họa">
          <Table
            head={["Tổng cung", "% pool", "ETH", "Token trong pool", "Giá (ETH)", "Vốn hóa", "FDV", "Giá trị LP"]}
            rows={exampleRows}
          />
        </SubSection>
      </Section>

      <Section title="Kết quả dựa trên những giả định nào">
        <List>
          <Item>
            <strong>Chỉ token trong pool được lưu thông.</strong> Vốn hóa thị trường chỉ tính các
            token nằm trong pool, nên nó luôn bằng lượng ETH bạn thêm vào. Nếu token của đội ngũ,
            đợt bán hoặc airdrop được mở khóa ngay khi ra mắt, nguồn cung lưu thông và vốn hóa thực
            tế sẽ cao hơn.
          </Item>
          <Item>
            <strong>FDV tỷ lệ theo phần phân bổ.</strong> FDV là lượng ETH nhân 100 chia cho phần
            trăm của pool: với 30% trong pool, nó bằng 3,33 lần lượng ETH, với 100% nó bằng vốn hóa
            thị trường. Tỷ lệ pool nhỏ cho ra FDV cao trên một lượng thanh khoản ít ỏi.
          </Item>
          <Item>
            <strong>Giá trị LP bằng hai lần lượng ETH.</strong> Ở giá khởi điểm, phía token của
            pool có giá trị ngang với phía ETH. Khi giao dịch bắt đầu, giá trị của vị thế thay đổi
            theo giá, và một pool có ít ETH sẽ biến động mạnh sau mỗi giao dịch.{" "}
            <ToolLink id="uniswap-price-calculator" locale="vi">
              Trình tính giá Uniswap
            </ToolLink>{" "}
            cho thấy tác động giá của một giao dịch cụ thể lên các khoản dự trữ này.
          </Item>
          <Item>
            <strong>Pool constant product phủ toàn dải giá.</strong> Giá bằng ETH ÷ token đúng với
            pool kiểu Uniswap V2. Trong pool V3 hoặc V4, người tạo đặt trực tiếp giá khởi điểm, và
            một vị thế tập trung không cần hai phía theo đúng tỷ lệ này.
          </Item>
        </List>
        <P>
          Công cụ chỉ làm phép tính. Nó không cho biết một mức cung, tỷ lệ phân bổ hay mức giá có
          hợp lý cho một dự án hay không.
        </P>
      </Section>

      <Section title="Độ chính xác và giới hạn đầu vào">
        <List>
          <Item>
            <strong>Giá có 10 chữ số thập phân.</strong> Token rất rẻ sẽ bị làm tròn về 0: với tổng
            cung 1.000.000.000.000, 50% trong pool và 1 ETH, giá hiển thị <C>0.0000000000</C>,
            trong khi vốn hóa thị trường (<C>1.00</C>) và FDV (<C>2.00</C>) vẫn đúng. Hãy tự chia
            lượng ETH cho số token trong pool để có thêm chữ số.
          </Item>
          <Item>
            <strong>Số token trong pool dùng định dạng số của trình duyệt</strong> với tối đa 3
            chữ số thập phân: 33,3333% của 1.000 hiển thị <C>333.333</C>.
          </Item>
          <Item>
            <strong>Phần phân bổ phải lớn hơn 0 và tối đa là 100.</strong> Nếu không, sẽ không có
            kết quả nào và thanh phân phối hiển thị{" "}
            <C>Tỷ lệ phân bổ cho pool thanh khoản phải lớn hơn 0% và tối đa 100%. Thanh hiển thị được giới hạn trong 0-100%.</C>{" "}
            Bản thân thanh bị giới hạn trong khoảng đó, nên 101% được vẽ thành{" "}
            <C>Pool thanh khoản: 100%</C> và <C>Còn lại: 0.0%</C>, không bao giờ thành phần còn lại
            âm. Tổng cung và ETH phải là số dương; nếu không, sẽ không có kết quả nào.
          </Item>
        </List>
      </Section>

      <Section title="Từ kế hoạch đến pool">
        <P>
          Trên một sàn kiểu{" "}
          <Ext href="https://docs.uniswap.org/contracts/v2/concepts/protocol-overview/how-uniswap-works">
            Uniswap V2
          </Ext>
          , người thêm thanh khoản đầu tiên vào một cặp mới sẽ quyết định giá của nó, bằng tỷ lệ
          giữa hai lượng được nạp vào. Nếu cặp đã tồn tại và có dự trữ, router sẽ thêm thanh khoản
          theo tỷ lệ hiện có. Lần nạp đầu tiên mint ra <C>sqrt(amount0 × amount1) - 1000</C> LP
          token; 1.000 đơn vị <C>MINIMUM_LIQUIDITY</C> bị khóa vĩnh viễn.
        </P>
        <P>
          Hợp đồng nhận lượng token dưới dạng số nguyên thô, nên 300.000.000 token với 18 chữ số
          thập phân là <C>300000000</C> theo sau bởi 18 số 0.{" "}
          <ToolLink id="token-decimals-converter" locale="vi">
            Trình chuyển đổi decimals của token
          </ToolLink>{" "}
          thực hiện phép chuyển đổi đó, và{" "}
          <ToolLink id="gas-estimator" locale="vi">
            trình ước tính giá gas
          </ToolLink>{" "}
          giúp dự trù lượng ETH cho các giao dịch triển khai và thêm thanh khoản.
        </P>
        <P>
          Để xem thêm, hãy xem{" "}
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
      question: "Giá khởi điểm của một token trong liquidity pool được đặt như thế nào?",
      answer:
        "Trong một pool constant product như Uniswap V2, lần thêm thanh khoản đầu tiên quyết định giá: giá bằng lượng ETH nạp vào chia cho lượng token nạp vào. 10 ETH với 300.000.000 token cho ra khoảng 0,0000000333 ETH mỗi token.",
    },
    {
      question: "Vì sao vốn hóa thị trường ban đầu luôn bằng lượng ETH?",
      answer:
        "Trình tính giả định rằng chỉ các token trong pool được lưu thông khi ra mắt. Vốn hóa thị trường là số token đó nhân với giá, và giá là lượng ETH chia cho chính số token đó, nên kết quả là lượng ETH. Nếu có token khác được mở khóa khi ra mắt, vốn hóa thực tế sẽ cao hơn.",
    },
    {
      question: "Vốn hóa thị trường và FDV ở đây khác nhau thế nào?",
      answer:
        "Vốn hóa thị trường chỉ tính các token trong pool; giá trị pha loãng hoàn toàn tính toàn bộ nguồn cung ở cùng mức giá. Với 30% nguồn cung trong pool, FDV bằng 100 / 30, tức khoảng 3,33 lần vốn hóa thị trường.",
    },
    {
      question: "Giá ban đầu mong muốn có làm thay đổi kết quả không?",
      answer:
        "Không. Nó là tùy chọn, và giá được hiển thị luôn là lượng ETH chia cho số token trong pool. Nếu bạn nhập giá này, trình tính còn hiển thị lượng ETH cần để bắt đầu ở mức giá đó, bằng giá mục tiêu nhân với số token trong pool: 300.000.000 token trong pool ở mức 0,00000005 ETH cần 15 ETH.",
    },
  ],
};
