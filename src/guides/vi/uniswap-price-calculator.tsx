import type { ToolGuide } from "@/guides/types";
import { C, Ext, Item, List, P, PageLink, Pre, Section, SubSection, Table, ToolLink } from "@/guides/blocks";

// Every result below is asserted in src/tools/__tests__/uniswap-price-calculator-guide.test.tsx:
// the swap results against the rendered tool and the Uniswap V2 getAmountOut integer formula,
// the sqrtPriceX96 and tick values against the Uniswap V3 price formulas.
const feeRows = [
  ["0.01%", "998.901199", "0.100000", "0.0999"],
  ["0.05%", "998.501997", "0.500000", "0.0999"],
  ["0.3%", "996.006981", "3.000000", "0.0996"],
  ["1.0%", "989.020869", "10.000000", "0.0989"],
].map(([tier, out, fee, impact]) => [
  tier,
  <C key="o">{out}</C>,
  <C key="f">{fee}</C>,
  <C key="i">{impact}</C>,
]);

export const guide: ToolGuide = {
  heading: "Công cụ tính giá swap và tác động giá Uniswap V2",
  features: [
    "Lượng nhận được từ swap dựa trên dự trữ của pool, theo công thức tích không đổi của Uniswap V2 (x * y = k)",
    "Giá giao ngay (giá giữa) của token1 tính theo token0",
    "Phí và tác động giá được hiển thị thành hai giá trị riêng",
    "Impermanent loss ứng với mức biến động giá mà giao dịch gây ra",
    "Các mức phí 0.01%, 0.05%, 0.3% và 1%, tất cả đều áp dụng vào công thức V2",
  ],
  body: (
    <>
      <Section title="Tính một lệnh swap từ dự trữ của pool">
        <P>
          Nhập <strong>Dự trữ Token0</strong> và <strong>Dự trữ Token1</strong> của pool,{" "}
          <strong>Lượng vào (Token0)</strong> mà bạn muốn bán, chọn một <strong>Phí pool</strong>{" "}
          (0.01%, 0.05%, 0.3% hoặc 1.0%, mặc định chọn sẵn 0.3%) rồi nhấn{" "}
          <strong>Tính giá &amp; Kết quả</strong>. Công cụ hiển thị:
        </P>
        <List>
          <Item>
            <strong>Giá (Token1 mỗi Token0)</strong>: giá giữa (giá giao ngay) trước giao dịch,
            reserve1 ÷ reserve0.
          </Item>
          <Item>
            <strong>Lượng ra (Token1)</strong>: lượng mà lệnh swap trả về sau khi trừ phí.
          </Item>
          <Item>
            <strong>Phí (Token0)</strong>: phần đầu vào mà pool giữ lại cho nhà cung cấp thanh
            khoản, amountIn × fee.
          </Item>
          <Item>
            <strong>Tác động giá (%)</strong>: giá khớp lệnh thấp hơn giá giữa bao nhiêu, không
            tính phí.
          </Item>
          <Item>
            <strong>Tổn thất tạm thời (%)</strong>: khoản lỗ mà nhà cung cấp thanh khoản sẽ chịu nếu
            giá dừng lại ở mức mà giao dịch này để lại.
          </Item>
        </List>
        <P>
          Lệnh swap luôn đi từ token0 sang token1; để mô phỏng chiều ngược lại, hãy hoán đổi hai
          giá trị dự trữ. Dự trữ và số lượng là các số thông thường theo đơn vị bạn chọn, thường
          là số token nguyên, và không có dữ liệu nào được đọc từ chuỗi. Kết quả không tự cập nhật
          khi bạn sửa đầu vào, nên hãy nhấn nút lại. Nếu một giá trị dự trữ hoặc số lượng bị bỏ
          trống, bằng không hoặc âm, kết quả sẽ biến mất mà không có thông báo nào.{" "}
          <strong>Đặt lại máy tính</strong> xóa mọi thứ. Phép tính chạy trong trình duyệt của bạn
          mà không có yêu cầu mạng nào.
        </P>
      </Section>

      <Section title="Công thức tích không đổi">
        <P>
          Một pool <Ext href="https://uniswap.org/whitepaper.pdf">Uniswap V2</Ext> giữ cho tích
          của hai giá trị dự trữ, <C>x * y = k</C>, không đổi qua mỗi lệnh swap, sau khi đã trừ
          phí khỏi đầu vào. Công cụ áp dụng đúng quy tắc này, và chỉ quy tắc này:
        </P>
        <Pre label="Công thức">{`
fee              = amountIn × fee%
amountInAfterFee = amountIn - fee
amountOut        = amountInAfterFee × reserve1 / (reserve0 + amountInAfterFee)
executionPrice   = amountOut / amountInAfterFee
priceImpact      = (midPrice - executionPrice) / midPrice × 100
                 = amountInAfterFee / (reserve0 + amountInAfterFee) × 100
`}</Pre>
        <P>
          Các hợp đồng V2 tính đầu ra bằng số nguyên, với phí 0.3% được viết thành 997/1000:{" "}
          <C>amountIn * 997 * reserveOut / (reserveIn * 1000 + amountIn * 997)</C>. Với pool dưới
          đây, cả hai cách đều cho ra 197.4316 token.
        </P>
        <SubSection title="Ví dụ thực tế">
          <P>
            Với dự trữ 10,000 token0 và 20,000 token1, swap 100 token0 ở mức 0.3% cho giá{" "}
            <C>2.000000</C>, đầu ra <C>197.431607</C> token1, phí <C>0.300000</C> token0, tác động
            giá <C>0.9872</C>% và impermanent loss <C>0.0049</C>%. Nếu không có phí hay trượt giá,
            100 token0 sẽ mua được 200 token1. Trong 2.57 token bị hụt, 0.60 là phí (0.3 token0 ở
            giá giữa 2) và 1.97 là phần dịch chuyển dọc theo đường cong, chính là thứ mà tác động
            giá đo lường: 99.7 token0 đến được pool mua ở giá 1.980257 thay vì 2.
          </P>
          <P>
            Mức phí quan trọng nhất ở các pool sâu, nơi tác động giá rất nhỏ. Swap 1,000 vào một
            pool có 1,000,000 và 1,000,000:
          </P>
          <Table head={["Phí pool", "Lượng ra", "Phí (Token0)", "Tác động giá (%)"]} rows={feeRows} />
        </SubSection>
      </Section>

      <Section title="Cách đọc kết quả">
        <SubSection title="Phí và tác động giá là hai thứ riêng biệt">
          <P>
            Phí được tính trên đầu vào và hiển thị ở <strong>Phí (Token0)</strong>. Tác động giá
            không tính phí: nó so sánh giá khớp lệnh của phần đầu vào đến được pool, amountOut ÷
            amountInAfterFee, với giá giữa. Trong pool sâu ở trên, tác động giá luôn ở gần 0.1%
            với mọi mức phí trong khi phí tăng từ 0.1 lên 10 token0, nên đầu ra thấp hơn ở các mức
            phí cao là do phí, không phải do giá dịch chuyển nhiều hơn. Để thấy tổng chi phí so với
            giá giữa, hãy cộng phần trăm phí vào tác động giá; ở các mức phí cao hơn, lượng đến
            được pool ít hơn một chút, nên bản thân tác động giá giảm nhẹ.
          </P>
        </SubSection>
        <SubSection title="Impermanent loss do biến động giá của giao dịch">
          <P>
            Sau lệnh swap, pool giữ reserve0 + amountIn (phí ở lại trong pool) và reserve1 -
            amountOut. Công cụ lấy tỷ lệ r giữa giá mới và giá cũ rồi áp dụng công thức chuẩn{" "}
            <C>2 × √r / (1 + r) - 1</C>, hiển thị dưới dạng phần trăm dương. Đó là khoản lỗ so với
            việc chỉ đơn giản nắm giữ cả hai token, chưa tính phí thu được, nếu giá dừng lại ở đó.
            Một giao dịch nhỏ hầu như không làm nó thay đổi (<C>0.0000</C>% trong pool sâu ở trên),
            trong khi swap 1,000 vào một pool có 1,000 và 1,000 trả về <C>499.248873</C> sau phí{" "}
            <C>3.000000</C>, có tác động giá <C>49.9249</C>% và làm giá dịch chuyển đủ để gây ra
            impermanent loss <C>19.9640</C>%.
          </P>
        </SubSection>
      </Section>

      <Section title="Chỉ có toán học V2, kèm các mức phí V3">
        <P>
          Công cụ tính này triển khai toán học tích không đổi của Uniswap V2 và không gì khác. Một
          pool V2 luôn thu 0.3%; 0.01%, 0.05% và 1% là các mức phí của{" "}
          <Ext href="https://docs.uniswap.org/contracts/v3/overview">Uniswap V3</Ext>, được đưa vào
          để bạn so sánh phí, nhưng chúng được áp dụng vào cùng công thức V2. Các pool V3 và V4 tập
          trung thanh khoản vào các khoảng giá, và pool V4 có thể chạy hook làm thay đổi lệnh swap.
          Khi một lệnh swap V3 vẫn nằm trong khoảng hiện tại, pool hoạt động giống một pool V2 với
          dự trữ “ảo” lớn hơn, nhưng công cụ không thể biết thanh khoản đó nằm ở đâu, nên với pool
          V3 hoặc V4 hãy coi kết quả là ước tính sơ bộ. Để có báo giá chính xác, hãy gọi hợp đồng
          Quoter của pool hoặc mô phỏng lệnh swap.
        </P>
      </Section>

      <Section title="Đọc giá V3 từ sqrtPriceX96 và tick">
        <P>
          Công cụ tính không đọc trạng thái pool V3, nhưng bạn thường cần chuyển trạng thái đó
          thành giá trước khi dùng được. Một pool V3 lưu <C>sqrtPriceX96</C>, căn bậc hai của giá
          dưới dạng số dấu phẩy cố định Q64.96, và <C>tick</C> hiện tại. Cả hai đều mô tả token1
          trên mỗi token0 theo đơn vị thô, nên vẫn phải áp dụng số chữ số thập phân của token:
        </P>
        <Pre label="Công thức">{`
rawPrice   = (sqrtPriceX96 / 2^96)^2     = 1.0001^tick
humanPrice = rawPrice × 10^(decimals0 - decimals1)     (token1 per token0)
`}</Pre>
        <P>
          Ví dụ: trong pool USDC/WETH, token0 là USDC (6 chữ số thập phân) vì địa chỉ của nó xếp
          trước, và token1 là WETH (18 chữ số thập phân). Ở mức giá ví dụ 2,000 USDC cho mỗi WETH:
        </P>
        <Pre label="USDC/WETH ở một mức giá ví dụ">{`
sqrtPriceX96 = 1771595571142957102961017161607260
rawPrice     = (sqrtPriceX96 / 2^96)^2 = 500000000
humanPrice   = 500000000 × 10^(6 - 18) = 0.0005 WETH per USDC
inverted     = 1 / 0.0005              = 2000 USDC per WETH

tick 200311  → 1.0001^200311 × 10^-12  → about 2000.04 USDC per WETH
tick 200312  →                            about 1999.84 USDC per WETH
`}</Pre>
        <P>
          Mỗi tick là một bước giá 0.01%, và vì USDC là token0 nên tick cao hơn nghĩa là giá WETH
          tính bằng đô la thấp hơn. Để dùng công cụ tính với một pool như vậy, trước tiên hãy đổi
          các số lượng sang số token nguyên, ví dụ bằng{" "}
          <ToolLink id="token-decimals-converter" locale="vi">
            công cụ chuyển đổi số thập phân token
          </ToolLink>
          .
        </P>
      </Section>

      <Section title="Những lỗi thường gặp">
        <List>
          <Item>
            <strong>Thứ tự token.</strong> Trên chuỗi, token0 là token có địa chỉ nhỏ hơn, không
            phải token được liệt kê đầu tiên trên giao diện. Hãy đặt mỗi giá trị dự trữ vào đúng
            ô, nếu không giá sẽ bị đảo ngược.
          </Item>
          <Item>
            <strong>Lẫn lộn đơn vị.</strong> <C>getReserves()</C> trả về số nguyên thô. Bạn có thể
            nhập giá trị thô, nhưng khi đó Lượng vào cũng phải là đơn vị token0 thô, và Giá cùng
            Lượng ra sẽ ở đơn vị thô. Tác động giá và impermanent loss là tỷ lệ nên kết quả như
            nhau theo cả hai cách.
          </Item>
          <Item>
            <strong>Dùng kết quả làm đầu ra tối thiểu.</strong> Công cụ dùng số dấu phẩy động của
            JavaScript. Như vậy là đủ cho một ước tính, nhưng với một lệnh swap thật, hãy tính{" "}
            <C>amountOutMin</C> bằng số nguyên từ trạng thái on-chain mới nhất, kèm biên độ trượt
            giá.
          </Item>
        </List>
      </Section>

      <Section title="Công cụ liên quan">
        <List>
          <Item>
            Lên kế hoạch giá khởi điểm, vốn hóa thị trường và FDV của một pool bằng{" "}
            <ToolLink id="token-launch-calculator" locale="vi">
              công cụ tính ra mắt token
            </ToolLink>
            .
          </Item>
          <Item>
            Ước tính chi phí của chính giao dịch swap bằng{" "}
            <ToolLink id="gas-estimator" locale="vi">
              công cụ ước tính giá gas
            </ToolLink>
            .
          </Item>
        </List>
        <P>
          Để xem thêm, hãy xem{" "}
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
      question: "Đầu ra của một lệnh swap Uniswap V2 được tính như thế nào?",
      answer:
        "Trừ phí khỏi đầu vào, sau đó amountOut = amountInWithFee × reserveOut / (reserveIn + amountInWithFee). Với dự trữ 10,000 và 20,000, swap 100 token ở mức 0.3% trả về khoảng 197.43 token.",
    },
    {
      question: "Tác động giá có bao gồm phí pool không?",
      answer:
        "Không. Phí được hiển thị trên một dòng riêng dưới dạng một lượng token0, còn tác động giá so sánh giá khớp lệnh của đầu vào sau phí, tức amountOut chia cho amountInAfterFee, với giá giữa. Với dự trữ 10,000 và 20,000, swap 100 token ở mức 0.3% có phí 0.3 token0 và tác động giá 0.9872%.",
    },
    {
      question: "Công cụ tính có hỗ trợ pool Uniswap V3 không?",
      answer:
        "Không. Nó cung cấp các mức phí V3 là 0.01%, 0.05% và 1% bên cạnh mức phí V2 là 0.3%, nhưng luôn dùng công thức tích không đổi của V2 trên các giá trị dự trữ bạn nhập. Nó không mô phỏng thanh khoản tập trung, tick, sqrtPriceX96 hay hook V4, nên kết quả cho pool V3 và V4 chỉ là ước tính sơ bộ.",
    },
    {
      question: "Làm thế nào để chuyển sqrtPriceX96 thành giá?",
      answer:
        "Chia sqrtPriceX96 cho 2^96 rồi bình phương để được token1 trên mỗi token0 theo đơn vị thô, sau đó nhân với 10^(decimals0 - decimals1). Với pool USDC/WETH, giá thô 500000000 thành 0.0005 WETH cho mỗi USDC, tức là 2,000 USDC cho mỗi WETH.",
    },
  ],
};
