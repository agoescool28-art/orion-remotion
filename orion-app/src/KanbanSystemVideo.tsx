import React from "react";
import {
  AbsoluteFill,
  Audio,
  interpolate,
  spring,
  staticFile,
  useCurrentFrame,
  useVideoConfig,
} from "remotion";

const C = {
  bg: "#101C32", ink: "#F4F5F7", blue: "#26364D", orange: "#F5C542",
  green: "#36B879", red: "#E76F51", navy: "#101C32", yellow: "#F5C542",
  white: "#F4F5F7", muted: "#AAB6C5", line: "#718096",
};
const clamp = { extrapolateLeft: "clamp" as const, extrapolateRight: "clamp" as const };
const pop = (f: number, at: number, fps = 30) =>
  spring({ frame: f - at, fps, config: { damping: 13, stiffness: 150, mass: 0.7 } });

const Label: React.FC<{children: React.ReactNode; size?: number; color?: string; style?: React.CSSProperties}> =
  ({children, size = 34, color = C.ink, style}) => (
    <div style={{fontFamily: "Arial, sans-serif", fontWeight: 900, fontSize: size, color, lineHeight: 1.08, letterSpacing: -1.2, ...style}}>{children}</div>
  );

const Pill: React.FC<{text: string; color: string; top?: number; left?: number; scale?: number}> =
  ({text, color, top = 0, left = 0, scale = 1}) => (
    <div style={{position:"absolute", top, left, background:color, color:C.white, padding:"12px 20px", borderRadius:18, fontWeight:900, fontSize:24, boxShadow:"0 8px 0 rgba(16,28,50,.12)", transform:`scale(${scale})`}}>{text}</div>
  );

const KanbanCard: React.FC<{x:number;y:number;color:string;rotate?:number;scale?:number;number?:string}> =
  ({x,y,color,rotate=0,scale=1,number="KANBAN"}) => (
    <div style={{position:"absolute",left:x,top:y,width:174,height:112,background:color,border:"5px solid #fff",borderRadius:15,boxShadow:"0 12px 22px rgba(16,28,50,.2)",transform:`rotate(${rotate}deg) scale(${scale})`,display:"flex",alignItems:"center",justifyContent:"center",color:"#fff",fontWeight:900,fontSize:23}}>
      <div style={{position:"absolute",top:9,left:12,width:15,height:15,borderRadius:"50%",background:C.bg}}/>
      {number}
    </div>
  );

const Box: React.FC<{x:number;y:number;color:string;label?:string;scale?:number}> =
  ({x,y,color,label="50",scale=1}) => (
    <div style={{position:"absolute",left:x,top:y,width:126,height:112,transform:`scale(${scale})`,transformOrigin:"center bottom"}}>
      <div style={{position:"absolute",left:0,top:12,width:126,height:92,background:color,border:"4px solid #fff",borderRadius:10,boxShadow:"0 12px 18px rgba(16,28,50,.16)"}}/>
      <div style={{position:"absolute",left:51,top:12,width:23,height:92,background:"rgba(255,255,255,.28)"}}/>
      <div style={{position:"absolute",left:0,top:0,width:126,textAlign:"center",fontWeight:900,fontSize:24,color:C.ink}}>{label}</div>
    </div>
  );

const Worker: React.FC<{x:number;y:number;color:string;move?:number;role:string}> =
  ({x,y,color,move=0,role}) => (
    <div style={{position:"absolute",left:x+move,top:y,width:110,height:170}}>
      <div style={{position:"absolute",left:27,top:0,width:55,height:55,borderRadius:"50%",background:"#E8B58D",border:"5px solid #fff"}}/>
      <div style={{position:"absolute",left:18,top:52,width:74,height:88,background:color,borderRadius:"24px 24px 12px 12px",border:"5px solid #fff"}}/>
      <div style={{position:"absolute",left:24,top:134,width:22,height:36,background:C.navy,borderRadius:8}}/>
      <div style={{position:"absolute",left:64,top:134,width:22,height:36,background:C.navy,borderRadius:8}}/>
      <div style={{position:"absolute",top:178,left:-12,width:135,textAlign:"center",fontSize:18,fontWeight:800,color:C.ink}}>{role}</div>
    </div>
  );

const Conveyor: React.FC<{y:number;offset:number;color?:string}> = ({y,offset,color=C.navy}) => (
  <div style={{position:"absolute",left:70,top:y,width:940,height:24,background:color,borderRadius:14,boxShadow:"0 7px 0 rgba(16,28,50,.12)"}}>
    {Array.from({length:12},(_,i)=><div key={i} style={{position:"absolute",left:((i*90+offset)%940),top:4,width:42,height:16,borderRadius:10,background:"#AAB4C2"}}/>)}
  </div>
);

const Backdrop: React.FC<{title:string;tag:string;accent:string;progress:number}> =
  ({title,tag,accent,progress}) => (
    <>
      <AbsoluteFill style={{background:C.bg}}/>
      <div style={{position:"absolute",top:0,left:0,right:0,height:24,background:accent}}/>
      <div style={{position:"absolute",top:54,left:64,right:64,display:"flex",justifyContent:"space-between",alignItems:"center"}}>
        <Label size={22} color={C.navy}>ORION / MANUFACTURING INSIGHT</Label>
        <div style={{background:C.navy,color:C.white,borderRadius:30,padding:"9px 16px",fontSize:18,fontWeight:800}}>{tag}</div>
      </div>
      <div style={{position:"absolute",left:64,top:130,width:950}}>
        <Label size={58}>{title}</Label>
      </div>
      <div style={{position:"absolute",left:64,right:64,bottom:55,height:8,background:"#E4E0D7",borderRadius:9}}>
        <div style={{height:8,width:`${progress*100}%`,background:accent,borderRadius:9}}/>
      </div>
    </>
  );

const InfinityTrack: React.FC<{frame:number}> = ({frame}) => {
  const pulse = Math.sin(frame/13)*8;
  return <div style={{position:"absolute",left:100,top:520,width:880,height:480}}>
    <svg width="880" height="480" viewBox="0 0 880 480">
      <path d="M80 240 C80 40 360 40 440 240 C520 440 800 440 800 240 C800 40 520 40 440 240 C360 440 80 440 80 240" fill="none" stroke="#D5D0C6" strokeWidth="42" strokeLinecap="round"/>
      <path d="M80 240 C80 40 360 40 440 240" fill="none" stroke={C.blue} strokeWidth="26" strokeLinecap="round"/>
      <path d="M440 240 C520 440 800 440 800 240" fill="none" stroke={C.orange} strokeWidth="26" strokeLinecap="round"/>
      <path d="M800 240 C800 40 520 40 440 240 C360 440 80 440 80 240" fill="none" stroke={C.green} strokeWidth="26" strokeLinecap="round" strokeDasharray="12 15"/>
      <circle cx={440+Math.sin(frame/18)*310} cy={240+Math.cos(frame/18)*165} r={18+pulse/4} fill={C.yellow} stroke={C.navy} strokeWidth="5"/>
    </svg>
    <Pill text="ORDER / PPIC" color={C.blue} top={-5} left={-20}/>
    <Pill text="PRODUKSI" color={C.orange} top={400} left={340}/>
    <Pill text="QC • RAK • KIRIM" color={C.green} top={-5} left={650}/>
  </div>;
};


const SignalFlow: React.FC<{frame:number}> = ({frame}) => {
  const phase = (frame % 210) / 210;
  const x = 110 + phase * 760;
  const y = 560 + Math.sin(phase * Math.PI * 2) * 14;
  return <>
    <div style={{position:"absolute",left:105,top:615,width:850,height:12,background:"#26364D",borderRadius:12,border:"2px solid #718096"}}/>
    {Array.from({length:11},(_,i)=><div key={i} style={{position:"absolute",left:125+i*78,top:620,width:30,height:5,background:"#718096",borderRadius:5,opacity:.8}}/>)}
    <div style={{position:"absolute",left:120,top:505,width:145,height:94,border:"4px solid #36B879",borderRadius:14,background:"#26364D",display:"flex",alignItems:"center",justifyContent:"center",color:"#F4F5F7",fontWeight:900,fontSize:20}}>PULL</div>
    <div style={{position:"absolute",left:815,top:505,width:145,height:94,border:"4px solid #F5C542",borderRadius:14,background:"#26364D",display:"flex",alignItems:"center",justifyContent:"center",color:"#F4F5F7",fontWeight:900,fontSize:20}}>REFILL</div>
    {Array.from({length:7},(_,i)=><div key={i} style={{position:"absolute",left:x-i*24,top:y+8,width:18-i*1.7,height:7,borderRadius:8,background:"#F5C542",opacity:.85-i*.1}}/>)}
    <div style={{position:"absolute",left:x,top:y-40,width:120,height:76,background:"#36B879",border:"4px solid #F4F5F7",borderRadius:12,boxShadow:"0 10px 20px rgba(0,0,0,.25)",display:"flex",alignItems:"center",justifyContent:"center",fontSize:18,fontWeight:900,color:"#101C32",transform:"rotate("+(Math.sin(frame/10)*5)+"deg)"}}>KANBAN</div>
    <div style={{position:"absolute",left:120,top:665,width:840,height:5,background:"#36B879",transform:"scaleX("+phase+")",transformOrigin:"left",opacity:.75}}/>
  </>;
};

const KanbanStory: React.FC = () => {
  const f = useCurrentFrame();
  const {fps} = useVideoConfig();
  const sec = f/fps;
  const total = 148;
  const section = sec < 20 ? 0 : sec < 47 ? 1 : sec < 76 ? 2 : sec < 114 ? 3 : sec < 137 ? 4 : 5;
  const progress = sec/total;
  const drift = (f*3)%1000;
  const title = ["STOK NUMPUK, TAPI KOSONG?","RUMUSNYA NGGAK SEREM","SATU ALUR, TIGA LOOP","KITA HITUNG BARENG","TIGA ATURAN DI LAPANGAN","ALUR SINKRON. STOK AMAN."][section];
  const accent = [C.red,C.yellow,C.blue,C.orange,C.green,C.navy][section];
  const rise = (at:number) => interpolate(pop(f,at,fps),[0,1],[70,0],clamp);
  const scale = (at:number) => interpolate(pop(f,at,fps),[0,1],[0.65,1],clamp);
  return <AbsoluteFill style={{background:C.bg,overflow:"hidden"}}>
    <Audio src={staticFile("hitung_kanban.mp3")} />
    <Backdrop title={title} tag={`KANBAN SYSTEM • 0${section+1}/06`} accent={accent} progress={progress}/>
    {section===0 && <>
      <div style={{position:"absolute",left:0,top:260,width:540,height:1080,background:"#FCE1DC",borderRadius:"0 70px 70px 0"}}/>
      <div style={{position:"absolute",right:0,top:260,width:540,height:1080,background:"#E4ECF9",borderRadius:"70px 0 0 70px"}}/>
      <Label size={38} color={C.red} style={{position:"absolute",left:70,top:330}}>GUDANG PENUH!</Label>
      <Label size={38} color={C.blue} style={{position:"absolute",right:70,top:330}}>STOK KOSONG!</Label>
      {Array.from({length:8},(_,i)=><Box key={i} x={40+(i%3)*160} y={560+Math.floor(i/3)*170+Math.sin(f/8+i)*8} color={["#B87942","#C88B50","#A96838"][i%3]} label="50" scale={0.9}/>)}
      <div style={{position:"absolute",right:70,top:590,width:390,height:360,border:"10px solid #CBD5E1",borderRadius:18,background:"#F8FAFC"}}>
        {Array.from({length:5},(_,i)=><div key={i} style={{position:"absolute",left:25,top:35+i*60,width:330,height:15,background:"#CBD5E1",borderRadius:8}}/>)}
        <div style={{position:"absolute",left:120,top:160,fontSize:92}}>🕸</div>
      </div>
      <div style={{position:"absolute",left:120,top:1120,transform:`scale(${scale(40)})`}}>
        <Label size={58} color={C.red}>NUMPUK? BONCOS.</Label>
        <Label size={58} color={C.blue}>KOSONG? DIOMELIN.</Label>
      </div>
      <KanbanCard x={420+Math.sin(f/10)*50} y={850+Math.cos(f/12)*20} color={C.navy} rotate={Math.sin(f/16)*12} scale={1.1} number="KANBAN"/>
    </>}
    {section===1 && <>
      <div style={{position:"absolute",left:70,top:340,width:940,height:230,background:C.navy,borderRadius:34,display:"flex",alignItems:"center",justifyContent:"center",boxShadow:"0 18px 0 #D4D0C8",transform:`translateY(${rise(620) }px)`}}>
        <Label size={50} color={C.white}>N = ⌈ D × L × (1 + S) / Q ⌉</Label>
      </div>
      {[
        ["N","JUMLAH KARTU",C.blue],["D","DEMAND / HARI",C.orange],["L","LEAD TIME",C.green],["S","SAFETY STOCK",C.yellow],["Q","ISI PER BOX",C.red]
      ].map(([symbol,desc,color],i)=><div key={symbol} style={{position:"absolute",left:54+i*205,top:700+Math.sin(f/12+i)*15,width:180,height:230,background:C.white,borderRadius:25,border:`5px solid ${color}`,display:"flex",flexDirection:"column",alignItems:"center",justifyContent:"center",boxShadow:"0 12px 0 rgba(16,28,50,.08)",transform:`scale(${scale(650+i*5)})`}}>
        <Label size={68} color={color as string}>{symbol}</Label><Label size={18} style={{textAlign:"center",marginTop:18}}>{desc}</Label>
      </div>)}
      <div style={{position:"absolute",left:100,top:1060,width:880,background:"#FFF3C4",padding:28,borderRadius:22,border:"3px solid #E9C65C"}}>
        <Label size={32}>SATUAN HARUS SAMA: pcs/hari × hari</Label>
      </div>
      <Conveyor y={1390} offset={drift}/>
      <Box x={250+Math.sin(f/20)*20} y={1250} color={C.orange}/>
      <Worker x={750} y={1180} color={C.blue} move={Math.sin(f/15)*12} role="OPERATOR"/>
    </>}
    {section===2 && <>
      <InfinityTrack frame={f}/>
      <div style={{position:"absolute",left:100,top:1120,width:880,background:C.navy,borderRadius:28,padding:28,display:"flex",justifyContent:"space-around"}}>
        {[["0,25","HARI",C.blue],["0,75","HARI",C.orange],["0,50","HARI",C.green]].map(([n,u,col])=><div key={n} style={{textAlign:"center"}}><Label size={52} color={col as string}>{n}</Label><Label size={20} color={C.white}>{u}</Label></div>)}
      </div>
      <KanbanCard x={120+(f*5)%760} y={1030+Math.sin(f/9)*15} color={C.blue} rotate={Math.sin(f/12)*8}/>
      <Box x={780-(f*4)%500} y={850} color={C.green}/>
      <Worker x={410} y={1060} color={C.orange} move={Math.sin(f/10)*20} role="OPERATOR"/>\n      <SignalFlow frame={f}/>\n      <div style={{position:"absolute",left:100,top:1450,color:C.green,fontWeight:900,fontSize:25}}>SIGNAL BERGERAK → MATERIAL MENYUSUL → LINE BERJALAN</div>
    </>}
    {section===3 && <>
      <div style={{position:"absolute",left:70,top:330,width:940,height:700,background:C.white,borderRadius:32,border:"4px solid #E8E2D8",boxShadow:"0 16px 0 rgba(16,28,50,.08)",padding:35}}>
        <Label size={28} color={C.muted}>SIMULASI KEBUTUHAN KARTU</Label>
        {[
          ["D","600 pcs / hari",C.blue],["Q","50 pcs / box",C.orange],["S","15% / 0,15",C.green],["L","1,5 hari",C.red]
        ].map(([a,b,col],i)=><div key={a} style={{position:"absolute",left:40+i*220,top:105,width:195,height:135,background:"#F5F4F0",borderRadius:20,borderTop:`12px solid ${col}`,display:"flex",flexDirection:"column",alignItems:"center",justifyContent:"center"}}>
          <Label size={40} color={col as string}>{a}</Label><Label size={19}>{b}</Label>
        </div>)}
        <div style={{position:"absolute",left:30,top:300,width:875,height:170,background:C.navy,borderRadius:20,display:"flex",flexDirection:"column",alignItems:"center",justifyContent:"center"}}>
          <Label size={34} color={C.white}>600 × 1,5 × 1,15 ÷ 50</Label>
          <Label size={66} color={C.yellow}>20,7 → 21 KARTU</Label>
        </div>
        <Label size={25} style={{position:"absolute",left:30,top:510}}>PEMBAGIAN PER LOOP (DIBULATKAN MASING-MASING)</Label>
        {[["ORDER","3,45 → 4",C.blue],["PRODUKSI","10,35 → 11",C.orange],["QC / KIRIM","6,90 → 7",C.green]].map(([a,b,col],i)=><div key={a} style={{position:"absolute",left:25+i*295,top:570,width:270,height:105,background:col,borderRadius:18,display:"flex",flexDirection:"column",alignItems:"center",justifyContent:"center",transform:`translateY(${Math.sin(f/10+i)*5}px)`}}>
          <Label size={20} color={C.white}>{a}</Label><Label size={32} color={C.white}>{b}</Label>
        </div>)}
      </div>
      <div style={{position:"absolute",left:70,top:1100,width:940,background:"#FFF1E8",border:"4px solid #F7B58B",borderRadius:26,padding:28}}>
        <Label size={32}>21 = PEMBULATAN TOTAL</Label>
        <Label size={32} color={C.orange}>22 = 4 + 11 + 7 (PEMBULATAN PER LOOP)</Label>
        <Label size={22} color={C.muted} style={{marginTop:14}}>Metode alokasi berbeda; tambahan 1 kartu berasal dari pembulatan tiap pos.</Label>
      </div>
      <KanbanCard x={440+Math.sin(f/10)*30} y={1400} color={C.yellow} number="21 / 22"/>
    </>}
    {section===4 && <>
      {[
        ["01","KUNCI KARTU FISIK","NO KARTU = NO PRODUKSI",C.blue],
        ["02","SAMAKAN KELIPATAN","4 BOX × 50 = 200 PCS",C.orange],
        ["03","EVALUASI RUTIN","UPDATE SAAT D / L BERUBAH",C.green]
      ].map(([n,head,sub,col],i)=><div key={n} style={{position:"absolute",left:70,top:350+i*320,width:940,height:260,background:C.white,borderRadius:28,borderLeft:`22px solid ${col}`,boxShadow:"0 12px 0 rgba(16,28,50,.08)",padding:28,transform:`translateX(${interpolate(pop(f,3450+i*120,fps),[0,1],[100,0],clamp)}px)`}}>
        <Label size={60} color={col as string}>{n}</Label>
        <Label size={34}>{head}</Label>
        <Label size={28} color={C.navy} style={{marginTop:22}}>{sub}</Label>
        {i===0?<Worker x={720} y={60} color={C.blue} move={Math.sin(f/12)*12} role="OPERATOR"/>:i===1?<div style={{position:"absolute",right:50,top:70,display:"flex",gap:8}}>{[0,1,2,3].map(k=><Box key={k} x={k*65} y={0} color={C.orange} scale={0.5}/>)}</div>:<div style={{position:"absolute",right:70,top:65,fontSize:100}}>📅</div>}
      </div>)}
    </>}
    {section===5 && <>
      <InfinityTrack frame={f}/>
      {Array.from({length:7},(_,i)=><Box key={i} x={60+i*140} y={1120+Math.sin(f/10+i)*24} color={[C.blue,C.orange,C.green][i%3]} scale={0.72}/>)}
      <div style={{position:"absolute",left:90,top:1280,width:900,background:C.navy,borderRadius:28,padding:30,textAlign:"center"}}>
        <Label size={34} color={C.white}>ALUR SINKRON. STOK AMAN.</Label>
        <Label size={34} color={C.yellow}>CUSTOMER HAPPY.</Label>
      </div>
    </>}
    <div style={{position:"absolute",right:50,bottom:85,fontSize:17,fontWeight:800,color:C.green,letterSpacing:2}}>ORION / INDUSTRIAL MOTION GRAPHICS V1.0</div>
  </AbsoluteFill>;
};

export const KANBAN_DURATION = 4440;
export const KanbanSystemVideo: React.FC = () => <KanbanStory />;
