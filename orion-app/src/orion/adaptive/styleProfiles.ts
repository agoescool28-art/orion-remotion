import type {ContentAnalysis, VisualStyleId, VisualStyleProfile} from './types';

export const STYLE_PROFILES: VisualStyleProfile[] = [
  {id:'kinetic-typography',name:'Kinetic Editorial',description:'Typography-led emphasis and rhythmic transitions.',suitableFor:['education','news','business','general'],strengths:['typography','cinematic'],motionIntensity:8,visualComplexity:5},
  {id:'infographic',name:'Explainer Infographic',description:'Structured diagrams, data, cause-and-effect and process.',suitableFor:['education','technology','manufacturing','automotive','business'],strengths:['data','process'],motionIntensity:7,visualComplexity:7},
  {id:'flat-2d',name:'Editorial 2D',description:'Clear illustrated concepts with restrained movement.',suitableFor:['education','islamic','business','general'],strengths:['illustration','typography'],motionIntensity:6,visualComplexity:5},
  {id:'isometric',name:'Isometric Systems',description:'Spatial systems, environments and connected processes.',suitableFor:['technology','manufacturing','automotive','education'],strengths:['process','illustration'],motionIntensity:7,visualComplexity:8},
  {id:'whiteboard',name:'Whiteboard Explanation',description:'Stepwise diagrams and hand-drawn explanations.',suitableFor:['education','business','general'],strengths:['data','process'],motionIntensity:5,visualComplexity:4},
  {id:'stick-figure',name:'Character Action',description:'Human behavior, interaction and social situations.',suitableFor:['education','islamic','biography','documentary','entertainment'],strengths:['character','illustration'],motionIntensity:8,visualComplexity:6},
  {id:'paper-cutout',name:'Layered Editorial',description:'Layered paper forms for reflective and historical ideas.',suitableFor:['islamic','biography','documentary'],strengths:['cinematic','illustration'],motionIntensity:6,visualComplexity:7},
  {id:'3d-motion',name:'Dimensional Motion',description:'Hero objects, dimensional forms and cinematic reveals.',suitableFor:['technology','automotive','manufacturing','entertainment'],strengths:['cinematic','process'],motionIntensity:8,visualComplexity:9},
  {id:'mixed-media',name:'Documentary Mixed Media',description:'Photographic environment combined with graphic overlays.',suitableFor:['documentary','news','biography','islamic','general'],strengths:['cinematic','atmosphere'],motionIntensity:7,visualComplexity:8},
  {id:'abstract-glitch',name:'Abstract Signal',description:'Abstract visual metaphor for tension, change and energy.',suitableFor:['technology','music','news','entertainment'],strengths:['atmosphere','typography'],motionIntensity:9,visualComplexity:8},
];

const includesAny = (text:string, words:string[]) => words.some((w)=>text.includes(w));
export const chooseVisualStyle = (scene: {kind:string; title:string; subtitle:string; emphasis?:string[]}, content?:ContentAnalysis): VisualStyleId => {
  const text = `${scene.kind} ${scene.title} ${scene.subtitle} ${(scene.emphasis ?? []).join(' ')}`.toLowerCase();
  if (includesAny(text,['privasi','rahasia','mengintip','aib','privacy'])) return '3d-motion';
  if (includesAny(text,['menolong','membantu','peduli','berbagi','tetangga','kerukunan','menghormati'])) return 'stick-figure';
  if (includesAny(text,['hak','tanggung jawab','definisi','hubungan','sebab','akibat'])) return 'infographic';
  if (includesAny(text,['aman','gangguan','kebisingan','bahaya','risiko'])) return 'mixed-media';
  if (includesAny(text,['ayat','quran','islam','berbuat baik'])) return 'paper-cutout';
  if (content?.hasStatistics) return 'infographic';
  if (content?.hasProcess) return 'isometric';
  return 'mixed-media';
};
