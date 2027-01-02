import React from "react";
import { AbsoluteFill, Audio, Easing, interpolate, spring, staticFile, useCurrentFrame, useVideoConfig } from "remotion";

export const KANBAN_INTERACTIVE_DURATION = 4440;
const C = { bg:"#101C32", ink:"#F4F5F7", navy:"#26364D", yellow:"#F5C542", green:"#36B879", red:"#E76F51", muted:"#AAB6C5", steel:"#718096", paper:"#F4F5F7" };
const clamp = { extrapolateLeft:"clamp" as const, extrapolateRight:"clamp" as const };
const ease = (f:number, a:number, b:number) => interpolate(f,[a,b],[0,1],{...clamp,easing:Easing.out(Easing.cubic)});
const springIn = (f:number, at:number, fps:number) => spring({frame:Math.max(0,f-at),fps,config:{damping:15,stiffness:135,mass:.55}});
const show = (f:number, at:number, fps:number) => springIn(f,at,fps);

const Text:React.FC<{children:React.ReactNode;size?:number;color?:string;style?:React.CSSProperties}> = ({children,size=30,color=C.ink,style}) =>
  <div style={{fontFamily:"Arial, sans-serif",fontWeight:900,fontSize:size,lineHeight:1.08,letterSpacing:-.8,color,...style}}>{children}</div>;

const BoxUnit:React.FC<{x:number;y:number;scale?:number;label?:string;color?:string}> = ({x,y,scale=1,label="50",color="#B87942"}) =>
  <div style={{position:"absolute",left:x,top:y,width:112,height:100,transform:`scale(${scale})`,transformOrigin:"center bottom"}}>
    <div style={{position:"absolute",top:10,width:112,height:88,background:color,border:"4px solid #F4F5F7",borderRadius:8,boxShadow:"0 8px 0 rgba(0,0,0,.15)"}}/>
    <div style={{position:"absolute",top:10,left:46,width:20,height:88,background:"rgba(255,255,255,.25)"}}/>
    <Text size={20} style={{position:"absolute",top:-18,width:112,textAlign:"center"}}>{label}</Text>
  </div>;

const Card:React.FC<{x:number;y:number;label?:string;color?:string;scale?:number;rotate?:number}> = ({x,y,label="KANBAN",color=C.green,scale=1,rotate=0}) =>
  <div style={{position:"absolute",left:x,top:y,width:160,height:104,background:color,border:"5px solid white",borderRadius:14,boxShadow:"0 12px 20px rgba(0,0,0,.22)",display:"flex",alignItems:"center",justifyContent:"center",color:C.bg,fontSize:23,fontWeight:900,transform:`rotate(${rotate}deg) scale(${scale})`}}>
    <div style={{position:"absolute",left:12,top:12,width:13,height:13,borderRadius:20,background:C.bg}}/>{label}
  </div>;

const Operator:React.FC<{x:number;y:number;reach:number;color?:string}> = ({x,y,reach,color=C.yellow}) =>
  <svg style={{position:"absolute",left:x,top:y,overflow:"visible"}} width="190" height="260" viewBox="0 0 190 260">
    <ellipse cx="95" cy="246" rx="78" ry="10" fill="#000" opacity=".2"/>
    <path d="M48 130Q95 105 142 130L160 220H30Z" fill={color} stroke={C.paper} strokeWidth="6"/>
    <circle cx="95" cy="66" r="39" fill="#D9AD8B" stroke={C.paper} strokeWidth="6"/>
    <path d="M57 59Q60 12 105 24Q138 31 135 67Q104 44 57 59" fill={C.navy}/>
    <path d={`M130 145L${143+reach*60} ${180-reach*50}`} stroke="#D9AD8B" strokeWidth="22" strokeLinecap="round" fill="none"/>
    <circle cx={143+reach*60} cy={180-reach*50} r="13" fill="#D9AD8B"/>
    <path d="M57 218L50 253M130 218L140 253" stroke={C.navy} strokeWidth="20" strokeLinecap="round"/>
  </svg>;

const Header:React.FC<{title:string;tag:string;accent:string;progress:number}> = ({title,tag,accent,progress}) =>
  <>
    <div style={{position:"absolute",top:0,left:0,right:0,height:18,background:accent}}/>
    <div style={{position:"absolute",top:48,left:58,right:58,display:"flex",justifyContent:"space-between",alignItems:"center"}}>
      <Text size={18} color={C.yellow}>ORION / MANUFACTURING INSIGHT</Text>
      <div style={{fontSize:17,fontWeight:900,color:C.ink,background:C.navy,padding:"10px 16px",borderRadius:20}}>{tag}</div>
    </div>
    <div style={{position:"absolute",top:122,left:60,right:60}}><Text size={53}>{title}</Text></div>
    <div style={{position:"absolute",bottom:48,left:60,right:60,height:7,background:"#46556A",borderRadius:8}}>
      <div style={{height:7,width:`${progress*100}%`,background:accent,borderRadius:8}}/>
    </div>
  </>;

const Machine:React.FC<{frame:number;stage:number}> = ({frame,stage}) => {
  const belt=(frame*3)%64;
  const partX=interpolate(stage,[0,.18,.35,.55,.72,.9,1],[120,260,330,480,610,760,850],clamp);
  const lift=interpolate(stage,[.16,.24,.32,.4],[0,1,1,0],clamp);
  const scan=interpolate(stage,[.42,.52,.66,.75],[0,1,1,0],clamp);
  const pass=interpolate(stage,[.72,.84,1],[0,1,1],clamp);
  return <svg viewBox="0 0 960 650" width="100%" height="100%">
    <defs>
      <linearGradient id="kanban-metal" x1="0" y1="0" x2="1" y2="1"><stop stopColor="#E8EEF2"/><stop offset="1" stopColor="#718096"/></linearGradient>
    </defs>
    <ellipse cx="480" cy="590" rx="430" ry="30" fill="#000" opacity=".22"/>
    <path d="M35 430H925L875 520H85Z" fill={C.navy} stroke={C.steel} strokeWidth="8"/>
    <path d="M80 465H880" stroke="#AAB6C5" strokeWidth="8" strokeDasharray="25 32" strokeDashoffset={-belt}/>
    {Array.from({length:8},(_,i)=><g key={i}><circle cx={110+i*105} cy="535" r="22" fill={C.bg} stroke={C.steel} strokeWidth="7"/><circle cx={110+i*105} cy="535" r="6" fill={C.yellow}/></g>)}
    <path d="M500 430V190Q500 155 535 155H680Q715 155 715 190V430" fill="none" stroke="#718096" strokeWidth="22" strokeLinecap="round"/>
    <rect x="555" y="165" width="105" height="32" rx="8" fill={C.yellow}/>
    <path d="M607 200V425" stroke={C.green} strokeWidth={10+scan*20} opacity={scan*.85}/>
    <circle cx="607" cy="310" r={28+scan*25} fill="none" stroke={C.green} strokeWidth="5" opacity={scan}/>
    <g transform={`translate(${partX} ${385-lift*55}) rotate(${-lift*7})`}>
      <rect x="-65" y="-48" width="130" height="96" rx="12" fill="url(#kanban-metal)" stroke={pass?C.green:C.yellow} strokeWidth="7"/>
      <path d="M-42 -15H42M-42 10H42" stroke={C.navy} strokeWidth="9" strokeLinecap="round"/>
      {pass>.6&&<path d="M-22 0L-5 18L30 -22" fill="none" stroke={C.green} strokeWidth="10" strokeLinecap="round" strokeLinejoin="round"/>}
    </g>
    <rect x="755" y="200" width="155" height="155" rx="18" fill={C.navy} stroke={pass?C.green:C.steel} strokeWidth="7"/>
    <circle cx="832" cy="255" r="23" fill={pass?C.green:scan?C.yellow:C.steel}/>
    <text x="832" y="310" fill={C.ink} fontSize="19" fontWeight="900" textAnchor="middle">{pass?"PASS":scan?"SCANNING":"READY"}</text>
    <path d="M50 560H910" stroke={C.green} strokeWidth="5" strokeDasharray="12 14" opacity={pass}/>
  </svg>;
};

const KanbanLongStory:React.FC = () => {
  const f=useCurrentFrame(); const {fps}=useVideoConfig(); const sec=f/fps;
  const section=sec<20?0:sec<47?1:sec<76?2:sec<114?3:sec<137?4:5;
  const start=[0,20,47,76,114,137][section], end=[20,47,76,114,137,148][section];
  const local=(sec-start)/(end-start); const progress=sec/148;
  const titles=["STOK NUMPUK, TAPI KOSONG?","RUMUS KANBAN: SEDERHANA","SATU ALUR, TIGA LOOP","HITUNG KEBUTUHAN NYATA","TIGA ATURAN DI LAPANGAN","ALUR SINKRON. STOK AMAN."];
  const accents=[C.red,C.yellow,C.green,C.yellow,C.green,C.yellow];
  const accent=accents[section];
  const enter=(at:number)=>springIn(f,Math.round(start*fps)+at,fps);
  const rise=(at:number)=>interpolate(enter(at),[0,1],[70,0],clamp);
  const active=section===2?Math.min(1,Math.max(0,(local-.08)/.84)):local;
  const operatorReach=interpolate(local,[.1,.22,.48,.6],[0,1,1,0],clamp);
  return <AbsoluteFill style={{background:C.bg,overflow:"hidden",fontFamily:"Arial, sans-serif"}}>
    <Audio src={staticFile("hitung_kanban.mp3")}/>
    <Header title={titles[section]} tag={`KANBAN SYSTEM • 0${section+1}/06`} accent={accent} progress={progress}/>
    {section===0&&<>
      <div style={{position:"absolute",left:30,top:300,width:480,height:780,background:"#7A3440",opacity:.32,borderRadius:34}}/>
      <div style={{position:"absolute",right:30,top:300,width:480,height:780,background:"#365B83",opacity:.35,borderRadius:34}}/>
      <Text size={30} color={C.red} style={{position:"absolute",left:58,top:330}}>GUDANG PENUH</Text>
      <Text size={30} color={C.yellow} style={{position:"absolute",right:58,top:330}}>LINE KEHABISAN</Text>
      {Array.from({length:8},(_,i)=><BoxUnit key={i} x={42+(i%3)*145} y={500+Math.floor(i/3)*155} scale={.88} color={["#B87942","#C88B50","#A96838"][i%3]}/>)}
      <div style={{position:"absolute",right:70,top:510,width:390,height:390,border:"10px solid #AAB6C5",borderRadius:18,background:"#26364D"}}>
        {[0,1,2,3,4].map(i=><div key={i} style={{position:"absolute",left:25,top:45+i*58,width:320,height:13,background:"#718096",borderRadius:8}}/>)}
        <Text size={82} color={C.red} style={{position:"absolute",left:125,top:145}}>×</Text>
      </div>
      <Operator x={425} y={1000} reach={operatorReach} color={C.yellow}/>
      <Card x={interpolate(local,[.05,.5,.85],[390,520,720],clamp)} y={900} color={C.green} rotate={interpolate(local,[0,.5,1],[-12,0,5],clamp)}/>
      <Text size={34} color={C.ink} style={{position:"absolute",left:60,top:1370}}>MASALAHNYA BUKAN SEKADAR JUMLAH STOK.</Text>
      <Text size={29} color={C.yellow} style={{position:"absolute",left:60,top:1420}}>YANG PENTING: ALIRAN DAN WAKTU.</Text>
    </>}
    {section===1&&<>
      <div style={{position:"absolute",left:55,top:340,width:970,height:260,background:C.navy,borderRadius:28,border:`5px solid ${C.yellow}`,display:"flex",alignItems:"center",justifyContent:"center",transform:`translateY(${rise(0)}px)`}}>
        <Text size={43}>N = ⌈ D × L × (1 + S) / Q ⌉</Text>
      </div>
      {[
        ["D","DEMAND / HARI",C.blue],["L","LEAD TIME",C.orange],["S","SAFETY STOCK",C.green],["Q","ISI PER BOX",C.red]
      ].map(([symbol,desc,color],i)=>{
        const p=springIn(f,Math.round(start*fps)+70+i*24,fps);
        const x=interpolate(p,[0,1],[i%2===0?-260:1160,55+i*245],clamp);
        return <div key={symbol} style={{position:"absolute",left:x,top:730,width:215,height:245,background:C.paper,borderRadius:22,borderTop:`13px solid ${color}`,display:"flex",flexDirection:"column",alignItems:"center",justifyContent:"center",boxShadow:"0 12px 0 rgba(0,0,0,.15)"}}>
          <Text size={75} color={color}>{symbol}</Text><Text size={18} color={C.navy} style={{marginTop:20,textAlign:"center"}}>{desc}</Text>
        </div>;
      })}
      <Operator x={720} y={1080} reach={operatorReach} color={C.blue}/>
      <div style={{position:"absolute",left:60,top:1190,width:630,height:165,background:"#FFF3C4",borderRadius:22,padding:24,transform:`translateY(${rise(170)}px)`}}>
        <Text size={28} color={C.navy}>SATUAN HARUS KONSISTEN</Text><Text size={24} color={C.navy}>pcs/hari × hari ÷ pcs/box</Text>
      </div>
    </>}
    {section===2&&<>
      <div style={{position:"absolute",left:90,top:440,width:900,height:540}}>
        <svg viewBox="0 0 900 540" width="100%" height="100%">
          <path d="M90 270C90 35 360 35 450 270S810 505 810 270S540 35 450 270S90 505 90 270" fill="none" stroke="#718096" strokeWidth="42" strokeLinecap="round"/>
          <path d="M90 270C90 35 360 35 450 270" fill="none" stroke={C.blue} strokeWidth="25" strokeLinecap="round"/>
          <path d="M450 270C540 505 810 505 810 270" fill="none" stroke={C.yellow} strokeWidth="25" strokeLinecap="round"/>
          <path d="M810 270C810 35 540 35 450 270C360 505 90 505 90 270" fill="none" stroke={C.green} strokeWidth="25" strokeLinecap="round" strokeDasharray="13 15"/>
          <circle cx={90+active*720} cy={270-Math.sin(active*Math.PI*2)*180} r="20" fill={C.yellow} stroke={C.ink} strokeWidth="5"/>
        </svg>
      </div>
      <div style={{position:"absolute",left:70,top:370,width:940,display:"flex",justifyContent:"space-between"}}>
        {["ORDER / PPIC","PRODUKSI","QC • RAK • KIRIM"].map((t,i)=><div key={t} style={{background:[C.blue,C.yellow,C.green][i],color:C.bg,padding:"16px 18px",borderRadius:16,fontSize:20,fontWeight:900,transform:`translateY(${Math.sin(local*8+i)*3}px)`}}>{t}</div>)}
      </div>
      <Card x={interpolate(local,[0,.3,.6,1],[100,330,560,780],clamp)} y={1040} color={C.green} label="PULL"/>
      <BoxUnit x={interpolate(local,[0,.35,.7,1],[780,650,420,180],clamp)} y={1200} color="#C88B50"/>
      <Operator x={420} y={1090} reach={operatorReach} color={C.yellow}/>
      <Text size={28} color={C.green} style={{position:"absolute",left:65,top:1450}}>SINyal → MATERIAL → PRODUKSI → PENGISIAN ULANG</Text>
    </>}
    {section===3&&<>
      <div style={{position:"absolute",left:55,top:340,width:970,height:810,background:C.paper,borderRadius:30,padding:28}}>
        <Text size={25} color={C.steel}>SIMULASI KEBUTUHAN KARTU</Text>
        {[["DEMAND","600 pcs / hari",C.blue],["ISI BOX","50 pcs / box",C.yellow],["SAFETY STOCK","15% / 0,15",C.green],["LEAD TIME","1,5 hari",C.red]].map(([a,b,col],i)=>{
          const p=springIn(f,Math.round(start*fps)+30+i*22,fps);
          return <div key={a} style={{position:"absolute",left:30+i*235,top:110,width:215,height:150,background:"#E7E9EC",borderTop:`10px solid ${col}`,borderRadius:16,display:"flex",flexDirection:"column",alignItems:"center",justifyContent:"center",opacity:p,transform:`translateY(${(1-p)*40}px)`}}>
            <Text size={19} color={C.navy}>{a}</Text><Text size={23} color={C.navy} style={{marginTop:12}}>{b}</Text>
          </div>;
        })}
        <div style={{position:"absolute",left:28,top:330,width:910,height:180,background:C.navy,borderRadius:22,display:"flex",flexDirection:"column",alignItems:"center",justifyContent:"center"}}>
          <Text size={35}>600 × 1,5 × 1,15 ÷ 50</Text><Text size={65} color={C.yellow}>20,7 → 21 KARTU</Text>
        </div>
        <Text size={23} color={C.navy} style={{position:"absolute",left:30,top:560}}>PEMBAGIAN PER LOOP (DIBULATKAN MASING-MASING)</Text>
        {[["ORDER","3,45 → 4",C.blue],["PRODUKSI","10,35 → 11",C.yellow],["QC / KIRIM","6,90 → 7",C.green]].map(([a,b,col],i)=>{
          const p=springIn(f,Math.round(start*fps)+150+i*24,fps);
          return <div key={a} style={{position:"absolute",left:28+i*300,top:620,width:280,height:130,background:col,borderRadius:18,display:"flex",flexDirection:"column",alignItems:"center",justifyContent:"center",transform:`scale(${.8+.2*p})`,opacity:p}}>
            <Text size={22} color={C.bg}>{a}</Text><Text size={33} color={C.bg}>{b}</Text>
          </div>;
        })}
      </div>
      <div style={{position:"absolute",left:60,top:1200,width:960,background:"#FFF3C4",borderRadius:20,padding:25}}>
        <Text size={30} color={C.navy}>21 = PEMBULATAN TOTAL</Text><Text size={29} color={C.navy}>22 = 4 + 11 + 7 (PER LOOP)</Text>
      </div>
      <Card x={440} y={1460} label="21 / 22" color={C.yellow} scale={.7}/>
    </>}
    {section===4&&<>
      {[
        ["01","KUNCI KARTU FISIK","NO KARTU = NO PRODUKSI",C.blue],
        ["02","SAMAKAN KELIPATAN","4 BOX × 50 = 200 PCS",C.yellow],
        ["03","EVALUASI RUTIN","UPDATE SAAT D / L BERUBAH",C.green]
      ].map(([n,head,sub,col],i)=>{
        const p=springIn(f,Math.round(start*fps)+i*150,fps);
        const x=interpolate(p,[0,1],[1080,55],clamp);
        return <div key={n} style={{position:"absolute",left:x,top:350+i*340,width:970,height:270,background:C.paper,borderRadius:24,borderLeft:`20px solid ${col}`,padding:28,boxShadow:"0 12px 0 rgba(0,0,0,.12)"}}>
          <Text size={60} color={col}>{n}</Text><Text size={35} color={C.navy}>{head}</Text><Text size={26} color={C.navy} style={{marginTop:22}}>{sub}</Text>
          {i===0?<Operator x={720} y={70} reach={operatorReach} color={C.blue}/>:i===1?<div style={{position:"absolute",right:40,top:55,display:"flex",gap:4}}>{[0,1,2,3].map(k=><BoxUnit key={k} x={k*64} y={0} scale={.48} color="#C88B50"/>)}</div>:<Text size={76} color={C.green} style={{position:"absolute",right:55,top:75}}>↻</Text>}
        </div>;
      })}
    </>}
    {section===5&&<>
      <div style={{position:"absolute",left:80,top:400,width:920,height:620}}>
        <svg viewBox="0 0 920 620" width="100%" height="100%">
          <path d="M100 310C100 40 370 40 460 310S820 580 820 310S550 40 460 310S100 580 100 310" fill="none" stroke="#718096" strokeWidth="38" strokeLinecap="round"/>
          <path d="M100 310C100 40 370 40 460 310" fill="none" stroke={C.blue} strokeWidth="23" strokeLinecap="round"/>
          <path d="M460 310C550 580 820 580 820 310" fill="none" stroke={C.yellow} strokeWidth="23" strokeLinecap="round"/>
          <path d="M820 310C820 40 550 40 460 310C370 580 100 580 100 310" fill="none" stroke={C.green} strokeWidth="23" strokeLinecap="round" strokeDasharray="12 15"/>
          <circle cx={100+local*720} cy={310-Math.sin(local*Math.PI*2)*185} r="18" fill={C.yellow}/>
        </svg>
      </div>
      {Array.from({length:5},(_,i)=><BoxUnit key={i} x={75+i*190} y={1120} scale={.85} color={[C.blue,"#C88B50",C.green][i%3]}/>)}
      <div style={{position:"absolute",left:65,top:1340,width:950,background:C.navy,borderRadius:25,padding:30,textAlign:"center"}}>
        <Text size={42}>ALUR SINKRON. STOK AMAN.</Text><Text size={34} color={C.yellow} style={{marginTop:12}}>CUSTOMER HAPPY.</Text>
      </div>
    </>}
    <div style={{position:"absolute",right:58,bottom:80,fontSize:16,fontWeight:900,color:C.green,letterSpacing:2}}>ORION / INDUSTRIAL MOTION GRAPHICS V1.0</div>
  </AbsoluteFill>;
};
export const KanbanInteractiveLong:React.FC = () => <KanbanLongStory />;
