import React from "react";
import {Audio, staticFile} from "remotion";
import {ReferenceAdaptiveTutorial} from "../adapters/ReferenceAdaptiveTutorial";

export type ExcelTutorialAdaptiveProps = {
  screenRecordingSrc: string;
  voiceoverSrc: string;
};

const focus = [
  {from:0,to:270,x:0.50,y:0.50,zoom:1.0,label:"HASIL AKHIR",callout:{text:"Kalender otomatis di Excel",x:0.50,y:0.16,tone:"lime" as const}},
  {from:270,to:720,x:0.55,y:0.37,zoom:1.45,label:"LANGKAH 1 · TANGGAL",callout:{text:"DATEVALUE mengubah teks menjadi tanggal",x:0.50,y:0.18,tone:"cyan" as const}},
  {from:720,to:1320,x:0.50,y:0.48,zoom:1.35,label:"LANGKAH 2 · SUSUN KALENDER",callout:{text:"SEQUENCE mengisi kisi 6 × 7",x:0.50,y:0.18,tone:"lime" as const}},
  {from:1320,to:1860,x:0.50,y:0.58,zoom:1.45,label:"LANGKAH 3 · FORMAT",callout:{text:"Format angka menjadi tanggal saja",x:0.50,y:0.18,tone:"orange" as const}},
  {from:1860,to:2400,x:0.55,y:0.50,zoom:1.25,label:"LANGKAH 4 · CONDITIONAL FORMATTING",callout:{text:"Bedakan tanggal di luar bulan aktif",x:0.50,y:0.18,tone:"cyan" as const}},
];

const typography = [
  {from:30,to:145,text:"KALENDER DINDING OTOMATIS"},
  {from:300,to:430,text:"UBAH TEKS MENJADI TANGGAL"},
  {from:750,to:900,text:"BANGUN KALENDER 6 × 7"},
  {from:1370,to:1500,text:"RAPIKAN TAMPILAN TANGGAL"},
  {from:1920,to:2070,text:"SOROT BULAN SECARA OTOMATIS"},
  {from:2220,to:2380,text:"SELESAI · SIAP DIGUNAKAN"},
];

export const ExcelTutorialAdaptive: React.FC<ExcelTutorialAdaptiveProps> = ({
  screenRecordingSrc,
  voiceoverSrc,
}) => {
  return (
    <>
      <ReferenceAdaptiveTutorial
        screenRecordingSrc={screenRecordingSrc}
        focus={focus}
        typography={typography}
        muteSourceAudio
        showCursor={false}
      />
      {voiceoverSrc ? <Audio src={voiceoverSrc} /> : null}
    </>
  );
};

ExcelTutorialAdaptive.defaultProps = {
  screenRecordingSrc: "https://example.invalid/replace-with-screen-recording.mp4",
  voiceoverSrc: "",
};
