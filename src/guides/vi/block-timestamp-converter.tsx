import type { ToolGuide } from "@/guides/types";
import { C, Ext, Item, List, P, Pre, Section, Table, ToolLink } from "@/guides/blocks";

// Every result below is asserted in
// src/tools/__tests__/block-timestamp-converter-guide.test.tsx. The reference pair
// (block 20,000,000 at 1717281407), the real timestamps of blocks 21,000,000
// (1729345547) and 18,000,000 (1693066895) and the built-in references are
// mainnet block headers.

export const guide: ToolGuide = {
  heading: "Công cụ chuyển đổi số block sang timestamp",
  features: [
    "Ước tính timestamp của một số block",
    "Ước tính số block tại một Unix timestamp hoặc một ngày",
    "Thời gian block của Ethereum, Polygon, BSC, Arbitrum và Optimism",
    "Block tham chiếu gần đây tích hợp sẵn cho mỗi chain, hoặc điểm tham chiếu của riêng bạn",
    "Chấp nhận số có dấu phân cách hàng nghìn",
    "Số block mỗi ngày của chain đã chọn",
    "Chạy trong trình duyệt của bạn",
  ],
  body: (
    <>
      <Section title="Ước tính thời điểm của một block hoặc block của một thời điểm">
        <P>
          Chọn một chain trong <strong>Chọn chain</strong>, rồi chọn chế độ:{" "}
          <strong>Block → Timestamp</strong> hoặc <strong>Timestamp → Block</strong>. Nhập{" "}
          <strong>Số block</strong> (hoặc <strong>Timestamp mục tiêu (Unix)</strong> hay{" "}
          <strong>Ngày mục tiêu</strong>) rồi nhấn <strong>Chuyển đổi</strong>. Kết quả hiển thị
          block hoặc Unix timestamp ước tính, ngày giờ theo múi giờ của trình duyệt kèm dạng ISO
          8601 UTC bên dưới, số block mỗi ngày và thời gian block đã dùng.
        </P>
        <P>
          Công cụ không truy vấn chain. Nó nhân một thời gian block cố định của mỗi chain với
          khoảng cách tới một điểm tham chiếu, tức một block có timestamp đã biết:
        </P>
        <Pre label="Công thức">{`
timestamp = referenceTimestamp + (block - referenceBlock) * blockTime
block     = referenceBlock + floor((timestamp - referenceTimestamp) / blockTime)
`}</Pre>
        <P>
          Nếu bạn để trống <strong>Block tham chiếu</strong> và{" "}
          <strong>Timestamp tham chiếu</strong>, công cụ dùng một block gần đây của chain đã chọn
          có timestamp header được tích hợp sẵn, và một ghi chú dưới kết quả cho biết đó là block
          nào. Điền cả hai trường để dùng điểm tham chiếu của riêng bạn; chỉ điền một trường sẽ
          gây lỗi.
        </P>
        <Table
          caption="Thời gian block và mốc tham chiếu tích hợp sẵn"
          head={["Chain", "Thời gian block được dùng", "Số block mỗi ngày", "Mốc tham chiếu tích hợp sẵn"]}
          rows={[
            ["Ethereum", "12 s", "7,200", "block 26,600,000 tại 1796908139"],
            ["Polygon", "1.5 s", "57,600", "block 98,800,000 tại 1796905507"],
            ["BSC", "0.45 s", "192,000", "block 138,000,000 tại 1796666834"],
            ["Arbitrum", "0.25 s", "345,600", "block 530,000,000 tại 1796360537"],
            ["Optimism", "2 s", "43,200", "block 160,000,000 tại 1795598777"],
          ]}
        />
        <P>
          Các trường số chấp nhận dấu phân cách hàng nghìn, nên <C>20,000,000</C>,{" "}
          <C>20_000_000</C> và <C>20 000 000</C> đều có nghĩa là block 20.000.000. Bất kỳ giá trị
          nào khác không phải số nguyên, như <C>20abc</C> hoặc <C>1,0000</C>, đều bị từ chối kèm
          thông báo lỗi. Việc chuyển chain hoặc chế độ sẽ xóa kết quả nhưng giữ lại những gì bạn
          đã nhập, kể cả điểm tham chiếu. Mọi thứ được tính trong trình duyệt của bạn, và không
          dữ liệu nào bạn nhập được gửi đi đâu cả.
        </P>
      </Section>

      <Section title="Một ví dụ minh họa và mức độ sai lệch">
        <P>
          Block Ethereum 20.000.000 có timestamp header là <C>1717281407</C>. Dùng nó làm điểm
          tham chiếu, block 21.000.000 cho ra:
        </P>
        <Pre label="Block → Timestamp, Ethereum">{`
Reference Block      20000000
Reference Timestamp  1717281407
Block Number         21000000

Unix Timestamp       1729281407
ISO:                 2024-10-18T19:56:47.000Z
`}</Pre>
        <P>
          Timestamp thật của block 21.000.000 là <C>1729345547</C>, muộn hơn 64.140 giây (gần 18
          giờ). Ethereum có một slot mỗi 12 giây, nhưng một số slot không có block, nên một triệu
          block mất nhiều hơn 12 triệu giây. Theo chiều ngược lại, timestamp thật{" "}
          <C>1729345547</C> chuyển thành block <C>21,005,345</C> thay vì 21.000.000.
        </P>
        <P>
          Sai số tăng theo khoảng cách tới điểm tham chiếu. Khi để trống các trường tham chiếu,
          cùng timestamp đó được đếm ngược từ block tích hợp sẵn 26.600.000 và rơi vào block{" "}
          <C>20,969,784</C>, còn block 18.000.000 cho ra <C>1693708139</C>{" "}
          (2023-09-03T02:28:59Z), muộn hơn 641.244 giây (khoảng 7,4 ngày) so với timestamp thật{" "}
          <C>1693066895</C>. Với các block cũ, hãy nhập điểm tham chiếu gần mục tiêu của bạn. Các
          chain cũng bị lệch vì những lý do riêng:
        </P>
        <List>
          <Item>
            <strong>Arbitrum</strong> tạo block khi giao dịch đến, không theo một đồng hồ cố định,
            nên 0,25 giây chỉ là giá trị trung bình tương đối. Tài liệu{" "}
            <Ext href="https://docs.arbitrum.io/build-decentralized-apps/arbitrum-vs-ethereum/block-numbers-and-time">
              về số block và thời gian
            </Ext>{" "}
            của nó cũng giải thích vì sao <C>block.number</C> bên trong một hợp đồng ở đó lại trả
            về số block của Ethereum.
          </Item>
          <Item>
            <strong>BNB Smart Chain</strong> và <strong>Polygon</strong> đã rút ngắn khoảng thời
            gian giữa các block trong những lần hard fork trước đây (BSC bắt đầu với 3 giây,
            Polygon khoảng 2 giây), nên thời gian block hiện tại không đúng với các block cũ hơn.
            Hãy dùng điểm tham chiếu gần mục tiêu của bạn.
          </Item>
          <Item>
            <strong>Ethereum</strong> trước The Merge (block 15.537.394) có các block proof-of-work
            với thời gian trung bình khoảng 13 giây. Hãy giữ điểm tham chiếu ở cùng phía của block
            đó với mục tiêu của bạn.
          </Item>
        </List>
      </Section>

      <Section title="Những lỗi thường gặp">
        <List>
          <Item>
            <strong>Nhấn Dùng hiện tại mà không có block tương ứng.</strong>{" "}
            <strong>Dùng hiện tại</strong> chỉ điền timestamp tham chiếu bằng thời gian hiện tại.
            Block tham chiếu phải là số block mới nhất của chain tại thời điểm đó, lấy từ explorer
            hoặc một node; khi chỉ một trong hai trường được điền, công cụ sẽ yêu cầu trường còn
            lại.
          </Item>
          <Item>
            <strong>Mili giây thay vì giây.</strong> Timestamp của block là giây Unix, 10 chữ số
            với các ngày hiện tại. Một giá trị 13 chữ số từ <C>Date.now()</C> của JavaScript là
            tính bằng mili giây.
          </Item>
          <Item>
            <strong>Điểm tham chiếu từ chain khác.</strong> Điểm tham chiếu phải lấy từ chain đã
            chọn trong <strong>Chọn chain</strong>; một số block từ chain này chẳng có ý nghĩa gì
            trên chain khác.
          </Item>
        </List>
        <P>
          <strong>Ngày mục tiêu</strong> được hiểu là nửa đêm UTC: <C>2024-10-19</C> trở thành{" "}
          <C>1729296000</C>, chuyển thành block <C>21,001,216</C> với mốc tham chiếu block
          20.000.000 ở trên. Ước tính số block được làm tròn xuống, và một thời điểm trước block
          đầu tiên của chain sẽ bị từ chối.
        </P>
      </Section>

      <Section title="Lấy giá trị chính xác">
        <P>
          Mỗi block header lưu timestamp của chính nó, nên khi bạn cần giá trị thật thay vì ước
          tính, hãy hỏi một node. Phương thức JSON-RPC{" "}
          <Ext href="https://ethereum.org/en/developers/docs/apis/json-rpc/#eth_getblockbynumber">
            eth_getBlockByNumber
          </Ext>{" "}
          trả về nó dưới dạng hex, và{" "}
          <Ext href="https://getfoundry.sh/cast/overview">cast của Foundry</Ext> có lệnh cho cả
          hai chiều:
        </P>
        <Pre label="Shell (Foundry)">{`
# Timestamp of a block
cast block 21000000 --field timestamp --rpc-url $RPC_URL

# Block closest to a timestamp
cast find-block 1729345547 --rpc-url $RPC_URL
`}</Pre>
        <P>
          Bản ước tính vẫn hữu ích cho việc lập kế hoạch: một timelock 2 ngày bao trùm bao nhiêu
          block, hoặc một cuộc bỏ phiếu quản trị kết thúc tại một block nhất định sẽ đóng vào
          khoảng khi nào. Để chuyển kết quả Unix sang các định dạng khác, hãy dùng{" "}
          <ToolLink id="epoch-converter" locale="vi">
            trình chuyển đổi Unix timestamp
          </ToolLink>
          . Với các khoảng trễ tính bằng giây,{" "}
          <ToolLink id="timelock-transaction-builder" locale="vi">
            trình tạo giao dịch timelock
          </ToolLink>{" "}
          giúp bạn chuẩn bị lời gọi được lên lịch.
        </P>
      </Section>
    </>
  ),
  faqs: [
    {
      question: "Làm thế nào để chuyển số block Ethereum sang ngày tháng?",
      answer:
        "Để có câu trả lời chính xác, hãy đọc block header: eth_getBlockByNumber trả về timestamp của nó tính bằng giây Unix. Để có ước tính, hãy nhập block vào công cụ chuyển đổi này; nó cộng 12 giây cho mỗi block trên Ethereum, đếm từ một block gần đây tích hợp sẵn hoặc từ block và timestamp tham chiếu mà bạn nhập.",
    },
    {
      question: "Mỗi ngày có bao nhiêu block được tạo ra?",
      answer:
        "Với thời gian block mà công cụ này dùng: 7.200 trên Ethereum (12 s), 57.600 trên Polygon (1,5 s), 192.000 trên BSC (0,45 s), 345.600 trên Arbitrum (0,25 s) và 43.200 trên Optimism (2 s). Số lượng thực tế khác đi, vì Ethereum bỏ lỡ một số slot và Arbitrum tạo block theo nhu cầu.",
    },
    {
      question: "Tại sao bản ước tính khác với block explorer?",
      answer:
        "Công cụ giả định mọi block mất đúng bằng thời gian block của chain. Chain thật bỏ qua slot, tạo block không đều hoặc đã thay đổi thời gian block trong một hard fork, nên sai số tăng theo khoảng cách tới block tham chiếu. Từ block 20.000.000 đến 21.000.000 trên Ethereum, bản ước tính sớm khoảng 18 giờ.",
    },
    {
      question: "Tôi có cần block tham chiếu không?",
      answer:
        "Không. Nếu không có, công cụ đếm từ một block gần đây của chain đã chọn có timestamp header đã biết. Với các block hoặc ngày cách xa block đó, hãy nhập một block tham chiếu cùng timestamp của nó gần mục tiêu để có ước tính tốt hơn.",
    },
    {
      question: "Công cụ chuyển đổi có gọi tới RPC node không?",
      answer:
        "Không. Nó thực hiện phép tính trong trình duyệt của bạn từ các thời gian block cố định và điểm tham chiếu tích hợp sẵn hoặc do bạn nhập, và không gửi gì qua mạng.",
    },
  ],
};
