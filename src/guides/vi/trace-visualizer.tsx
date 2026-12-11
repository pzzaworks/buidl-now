import type { ToolGuide } from "@/guides/types";
import { C, Ext, Item, List, P, Pre, Section, Table, ToolLink } from "@/guides/blocks";

// The statistics, node labels and messages below are asserted in
// src/tools/__tests__/trace-visualizer-guide.test.tsx, using the same sample trace.

export const guide: ToolGuide = {
  heading: "Trình trực quan hóa trace giao dịch",
  features: [
    "Dán JSON của callTracer hoặc lấy trace theo transaction hash",
    "Cây lệnh gọi có thể thu gọn với các frame CALL, DELEGATECALL, STATICCALL, CREATE và CREATE2",
    "Function selector, gas đã dùng và gas limit, giá trị và lỗi cho mọi frame",
    "Frame thất bại được đánh dấu THẤT BẠI",
    "Giá trị theo ETH, tổng số lệnh gọi, độ sâu lệnh gọi tối đa và gas thực thi của giao dịch",
    "Sao chép địa chỉ, dữ liệu đầu vào và đầu ra",
  ],
  body: (
    <>
      <Section title="Trực quan hóa một call trace">
        <P>
          Trong <strong>Phương thức nhập</strong>, chọn <strong>Trace JSON</strong> để dán một trace
          bạn đã có, hoặc <strong>Hash giao dịch</strong> để lấy trace về. Ở chế độ JSON, dán kết
          quả của một trace <C>callTracer</C> rồi nhấn <strong>Phân tích &amp; Trực quan hóa</strong>.
          Ở chế độ hash, nhập hash và một RPC URL có node trả lời <C>debug_traceTransaction</C>, rồi
          nhấn <strong>Lấy &amp; Trực quan hóa</strong>. Công cụ gửi yêu cầu sau:
        </P>
        <Pre label="Yêu cầu JSON-RPC">{`
{"jsonrpc":"2.0","method":"debug_traceTransaction","params":["<tx hash>",{"tracer":"callTracer"}],"id":1}
`}</Pre>
        <P>
          Kết quả là một cây với mỗi call frame là một ô, ban đầu tất cả đều được mở rộng. Nhấp vào
          một frame có frame con để thu gọn hoặc mở rộng nó; <strong>Làm mới</strong> phía trên cây
          sẽ mở rộng lại mọi frame, ở cả hai chế độ nhập. Mỗi ô hiển thị loại lệnh gọi, bốn byte đầu
          của input dưới dạng function selector, địa chỉ <strong>Từ:</strong> và{" "}
          <strong>Đến:</strong> được rút gọn kèm nút sao chép, <strong>Gas:</strong> dưới dạng gas
          đã dùng / gas limit ở hệ thập phân, giá trị theo ETH khi khác 0 (rê chuột lên để xem số wei
          hex thô), cùng dữ liệu đầu vào và đầu ra. Một frame có trường <C>error</C> sẽ chuyển sang
          màu đỏ, nhận nhãn <strong>THẤT BẠI</strong> và hiển thị nội dung lỗi.
        </P>
      </Section>

      <Section title="Định dạng callTracer">
        <P>
          <Ext href="https://geth.ethereum.org/docs/developers/evm-tracing/built-in-tracers">callTracer</Ext>{" "}
          tích hợp sẵn của Geth trả về một object cho mỗi call frame, với các frame lồng nhau trong{" "}
          <C>calls</C>. Các con số là chuỗi hex. Những client và nhà cung cấp khác có triển khai{" "}
          <C>callTracer</C> cũng trả về cùng cấu trúc này. Một ví dụ rút gọn với ba frame lồng nhau:
        </P>
        <Pre label="Kết quả callTracer (rút gọn)">{`
{
  "type": "CALL",
  "from": "0x1111111111111111111111111111111111111111",
  "to": "0x2222222222222222222222222222222222222222",
  "value": "0xde0b6b3a7640000",
  "gas": "0x30d40",
  "gasUsed": "0xc350",
  "input": "0xa9059cbb0000...3333",
  "calls": [
    { "type": "STATICCALL", "gasUsed": "0xa28", "input": "0x70a08231...", ... },
    { "type": "DELEGATECALL", "gasUsed": "0x2710", "input": "0x12345678",
      "calls": [{ "type": "CALL", "gasUsed": "0x1388", "error": "execution reverted", ... }] }
  ]
}
`}</Pre>
        <Table
          caption="Các loại lệnh gọi trong cây"
          head={["Loại", "Ý nghĩa"]}
          rows={[
            [<C key="t">CALL</C>, "Lệnh gọi thông thường; chạy code của đích trên storage của đích và có thể gửi ETH"],
            [<C key="t">STATICCALL</C>, "Lệnh gọi chỉ đọc; mọi thay đổi trạng thái bên trong đều bị revert"],
            [<C key="t">DELEGATECALL</C>, "Chạy code của đích trên storage của bên gọi, với msg.sender và msg.value của bên gọi"],
            [<C key="t">CREATE / CREATE2</C>, "Triển khai hợp đồng; địa chỉ to là hợp đồng mới"],
          ]}
        />
        <P>
          Với ví dụ này, ô gốc hiển thị <C>0xa9059cbb</C>, <C>Gas: 50000 / 200000</C> và{" "}
          <C>Giá trị: 1 ETH</C>. Số wei hex <C>0xde0b6b3a7640000</C> được chuyển đổi chính xác,
          không làm tròn, nên ngay cả số lượng rất lớn hoặc rất nhỏ vẫn giữ mọi chữ số; với các đơn
          vị khác, hãy dùng{" "}
          <ToolLink id="eth-unit-converter" locale="vi">
            trình chuyển đổi đơn vị ETH
          </ToolLink>
          . Để biết tên của một selector, hãy tra nó trong{" "}
          <ToolLink id="method-id-finder" locale="vi">
            trình tìm method ID
          </ToolLink>
          ; để đọc các đối số, hãy giải mã input sau bốn byte đầu bằng{" "}
          <ToolLink id="abi-encoder" locale="vi">
            bộ giải mã ABI
          </ToolLink>
          .
        </P>
      </Section>

      <Section title="Đọc các số liệu thống kê cho đúng">
        <P>Phía trên cây có ba con số. Với trace mẫu, chúng là:</P>
        <Table
          caption="Số liệu thống kê của trace mẫu"
          head={["Số liệu", "Giá trị", "Cách tính"]}
          rows={[
            ["Tổng số lệnh gọi", "4", "Mọi frame, kể cả frame gốc"],
            ["Độ sâu tối đa", "2", "Mức lồng nhau của frame sâu nhất; frame gốc có độ sâu 0"],
            ["Tổng Gas", "50,000", "gasUsed của frame gốc"],
          ]}
        />
        <P>
          Tổng Gas là <C>gasUsed</C> của frame gốc, tức gas mà toàn bộ giao dịch đã dùng.{" "}
          <C>gasUsed</C> của một frame đã bao gồm gas của các lệnh gọi mà nó thực hiện, nên công cụ
          không cộng thêm các frame lồng nhau lần nữa: cộng chúng ở đây sẽ thành 50000 + 2600 +
          10000 + 5000 và tính gas lồng nhau hai lần. Trên Geth, giá trị gốc chính là{" "}
          <C>gasUsed</C> của receipt. Để xem một lệnh gọi lồng nhau tốn bao nhiêu, hãy đọc dòng{" "}
          <strong>Gas:</strong> trong ô của nó.
        </P>
      </Section>

      <Section title="Các vấn đề thường gặp">
        <List>
          <Item>
            <strong>Phương thức không tồn tại.</strong> Nhiều RPC endpoint công khai tắt namespace{" "}
            <C>debug</C>. Thông báo của node xuất hiện sau <C>Lỗi RPC:</C>. Hãy dùng một nhà cung cấp
            có hỗ trợ tracing, hoặc một node cục bộ hay một bản fork Anvil. Trace các giao dịch cũ
            cần một archive node, hoặc một node có thể thực thi lại chúng.
          </Item>
          <Item>
            <strong>Lấy dữ liệu thất bại với lỗi mạng.</strong> Yêu cầu được gửi từ trình duyệt của
            bạn, nên RPC phải cho phép yêu cầu cross-origin. Node cục bộ thường cần bật CORS.
          </Item>
          <Item>
            <strong>Sai tracer.</strong> Chỉ dán kết quả của <C>callTracer</C>. Struct logger mặc
            định (theo từng opcode) và <C>prestateTracer</C> có cấu trúc khác và sẽ cho ra một cây
            trống hoặc bị hỏng.
          </Item>
          <Item>
            <strong>JSON không hợp lệ.</strong> Thông báo từ trình phân tích của trình duyệt được
            hiển thị sau <C>Lỗi:</C>. Hãy dán object <C>result</C>, không phải toàn bộ phản hồi
            JSON-RPC.
          </Item>
          <Item>
            <strong>Không có lý do revert được giải mã.</strong> Một frame thất bại hiển thị nội dung{" "}
            <C>error</C> của tracer, chẳng hạn <C>execution reverted</C>. Sao chép{" "}
            <strong>Kết quả:</strong> của nó vào{" "}
            <ToolLink id="revert-reason-decoder" locale="vi">
              trình giải mã lý do revert
            </ToolLink>{" "}
            để đọc thông điệp hoặc custom error.
          </Item>
        </List>
      </Section>

      <Section title="Quyền riêng tư">
        <P>
          Ở chế độ Trace JSON, mọi thứ chạy trong trình duyệt của bạn và không có gì được gửi đi. Ở
          chế độ Hash giao dịch, trình duyệt của bạn gửi <C>debug_traceTransaction</C> kèm hash
          thẳng tới RPC URL bạn nhập, nên nhà cung cấp đó thấy bạn đã trace giao dịch nào. Không có
          máy chủ nào của Buidl Now! tham gia. Với một <C>DELEGATECALL</C> bạn tìm thấy trong trace,{" "}
          <ToolLink id="delegatecall-analyzer" locale="vi">
            trình phân tích delegatecall
          </ToolLink>{" "}
          giúp kiểm tra bố cục storage.
        </P>
      </Section>
    </>
  ),
  faqs: [
    {
      question: "Làm thế nào để lấy trace của một giao dịch?",
      answer:
        "Gọi debug_traceTransaction với transaction hash và {\"tracer\":\"callTracer\"} trên một node có mở namespace debug, ví dụ bằng cast rpc hoặc curl. Dán object result vào công cụ, hoặc để công cụ tự gửi yêu cầu ở chế độ Hash giao dịch.",
    },
    {
      question: "Tại sao RPC của tôi báo debug_traceTransaction không khả dụng?",
      answer:
        "Tracing rất tốn tài nguyên, nên nhiều endpoint công khai tắt namespace debug. Hãy dùng gói của nhà cung cấp có bao gồm tracing, tự chạy node với debug được bật, hoặc trace trên một bản fork cục bộ. Các giao dịch cũ cũng cần archive node hoặc một node có thể thực thi lại các block lịch sử.",
    },
    {
      question: "Tổng Gas có phải là lượng gas giao dịch của tôi đã dùng không?",
      answer:
        "Đúng. Tổng Gas là gasUsed của frame gốc, vốn đã bao gồm gas của mọi lệnh gọi lồng nhau, nên gas lồng nhau không bị tính hai lần. Trên Geth nó bằng gasUsed của receipt. Dòng Gas của mỗi ô cho thấy lệnh gọi đó và các lệnh gọi con của nó đã dùng bao nhiêu.",
    },
    {
      question: "Một frame THẤT BẠI màu đỏ có nghĩa là gì?",
      answer:
        "callTracer đã đánh dấu frame đó với một lỗi, chẳng hạn execution reverted hoặc out of gas. Một lệnh gọi bên trong thất bại không phải lúc nào cũng làm giao dịch thất bại: bên gọi có thể bắt lỗi và tiếp tục. Hãy kiểm tra xem frame gốc có cũng bị đánh dấu THẤT BẠI hay không.",
    },
  ],
};
