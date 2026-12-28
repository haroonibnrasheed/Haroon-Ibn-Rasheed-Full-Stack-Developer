export type PortfolioService={id:string;title:string;description:string};
export type PortfolioSkill={id:string;title:string;items:string[]};
export type JourneyMilestone={id:string;date:string;title:string;description:string};
export type PortfolioContent={
 about:{eyebrow:string;title:string;highlight:string;intro:string;body:string;capabilities:string[];portraitImage:string};
 services:PortfolioService[];
 skills:PortfolioSkill[];
 journey:JourneyMilestone[];
 visibility:Record<string,boolean>;
 sectionOrder:Record<string,number>;
};
export const defaultPortfolioContent:PortfolioContent={
 about:{
  eyebrow:'ABOUT ME / 01',
  title:'Building Digital',
  highlight:'Experiences That Matter.',
  intro:'I am Haroon Ibn Rasheed, a full-stack developer in Pakistan. I build modern websites, ERP and CRM systems, SaaS products, AI-powered apps and interactive games.',
  body:'I turn ideas into useful digital products. I focus on clear design, clean code and reliable features.',
  capabilities:['Full-Stack Web Development','ERP & CRM Development','SaaS Platforms','AI-Powered Applications','Game Development','Database Integration','Business Automation'],
  portraitImage:'images/Cinematic Tech Creator Portrait (1).png'
 },
 services:[
  {id:'website-development',title:'Website Development',description:'Fast, responsive websites with clear content and simple navigation.'},
  {id:'full-stack-development',title:'Full-Stack Development',description:'Web apps with a clear interface and useful features from front to back.'},
  {id:'erp-crm-systems',title:'ERP & CRM Systems',description:'Business tools to manage records, customers and daily tasks.'},
  {id:'saas-platforms',title:'SaaS Platforms',description:'Web products built around practical features and easy-to-use workflows.'},
  {id:'ai-applications',title:'AI-Powered Applications',description:'AI features that help people complete useful tasks.'},
  {id:'game-development',title:'Game Development',description:'Interactive games with clear controls and engaging play.'},
  {id:'booking-management',title:'Booking & Management Systems',description:'Booking systems to manage services, dates and customer requests.'},
  {id:'business-automation',title:'Business Automation',description:'Automation that connects routine tasks and reduces repeated work.'}
 ],
 skills:[
  {id:'frontend',title:'Frontend Development',items:['HTML','CSS','JavaScript','React','Tailwind CSS']},
  {id:'backend',title:'Backend Development',items:['Node.js','APIs','Authentication','Server-side development']},
  {id:'database',title:'Database & Supabase',items:['PostgreSQL','Supabase','Database architecture']},
  {id:'ai',title:'AI Development',items:['AI integration']},
  {id:'game',title:'Game Development',items:[]},
  {id:'uiux',title:'UI/UX Design',items:[]},
  {id:'automation',title:'Business Automation',items:['ERP','CRM','SaaS','Automation','Git','GitHub','VS Code']}
 ],
 journey:[],
 visibility:{hero:true,about:true,services:true,skills:true,projects:true,journey:true,contact:true},
 sectionOrder:{hero:0,ticker:1,about:2,services:3,skills:4,projects:5,journey:6,contact:7}
};
