"use client";

import { Volume2 } from "lucide-react";

import { Button } from "@/components/ui/button";
import { useDictionary } from "@/components/i18n-provider";

/** The browser's best English voice: American if there is one. */
function englishVoice(): SpeechSynthesisVoice | undefined {
  const voices = speechSynthesis.getVoices();
  return (
    voices.find((voice) => voice.lang === "en-US") ??
    voices.find((voice) => voice.lang.startsWith("en"))
  );
}

/** Says the English term aloud; without speech synthesis it opens Google Translate, which can. */
export function SpeakButton({ text }: { text: string }) {
  const t = useDictionary().words;

  function speak() {
    // Typed as always there, but missing in some browsers and WebViews.
    if (typeof window.speechSynthesis === "undefined") {
      const url = `https://translate.google.com/?sl=en&tl=cs&op=translate&text=${encodeURIComponent(text)}`;
      window.open(url, "_blank", "noopener");
      return;
    }
    const utterance = new SpeechSynthesisUtterance(text);
    utterance.lang = "en-US";
    utterance.rate = 0.9;
    const voice = englishVoice();
    if (voice) utterance.voice = voice;
    speechSynthesis.cancel();
    speechSynthesis.speak(utterance);
  }

  return (
    <Button
      type="button"
      variant="ghost"
      size="icon-sm"
      aria-label={t.listen}
      title={t.listen}
      onClick={speak}
    >
      <Volume2 />
    </Button>
  );
}
