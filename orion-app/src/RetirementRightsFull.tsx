import React from "react";
import {AbsoluteFill, Audio, Sequence, interpolate, spring, staticFile, useCurrentFrame, useVideoConfig} from "remotion";

const W=1080,H=1920,FPS=30,DURATION=10193;
const C={navy:"#101D3A",blue:"#244B82",sky:"#7DA7D9",gold:"#FFC928",red:"#E84D4D",green:"#43A878",paper:"#F5F1E8",ink:"#18243B",white:"#FFFDF7"};
const clamp={extrapolateLeft:"clamp" as const,extrapolateRight:"clamp" as const};
const fade=(f:number,a:number,b:number)=>interpolate(f,[a,b],[0,1],clamp);
const Txt:React.FC<{children:React.ReactNode;size?:number;color?:string;align?:"left"|"center"|"right";weight?:number}>=({children,size=48,color=C.white,align="center",weight=900})=><div style={{fontFamily:"Arial,sans-serif",fontSize:size,color,fontWeight:weight,lineHeight:1.08,letterSpacing:-1.4,textAlign:align,textShadow:"0 5px 0 #00000018"}}>{children}</div>;
const Header:React.FC<{no:string;name:string;light?:boolean}>=({no,name,light=false})=><div style={{position:"absolute",top:58,left:60,right:60,display:"flex",justifyContent:"space-between",fontFamily:"Arial",fontSize:19,fontWeight:900,letterSpacing:3,color:light?C.navy:C.white,opacity:.8}}><span>ORION / PENSIUN</span><span>{no} · {name}</span></div>;
const Panel:React.FC<{children:React.ReactNode;bg?:string;style?:React.CSSProperties;delay?:number;accent?:string}>=({children,bg=C.white,style={},delay=0,accent=C.gold})=>{
 const f=useCurrentFrame(); const {fps}=useVideoConfig();
 const enter=spring({frame:f-delay,fps,config:{damping:16,stiffness:110,mass:.8}});
 const y=interpolate(enter,[0,1],[54,0],clamp);
 const scale=interpolate(enter,[0,1],[.94,1],clamp);
 return <div style={{opacity:enter,translate:`0px ${y}px`,scale,transformOrigin:"50% 50%"}}>
  <div style={{position:"relative",overflow:"hidden",background:bg,borderRadius:28,padding:30,boxShadow:"0 18px 0 #07112622",...style}}>
   <div style={{position:"absolute",left:0,top:0,bottom:0,width:7,background:accent,opacity:.9}}/>
   {children}
  </div>
 </div>;
};

// Cue times are measured from the master WAV subtitle entries. Frames are local to the active Sequence.
const VoiceCue:React.FC<{start:number;end:number;children:React.ReactNode}>=({start,end,children})=>{
 const f=useCurrentFrame(); const {fps}=useVideoConfig();
 const enter=spring({frame:f-start,fps,config:{damping:17,stiffness:125,mass:.72}});
 const leave=interpolate(f,[end-8,end],[1,0],clamp);
 const exitY=interpolate(f,[end-8,end],[0,-34],clamp);
 if(f<start-1||f>end) return null;
 return <div style={{opacity:enter*leave,transform:`translateY(${(1-enter)*46+exitY}px) scale(${.96+.04*enter})`,transformOrigin:"50% 50%"}}>{children}</div>;
};

const Scene:React.FC<{kind:number;title:string;subtitle:string;from:number;to:number;light?:boolean;children?:React.ReactNode}>=({kind,title,subtitle,from,to,light=false,children})=>{
 const f=useCurrentFrame(); const {fps}=useVideoConfig(); const p=spring({frame:f-5,fps,config:{damping:14,stiffness:90}}); const bg=light?C.paper:C.navy; const fg=light?C.navy:C.white;
 const drift=Math.sin(f/28)*14;
 return <AbsoluteFill style={{background:bg,overflow:"hidden"}}>
  <div style={{position:"absolute",inset:0,opacity:.13,backgroundImage:"linear-gradient(90deg,transparent 49.8%,#7DA7D9 50%,transparent 50.2%),linear-gradient(0deg,transparent 49.8%,#7DA7D9 50%,transparent 50.2%)",backgroundSize:"180px 180px"}}/>
  <Header no={String(kind+1).padStart(2,"0")} name={title} light={light}/>
  <div style={{position:"absolute",top:190,left:64,right:64,transform:`translateY(${(1-p)*65}px)`,opacity:p}}>
   <Txt size={52} color={fg}>{title}</Txt><div style={{marginTop:20}}><Txt size={27} color={light?C.blue:C.gold} weight={800}>{subtitle}</Txt></div>
  </div>
  <div style={{position:"absolute",left:52,right:52,top:430,bottom:240,transform:`translateY(${drift}px) scale(${.96+p*.04})`}}>{children}</div>
  <div style={{position:"absolute",bottom:110,left:65,right:65,height:5,background:light?"#18243B22":"#FFFFFF22",borderRadius:8}}><div style={{height:5,width:`${fade(f,0,to-from)*100}%`,background:C.gold,borderRadius:8}}/></div>
 </AbsoluteFill>
};

const Factory:React.FC=()=>{const f=useCurrentFrame();return <AbsoluteFill style={{background:"linear-gradient(180deg,#1B365B,#0D172D)",overflow:"hidden"}}><Header no="01" name="PERJALANAN PENSIUN"/><div style={{position:"absolute",top:210,left:60,right:60}}><Txt size={78}>PULUHAN TAHUN</Txt><Txt size={78} color={C.gold}>DALAM PENGABDIAN</Txt></div>
 <svg width="1080" height="950" viewBox="0 0 1080 950" style={{position:"absolute",top:470}}><path d="M0 820H1080V950H0Z" fill="#091426"/>{[0,1,2,3,4].map(i=><g key={i} transform={`translate(${i*220},0)`}><rect x="30" y="400" width="180" height="420" fill="#244B82"/><path d="M30 400L120 300L210 400Z" fill="#386BA8"/><rect x="65" y="470" width="42" height="75" fill={i%2?C.gold:"#91B7E4"}/><rect x="135" y="470" width="42" height="75" fill={i%2?C.gold:"#91B7E4"}/><rect x="80" y="650" width="80" height="170" fill="#101D3A"/></g>)}<path d="M0 250H1080" stroke="#E7A91D" strokeWidth="12" strokeDasharray="26 22" strokeDashoffset={-f*4}/></svg>
 <div style={{position:"absolute",bottom:330,left:100,right:100}}><Txt size={44}>MASA PENSIUN TIBA</Txt><Txt size={32} color={C.gold}>JANGAN SAMPAI HAK TERLEWAT</Txt></div>
 </AbsoluteFill>};

const Legal:React.FC=()=> <Scene kind={1} title="DASAR HUKUM" subtitle="USIA PENSIUN MENGIKUTI KETENTUAN PERUSAHAAN" from={0} to={865} light>
 <div style={{display:"grid",gap:28}}>
  <VoiceCue start={106} end={390}><Panel bg={C.navy}><Txt size={38}>UU NO. 27 TAHUN 2026</Txt><Txt size={28} color={C.gold}>PELINDUNGAN KETENAGAKERJAAN</Txt></Panel></VoiceCue>
  <VoiceCue start={392} end={653}><div style={{display:"flex",gap:18}}>{["PK","PP","PKB"].map((x,i)=><Panel key={x} delay={i*5} accent={C.gold} bg={[C.blue,C.red,C.green][i]} style={{flex:1,textAlign:"center"}}><Txt size={66}>{x}</Txt></Panel>)}</div></VoiceCue>
  <VoiceCue start={655} end={848}><Panel bg="#E7E1D4"><Txt size={31} color={C.ink}>PERJANJIAN KERJA</Txt><Txt size={31} color={C.ink}>PERATURAN PERUSAHAAN</Txt><Txt size={31} color={C.ink}>PERJANJIAN KERJA BERSAMA</Txt></Panel></VoiceCue>
 </div>
 </Scene>;

const ThreeRights:React.FC=()=> <Scene kind={2} title="TIGA KOMPONEN HAK" subtitle="PHK KARENA PENSIUN · PASAL 247" from={0} to={950}>
 <div style={{display:"grid",gap:34,marginTop:30}}>{[{n:"2×",t:"UANG PESANGON",c:C.gold},{n:"1×",t:"UPMK",c:C.red},{n:"+",t:"UPH",c:C.green}].map((x,i)=><VoiceCue key={x.t} start={154+i*48} end={950}><Panel delay={0} accent={C.navy} bg={x.c} style={{display:"flex",alignItems:"center",gap:34,transform:`translateX(${Math.sin(i+1)*18}px)`}}><div style={{width:150,height:150,borderRadius:30,background:C.navy,display:"grid",placeItems:"center"}}><Txt size={62}>{x.n}</Txt></div><Txt size={42} color={C.navy} align="left">{x.t}</Txt></Panel></VoiceCue>)}</div>
 </Scene>;

const Pesangon:React.FC=()=>{const f=useCurrentFrame();const {fps}=useVideoConfig();return <Scene kind={3} title="PESANGON DASAR" subtitle="MASA KERJA MENENTUKAN BULAN UPAH" from={0} to={1350} light>
 <div style={{height:800,display:"flex",alignItems:"end",gap:8,padding:"0 4px 40px"}}>
 {Array.from({length:9},(_,i)=>{const h=100+(i+1)*66;const p=spring({frame:f-6-i*5,fps,config:{damping:15,stiffness:85}});return <div key={i} style={{flex:1,height:h,background:i===8?C.gold:C.blue,borderRadius:"14px 14px 4px 4px",transform:`scaleY(${p})`,transformOrigin:"bottom",display:"flex",alignItems:"center",justifyContent:"start",flexDirection:"column",paddingTop:15}}><Txt size={28} color={i===8?C.navy:C.white}>{i+1}</Txt><div style={{fontSize:15,fontWeight:900,color:i===8?C.navy:C.white,marginTop:12,textAlign:"center"}}>{i===0?"<1 th":i===8?"≥8 th":`${i}–<${i+1} th`}</div></div>})}
 </div><Panel bg={C.navy}><Txt size={35}>DASAR MAKSIMUM: 9 BULAN UPAH</Txt></Panel>
 </Scene>};

const Double:React.FC=()=>{const f=useCurrentFrame();const {fps}=useVideoConfig();const p=spring({frame:f-30,fps,config:{damping:12,stiffness:75}});return <Scene kind={4} title="PENGALI PENSIUN" subtitle="PESANGON DASAR DIKALIKAN DUA" from={0} to={660}>
 <div style={{display:"grid",gridTemplateColumns:"1fr 1fr",gap:24,alignItems:"center",height:620}}>
  {[0,1].map((r)=><div key={r} style={{display:"grid",gap:12,transform:`translateY(${r?40:-40}px)`}}>{Array.from({length:9},(_,i)=><div key={i} style={{height:55,background:r?C.gold:C.blue,borderRadius:10,opacity:p,transform:`scaleX(${p})`,transformOrigin:"left"}}/>)}</div>)}
 </div><Txt size={64} color={C.gold}>9 → 18 BULAN</Txt>
 </Scene>};

const Upmk:React.FC=()=>{const f=useCurrentFrame();const {fps}=useVideoConfig();const vals=[2,3,4,5,6,7,8,10];return <Scene kind={5} title="UPMK" subtitle="UANG PENGHARGAAN MASA KERJA" from={0} to={1200}>
 <div style={{display:"grid",gridTemplateColumns:"repeat(4,1fr)",gap:18}}>
 {vals.map((v,i)=>{const p=spring({frame:f-10-i*8,fps,config:{damping:14,stiffness:85}});return <Panel key={v} delay={i*7} accent={C.red} bg={i===7?C.gold:C.blue} style={{height:220,display:"flex",flexDirection:"column",justifyContent:"center",alignItems:"center",transform:`translateY(${(1-p)*180}px)`}}><Txt size={62} color={i===7?C.navy:C.white}>{v}</Txt><Txt size={18} color={i===7?C.navy:C.white}>{["3–<6","6–<9","9–<12","12–<15","15–<18","18–<21","21–<24","≥24"][i]} TH</Txt></Panel>})}
 </div><Panel bg={C.gold} style={{marginTop:32}}><Txt size={36} color={C.navy}>HINGGA 10 BULAN UPAH</Txt></Panel>
 </Scene>};

const Uph:React.FC=()=> <Scene kind={6} title="UANG PENGGANTIAN HAK" subtitle="UPH · TIGA UNSUR YANG DIPERIKSA" from={0} to={840} light>
 <div style={{display:"grid",gap:26}}>{[{n:"01",t:"Cuti tahunan belum diambil dan belum gugur",c:C.blue},{n:"02",t:"Ongkos pulang pekerja beserta keluarga",c:C.red},{n:"03",t:"Hak lain dalam PK, PP, atau PKB",c:C.green}].map((x,i)=><Panel key={x.n} delay={i*12} accent={C.gold} bg={x.c} style={{display:"flex",gap:24,alignItems:"center",minHeight:155}}><Txt size={52}>{x.n}</Txt><Txt size={29} align="left">{x.t}</Txt></Panel>)}</div>
 </Scene>;

const Wage:React.FC=()=> <Scene kind={7} title="DASAR PERHITUNGAN UPAH" subtitle="PERIKSA KOMPONEN DI SLIP GAJI" from={0} to={600} light>
 <div style={{display:"grid",gap:28,marginTop:100}}><Panel bg={C.blue}><Txt size={42}>UPAH POKOK</Txt></Panel><Txt size={68} color={C.red}>+</Txt><Panel bg={C.red}><Txt size={42}>TUNJANGAN TETAP</Txt></Panel><Panel bg={C.gold}><Txt size={43} color={C.navy}>= UPAH DASAR</Txt></Panel></div>
 </Scene>;

const Pension:React.FC=()=>{const f=useCurrentFrame();const {fps}=useVideoConfig();return <Scene kind={8} title="PROGRAM PENSIUN" subtitle="BAGIAN IURAN PEMBERI KERJA YANG DIPERHITUNGKAN" from={0} to={870}>
 <div style={{display:"grid",gridTemplateColumns:"1fr 1fr",gap:22}}>
  <Panel bg={C.blue}><Txt size={30}>IURAN</Txt><Txt size={26}>PEMBERI KERJA</Txt><div style={{height:210,background:C.gold,borderRadius:18,marginTop:25,transform:`scaleY(${spring({frame:f-20,fps})})`,transformOrigin:"bottom"}}/></Panel>
  <Panel bg={C.red}><Txt size={30}>IURAN</Txt><Txt size={26}>PEKERJA</Txt><div style={{height:210,background:"#F7A0A0",borderRadius:18,marginTop:25,transform:`scaleY(${spring({frame:f-45,fps})})`,transformOrigin:"bottom"}}/></Panel>
 </div>
 <Panel bg={C.gold} style={{marginTop:35}}><Txt size={34} color={C.navy}>MANFAAT KURANG? PERUSAHAAN BAYAR SELISIH</Txt></Panel>
 </Scene>};

const Jht:React.FC=()=> <Scene kind={9} title="JHT TETAP HAK PEKERJA" subtitle="PERIKSA SECARA TERPISAH" from={0} to={450}>
 <div style={{display:"grid",gridTemplateColumns:"1fr 1fr",gap:30,marginTop:140}}>
  <Panel bg={C.blue} style={{height:390,display:"grid",placeItems:"center"}}><Txt size={35}>PROGRAM PENSIUN</Txt></Panel>
  <Panel bg={C.green} style={{height:390,display:"grid",placeItems:"center"}}><Txt size={65}>JHT</Txt></Panel>
 </div><Txt size={34} color={C.gold}>TIDAK SALING MENGHAPUS</Txt>
 </Scene>;

const Example:React.FC=()=>{const f=useCurrentFrame();const {fps}=useVideoConfig();const items=[{n:"9",t:"PESANGON DASAR"},{n:"× 2",t:"PENGALI PENSIUN"},{n:"18",t:"PESANGON"},{n:"+ 3",t:"UPMK"},{n:"21",t:"SUBTOTAL BULAN UPAH"}];return <Scene kind={10} title="SIMULASI MASA KERJA 8 TAHUN" subtitle="CONTOH SEDERHANA · BUKAN ANGKA FINAL" from={0} to={840} light>
 <div style={{display:"grid",gap:15}}>{items.map((x,i)=>{const p=spring({frame:f-8-i*15,fps,config:{damping:13,stiffness:95}});return <Panel key={x.t} delay={i*12} accent={C.green} bg={i===4?C.gold:C.navy} style={{display:"flex",alignItems:"center",gap:25,transform:`translateX(${(1-p)*900}px)`}}><Txt size={56} color={i===4?C.navy:C.gold}>{x.n}</Txt><Txt size={27} color={i===4?C.navy:C.white} align="left">{x.t}</Txt></Panel>})}</div>
 <Txt size={25} color={C.red}>18 + 3 = 21 BULAN UPAH</Txt>
 </Scene>};

const Checklist:React.FC=()=>{const f=useCurrentFrame();const {fps}=useVideoConfig();const list=["Masa kerja tercatat benar","Upah pokok & tunjangan tetap","Pesangon dan UPMK","Uang penggantian hak","Program pensiun dan JHT"];return <Scene kind={11} title="SEBELUM MEMASUKI PENSIUN" subtitle="LIMA HAL YANG PERLU DIPERIKSA" from={0} to={660}>
 <div style={{display:"grid",gap:22}}>{list.map((x,i)=>{const p=spring({frame:f-12-i*17,fps,config:{damping:13,stiffness:100}});return <Panel key={x} delay={i*12} accent={C.gold} bg={i%2?C.blue:C.white} style={{display:"flex",alignItems:"center",gap:25,transform:`translateX(${(1-p)*950}px)`}}><div style={{width:66,height:66,borderRadius:"50%",background:C.green,display:"grid",placeItems:"center",fontSize:44,color:C.white,fontWeight:900}}>✓</div><Txt size={29} color={i%2?C.white:C.navy} align="left">{x}</Txt></Panel>})}</div>
 </Scene>};

const Closing:React.FC=()=> <AbsoluteFill style={{background:"linear-gradient(145deg,#172E4D,#080F20)",overflow:"hidden"}}><Header no="13" name="PENUTUP"/><div style={{position:"absolute",top:350,left:70,right:70}}><Txt size={62}>PULUHAN TAHUN</Txt><Txt size={62} color={C.gold}>PENGABDIAN</Txt><div style={{marginTop:55}}><Txt size={37}>LAYAK DIAKHIRI DENGAN</Txt><Txt size={43} color={C.green}>HAK YANG JELAS & TRANSPARAN</Txt></div></div><div style={{position:"absolute",bottom:420,left:100,right:100}}><Panel bg={C.paper}><Txt size={31} color={C.navy}>PAHAMI HAK · PERIKSA HITUNGAN · SIMPAN DOKUMEN</Txt></Panel></div><div style={{position:"absolute",bottom:200,left:90,right:90}}><Txt size={22} color="#CFD8E6" weight={600}>Informasi umum. Periksa dokumen ketenagakerjaan dan ketentuan yang berlaku.</Txt></div></AbsoluteFill>;

export const RetirementRightsFull:React.FC=()=> <AbsoluteFill style={{background:C.navy}}>
 <Audio src={staticFile("hak_pensiunclaude.mp3")} volume={1}/>
 <Sequence durationInFrames={585}><Factory/></Sequence>
 <Sequence from={585} durationInFrames={865}><Legal/></Sequence>
 <Sequence from={1450} durationInFrames={950}><ThreeRights/></Sequence>
 <Sequence from={2400} durationInFrames={1350}><Pesangon/></Sequence>
 <Sequence from={3750} durationInFrames={660}><Double/></Sequence>
 <Sequence from={4410} durationInFrames={1200}><Upmk/></Sequence>
 <Sequence from={5610} durationInFrames={840}><Uph/></Sequence>
 <Sequence from={6450} durationInFrames={600}><Wage/></Sequence>
 <Sequence from={7050} durationInFrames={870}><Pension/></Sequence>
 <Sequence from={7920} durationInFrames={450}><Jht/></Sequence>
 <Sequence from={8370} durationInFrames={840}><Example/></Sequence>
 <Sequence from={9210} durationInFrames={660}><Checklist/></Sequence>
 <Sequence from={9870} durationInFrames={323}><Closing/></Sequence>
 </AbsoluteFill>;

export const RETIREMENT_FULL_CONFIG={id:"ORION-HAK-PEKERJA-PENSIUN-FULL",durationInFrames:DURATION,fps:FPS,width:W,height:H};
