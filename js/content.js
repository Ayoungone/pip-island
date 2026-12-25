"use strict";
/* ================= CONTENT ================= */
const LETTER_ORDER = "satpinckehrmdgoulfbjzwvyxq".split(""); // SATPIN teaching order
const CONFUSE = {b:"dpq",d:"bpq",p:"qbd",q:"pgd",m:"nw",n:"mhu",u:"nv",w:"mv",i:"lj",l:"it",e:"ao",a:"oe",o:"ac",c:"oe",g:"qj",s:"zc",f:"t",h:"nk",r:"n",t:"fl",v:"wy",y:"vg",k:"xh",x:"kz",z:"sx",j:"ig"};
const PICS = {
 s:[["sun","☀️"],["sock","🧦"],["snake","🐍"]], a:[["apple","🍎"],["ant","🐜"],["alligator","🐊"]], t:[["tiger","🐯"],["turtle","🐢"],["tent","⛺"]],
 p:[["pig","🐷"],["pizza","🍕"],["penguin","🐧"]], i:[["insect","🐞"],["iguana","🦎"]], n:[["nose","👃"],["nut","🥜"],["nine","9️⃣"]],
 c:[["cat","🐱"],["car","🚗"],["cake","🎂"]], k:[["kite","🪁"],["key","🔑"],["kangaroo","🦘"]], e:[["egg","🥚"],["elephant","🐘"],["elf","🧝"]],
 h:[["hat","🎩"],["horse","🐴"],["house","🏠"]], r:[["rabbit","🐰"],["rainbow","🌈"],["robot","🤖"]], m:[["moon","🌙"],["monkey","🐵"],["mouse","🐭"]],
 d:[["dog","🐶"],["duck","🦆"],["drum","🥁"]], g:[["goat","🐐"],["grapes","🍇"],["gift","🎁"]], o:[["octopus","🐙"],["ox","🐂"],["otter","🦦"]],
 u:[["umbrella","☂️"],["up","⬆️"]], l:[["lion","🦁"],["leaf","🍃"],["lemon","🍋"]], f:[["fish","🐟"],["frog","🐸"],["fox","🦊"]],
 b:[["ball","⚽"],["bee","🐝"],["banana","🍌"]], j:[["juice","🧃"],["jeans","👖"]], z:[["zebra","🦓"],["zero","0️⃣"]],
 w:[["watermelon","🍉"],["whale","🐳"],["worm","🪱"]], v:[["volcano","🌋"],["violin","🎻"],["van","🚐"]], y:[["yo-yo","🪀"],["yarn","🧶"]], q:[["queen","👸"]]
};
const SOUND_LETTERS = LETTER_ORDER.filter(l=>l!=="x");
const CVC = [["cat","🐱"],["hat","🎩"],["bat","🦇"],["map","🗺️"],["van","🚐"],["rat","🐀"],["bag","👜"],
 ["dog","🐶"],["fox","🦊"],["box","📦"],["log","🪵"],["pot","🍯"],
 ["pig","🐷"],["six","6️⃣"],["pin","📌"],["lip","👄"],
 ["sun","☀️"],["bus","🚌"],["cup","🥤"],["bug","🐛"],["mug","☕"],
 ["bed","🛏️"],["hen","🐔"],["pen","🖊️"],["web","🕸️"],["net","🥅"],["leg","🦵"],["ten","🔟"],["jet","✈️"]];
const CVCMAP = Object.fromEntries(CVC);
const SIGHT = [
 ["a","I see ___ dog."],["I","___ can run."],["the","Look at ___ sun."],["see","I ___ a bird."],["can","I ___ jump."],["is","The cat ___ big."],
 ["my","This is ___ hat."],["we","___ go to school."],["go","Let's ___ to the park."],["to","I go ___ bed."],["and","Mom ___ Dad"],["it","I like ___."],
 ["in","The cat is ___ the box."],["me","Look at ___!"],["you","I love ___."],["like","I ___ ice cream."],["up","Look ___ at the sky."],["look","___ at the fish!"],
 ["here","Come ___."],["said","\"Hi!\" ___ Sam."],["for","This gift is ___ you."],["he","___ is my dad."],["she","___ is my mom."],["no","___, thank you."],
 ["play","Let's ___ ball."],["come","___ here, puppy!"],["big","The elephant is ___."],["little","The ant is ___."],["down","Sit ___."],["was","The cake ___ good."],
 ["are","We ___ happy."],["have","I ___ a dog."],["they","___ like to play."],["what","___ is that?"],["do","I can ___ it!"],["one","I have ___ nose."]];
SIGHT.push(["all","We ___ like pizza."],["am","I ___ five."],["at","Look ___ the cat."],["be","I want to ___ a vet."],["but","I am small, ___ I am fast."],["did","I ___ it!"],["eat","Let's ___ lunch."],["get","Can you ___ the ball?"],["good","That was ___!"],["new","I have a ___ bike."],["now","Come here ___."],["on","The hat is ___ my head."],
 ["of","I want a cup ___ milk."],["from","This card is ___ Mom."],["had","I ___ a good day."],["has","She ___ a red bag."],["her","That is ___ cat."],["how","___ old are you?"],["them","I like ___ a lot."],["then","First we eat, ___ we play."],["were","We ___ at the park."],["when","___ can we go?"],["could","I ___ see the moon."],["some","Can I have ___ milk?"]);
const SIGHTMAP = Object.fromEntries(SIGHT);
const SIGHT_WORDS = SIGHT.map(s=>s[0]);
const TRUE_SILLY = [["A dog can run.",true],["A fish can swim.",true],["The sun is hot.",true],["A cat has a tail.",true],["A bird can fly.",true],["Ice is cold.",true],["A pig is pink.",true],["I can see the moon.",true],
 ["A pig can fly.",false],["A cat can read.",false],["The sun is cold.",false],["A fish can run.",false],["A hat can sing.",false],["A bed can jump.",false],["A dog is a bus.",false],["The moon is a cake.",false]];
const TSMAP = Object.fromEntries(TRUE_SILLY);
const STORIES = [
 {id:"bus",title:"The Big Red Bus",pages:[["🚌","Sam has a big red bus."],["⛰️","The bus can go up."],["🛝","The bus can go down."],["🌳","Sam and the bus go to the park."]],
  q:"What color is the bus?",opts:[["red","🟥 red"],["blue","🟦 blue"],["green","🟩 green"]],a:"red"},
 {id:"pig",title:"Pip and the Pig",pages:[["🐷","Pip can see a pig."],["🟫","The pig is in the mud."],["⚽","Pip and the pig play."],["😄","The pig is happy!"]],
  q:"Where is the pig?",opts:[["mud","in the mud"],["bed","in the bed"],["bus","on the bus"]],a:"mud"},
 {id:"cat",title:"A Cat Nap",pages:[["🛏️","The cat is on the bed."],["🎩","The cat has a hat."],["🟥","The hat is red."],["😴","The cat naps."]],
  q:"What does the cat have?",opts:[["hat","🎩 a hat"],["bus","🚌 a bus"],["dog","🐶 a dog"]],a:"hat"},
 {id:"sun",title:"Fun in the Sun",pages:[["☀️","I see the sun."],["🏖️","I dig in the sand."],["🏊","Mom and I can swim."],["🎉","We have fun!"]],
  q:"What do they dig in?",opts:[["sand","the sand"],["box","a box"],["bed","the bed"]],a:"sand"}];
const STORYMAP = Object.fromEntries(STORIES.map(s=>[s.id,s]));
const OBJ = ["🍎","🍓","⭐","🐟","🎈","🍪","🐞","🌼"];
const SHAPES = ["sphere","cube","cylinder","cone","pyramid","prism"];
const SHAPE_NAME = {sphere:"sphere",cube:"cube",cylinder:"cylinder",cone:"cone",pyramid:"pyramid",prism:"rectangular prism",circle:"circle",square:"square",triangle:"triangle"};
const SHAPE_LIKE = [["ball","⚽","sphere"],["orange","🍊","sphere"],["globe","🌍","sphere"],["dice","🎲","cube"],["ice cube","🧊","cube"],["soup can","🥫","cylinder"],["drum","🥁","cylinder"],["candle","🕯️","cylinder"],["ice cream cone","🍦","cone"],["party popper","🎉","cone"],["box","📦","prism"],["brick","🧱","prism"]];
const SHAPE_FACTS = {
 roll:{label:"which shapes roll",q:"Which shape can roll?",say:"Which shape can roll?",ans:"sphere",wrong:["cube","pyramid","prism"]},
 stack:{label:"which shapes stack",q:"Which shape is best for stacking?",say:"Which shape is best for building a tall tower?",ans:"cube",wrong:["sphere","cone"]},
 point:{label:"shape with a point",q:"Which shape has a point on top?",say:"Which shape has a pointy top, like a party hat?",ans:"cone",wrong:["cylinder","sphere","cube"]},
 solid:{label:"solid (3D) vs flat (2D)",q:"Which one is a solid 3D shape?",say:"Which one is a solid shape you could hold?",ans:"cube",wrong:["square","circle"]},
 flat:{label:"flat (2D) vs solid (3D)",q:"Which one is a flat 2D shape?",say:"Which one is flat, like a drawing on paper?",ans:"circle",wrong:["sphere","cylinder"]},
 faces:{label:"a cube has 6 faces",q:"How many flat faces does a cube have?",say:"A cube is like a dice. How many flat sides does it have?",num:6,choices:[4,6,8]}
};
const SPACE_SENT = ["I can run.","I see a cat.","The dog is big.","We like to play.","Look at me.","My hat is red.","I have a pet.","The sun is hot.","I can hop.","Go to bed."];
const FIX_SENT = ["I can run.","I see a cat.","Look at me.","My hat is red.","I can hop.","Go to bed.","We can play.","I am six."];
const NEAT_WORDS = ["cat","dog","sun","the","see","can","pig","red","look","play"];
const PAD_SENT = ["I can run.","I see a cat.","My hat is red.","We can play.","I like the sun.","Look at me.","The dog is big.","I am happy."];
const DIGRAPH_PICS={sh:[["ship","🚢"],["shell","🐚"],["shoe","👟"],["sheep","🐑"],["shark","🦈"]],ch:[["chair","🪑"],["cheese","🧀"],["chick","🐤"],["cherry","🍒"]],th:[["thumb","👍"],["three","3️⃣"],["thread","🧵"]],wh:[["whale","🐳"],["wheel","🛞"]]};
const DIGRAPHS=["sh","ch","th","wh"];
const SPELL={sh:"S H",ch:"C H",th:"T H",wh:"W H"};
const BLENDS=[["frog","🐸"],["crab","🦀"],["drum","🥁"],["flag","🚩"],["star","⭐"],["sled","🛷"],["stop","🛑"],["plant","🪴"],["snail","🐌"],["swim","🏊"]];
const MAGICE=[["cake","🎂"],["bike","🚲"],["kite","🪁"],["rose","🌹"],["bone","🦴"],["five","5️⃣"],["nine","9️⃣"],["home","🏠"],["game","🎮"],["nose","👃"]];
const LONGWORDS=[...BLENDS,...MAGICE,["ship","🚢"],["chick","🐤"],["sheep","🐑"],["cheese","🧀"],["shell","🐚"],["thumb","👍"]];
const WORDPIC=Object.assign({},CVCMAP,Object.fromEntries(LONGWORDS));
const READQ=[["ball","Max has a red ball. He kicks it far.","What color is the ball?",["red","blue","green"]],
 ["nap","The cat sat on the mat. Then it took a nap.","What did the cat do?",["It took a nap.","It ran away.","It ate a fish."]],
 ["cake","Mom got a big cake. It had five candles.","How many candles were on the cake?",["five","two","ten"]],
 ["frog","Ben can see a frog. The frog jumps in the pond.","Where did the frog jump?",["in the pond","on the bed","up a tree"]],
 ["park","We went to the park. I went down the slide.","Where did they go?",["the park","the store","the zoo"]],
 ["wet","The dog is wet. He played in the rain.","Why is the dog wet?",["He played in the rain.","He ate a bone.","He went to bed."]],
 ["hen","Kim has a hen. The hen has six eggs.","What does the hen have?",["six eggs","a hat","a cake"]],
 ["lake","Sam likes to swim. He swims in the lake.","Where does Sam swim?",["in the lake","in the tub","in the sand"]],
 ["bag","Pip has a red hat and a blue bag.","What color is the bag?",["blue","red","yellow"]],
 ["bus","The bus is big and yellow. It takes us to school.","Where does the bus go?",["to school","to the moon","to bed"]]];
const READQMAP=Object.fromEntries(READQ.map(r=>[r[0],r]));
const TENSONES=[12,13,15,17,20,21,23,26,30,32,34,38,40,43,45,47].map(String);
const SHAPE_PARTS={"cube-faces":["cube","flat faces",6,[4,6,8]],"cube-corners":["cube","corners",8,[4,6,8]],"pyramid-faces":["pyramid","flat faces",5,[3,4,5]],"pyramid-corners":["pyramid","corners",5,[3,5,8]],
 "cylinder-faces":["cylinder","flat faces",2,[0,1,2]],"cone-faces":["cone","flat faces",1,[0,1,2]],"sphere-faces":["sphere","flat faces",0,[0,1,2]],"prism-faces":["prism","flat faces",6,[4,6,8]],"prism-corners":["prism","corners",8,[4,6,8]],"cube-edges":["cube","edges",12,[8,10,12]]};
const SHAPE_RIDDLES={cube:"I have 6 square faces. What am I?",sphere:"I am round all over. I have no flat faces. What am I?",cylinder:"I have 2 circle faces, and I can roll. What am I?",cone:"I have 1 circle face and a point on top. What am I?",pyramid:"I have a square bottom and triangle sides. What am I?",prism:"I look like a box. My faces are rectangles. What am I?"};
const BUILD_SENT=["I can run.","The dog is big.","We like to play.","I see a red hat.","Look at the cat.","My mom is fun.","The sun is hot.","I have a pet fish."];
const STICKERS_1 = ["🦊","🐼","🐨","🦁","🐯","🐸","🐵","🦄","🐙","🦋","🐢","🦕","🦖","🐳","🐬","🦜","🦉","🐝","🐞","🦔","🐿️","🦩","🦦","🐧","🐻","🐰","🐶","🐱","🦒","🦓"];
const PRAISE = ["Great job!","You got it!","Super!","Awesome!","Yes! Nice work!","Way to go!","Wow!","You're a star!"];

const AREAS = [
 {id:"phonics",name:"Letter Sounds",color:"var(--coral)",icon:"Aa"},
 {id:"sight",name:"Sight Words",color:"var(--grape)",icon:"the"},
 {id:"reading",name:"Reading",color:"var(--teal)",icon:"📖"},
 {id:"math",name:"Numbers & Math",color:"var(--sun)",icon:"1+2"},
 {id:"shapes",name:"3D Shapes",color:"var(--leaf)",icon:"cube"},
 {id:"writing",name:"Writing & Spacing",color:"var(--blue)",icon:"a_b"}];
const AREAMAP = Object.fromEntries(AREAS.map(a=>[a.id,a]));

const range=(a,b)=>{const r=[];for(let i=a;i<=b;i++)r.push(i);return r};
const ADD_FACTS=[], SUB_FACTS=[];
for(let s=2;s<=10;s++)for(let a=1;a<s;a++){const b=s-a;if(s<=5||(b<=5&&a<=9))ADD_FACTS.push(a+"+"+b)}
for(let a=2;a<=10;a++)for(let b=1;b<=Math.min(a,a<=5?a:4);b++){SUB_FACTS.push(a+"-"+b)}

const SKILLS = [
 {id:"letters",area:"phonics",name:"Letter Names",desc:"Find big and little letters",items:LETTER_ORDER,label:i=>i.toUpperCase()+" "+i,
  tip:"Point out letters on cereal boxes and signs. Ask “Can you find a b?” Mix capital and lowercase."},
 {id:"sounds",area:"phonics",name:"Beginning Sounds",desc:"What sound does it start with?",items:SOUND_LETTERS,label:i=>"/"+i+"/",
  tip:"Play I Spy with sounds: “I spy something that starts with /m/.” Stretch the first sound: “mmm-oon.”"},
 {id:"build",area:"phonics",name:"Build Words",desc:"Put sounds together: c-a-t",items:CVC.map(c=>c[0]),label:i=>i,
  tip:"Say a word slowly (/c/ /a/ /t/) and have him blend it; then switch roles. Magnetic letters help."},
 {id:"sightfind",area:"sight",name:"Sight Words 1",desc:"a, I, the, see, can…",items:SIGHT_WORDS.slice(0,12),label:i=>i,
  tip:"Write 3 tricky words on sticky notes around the house. Each time he passes one, he reads it."},
 {id:"sightfind2",area:"sight",name:"Sight Words 2",desc:"in, me, you, like…",items:SIGHT_WORDS.slice(12,24),label:i=>i,
  tip:"Hunt for these words in picture books together and give a high five for each find."},
 {id:"sightfind3",area:"sight",name:"Sight Words 3",desc:"play, come, big, little…",items:SIGHT_WORDS.slice(24,36),label:i=>i,
  tip:"Make simple sentences with the words (“Come and play!”) and let him read them to you."},
 {id:"readword",area:"reading",name:"Read & Match",desc:"Read the word, find the picture",items:CVC.map(c=>c[0]),label:i=>i,
  tip:"Have him slide his finger under each letter while saying the sounds, then say the whole word fast."},
 {id:"truesilly",area:"reading",name:"True or Silly?",desc:"Read a sentence. Could it happen?",items:TRUE_SILLY.map(t=>t[0]),label:i=>"“"+i+"”",
  tip:"Write silly sentences together (“A cat can drive.”) — reading for meaning is the goal."},
 {id:"stories",area:"reading",name:"Story Time",desc:"Read little books",items:STORIES.map(s=>s.id),label:i=>STORYMAP[i].title,long:true,
  tip:"After a story, ask who, where and what happened. Let him retell it in his own words."},
 {id:"numbers",area:"math",name:"Number Finder",desc:"Know numbers 0 to 20",items:range(1,10).map(String).concat(["0"],range(11,20).map(String)),label:i=>i,
  tip:"Spot numbers on houses, clocks and price tags. 11–19 are tricky: “thirteen” is ten and three."},
 {id:"count",area:"math",name:"Counting",desc:"How many are there?",items:range(1,20).map(String),label:i=>"count "+i,
  tip:"Count real things and touch each one once. Ask “How many?” at the end so he says the last number."},
 {id:"compare",area:"math",name:"More or Fewer",desc:"Which group has more?",items:["more5","fewer5","more10","fewer10"],label:i=>({more5:"more (to 5)",fewer5:"fewer (to 5)",more10:"more (to 10)",fewer10:"fewer (to 10)"})[i],
  tip:"Line up two groups of snacks side by side to see which has more. “Fewer” is harder than “more.”"},
 {id:"add",area:"math",name:"Adding",desc:"Put groups together",items:ADD_FACTS,label:i=>i.replace("+"," + "),
  tip:"Use fingers or toys: “3 cars, 2 more come. How many now?” Start from the bigger number and count on."},
 {id:"sub",area:"math",name:"Taking Away",desc:"Some go away. How many left?",items:SUB_FACTS,label:i=>i.replace("-"," − "),
  tip:"Act it out with snacks: 5 crackers, eat 2, how many left? Taking away is easier to see with real objects."},
 {id:"shapename",area:"shapes",name:"Name the Shape",desc:"Sphere, cube, cone…",items:SHAPES,label:i=>SHAPE_NAME[i],
  tip:"Name solid shapes at home: “Your ball is a sphere. The cereal box is a rectangular prism.”"},
 {id:"shapelike",area:"shapes",name:"Shapes Around Us",desc:"A ball is a sphere",items:SHAPE_LIKE.map(s=>s[0]),label:i=>i,
  tip:"Go on a shape hunt in the kitchen: cans (cylinders), oranges (spheres), boxes (prisms)."},
 {id:"shapefacts",area:"shapes",name:"Shape Detective",desc:"Which can roll? Which can stack?",items:Object.keys(SHAPE_FACTS),label:i=>SHAPE_FACTS[i].label,
  tip:"Test it for real: try rolling and stacking blocks, cans and balls, then talk about why."},
 {id:"spacepick",area:"writing",name:"Finger Spaces",desc:"Spot the spaces between words",items:SPACE_SENT,label:i=>"“"+i+"”",
  tip:"When he writes, have him lay his pointer finger after each word before starting the next one."},
 {id:"neat",area:"writing",name:"Letters Together",desc:"Letters in a word stay close",items:NEAT_WORDS,label:i=>i,
  tip:"Explain: letters in one word are friends holding hands; words need a finger space between them."},
 {id:"spacefix",area:"writing",name:"Fix the Sentence",desc:"Tap to add the spaces",items:FIX_SENT,label:i=>"“"+i+"”",
  tip:"Write a sentence with no spaces and let him draw lines where the spaces belong. He'll love fixing your mistake."}
];
const ADD20=[],SUB20=[];
for(let s2=11;s2<=20;s2++)for(let a=10;a>=s2-10;a--){const b=s2-a;if(b<=a&&b>=1)ADD20.push(a+"+"+b)}
for(let a=11;a<=18;a++){[...new Set([a-10,a-9,2,3,5,9])].filter(b=>b>=1&&b<=9).sort((x,y)=>x-y).forEach(b=>SUB20.push(a+"-"+b))}
SKILLS.push(
 {id:"digraphs",area:"phonics",name:"Two Letters, One Sound",desc:"sh, ch, th, wh",items:DIGRAPHS,label:i=>i,
  tip:"Point out sh, ch and th in books. Make it silly: “sh” is the quiet sound, “ch” is the train sound."},
 {id:"blends",area:"phonics",name:"Blend Words",desc:"frog, star, drum",items:BLENDS.map(b=>b[0]),label:i=>i,
  tip:"Stretch the two starting sounds: /f/ /r/, fr, frog. Clapping each sound helps."},
 {id:"magice",area:"phonics",name:"Magic E Words",desc:"cake, bike, kite",items:MAGICE.map(b=>b[0]),label:i=>i,
  tip:"Write “kit,” add an e, and read “kite.” The silent e makes the vowel say its name."},
 {id:"sightfind4",area:"sight",name:"Sight Words 4",desc:"all, am, at, be…",items:SIGHT_WORDS.slice(36,48),label:i=>i,
  tip:"Play “word slap”: lay out word cards and call one out; he slaps the right card."},
 {id:"sightfind5",area:"sight",name:"Sight Words 5",desc:"of, from, had, her…",items:SIGHT_WORDS.slice(48,60),label:i=>i,
  tip:"These words can't be sounded out easily. Short daily looks (one minute) beat long drills."},
 {id:"readword2",area:"reading",name:"Longer Words",desc:"Read frog, cake, ship",items:LONGWORDS.map(b=>b[0]),label:i=>i,
  tip:"Cover the word with a finger and reveal one sound at a time as he blends."},
 {id:"readq",area:"reading",name:"Read & Answer",desc:"Read, then answer a question",items:READQ.map(r=>r[0]),label:i=>"“"+READQMAP[i][1]+"”",
  tip:"After reading together, ask who, where or why, and have him point to the words that give the answer."},
 {id:"missing",area:"math",name:"Missing Number",desc:"3 + ? = 7",items:ADD_FACTS.map(f=>{const [a,b]=f.split("+");return a+"+?="+(+a+ +b)}),label:i=>i.replace("+?="," + ? = "),
  tip:"Hide some toys under a cup: “There are 7 in all. I see 3. How many are hiding?”"},
 {id:"add20",area:"math",name:"Adding to 20",desc:"8 + 5, 9 + 9",items:ADD20,label:i=>i.replace("+"," + "),
  tip:"Make a ten first: 8 + 5 is 8 + 2 (that's 10), then 3 more. An egg carton works as a ten-frame."},
 {id:"sub20",area:"math",name:"Taking Away to 20",desc:"14 − 5",items:SUB20,label:i=>i.replace("-"," − "),
  tip:"Count back from the bigger number, or take away down to 10 first, then the rest."},
 {id:"tensones",area:"math",name:"Tens and Ones",desc:"Groups of ten",items:TENSONES,label:i=>i,
  tip:"Bundle straws or craft sticks in tens with rubber bands. 23 is 2 bundles and 3 loose ones."},
 {id:"shapeparts",area:"shapes",name:"Faces & Corners",desc:"Count the parts of shapes",items:Object.keys(SHAPE_PARTS),label:i=>SHAPE_PARTS[i][1]+" on a "+SHAPE_NAME[SHAPE_PARTS[i][0]],
  tip:"Hold a box and put a sticky note on each face as you count, so nothing is counted twice."},
 {id:"shaperiddle",area:"shapes",name:"Shape Riddles",desc:"I have 6 square faces…",items:Object.keys(SHAPE_RIDDLES),label:i=>SHAPE_NAME[i],
  tip:"Take turns making up shape riddles about things around the house."},
 {id:"capitals",area:"writing",name:"Capitals & Periods",desc:"Start big, end with a dot",items:SPACE_SENT,label:i=>"“"+i+"”",
  tip:"When he writes, check two things together: a capital letter at the start and a period at the end."},
 {id:"buildsent",area:"writing",name:"Build a Sentence",desc:"Put the words in order",items:BUILD_SENT,label:i=>"“"+i+"”",
  tip:"Write a short sentence, cut the words apart, and let him put them back in order."}
);

/* ---------- v3: new skills ---------- */
const RHYMES={at:["cat","hat","bat","rat"],og:["dog","log"],ox:["fox","box"],ug:["bug","mug"],en:["hen","pen","ten"],et:["net","jet"]};
const RHYME_ITEMS=["cat","dog","fox","bug","hen","net","hat","log","box","mug","pen","jet","bat","rat"];
const LOWER="ltiocadgqsuvwyrnmhbpkjexzf".split(""),UPPER="LTIEFHOCGQSUVWXYZNMAKPBRDJ".split("");
const WRITE_WORDS=["I can","my dog","go up","I see","a cat","we play","the sun","red hat","I can run","my red car","go to bed","we can play","I see you","a big bus"];
const PATTERNS=["AB","ABC","AAB","ABB","AABB"];
SKILLS.push(
 {id:"lsound",area:"phonics",name:"Hear the Sound",desc:"Hear a sound, find its letter",items:LETTER_ORDER.filter(l=>l!=="k"&&l!=="q"&&l!=="x").concat(["x"]),label:i=>"/"+i+"/",
  tip:"Say the sound, not the letter name: /mmm/, not “em.” Keep it short: /b/, not “buuuh.” Trace the letter in salt or shaving cream while he says it."},
 {id:"rhyme",area:"phonics",name:"Rhyme Time",desc:"Cat, hat, bat!",items:RHYME_ITEMS,label:i=>"rhymes with "+i,
  tip:"Play rhyme ping-pong in the car: you say “cat,” he says “hat,” you say “bat.” Silly made-up words count."},
 {id:"order",area:"math",name:"What Comes Next?",desc:"5, 6, 7, …",items:range(1,17).map(String),label:i=>`${i}, ${+i+1}, ${+i+2}, …`,
  tip:"Count stairs as you climb. Stop partway and let him say the next number."},
 {id:"pattern",area:"math",name:"Patterns",desc:"Red, blue, red, blue…",items:PATTERNS,label:i=>i+" pattern",
  tip:"Make patterns with snacks or blocks (grape, cracker, grape, cracker) and ask what comes next."},
 {id:"trace",area:"writing",name:"Letter Roads",desc:"Drive the car along each letter",items:LOWER,hands:true,label:i=>i,
  tip:"Practice big first: write letters in the air, on a foggy window, or with sidewalk chalk. Always start at the top."},
 {id:"writewords",area:"writing",name:"Write with Spaces",desc:"Pip measures your finger spaces",items:WRITE_WORDS,hands:true,label:i=>"“"+i+"”",
  tip:"On paper, have him lay a finger (or a craft stick) after each word before he starts the next one."},
 {id:"tracecap",area:"writing",name:"Capital Roads",desc:"Drive the big letters",items:UPPER,hands:true,label:i=>i,
  tip:"Start with the letters in his own name, then L, T, H, E and F, which only use straight lines."},
 {id:"tracenum",area:"writing",name:"Number Roads",desc:"Drive 0 to 9",items:"1741023598".split("").filter((x,i,a)=>a.indexOf(x)===i).concat(["6"]),hands:true,label:i=>i,
  tip:"Let him write real numbers: his age, the house number, the score of a game."}
);
/* the ladder each subject climbs, easiest first */
const ORDER={phonics:["letters","lsound","sounds","rhyme","build","digraphs","blends","magice"],sight:["sightfind","sightfind2","sightfind3","sightfind4","sightfind5"],
 reading:["readword","truesilly","readword2","readq","stories"],math:["count","numbers","order","compare","pattern","add","sub","missing","tensones","add20","sub20"],
 shapes:["shapename","shapelike","shapefacts","shapeparts","shaperiddle"],writing:["trace","spacepick","neat","writewords","spacefix","tracenum","tracecap","capitals","buildsent"]};
SKILLS.sort((a,b)=>{const ai=AREAS.findIndex(x=>x.id===a.area),bi=AREAS.findIndex(x=>x.id===b.area);return ai-bi||ORDER[a.area].indexOf(a.id)-ORDER[b.area].indexOf(b.id)});
SKILLS.forEach(s=>{if(s.id==="letters")s.desc="Know every letter by name";if(s.id==="sounds"){s.name="First Sounds";s.desc="What does the word start with?"}if(s.id==="stories")s.items=BOOKS.map(b=>b.id).concat(STORIES.map(x=>x.id))});
/* sounds inside each word: [letters shown, sound to play] */
const SND={frog:"f r o g",crab:"c r a b",drum:"d r u m",flag:"f l a g",star:"s t ar:#r",sled:"s l e d",stop:"s t o p",plant:"p l a n t",snail:"s n ai:#a l",swim:"s w i m",
 cake:"c a:#a k e:-",bike:"b i:#i k e:-",kite:"k i:#i t e:-",rose:"r o:#o s:z e:-",bone:"b o:#o n e:-",five:"f i:#i v e:-",nine:"n i:#i n e:-",home:"h o:#o m e:-",game:"g a:#a m e:-",nose:"n o:#o s:z e:-",
 ship:"sh i p",chick:"ch i ck:k",sheep:"sh ee:#e p",cheese:"ch ee:#e se:z",shell:"sh e ll:l",thumb:"th u mb:m"};
const soundsOf=w=>(SND[w]||w.split("").join(" ")).split(" ").map(t=>{const [g,p]=t.split(":");return {g,s:p==="-"?null:p?(p[0]==="#"?p:"/"+p+"/"):"/"+g+"/"}});
const LETTER_WORD={};Object.entries(PICS).forEach(([l,a])=>LETTER_WORD[l]=a[0]);LETTER_WORD.x=["box","📦"];LETTER_WORD.i=["insect","🐞"];
/* sticker album: five pages of fifteen */
const STICKER_PAGES=[{name:"Animal Friends",s:STICKERS_1.slice(0,15)},{name:"More Animals",s:STICKERS_1.slice(15,30)},
 {name:"Things That Go",s:["🏎️","🚓","🚒","🚜","🚀","🚁","🚂","🛻","🚌","⛵","🚤","✈️","🛸","🚲","🛵"]},
 {name:"Out in Space",s:["🌍","🪐","🌙","⭐","☄️","👽","👾","🤖","🛰️","🔭","🌞","🌠","👨‍🚀","🌈","⚡"]},
 {name:"Party Time",s:["🎂","🍕","🍦","🍩","🍉","🥳","🎈","🎁","🏆","👑","🎸","🥁","⚽","🏀","🎨"]}];
const STICKERS=STICKER_PAGES.flatMap(p=>p.s);
const SKILLMAP = Object.fromEntries(SKILLS.map(s=>[s.id,s]));
Object.assign(AREAMAP.phonics,{short:"Sounds"});Object.assign(AREAMAP.sight,{short:"Words"});Object.assign(AREAMAP.reading,{short:"Stories"});Object.assign(AREAMAP.math,{short:"Numbers"});Object.assign(AREAMAP.shapes,{short:"Shapes"});Object.assign(AREAMAP.writing,{short:"Writing"});
const skillsOf = area => SKILLS.filter(s=>s.area===area);

