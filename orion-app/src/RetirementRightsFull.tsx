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

const Pesangon:React.FC=()=>{
 const f=useCurrentFrame(); const {fps}=useVideoConfig();
 const labels=["<1 th","1–<2 th","2–<3 th","3–<4 th","4–<5 th","5–<6 th","6–<7 th","7–<8 th","≥8 th"];
 return <Scene kind={3} title="PESANGON DASAR" subtitle="MASA KERJA MEMBENTUK HAK" from={0} to={1350} light>
  <div style={{position:"relative",height:790,padding:"0 8px"}}>
   <div style={{position:"absolute",left:10,right:10,bottom:110,height:5,background:"#18243B33"}}/>
   <div style={{display:"flex",alignItems:"end",gap:8,height:650,paddingBottom:115}}>
    {labels.map((label,i)=>{const p=spring({frame:f-8-i*8,fps,config:{damping:15,stiffness:78}});const h=90+(i+1)*53;return <div key={label} style={{flex:1,height:h,opacity:p,transform:`scaleY(${p})`,transformOrigin:"bottom",background:i===8?C.gold:C.blue,borderRadius:"13px 13px 3px 3px",display:"flex",flexDirection:"column",alignItems:"center",paddingTop:15,boxShadow:"0 12px 24px #101D3A22"}}>
      <Txt size={25} color={i===8?C.navy:C.white}>{i+1}</Txt><div style={{fontSize:14,fontWeight:900,color:i===8?C.navy:C.white,marginTop:9,textAlign:"center"}}>{label}</div>
     </div>})}
   </div>
   <div style={{position:"absolute",left:20,right:20,bottom:12,display:"flex",justifyContent:"space-between",alignItems:"center"}}>
    <Txt size={23} color={C.ink}>MASA KERJA</Txt><div style={{background:C.gold,borderRadius:30,padding:"18px 26px"}}><Txt size={27} color={C.navy}>MAKSIMUM 9 BULAN UPAH</Txt></div>
   </div>
   <div style={{position:"absolute",top:20,left:0,right:0,display:"flex",justifyContent:"center",opacity:fade(f,75,105)}}><Txt size={25} color={C.blue}>SETIAP TAHUN KERJA MENAMBAH HAK</Txt></div>
  </div>
 </Scene>
};

const Double:React.FC=()=>{
 const f=useCurrentFrame(); const {fps}=useVideoConfig();
 const duplicate=spring({frame:f-105,fps,config:{damping:13,stiffness:68,mass:1.1}});
 const blocks=(row:number)=><div style={{display:"grid",gap:10}}>{Array.from({length:9},(_,i)=>{const p=spring({frame:f-(row?105:18)-i*5,fps,config:{damping:15,stiffness:90}});return <div key={i} style={{height:49,borderRadius:9,background:row?C.gold:C.blue,transform:`translateX(${(1-p)*(row?500:-500)}px) scaleX(${p})`,opacity:p,transformOrigin:row?"left":"right",boxShadow:"0 7px 0 #07112622"}}/>})}</div>;
 return <Scene kind={4} title="PENGALI PENSIUN" subtitle="PESANGON DASAR DIKALIKAN DUA" from={0} to={660}>
  <div style={{display:"grid",gridTemplateColumns:"1fr 1fr",gap:26,alignItems:"center",marginTop:35}}>
   <div><Txt size={24} color={C.sky}>KELOMPOK PERTAMA</Txt>{blocks(0)}</div>
   <div style={{opacity:duplicate}}><Txt size={24} color={C.gold}>DUPLIKASI KEDUA</Txt>{blocks(1)}</div>
  </div>
  <div style={{marginTop:32,display:"flex",justifyContent:"center",alignItems:"center",gap:20}}>
   <Txt size={55}>9</Txt><Txt size={52} color={C.gold}>× 2</Txt><Txt size={68} color={C.gold}>18</Txt>
  </div>
  <Panel bg={C.gold} style={{marginTop:20}}><Txt size={34} color={C.navy}>9 BULAN MENJADI 18 BULAN UPAH</Txt></Panel>
 </Scene>
};

const Upmk:React.FC=()=>{
 const f=useCurrentFrame(); const {fps}=useVideoConfig();
 const vals=[2,3,4,5,6,7,8,10]; const ranges=["3–<6","6–<9","9–<12","12–<15","15–<18","18–<21","21–<24","≥24"];
 return <Scene kind={5} title="UPMK" subtitle="PENGHARGAAN ATAS MASA KERJA" from={0} to={1200}>
  <div style={{position:"relative",paddingTop:30}}>
   <div style={{position:"absolute",left:20,right:20,top:390,height:8,background:"#FFFFFF33",borderRadius:8}}/>
   <div style={{display:"grid",gridTemplateColumns:"repeat(4,1fr)",gap:18}}>
    {vals.map((v,i)=>{const p=spring({frame:f-18-i*12,fps,config:{damping:14,stiffness:85}});return <div key={v} style={{opacity:p,transform:`translateY(${(1-p)*140}px) scale(${.9+.1*p})`,background:i===7?C.gold:C.blue,borderRadius:24,padding:"28px 10px",height:240,display:"flex",flexDirection:"column",alignItems:"center",justifyContent:"center",boxShadow:"0 16px 0 #07112633",borderBottom:`8px solid ${i===7?"#D69D00":"#142C50"}`}}>
      <Txt size={65} color={i===7?C.navy:C.white}>{v}</Txt><Txt size={20} color={i===7?C.navy:C.white}>BULAN</Txt><div style={{marginTop:18,fontSize:18,fontWeight:900,color:i===7?C.navy:C.white}}>{ranges[i]} TAHUN</div>
     </div>})}
   </div>
   <div style={{marginTop:42,display:"flex",justifyContent:"center"}}><Panel bg={C.gold}><Txt size={35} color={C.navy}>HINGGA 10 BULAN UPAH</Txt></Panel></div>
  </div>
 </Scene>
};

const Uph:React.FC=()=> <Scene kind={6} title="UANG PENGGANTIAN HAK" subtitle="UPH · TIGA UNSUR YANG DIPERIKSA" from={0} to={840} light>
 <div style={{display:"grid",gap:26}}>{[{n:"01",t:"Cuti tahunan belum diambil dan belum gugur",c:C.blue},{n:"02",t:"Ongkos pulang pekerja beserta keluarga",c:C.red},{n:"03",t:"Hak lain dalam PK, PP, atau PKB",c:C.green}].map((x,i)=><Panel key={x.n} delay={i*12} accent={C.gold} bg={x.c} style={{display:"flex",gap:24,alignItems:"center",minHeight:155}}><Txt size={52}>{x.n}</Txt><Txt size={29} align="left">{x.t}</Txt></Panel>)}</div>
 </Scene>;

const Wage:React.FC=()=> <Scene kind={7} title="DASAR PERHITUNGAN UPAH" subtitle="PERIKSA KOMPONEN DI SLIP GAJI" from={0} to={600} light>
 <div style={{display:"grid",gap:28,marginTop:100}}><Panel bg={C.blue}><Txt size={42}>UPAH POKOK</Txt></Panel><Txt size={68} color={C.red}>+</Txt><Panel bg={C.red}><Txt size={42}>TUNJANGAN TETAP</Txt></Panel><Panel bg={C.gold}><Txt size={43} color={C.navy}>= UPAH DASAR</Txt></Panel></div>
 </Scene>;

const Pension:React.FC=()=>{
 const f=useCurrentFrame(); const {fps}=useVideoConfig();
 const flow=spring({frame:f-65,fps,config:{damping:16,stiffness:55}});
 const gap=spring({frame:f-420,fps,config:{damping:14,stiffness:65}});
 return <Scene kind={8} title="PROGRAM PENSIUN" subtitle="BAGIAN IURAN PEMBERI KERJA DIPERHITUNGKAN" from={0} to={870}>
  <div style={{display:"grid",gridTemplateColumns:"1fr 1fr",gap:24,alignItems:"center"}}>
   <Panel bg={C.blue}><Txt size={28}>PEMBERI KERJA</Txt><div style={{height:180,marginTop:25,background:C.gold,borderRadius:18,transform:`scaleY(${flow})`,transformOrigin:"bottom"}}/><Txt size={21}>IURAN PERUSAHAAN</Txt></Panel>
   <Panel bg={C.red}><Txt size={28}>PEKERJA</Txt><div style={{height:180,marginTop:25,background:"#F7A0A0",borderRadius:18,transform:`scaleY(${flow})`,transformOrigin:"bottom"}}/><Txt size={21}>IURAN PEKERJA</Txt></Panel>
  </div>
  <div style={{margin:"35px auto",width:150,height:90,display:"grid",placeItems:"center",background:C.gold,borderRadius:24,transform:`translateY(${(1-flow)*70}px) rotate(${(1-flow)*-10}deg)`}}><Txt size={27} color={C.navy}>DANA</Txt></div>
  <div style={{display:"grid",gridTemplateColumns:"1fr 1fr",gap:18,alignItems:"stretch"}}>
   <Panel bg={C.paper}><Txt size={25} color={C.navy}>MANFAAT PENSIUN</Txt><div style={{height:12,background:C.blue,borderRadius:9,marginTop:20}}/></Panel>
   <Panel bg={C.paper}><Txt size={25} color={C.navy}>TOTAL HAK</Txt><div style={{height:12,background:C.green,borderRadius:9,marginTop:20}}/></Panel>
  </div>
  <div style={{marginTop:25,opacity:gap}}><Panel bg={C.gold}><Txt size={31} color={C.navy}>JIKA KURANG, PERUSAHAAN MEMBAYAR SELISIH</Txt></Panel></div>
  <div style={{marginTop:18}}><Txt size={22} color={C.sky}>IURAN BERSAMA: HANYA BAGIAN PEMBERI KERJA YANG DIPERHITUNGKAN</Txt></div>
 </Scene>
};

const Jht:React.FC=()=> <Scene kind={9} title="JHT TETAP HAK PEKERJA" subtitle="PERIKSA SECARA TERPISAH" from={0} to={450}>
 <div style={{display:"grid",gridTemplateColumns:"1fr 1fr",gap:30,marginTop:140}}>
  <Panel bg={C.blue} style={{height:390,display:"grid",placeItems:"center"}}><Txt size={35}>PROGRAM PENSIUN</Txt></Panel>
  <Panel bg={C.green} style={{height:390,display:"grid",placeItems:"center"}}><Txt size={65}>JHT</Txt></Panel>
 </div><Txt size={34} color={C.gold}>TIDAK SALING MENGHAPUS</Txt>
 </Scene>;

const Example:React.FC=()=>{
 const f=useCurrentFrame(); const {fps}=useVideoConfig();
 const items=[{n:"9",t:"PESANGON DASAR",c:C.blue},{n:"× 2",t:"PENGALI PENSIUN",c:C.red},{n:"18",t:"PESANGON SETELAH PENGALI",c:C.blue},{n:"+ 3",t:"UPMK",c:C.green},{n:"21",t:"SUBTOTAL BULAN UPAH",c:C.gold}];
 return <Scene kind={10} title="SIMULASI MASA KERJA 8 TAHUN" subtitle="KALKULASI BERTAHAP · SATUAN BULAN UPAH" from={0} to={840} light>
  <div style={{display:"grid",gap:16}}>
   {items.map((x,i)=>{const p=spring({frame:f-12-i*22,fps,config:{damping:13,stiffness:90,mass:.9}});return <div key={x.t} style={{display:"flex",alignItems:"center",gap:22,opacity:p,transform:`translateX(${(1-p)*850}px) scale(${.94+.06*p})`,background:x.c,borderRadius:23,padding:"24px 25px",boxShadow:"0 13px 0 #101D3A22"}}>
    <div style={{width:120,height:100,display:"grid",placeItems:"center",background:i===4?C.navy:C.white,borderRadius:18}}><Txt size={48} color={i===4?C.gold:C.navy}>{x.n}</Txt></div>
    <div style={{flex:1}}><Txt size={25} align="left" color={i===4?C.navy:C.white}>{x.t}</Txt></div>
   </div>})}
  </div>
  <div style={{marginTop:25,opacity:fade(f,160,205)}}><Txt size={25} color={C.red}>BELUM TERMASUK UPH DAN PENYESUAIAN PROGRAM PENSIUN</Txt></div>
 </Scene>
};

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
