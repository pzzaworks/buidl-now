"use client";

import { useState, useRef, useCallback } from "react";
import { useTranslations } from "next-intl";
import { Textarea } from "@/components/ui/textarea";
import { Button } from "@/components/ui/button";
import { Label } from "@/components/ui/label";
import { ToolConfig } from "@/types/tool";

const MORSE_CODE: Record<string, string> = {
  A: ".-",
  B: "-...",
  C: "-.-.",
  D: "-..",
  E: ".",
  F: "..-.",
  G: "--.",
  H: "....",
  I: "..",
  J: ".---",
  K: "-.-",
  L: ".-..",
  M: "--",
  N: "-.",
  O: "---",
  P: ".--.",
  Q: "--.-",
  R: ".-.",
  S: "...",
  T: "-",
  U: "..-",
  V: "...-",
  W: ".--",
  X: "-..-",
  Y: "-.--",
  Z: "--..",
  "0": "-----",
  "1": ".----",
  "2": "..---",
  "3": "...--",
  "4": "....-",
  "5": ".....",
  "6": "-....",
  "7": "--...",
  "8": "---..",
  "9": "----.",
  ".": ".-.-.-",
  ",": "--..--",
  "?": "..--..",
  "'": ".----.",
  "!": "-.-.--",
  "/": "-..-.",
  "(": "-.--.",
  ")": "-.--.-",
  "&": ".-...",
  ":": "---...",
  ";": "-.-.-.",
  "=": "-...-",
  "+": ".-.-.",
  "-": "-....-",
  _: "..--.-",
  '"': ".-..-.",
  $: "...-..-",
  "@": ".--.-.",
};

const REVERSE_MORSE: Record<string, string> = Object.fromEntries(
  Object.entries(MORSE_CODE).map(([k, v]) => [v, k])
);

// Line breaks are kept: each line is translated on its own and the lines are
// joined with "\n" again, so multi-line text survives a round trip.
const LINE_BREAK = /\r\n?|\n/;

function lineToMorse(line: string): string {
  return line
    .toUpperCase()
    .split("")
    .map((char) => {
      if (char === " ") return "/";
      return MORSE_CODE[char] || "";
    })
    .filter(Boolean)
    .join(" ");
}

export function textToMorse(text: string): string {
  return text.split(LINE_BREAK).map(lineToMorse).join("\n");
}

function morseLineToText(line: string): string {
  return line
    .split(" ")
    .map((code) => {
      if (code === "/" || code === "") return " ";
      return REVERSE_MORSE[code] || "?";
    })
    .join("")
    .replace(/\s+/g, " ")
    .trim();
}

export function morseToText(morse: string): string {
  return morse.split(LINE_BREAK).map(morseLineToText).join("\n");
}

/** One step of audio playback: a tone or a silence, measured in dot units. */
export interface MorseStep {
  tone: boolean;
  units: number;
}

/**
 * Turns written Morse into the standard timing: a dot is 1 unit, a dash 3, the
 * gap inside a letter 1, between letters 3 and between words 7. Gaps are emitted
 * as totals, not added on top of the gap after the last element. A "/" and a
 * line break both count as a word gap.
 */
export function morseTimeline(morse: string): MorseStep[] {
  const words = morse
    .split(/\/|\r\n?|\n/)
    .map((word) => word.trim().split(/\s+/).filter((letter) => /^[.-]+$/.test(letter)))
    .filter((letters) => letters.length > 0);

  const steps: MorseStep[] = [];
  words.forEach((letters, wordIndex) => {
    if (wordIndex > 0) steps.push({ tone: false, units: 7 });
    letters.forEach((letter, letterIndex) => {
      if (letterIndex > 0) steps.push({ tone: false, units: 3 });
      letter.split("").forEach((element, elementIndex) => {
        if (elementIndex > 0) steps.push({ tone: false, units: 1 });
        steps.push({ tone: true, units: element === "-" ? 3 : 1 });
      });
    });
  });
  return steps;
}

export function MorseCodeTool() {
  const t = useTranslations("toolUI.morse-code");
  const [input, setInput] = useState("");
  const [output, setOutput] = useState("");
  const [mode, setMode] = useState<"encode" | "decode">("encode");
  const [isPlaying, setIsPlaying] = useState(false);
  const audioContextRef = useRef<AudioContext | null>(null);
  const stopPlayingRef = useRef(false);

  const handleConvert = () => {
    if (!input) {
      setOutput("");
      return;
    }

    if (mode === "encode") {
      setOutput(textToMorse(input));
    } else {
      setOutput(morseToText(input));
    }
  };

  const handleReset = () => {
    setInput("");
    setOutput("");
    stopPlayingRef.current = true;
    setIsPlaying(false);
  };

  const playMorse = useCallback(async () => {
    const morseCode = mode === "encode" ? output : textToMorse(input);
    if (!morseCode) return;

    stopPlayingRef.current = false;
    setIsPlaying(true);

    if (!audioContextRef.current) {
      audioContextRef.current = new AudioContext();
    }
    const audioContext = audioContextRef.current;

    const dotDuration = 0.08; // 80ms, one timing unit

    const playTone = (duration: number): Promise<void> => {
      return new Promise((resolve) => {
        if (stopPlayingRef.current) {
          resolve();
          return;
        }

        const oscillator = audioContext.createOscillator();
        const gainNode = audioContext.createGain();

        oscillator.connect(gainNode);
        gainNode.connect(audioContext.destination);

        oscillator.frequency.value = 600;
        oscillator.type = "sine";

        gainNode.gain.setValueAtTime(0, audioContext.currentTime);
        gainNode.gain.linearRampToValueAtTime(0.3, audioContext.currentTime + 0.01);
        gainNode.gain.setValueAtTime(0.3, audioContext.currentTime + duration - 0.01);
        gainNode.gain.linearRampToValueAtTime(0, audioContext.currentTime + duration);

        oscillator.start();
        oscillator.stop(audioContext.currentTime + duration);

        setTimeout(resolve, duration * 1000);
      });
    };

    const wait = (duration: number): Promise<void> => {
      return new Promise((resolve) => {
        if (stopPlayingRef.current) {
          resolve();
          return;
        }
        setTimeout(resolve, duration * 1000);
      });
    };

    for (const step of morseTimeline(morseCode)) {
      if (stopPlayingRef.current) break;
      const duration = step.units * dotDuration;
      await (step.tone ? playTone(duration) : wait(duration));
    }

    setIsPlaying(false);
  }, [mode, output, input]);

  const stopPlaying = () => {
    stopPlayingRef.current = true;
    setIsPlaying(false);
  };

  return (
    <div className="space-y-6">
      {/* Mode Selection */}
      <div className="flex gap-2">
        <Button
          variant={mode === "encode" ? "primary" : "secondary"}
          onClick={() => {
            setMode("encode");
            setOutput("");
          }}
          className="flex-1"
        >
          {t("textToMorseTab")}
        </Button>
        <Button
          variant={mode === "decode" ? "primary" : "secondary"}
          onClick={() => {
            setMode("decode");
            setOutput("");
          }}
          className="flex-1"
        >
          {t("morseToTextTab")}
        </Button>
      </div>

      {/* Input Section */}
      <div>
        <Label className="mb-2 block text-sm">
          {mode === "encode" ? t("textInputLabel") : t("morseInputLabel")}
        </Label>
        <Textarea
          value={input}
          onChange={(e) => setInput(e.target.value)}
          placeholder={
            mode === "encode"
              ? t("textPlaceholder")
              : t("morsePlaceholder")
          }
          rows={6}
          className={`text-sm mb-2 ${mode === "decode" ? "font-mono" : ""}`}
        />
        <div className="flex gap-2">
          <Button onClick={handleConvert} variant="primary" className="flex-1">
            {mode === "encode" ? t("convertToMorse") : t("convertToText")}
          </Button>
          <Button onClick={handleReset}>{t("reset")}</Button>
        </div>
      </div>

      {/* Output Section */}
      {output && (
        <div className="space-y-2">
          <Textarea
            label={mode === "encode" ? t("morseOutputLabel") : t("textOutputLabel")}
            value={output}
            readOnly
            showCopy
            className={`bg-[var(--color-gray-0)] text-sm ${mode === "encode" ? "font-mono" : ""}`}
            rows={6}
          />

          {/* Audio Playback */}
          {mode === "encode" && (
            <div className="flex gap-2">
              <Button
                onClick={isPlaying ? stopPlaying : playMorse}
                variant={isPlaying ? "secondary" : "primary"}
                className="flex-1"
              >
                {isPlaying ? t("stopAudio") : t("playAudio")}
              </Button>
            </div>
          )}
        </div>
      )}

      {/* Morse Code Reference */}
      <div className="p-4 rounded-[12px] border border-[var(--color-gray-200)] bg-[var(--color-gray-50)]">
        <div className="text-sm font-semibold mb-3">{t("referenceHeading")}</div>
        <div className="grid grid-cols-4 sm:grid-cols-6 md:grid-cols-9 gap-2 text-xs font-mono">
          {Object.entries(MORSE_CODE).slice(0, 36).map(([char, code]) => (
            <div
              key={char}
              className="flex flex-col items-center p-1 rounded bg-[var(--color-gray-0)]"
            >
              <span className="font-semibold">{char}</span>
              <span className="text-[var(--color-gray-600)]">{code}</span>
            </div>
          ))}
        </div>
      </div>
    </div>
  );
}

export const morseCodeConfig: ToolConfig = {
  id: "morse-code",
  name: "Morse Code Translator",
  description: "Translate text to Morse code and back with audio playback",
  category: "encoders-decoders",
  component: MorseCodeTool,
  sections: [
    {
      title: "What is Morse Code?",
      content:
        "Morse code is a method of encoding text characters as standardized sequences of two signal durations called dots (.) and dashes (-). Invented by Samuel Morse in the 1830s for use with the telegraph, it was one of the first digital communication systems.",
    },
    {
      title: "How does it work?",
      content: (
        <>
          <div className="text-base font-semibold mb-2">Signal Timing</div>
          <ul className="list-disc list-inside space-y-1 mb-4">
            <li>A dot (.) is one unit of time</li>
            <li>A dash (-) is three units of time</li>
            <li>Space between symbols: one unit</li>
            <li>Space between letters: three units</li>
            <li>Space between words: seven units (represented as /)</li>
          </ul>

          <div className="text-base font-semibold mb-2">Common Codes</div>
          <ul className="list-disc list-inside space-y-1 mb-4">
            <li><strong>SOS:</strong> ... --- ... (international distress signal)</li>
            <li><strong>E:</strong> . (shortest letter - most common in English)</li>
            <li><strong>T:</strong> - (second most common letter)</li>
          </ul>

          <div className="text-base font-semibold mb-2">Use Cases</div>
          <ul className="list-disc list-inside space-y-1">
            <li>Emergency communication</li>
            <li>Amateur radio (ham radio)</li>
            <li>Aviation and maritime communication</li>
            <li>Educational purposes</li>
          </ul>
        </>
      ),
    },
  ],
  examples: [
    {
      title: "SOS distress signal",
      content: "SOS -> ... --- ...",
      type: "code",
    },
    {
      title: "Hello World",
      content: "HELLO WORLD -> .... . .-.. .-.. --- / .-- --- .-. .-.. -..",
      type: "code",
    },
    {
      title: "Numbers",
      content: "123 -> .---- ..--- ...--",
      type: "code",
    },
  ],
  codeSnippet: `// Morse code encoding and decoding

const MORSE_CODE: Record<string, string> = {
  'A': '.-',    'B': '-...',  'C': '-.-.',  'D': '-..',
  'E': '.',     'F': '..-.',  'G': '--.',   'H': '....',
  'I': '..',    'J': '.---',  'K': '-.-',   'L': '.-..',
  'M': '--',    'N': '-.',    'O': '---',   'P': '.--.',
  'Q': '--.-',  'R': '.-.',   'S': '...',   'T': '-',
  'U': '..-',   'V': '...-',  'W': '.--',   'X': '-..-',
  'Y': '-.--',  'Z': '--..',
  '0': '-----', '1': '.----', '2': '..---', '3': '...--',
  '4': '....-', '5': '.....', '6': '-....', '7': '--...',
  '8': '---..', '9': '----.',
};

const REVERSE_MORSE = Object.fromEntries(
  Object.entries(MORSE_CODE).map(([k, v]) => [v, k])
);

function textToMorse(text: string): string {
  return text.toUpperCase()
    .split('')
    .map(char => {
      if (char === ' ') return '/';
      return MORSE_CODE[char] || '';
    })
    .filter(Boolean)
    .join(' ');
}

function morseToText(morse: string): string {
  return morse.split(' ')
    .map(code => {
      if (code === '/') return ' ';
      return REVERSE_MORSE[code] || '?';
    })
    .join('');
}

// Example usage
console.log(textToMorse('HELLO WORLD'));
// .... . .-.. .-.. --- / .-- --- .-. .-.. -..

console.log(morseToText('... --- ...'));
// SOS`,
  references: [
    {
      title: "Wikipedia: Morse Code",
      url: "https://en.wikipedia.org/wiki/Morse_code",
    },
    {
      title: "ITU-R M.1677 - International Morse Code",
      url: "https://www.itu.int/rec/R-REC-M.1677",
    },
    {
      title: "Learn Morse Code",
      url: "https://morsecode.world/international/morse2.html",
    },
  ],
};
