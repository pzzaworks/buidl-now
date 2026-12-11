import type { ToolGuide } from "@/guides/types";
import { C, Ext, Item, List, P, Pre, Section, Table, ToolLink } from "@/guides/blocks";

// Every score, error and warning below is asserted in
// src/tools/__tests__/nft-metadata-validator-guide.test.tsx.

const scoreRows = [
  ["name", "20", "Bắt buộc. Phải là một chuỗi; dài hơn 50 ký tự sẽ có cảnh báo"],
  ["description", "20", "Bắt buộc. Phải là một chuỗi; dài hơn 1000 ký tự sẽ có cảnh báo"],
  ["image", "20", "Bắt buộc. Phải bắt đầu bằng ipfs://, https://, http://, ar:// hoặc data: (http:// có cảnh báo nhưng vẫn giữ điểm). Khi không có image, một chuỗi SVG thô trong image_data được tính thay thế"],
  ["attributes", "15", "Phải là một mảng; chỉ được tính điểm khi mọi phần tử đều có trait_type và value, và mọi display_type đều hợp lệ"],
  ["external_url", "10", "Phải bắt đầu bằng http"],
  ["animation_url", "10", "Phần mở rộng tệp khác mp4, webm, mp3, wav, ogg, gltf, glb hoặc html sẽ có cảnh báo; URI không có phần mở rộng, như ipfs://<CID>, vẫn hợp lệ"],
  ["background_color", "5", "Phải là sáu chữ số hex, không có #"],
].map(([field, points, check]) => [<C key="f">{field}</C>, points, check]);

export const guide: ToolGuide = {
  heading: "Trình xác thực metadata NFT",
  features: [
    "Xác thực JSON được dán vào hoặc lấy metadata từ một URI ipfs://, https:// hay http://",
    "Kiểm tra name, description, image hoặc image_data, attributes, external_url, animation_url và background_color",
    "Điểm tuân thủ từ 0 đến 100%",
    "Danh sách lỗi và cảnh báo tách riêng",
    "Kiểm tra display_type của thuộc tính theo các giá trị của OpenSea",
    "Xem trước name, description, URI hình ảnh và các trait",
  ],
  body: (
    <>
      <Section title="Xác thực metadata NFT">
        <P>
          Chọn <strong>Đầu vào JSON</strong> rồi dán metadata, hoặc chọn{" "}
          <strong>Đầu vào URI</strong> rồi nhập URL mà <C>tokenURI</C> của hợp đồng trả về. Nhấn{" "}
          <strong>Xác thực metadata</strong>. Kết quả hiển thị một <strong>Điểm tuân thủ</strong>,
          danh sách <strong>Lỗi</strong> và <strong>Cảnh báo</strong> kèm số lượng của chúng, và
          một <strong>Xem trước OpenSea</strong> với name, description, 50 ký tự đầu tiên của URI
          hình ảnh (hoặc của SVG trong <C>image_data</C>) và từng trait. Khi không có lỗi nào, bạn
          còn nhận được thông báo “Metadata hợp lệ và tuân theo các tiêu chuẩn
          OpenSea/ERC-721/ERC-1155!”. Cảnh báo không làm metadata trở nên không hợp lệ.
        </P>
        <P>Metadata này đạt 100% mà không có lỗi hay cảnh báo nào:</P>
        <Pre label="JSON">{`
{
  "name": "Example #1",
  "description": "A sample token.",
  "image": "ipfs://bafybeigdyrzt5sfp7udm7hu76uh7y26nf3efuylqabf3oclgtqy55fbzdi/1.png",
  "external_url": "https://example.com/token/1",
  "animation_url": "ipfs://bafybeigdyrzt5sfp7udm7hu76uh7y26nf3efuylqabf3oclgtqy55fbzdi/1.mp4",
  "background_color": "0F172A",
  "attributes": [
    { "trait_type": "Background", "value": "Blue" },
    { "trait_type": "Level", "value": 5, "display_type": "number" }
  ]
}
`}</Pre>
      </Section>

      <Section title="Các tiêu chuẩn metadata">
        <P>
          <Ext href="https://eips.ethereum.org/EIPS/eip-721">ERC-721</Ext> định nghĩa một phần mở
          rộng metadata tùy chọn: <C>tokenURI(tokenId)</C> trả về URI tới một tệp JSON có{" "}
          <C>name</C>, <C>description</C> và <C>image</C>. Schema của nó liệt kê ba trường này
          nhưng không đánh dấu trường nào là bắt buộc; trình xác thực coi cả ba là bắt buộc vì ví
          và sàn giao dịch đều mong đợi chúng.{" "}
          <Ext href="https://eips.ethereum.org/EIPS/eip-1155">ERC-1155</Ext> dùng cùng ba trường đó,
          thêm <C>decimals</C>, <C>properties</C> và <C>localization</C>, và cho phép URI chứa{" "}
          <C>{"{id}"}</C>, được client thay bằng token ID dưới dạng 64 chữ số hex viết thường.
        </P>
        <P>
          Phần còn lại đến từ{" "}
          <Ext href="https://docs.opensea.io/docs/metadata-standards">
            các tiêu chuẩn metadata của OpenSea
          </Ext>
          , mà hầu hết các sàn giao dịch đều tuân theo: <C>attributes</C> với <C>trait_type</C>,{" "}
          <C>value</C> và một <C>display_type</C> tùy chọn (<C>number</C>, <C>boost_number</C>,{" "}
          <C>boost_percentage</C> hoặc <C>date</C>), <C>external_url</C>, <C>animation_url</C>,{" "}
          <C>background_color</C>, <C>youtube_url</C> và <C>image_data</C>, tức mã SVG thô cho hình
          ảnh được tạo trên chuỗi, chỉ được các sàn giao dịch dùng khi không có <C>image</C>.
        </P>
      </Section>

      <Section title="Cách tính điểm">
        <P>
          Mỗi trường chỉ cộng điểm khi nó có mặt và vượt qua bước kiểm tra của mình, tối đa là
          100. Một trường không đạt sẽ thêm một lỗi hoặc cảnh báo thay vì điểm:
        </P>
        <Table caption="Trường, điểm và bước kiểm tra" head={["Trường", "Điểm", "Kiểm tra"]} rows={scoreRows} />
        <P>
          Một <C>image</C> có giao thức sai, một <C>background_color</C> có dấu # ở đầu hay một
          thuộc tính thiếu <C>trait_type</C> sẽ không được điểm nào cho trường đó. Các cảnh báo
          mang tính khuyến nghị, như name dài hơn 50 ký tự hay image dùng <C>http://</C>, vẫn giữ
          điểm. Chỉ có name, description và image thì đạt 60% với một cảnh báo: “Không có trường
          &apos;attributes&apos; (khuyến nghị cho NFT dựa trên thuộc tính)”. Metadata hoàn toàn
          on-chain với name, description, <C>image_data</C> và một mảng <C>attributes</C> rỗng đạt
          75% mà không có phát hiện nào. Mọi khóa cấp cao nhất khác ngoài <C>properties</C> và{" "}
          <C>youtube_url</C> sẽ thêm một cảnh báo “Trường không xác định” nêu tên khóa đó.
        </P>
      </Section>

      <Section title="Những lỗi thường gặp">
        <P>Metadata này có sáu vấn đề điển hình và chỉ đạt 20%, hoàn toàn nhờ name:</P>
        <Pre label="JSON">{`
{
  "name": "Example #1",
  "image": "QmYwAPJzv5CZsnA625s3Xf2nemtYgPpHdWEz79ojWnPbdG",
  "background_color": "#0F172A",
  "attributes": [
    { "value": "Gold" },
    { "trait_type": "Level", "value": 5, "display_type": "integer" }
  ],
  "edition": 1
}
`}</Pre>
        <Table
          caption="Những gì trình xác thực báo cáo và cách sửa"
          head={["Thông báo", "Cách sửa"]}
          rows={[
            [<C key="m">Thiếu trường bắt buộc: &apos;description&apos;</C>, "Thêm một chuỗi description"],
            [<C key="m">&apos;image&apos; nên dùng ipfs://, https://, ar://, hoặc data: URI</C>, <>Một CID trần không phải là URI; hãy viết <C>ipfs://Qm...</C></>],
            [<C key="m">Thuộc tính 0 thiếu &apos;trait_type&apos;</C>, "Đặt tên cho trait (các thuộc tính được đánh số từ 0)"],
            [<C key="m">Thuộc tính 1 có &apos;display_type&apos; không hợp lệ: integer</C>, <>Dùng <C>number</C> cho các trait dạng số</>],
            [<C key="m">&apos;background_color&apos; phải là màu hex 6 ký tự (không có #)</C>, <>Viết <C>0F172A</C></>],
            [<C key="m">Trường không xác định: &apos;edition&apos; (có thể không hiển thị trên tất cả nền tảng)</C>, "Chuyển dữ liệu tùy chỉnh vào attributes, hoặc bỏ qua nếu bạn cố ý"],
          ]}
        />
        <P>Hãy nắm rõ những bước kiểm tra mà công cụ không thực hiện:</P>
        <List>
          <Item>
            Các trường ERC-1155 như <C>decimals</C> và <C>localization</C> được báo là không xác
            định.
          </Item>
          <Item>
            Công cụ không mở các URL hình ảnh hay animation, nên một liên kết chết vẫn được chấp
            nhận.
          </Item>
        </List>
      </Section>

      <Section title="Lấy dữ liệu từ URI và quyền riêng tư">
        <P>
          Ở chế độ URI, một URI <C>ipfs://</C> được viết lại thành <C>https://ipfs.io/ipfs/</C>{" "}
          cộng với phần còn lại của đường dẫn; mọi giá trị khác được lấy đúng như bạn gõ.{" "}
          <C>ar://</C> không được viết lại, nên hãy dùng URL <C>https://arweave.net/</C> thay thế.
          Lỗi từ máy chủ được báo, ví dụ, là <C>HTTP 404: Not Found</C>. Yêu cầu được gửi từ trình
          duyệt của bạn, nên máy chủ phải cho phép yêu cầu cross-origin, và máy chủ đó (hoặc
          ipfs.io) sẽ thấy địa chỉ IP của bạn cùng URL. Với một URI{" "}
          <C>data:application/json;base64,...</C>, hãy giải mã nó bằng{" "}
          <ToolLink id="base64-text" locale="vi">
            bộ giải mã Base64
          </ToolLink>{" "}
          rồi dán JSON vào.
        </P>
        <P>
          Ở chế độ JSON, không có gì rời khỏi trình duyệt của bạn. Để làm gọn JSON trước, hãy dùng{" "}
          <ToolLink id="json-formatter" locale="vi">
            trình định dạng JSON
          </ToolLink>
          ; để tạo URI và data URI cho metadata đã hoàn chỉnh, hãy xem{" "}
          <ToolLink id="token-uri-generator" locale="vi">
            trình tạo token URI
          </ToolLink>
          .
        </P>
      </Section>
    </>
  ),
  faqs: [
    {
      question: "Metadata NFT cần những trường nào?",
      answer:
        "ERC-721 và ERC-1155 mô tả name, description và image. Các sàn giao dịch còn đọc attributes (một mảng gồm trait_type và value), external_url, animation_url và background_color theo tiêu chuẩn metadata của OpenSea. Trình xác thực yêu cầu name, description và image (hoặc image_data, tức SVG thô, khi không có image) và chấm điểm phần còn lại.",
    },
    {
      question: "Tại sao điểm của tôi dưới 100% dù không có lỗi nào?",
      answer:
        "Điểm được cộng cho mỗi trường có mặt và vượt qua bước kiểm tra của nó: mỗi trường name, description và image được 20, attributes được 15, external_url và animation_url mỗi trường được 10, và background_color được 5. Thiếu các trường tùy chọn sẽ làm giảm điểm mà không gây ra lỗi, và một trường không vượt qua bước kiểm tra sẽ không được điểm.",
    },
    {
      question: "Image nên dùng ipfs:// hay https://?",
      answer:
        "Cả hai đều được chấp nhận. ipfs:// gắn hình ảnh với hash nội dung của nó và hoạt động với mọi IPFS gateway, đó là lý do hầu hết các bộ sưu tập dùng nó. Một URL https:// phụ thuộc vào việc máy chủ đó có tiếp tục hoạt động hay không. Một CID trần không có ipfs:// sẽ bị từ chối.",
    },
    {
      question: "Tại sao background_color có # lại bị cảnh báo?",
      answer:
        "Tiêu chuẩn của OpenSea định nghĩa background_color là sáu ký tự thập lục phân không có dấu # ở đầu, ví dụ 0F172A.",
    },
    {
      question: "Công cụ có xác thực metadata trực tiếp từ hợp đồng của tôi được không?",
      answer:
        "Không trực tiếp: nó không gọi hợp đồng. Hãy đọc tokenURI(tokenId) bằng một block explorer hoặc cast call, rồi dán URI ở chế độ Đầu vào URI. Với các data: URI do metadata on-chain trả về, hãy giải mã phần base64 rồi dán JSON vào.",
    },
  ],
};
