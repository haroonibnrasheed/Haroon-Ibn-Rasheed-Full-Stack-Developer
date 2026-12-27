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
  intro:'I am Haroon Ibn Rasheed, a Full-Stack Developer passionate about building modern websites, powerful ERP and CRM systems, SaaS platforms, AI-powered applications and interactive games.',
  body:'I enjoy turning ideas into practical digital products through thoughtful design, clean development and reliable functionality.',
  capabilities:['Full-Stack Web Development','ERP & CRM Development','SaaS Platforms','AI-Powered Applications','Game Development','Database Integration','Business Automation'],
  portraitImage:'images/Cinematic Tech Creator Portrait (1).png'
 },
 services:[
  {id:'website-development',title:'Website Development',description:'Modern, responsive websites shaped around clear content and useful user experiences.'},
  {id:'full-stack-development',title:'Full-Stack Development',description:'End-to-end web applications connecting polished interfaces with reliable backend systems.'},
  {id:'erp-crm-systems',title:'ERP & CRM Systems',description:'Connected business tools that organize information, customers and everyday workflows.'},
  {id:'saas-platforms',title:'SaaS Platforms',description:'Web-based products designed around practical features and maintainable foundations.'},
  {id:'ai-applications',title:'AI-Powered Applications',description:'Useful AI integrations that support real product workflows and user needs.'},
  {id:'game-development',title:'Game Development',description:'Interactive digital experiences built with thoughtful mechanics and presentation.'},
  {id:'booking-management',title:'Booking & Management Systems',description:'Structured booking and management flows for services, schedules and operations.'},
  {id:'business-automation',title:'Business Automation',description:'Streamlined processes that reduce repetitive work and connect business tasks.'}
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
