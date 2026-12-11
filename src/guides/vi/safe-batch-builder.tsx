import type { ToolGuide } from "@/guides/types";
import {
  C,
  Ext,
  Item,
  List,
  P,
  PageLink,
  Pre,
  Section,
  SubSection,
  Table,
  ToolLink,
} from "@/guides/blocks";

// The JSON, calldata and messages below are asserted in
// src/tools/__tests__/safe-batch-builder-guide.test.tsx (clock fixed at
// 1767225600000 ms). The file format, checksum and import behaviour of Safe's
// Transaction Builder are taken from its source, safe-global/safe-react-apps
// (apps/tx-builder).

const exampleJson = `
{
  "version": "1.0",
  "chainId": "1",
  "createdAt": 1767225600000,
  "meta": {
    "name": "Custom Transaction Batch",
    "description": "Generated with BUIDL NOW Safe Batch Builder",
    "txBuilderVersion": "1.18.3",
    "createdFromSafeAddress": "",
    "createdFromOwnerAddress": "",
    "checksum": "0x009e1a59f36dd7f74512f4881e2511761fd94daed40b4312c6fde319c3f4369b"
  },
  "transactions": [
    {
      "to": "0x70997970C51812dc3A010C7d01b50e0d17dc79C8",
      "value": "10000000000000000",
      "data": "0x",
      "contractMethod": null,
      "contractInputsValues": null
    },
    {
      "to": "0xA0b86991c6218b36c1d19D4a2e9Eb0cE3606eB48",
      "value": "0",
      "data": "0xa9059cbb0000000000000000000000003c44cdddb6a900fa2b585dd299e03d12fa4293bc00000000000000000000000000000000000000000000000000000000000f4240",
      "contractMethod": null,
      "contractInputsValues": null
    }
  ]
}
`;

export const guide: ToolGuide = {
  heading: "Trình xây dựng giao dịch hàng loạt Safe",
  features: [
    "Số lượng giao dịch tùy ý, mỗi giao dịch có địa chỉ to, giá trị tính bằng wei và calldata hex",
    "Bộ chọn mạng cho chainId, hoặc nhập chain ID tùy chỉnh bất kỳ",
    "Tệp batch theo định dạng Safe Transaction Builder, với cùng meta.checksum mà ứng dụng ghi ra",
    "Tải xuống dưới dạng tệp .json để thả vào Transaction Builder, hoặc sao chép JSON",
    "Kiểm tra mọi địa chỉ, giá trị và calldata trước khi tạo",
  ],
  body: (
    <>
      <Section title="Xây dựng một batch giao dịch Safe">
        <P>
          Chọn <strong>Mạng</strong> của Safe (hoặc <strong>Khác (nhập chain ID)</strong> để gõ{" "}
          <strong>Chain ID</strong>). Mỗi thẻ là một giao dịch: điền <strong>Địa chỉ nhận (to)</strong>,{" "}
          <strong>Giá trị (tính bằng Wei)</strong> và <strong>Dữ liệu (hex)</strong>, rồi nhấn{" "}
          <strong>+ Thêm giao dịch</strong> cho giao dịch tiếp theo (<strong>Xóa</strong> loại bỏ
          một thẻ khi có nhiều hơn một thẻ). Nhấn <strong>Tạo batch</strong> để nhận{" "}
          <strong>Kết quả JSON batch</strong>.
        </P>
        <P>
          Đầu ra là một tệp batch cho ứng dụng{" "}
          <Ext href="https://github.com/safe-global/safe-react-apps/tree/main/apps/tx-builder">Transaction Builder</Ext>{" "}
          của Safe. Transaction Builder nhập tệp, không nhập văn bản được dán: nhấn{" "}
          <strong>Tải tệp JSON</strong> để lưu thành <C>safe-batch-1.json</C> (con số là chain ID),
          mở Transaction Builder trong Safe của bạn rồi kéo thả tệp vào đó, hoặc nhấp vào vùng thả
          của nó để chọn tệp. Sau đó Safe đề xuất tất cả giao dịch như một giao dịch multisig duy
          nhất mà các owner chỉ cần ký một lần. Nếu bất kỳ lệnh gọi nào trong batch bị revert, cả
          batch sẽ revert.
        </P>
        <P>
          Công cụ chạy trong trình duyệt của bạn và không gửi yêu cầu mạng nào. Nó không kết nối
          với Safe hay ví của bạn, và không kiểm tra xem calldata có làm đúng điều bạn muốn hay
          không.
        </P>
      </Section>

      <Section title="Ví dụ minh họa: gửi ETH và USDC trong một batch">
        <P>
          Mạng Ethereum (chain ID 1). Giao dịch 1 gửi 0,01 ETH (<C>10000000000000000</C> wei) với
          data rỗng. Giao dịch 2 gọi hợp đồng USDC trên mainnet với value <C>0</C> và calldata của{" "}
          <C>transfer(0x3C44CdDdB6a900fa2b585dd299e03d12FA4293BC, 1000000)</C>, tức là 1 USDC vì
          USDC có 6 chữ số thập phân. Cả hai người nhận đều là tài khoản test công khai của
          Hardhat/Anvil.
        </P>
        <Pre label="Kết quả JSON batch">{exampleJson}</Pre>
        <P>
          Calldata là selector <C>0xa9059cbb</C> theo sau là người nhận và số lượng, mỗi phần được
          đệm thành 32 byte. <C>createdAt</C> là thời điểm bạn nhấn <strong>Tạo batch</strong>, tính
          bằng mili giây, nên checksum thay đổi sau mỗi lần tạo.
        </P>
      </Section>

      <Section title="Định dạng tệp batch">
        <Table
          head={["Trường", "Công cụ ghi gì", "Ghi chú"]}
          rows={[
            [<C key="f">version</C>, <C key="w">&quot;1.0&quot;</C>, "Phiên bản định dạng tệp batch"],
            [<C key="f">chainId</C>, "Mạng đã chọn, dưới dạng chuỗi", "Chain ID thập phân"],
            [<C key="f">createdAt</C>, "Thời gian hiện tại tính bằng ms", "Chỉ mang tính thông tin"],
            [<C key="f">meta.txBuilderVersion</C>, <C key="w">&quot;1.18.3&quot;</C>, "Phiên bản Transaction Builder có định dạng mà tệp này tuân theo"],
            [<C key="f">meta.createdFrom…Address</C>, <C key="w">&quot;&quot;</C>, "Công cụ không biết Safe hay owner của bạn"],
            [<C key="f">meta.checksum</C>, "keccak256 của batch", "Xem bên dưới"],
            [<C key="f">transactions[].to</C>, "Địa chỉ của bạn, đúng như đã gõ", "Có checksum hoặc toàn chữ thường"],
            [<C key="f">transactions[].value</C>, "Giá trị của bạn, dưới dạng chuỗi", "Wei, dạng số nguyên"],
            [<C key="f">transactions[].data</C>, "Calldata của bạn", <><C>0x</C> cho một lần chuyển thông thường</>],
            [<C key="f">contractMethod</C>, <C key="w">null</C>, "Công cụ không nhận ABI"],
          ]}
        />
        <P>
          Không có trường <C>operation</C>: định dạng này không có trường đó, và Transaction Builder
          đề xuất mọi mục như một lệnh gọi thông thường.
        </P>
        <SubSection title="Checksum">
          <P>
            Khi nhập, Transaction Builder tính lại <C>meta.checksum</C> và, nếu nó bị thiếu hoặc
            không khớp, cảnh báo rằng batch chứa các thuộc tính đã bị thay đổi. Công cụ tính nó
            giống hệt <C>checksum.ts</C> của ứng dụng: batch không có <C>meta.checksum</C> và có{" "}
            <C>meta.name</C> đặt thành <C>null</C> được tuần tự hóa với các khóa đã sắp xếp, và
            checksum là hash keccak256 của chuỗi đó. Bộ test kiểm tra phần cài đặt so với fixture
            checksum trong chính các test của ứng dụng. Vì <C>meta.name</C> bị loại trừ, bạn có thể
            đổi tên batch trong tệp mà không gặp cảnh báo; thay đổi bất kỳ giá trị nào khác sẽ kích
            hoạt cảnh báo.
          </P>
        </SubSection>
        <SubSection title="Chọn đúng mạng">
          <P>
            Transaction Builder so sánh <C>chainId</C> với mạng của Safe đang mở và cảnh báo rằng
            batch đến từ chain khác khi chúng khác nhau. Danh sách bao gồm các mạng như <C>10</C>{" "}
            (OP Mainnet), <C>137</C> (Polygon), <C>8453</C> (Base), <C>42161</C> (Arbitrum One) và{" "}
            <C>11155111</C> (Sepolia); bất kỳ chain ID nào khác đều có thể được gõ dưới dạng số
            nguyên dương.
          </P>
        </SubSection>
      </Section>

      <Section title="Kiểm tra hợp lệ và lỗi thường gặp">
        <Table
          head={["Thông báo", "Nguyên nhân"]}
          rows={[
            ["Tất cả giao dịch phải có địa chỉ 'to'", "Một thẻ có Địa chỉ nhận (to) để trống."],
            [<C key="m">Địa chỉ không hợp lệ: 0x1234</C>, "Không phải 0x cộng 40 ký tự hex, hoặc là địa chỉ viết hoa thường lẫn lộn với checksum sai."],
            [<C key="m">Giá trị không hợp lệ: 0.5</C>, "Giá trị không phải số nguyên wei (kể cả 1e18, -1 hay 1,000)."],
            [<C key="m">Dữ liệu phải là 0x theo sau là một số chẵn chữ số hex: 0xzz</C>, "Calldata không phải hex, thiếu 0x hoặc có độ dài lẻ."],
            [<C key="m">Chain ID không hợp lệ: 0. Hãy nhập số nguyên dương, ví dụ 11155111</C>, "Chain ID tùy chỉnh để trống, bằng 0 hoặc không phải số nguyên."],
          ]}
        />
        <List>
          <Item>
            <strong>Giá trị tính bằng ETH thay vì wei.</strong> Giá trị tính bằng wei.{" "}
            <ToolLink id="eth-unit-converter" locale="vi">
              Bộ chuyển đổi đơn vị ETH
            </ToolLink>{" "}
            đổi 0,01 ETH thành <C>10000000000000000</C>.
          </Item>
          <Item>
            <strong>Số lượng token không tính đến số thập phân.</strong> Số lượng token nằm bên
            trong calldata, theo đơn vị nhỏ nhất của token: 1 USDC là <C>1000000</C>, 1 DAI là{" "}
            <C>1000000000000000000</C>.{" "}
            <ToolLink id="token-decimals-converter" locale="vi">
              Bộ chuyển đổi số thập phân token
            </ToolLink>{" "}
            làm việc chuyển đổi này.
          </Item>
          <Item>
            <strong>Calldata là hex hợp lệ nhưng sai.</strong> Công cụ kiểm tra hình thức, không
            kiểm tra ý nghĩa. Hãy dựng calldata từ{" "}
            <ToolLink id="function-selector" locale="vi">
              function selector
            </ToolLink>{" "}
            cộng với các đối số{" "}
            <ToolLink id="abi-encoder" locale="vi">
              đã mã hóa ABI
            </ToolLink>
            , và kiểm tra nó bằng{" "}
            <ToolLink id="method-id-finder" locale="vi">
              công cụ tra cứu method ID
            </ToolLink>
            .
          </Item>
          <Item>
            <strong>Gửi ETH tới hợp đồng token.</strong> Một lần chuyển token có value{" "}
            <C>0</C>; giá trị ETH chỉ đặt vào những giao dịch cần nhận ETH.
          </Item>
        </List>
      </Section>

      <Section title="Xây dựng cùng batch đó bằng mã">
        <P>viem dựng calldata mà công cụ mong đợi trong trường data:</P>
        <Pre label="TypeScript (viem)">{`
import { encodeFunctionData, erc20Abi, parseEther } from "viem";

const transactions = [
  { to: "0x70997970C51812dc3A010C7d01b50e0d17dc79C8", value: parseEther("0.01").toString(), data: "0x" },
  {
    to: "0xA0b86991c6218b36c1d19D4a2e9Eb0cE3606eB48",
    value: "0",
    data: encodeFunctionData({
      abi: erc20Abi,
      functionName: "transfer",
      args: ["0x3C44CdDdB6a900fa2b585dd299e03d12FA4293BC", 1_000_000n],
    }),
  },
];
`}</Pre>
        <P>
          Bên trong một Safe App, <C>sdk.txs.send({"{ txs }"})</C> của Safe Apps SDK đề xuất một
          mảng như vậy thành một batch; đó chính là thứ Transaction Builder gọi sau khi nhập. Với
          các quy trình quản trị có độ trễ, hãy xem{" "}
          <ToolLink id="timelock-transaction-builder" locale="vi">
            trình xây dựng giao dịch timelock
          </ToolLink>
          . Các công cụ khác có trong{" "}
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
      question: "Làm sao nhập một batch vào Safe Transaction Builder?",
      answer:
        "Chọn mạng của Safe, tạo batch và nhấn Tải tệp JSON. Mở ứng dụng Transaction Builder trong Safe rồi kéo thả tệp vào đó, hoặc nhấp vào vùng thả để chọn tệp. Kiểm tra các giao dịch được liệt kê, sau đó tạo batch và để các owner ký.",
    },
    {
      question: "Tại sao Transaction Builder cảnh báo về thuộc tính bị thay đổi hoặc chain khác?",
      answer:
        "Cảnh báo thuộc tính bị thay đổi nghĩa là meta.checksum không khớp với tệp, điều xảy ra khi tệp bị chỉnh sửa sau khi được tạo (đổi tên meta.name là ngoại lệ). Cảnh báo chain xuất hiện khi chainId khác với mạng của Safe; hãy tạo lại với đúng mạng.",
    },
    {
      question: "Giá trị tính bằng ETH hay wei?",
      answer:
        "Wei, là số nguyên được viết dưới dạng chuỗi thập phân. 0,01 ETH là 10000000000000000. Số lượng token không đặt ở đây: chúng là một phần của calldata, theo đơn vị nhỏ nhất của token.",
    },
    {
      question: "Tôi có thể thực hiện DelegateCall bằng Transaction Builder không?",
      answer:
        "Không. Định dạng tệp batch của nó không có trường operation và mọi mục đều được đề xuất như một lệnh gọi thông thường, nên công cụ này không có tùy chọn DelegateCall. Delegatecall chạy mã với chính storage của Safe và có thể thay đổi các owner của nó; chỉ dùng chúng với hợp đồng đã được audit và một quy trình được xây dựng riêng cho chúng.",
    },
    {
      question: "Điều gì xảy ra nếu một giao dịch trong batch Safe thất bại?",
      answer:
        "Batch được thực thi qua MultiSend của Safe, vốn revert tất cả giao dịch nếu bất kỳ giao dịch nào thất bại. Không có gì trong batch có hiệu lực, dù người thực thi vẫn phải trả gas.",
    },
  ],
};
