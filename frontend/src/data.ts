export type Quiz={q:string;options:string[];answer:number;why:string};
export type Lesson={id:string;path:string;subject:string;title:string;intro:string;points:string[];model?:string;quiz:Quiz[]};
export const paths:Record<string,string>={children:'Children',school:'School students',college:'College students',adults:'Adults',lifelong:'Lifelong learners'};
export const lessons:Lesson[]=[
{id:'planet-earth',path:'children',subject:'Planets',title:'Planet Earth',intro:'Earth is our home. It spins once a day, which gives us day and night.',points:['Earth is the third planet from the Sun','Most of its surface is water'],model:'/models/earth.glb',
 quiz:[{q:'What covers most of Earth?',options:['Sand','Water','Ice'],answer:1,why:'About 71% of the surface is water.'}]},
{id:'photosynthesis',path:'school',subject:'Science',title:'Photosynthesis',intro:'Plants use light to turn carbon dioxide and water into glucose and oxygen.',points:['It happens in chloroplasts','Oxygen is released'],
 quiz:[{q:'Which gas is released?',options:['Oxygen','Nitrogen','Carbon dioxide'],answer:0,why:'Splitting water releases oxygen.'}]},
{id:'binary-search',path:'college',subject:'Technology',title:'Binary search',intro:'Binary search halves a sorted range until it finds the target.',points:['Input must be sorted','It takes O(log n) steps'],
 quiz:[{q:'What must be true of the input?',options:['It is sorted','It is unique','It is small'],answer:0,why:'Halving relies on order.'}]},
{id:'compound-interest',path:'adults',subject:'Finance',title:'Compound interest',intro:'Interest earns further interest, so savings grow faster over time.',points:['A = P(1 + r/n)^(nt)','Time matters greatly'],
 quiz:[{q:'₹1,000 at 10% a year for 2 years becomes?',options:['₹1,200','₹1,210','₹1,100'],answer:1,why:'1000 × 1.1 × 1.1 = 1210.'}]},
{id:'learning-habits',path:'lifelong',subject:'Personal interests',title:'Learning that sticks',intro:'Recalling ideas and spacing practice help memory last.',points:['Test yourself','Space out reviews'],
 quiz:[{q:'Which helps memory more?',options:['Rereading once','Self-testing over days','Highlighting'],answer:1,why:'Spaced recall strengthens memory.'}]}];
