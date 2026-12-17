import React from "react";
import { ORIONInteractiveExplainerV2 } from "./ORIONInteractiveExplainerV2";

export const ORIONInteractiveExplainerV2Demo: React.FC = () => (
  <ORIONInteractiveExplainerV2
    title="TEMUKAN FILE TERBESAR"
    subtitle="Demonstrasi interaktif: urutkan file berdasarkan ukuran"
    durationInSeconds={20}
    // Isi audioSrc dengan nama file di public/ jika VO sudah tersedia.
    // Contoh: audioSrc="v7/audio/vo-file-terbesar.mp3"
    // Isi clickSfxSrc dengan efek klik pendek di public/ agar diputar pada cue interaksi.
  />
);
