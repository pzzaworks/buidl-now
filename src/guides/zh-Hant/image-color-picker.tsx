import type { ToolGuide } from "@/guides/types";
import { C, Ext, Item, List, P, Pre, Section, Table, ToolLink } from "@/guides/blocks";

// The pixel-to-color conversion and the dominant color ranking described below are
// asserted in src/tools/__tests__/image-color-picker-guide.test.tsx, with a stubbed
// canvas because jsdom cannot decode images.

export const guide: ToolGuide = {
  heading: "圖片取色器：從圖片取得 HEX 與 RGB",
  features: [
    "點擊圖片上的任何一點即可讀取它的顏色",
    "以 HEX、RGB 與 HSL 顯示選取的顏色",
    "擷取最多 5 種主要顏色，相近的色調會合併，透明部分會略過",
    "每個值都能一鍵複製",
    "支援最大 5MB 的圖片，在你的瀏覽器中讀取，絕不上傳",
  ],
  body: (
    <>
      <Section title="從圖片中選取顏色">
        <List ordered>
          <Item>
            在 <strong>選擇圖片</strong>{" "}
            下方，從你的裝置選擇螢幕截圖、標誌、照片或設計稿。任何瀏覽器能顯示的圖片類型都可以，最大 5MB。
          </Item>
          <Item>
            圖片會出現在 <strong>點擊圖片以選取顏色</strong> 下方，游標會變成十字準星。點擊你想要的位置。
          </Item>
          <Item>
            <strong>選取的顏色</strong> 會顯示一個色塊，以及該顏色的 <strong>HEX</strong>、
            <strong>RGB</strong> 和 <strong>HSL</strong>
            ，每一個都有複製按鈕。再點擊任何地方即可替換。
          </Item>
        </List>
        <P>紅 98、綠 126、藍 234 的像素會讀取為：</P>
        <Pre label="選取的顏色">{`
HEX  #627EEA
RGB  rgb(98, 126, 234)
HSL  hsl(228, 76%, 65%)
`}</Pre>
        <P>
          不是圖片的檔案會顯示 <strong>請選擇有效的圖片檔</strong>，超過上限的檔案則會顯示{" "}
          <strong>圖片大小必須小於 5MB</strong>。<strong>重設</strong> 會移除圖片和所有結果。
        </P>
      </Section>

      <Section title="取色器如何讀取像素">
        <P>
          圖片會以完整解析度繪製到一個隱藏的 canvas 上，工具再以 canvas 的{" "}
          <Ext href="https://developer.mozilla.org/en-US/docs/Web/API/CanvasRenderingContext2D/getImageData">
            getImageData
          </Ext>{" "}
          API 讀取一個像素。你點擊的位置會從顯示尺寸換算到圖片的實際尺寸，所以即使大圖在螢幕上縮小顯示，仍然會取得游標下方的那個像素。
        </P>
        <P>
          它只讀取剛好一個像素，不做平均。對於標誌、介面截圖和圖示中的平塗色來說這很精確，但在照片和 JPEG
          檔案中，相鄰像素常常因為雜訊和壓縮而相差幾個色階。請在該區域點擊幾個點來比較，或使用下方的主要顏色取得更全面的結果。
        </P>
      </Section>

      <Section title="擷取主要顏色">
        <P>
          按下 <strong>擷取主要顏色</strong>，就會在 <strong>主要顏色</strong>{" "}
          下方列出整張圖片中最常出現的最多五種顏色，出現次數最多的排在最前面。每個項目都會顯示一個色塊、它的 HEX 和 RGB
          值，以及一個複製 HEX 色碼的複製按鈕。
        </P>
        <P>了解這份清單是如何產生的，有助於你解讀它：</P>
        <Table
          caption="主要顏色的計算方式"
          head={["步驟", "對結果的意義"]}
          rows={[
            [
              "最多 250,000 像素的圖片會讀取每一個像素",
              "較大的圖片會以均勻的網格讀取，例如 1000×1000 的圖片會在兩個方向上每隔一個像素讀取一次，讓結果保持快速",
            ],
            [
              "大部分透明的像素會被略過",
              <span key="t">
                alpha 低於 128（滿值 255）的像素不會被計入，所以標誌的透明背景不會顯示為黑色。沒有可見像素的圖片會顯示{" "}
                <strong>圖片沒有可見像素：它完全或幾乎完全透明。</strong>
              </span>,
            ],
            [
              "相近的色調會合併",
              <span key="e">
                RGB 距離在 24 以內的顏色會被算作同一種顏色，並以它們的平均值顯示。因此雜訊、反鋸齒和 JPEG
                壓縮痕跡不會把一種顏色拆成幾個幾乎相同的項目
              </span>,
            ],
          ]}
        />
        <P>
          例如，一個 10×10 的標誌有 50 個透明像素、30 個 <C>#627EEA</C>、10 個反鋸齒色調{" "}
          <C>#637EEA</C>、6 個 <C>#FF5733</C> 和 4 個白色像素，會依序列出 <C>#627EEA</C>、
          <C>#FF5733</C> 和 <C>#FFFFFF</C>。兩種藍色合併成一個項目，透明區域則被排除。
        </P>
        <P>
          由於合併後的顏色是平均值，某個項目可能和任何單一像素相差一兩個色階。若要取得精確的品牌色，請先用主要顏色清單找出主要候選色，再點擊該區域讀取精確值。如果瀏覽器無法讀取圖片像素，工具會顯示{" "}
          <strong>瀏覽器無法讀取圖片像素。請重試，或改用其他瀏覽器。</strong>
        </P>
      </Section>

      <Section title="HEX、RGB 與 HSL">
        <P>
          這三種輸出描述的是同一個 sRGB 顏色。HEX 把紅、綠、藍各以兩位十六進位數表示，RGB 以 0 到 255
          表示，而 HSL 則給出色相角度、飽和度和亮度，並四捨五入成整數。三者都可以直接用在 CSS 中；它們定義於{" "}
          <Ext href="https://www.w3.org/TR/css-color-4/">CSS Color Module Level 4</Ext>
          。選取像素的 alpha 值不會被回報。
        </P>
      </Section>

      <Section title="預設保護隱私">
        <P>
          圖片是以瀏覽器的 FileReader 載入，並在頁面中的 canvas
          上分析。不會上傳任何東西，也不會儲存任何東西，所以尚未發表的設計和含有私人資料的螢幕截圖都會留在你的裝置上。
        </P>
      </Section>

      <Section title="相關工具">
        <List>
          <Item>
            用{" "}
            <ToolLink id="color-converter" locale="zh-Hant">
              顏色轉換器
            </ToolLink>{" "}
            把選取的 HEX 轉成 HSV，或查看其他格式。
          </Item>
          <Item>
            用{" "}
            <ToolLink id="color-palette-generator" locale="zh-Hant">
              調色盤產生器
            </ToolLink>{" "}
            從選取的基礎色建立完整的調色盤，或用{" "}
            <ToolLink id="gradient-generator" locale="zh-Hant">
              漸層產生器
            </ToolLink>{" "}
            建立 CSS 背景。
          </Item>
          <Item>
            用{" "}
            <ToolLink id="image-base64" locale="zh-Hant">
              圖片轉 Base64
            </ToolLink>{" "}
            把圖片本身嵌入 HTML 或 CSS。
          </Item>
        </List>
      </Section>
    </>
  ),
  faqs: [
    {
      question: "如何取得圖片中某個顏色的 HEX 色碼？",
      answer:
        "在「選擇圖片」下方選擇圖片，然後點擊你想要的位置。「選取的顏色」面板會顯示它的 HEX、RGB 和 HSL 值，每一個都有複製按鈕。",
    },
    {
      question: "我的圖片會被上傳嗎？",
      answer:
        "不會。圖片是以瀏覽器的 FileReader 讀取，並在頁面中的 canvas 上分析。本工具不會發出任何網路請求，也不會儲存任何東西。",
    },
    {
      question: "為甚麼點擊相近的點會得到稍微不同的顏色？",
      answer:
        "取色器只讀取剛好一個像素，不做平均。照片和 JPEG 檔案有雜訊和壓縮痕跡，所以相鄰像素可能相差幾個色階。標誌和介面截圖這類平塗圖形會得到一致的值。",
    },
    {
      question: "透明背景會被算作主要顏色嗎？",
      answer:
        "不會。alpha 低於 128（滿值 255）的像素會被略過，所以標誌周圍的透明區域不會被列為黑色或白色。只有可見的顏色會被計入。",
    },
  ],
};
