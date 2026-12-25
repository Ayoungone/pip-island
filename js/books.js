"use strict";
/* Pip's library. bg = painted scene, art = [emoji, x%, y%, size, motion]. All stories are original. */
const BOOKS=[
{id:"go",lv:1,title:"I Can Go!",cover:["road","🚗"],pages:[
 {bg:"road",art:[["🚗",50,64,30,"drive"]],t:"I see a car."},
 {bg:"road",art:[["🚌",50,62,34,"drive"]],t:"I see a big bus."},
 {bg:"hill",art:[["🚲",48,62,28,"bob"]],t:"I see my bike."},
 {bg:"sky",art:[["✈️",50,42,34,"fly"]],t:"Look up! I see a jet."},
 {bg:"road",art:[["🚗",24,66,24,"drive"],["🚌",55,62,28,"drive"],["🚲",82,68,20,"drive"]],t:"We can go, go, go!"}],
 qs:[["What did I see up in the sky?","a jet","a bus","a bike"]]},
{id:"hat",lv:1,title:"My Red Hat",cover:["room","🎩"],pages:[
 {bg:"room",art:[["🎩",50,60,34,"bob"]],t:"I have a hat."},
 {bg:"room",art:[["🐱",50,66,34,""],["🎩",50,37,18,"bob"]],t:"Is it for my cat? No!"},
 {bg:"room",art:[["🐶",50,66,34,""],["🎩",50,37,18,"bob"]],t:"Is it for my dog? No!"},
 {bg:"room",art:[["🐷",50,66,34,""],["🎩",50,37,18,"bob"]],t:"Is it for the pig? No!"},
 {bg:"room",art:[["PIP",50,62,38,"bob"]],t:"It is for me!"}],
 qs:[["Who gets the hat?","Pip","the cat","the pig"]]},
{id:"where",lv:1,title:"Where Is Pip?",cover:["room","📦"],pages:[
 {bg:"room",art:[["📦",50,64,38,"wiggle"]],t:"Is Pip in the box? No."},
 {bg:"room",art:[["🛏️",50,64,40,"wiggle"]],t:"Is Pip in the bed? No."},
 {bg:"hill",art:[["🌳",50,54,50,"wiggle"]],t:"Is Pip up in the tree? No."},
 {bg:"farm",art:[["🐷",50,68,30,"wiggle"]],t:"Is Pip with the pig? No."},
 {bg:"party",art:[["🎂",50,70,34,""],["PIP",50,42,26,"bob"]],t:"Look! Pip is in the cake!"}],
 qs:[["Where was Pip?","in the cake","in the box","in the bed"]]},
{id:"play",lv:1,title:"We Like to Play",cover:["beach","🏖️"],pages:[
 {bg:"hill",art:[["🐶",50,66,32,"hop"]],t:"I like to run."},
 {bg:"pond",art:[["🐸",50,66,30,"hop"]],t:"I like to hop."},
 {bg:"beach",art:[["🦀",50,70,28,"wiggle"]],t:"I like to dig."},
 {bg:"sea",art:[["🐟",50,60,30,"swim"]],t:"I like to swim."},
 {bg:"beach",art:[["🐶",20,68,22,"hop"],["🐸",42,70,20,"hop"],["🦀",62,72,18,"wiggle"],["PIP",84,64,22,"hop"]],t:"We like to play!"}],
 qs:[["Who likes to dig?","the crab","the fish","the dog"]]},
{id:"redcar",lv:2,title:"The Red Car",cover:["road","🏎️"],pages:[
 {bg:"road",art:[["🏎️",50,66,34,"drive"]],t:"Max has a red car."},
 {bg:"hill",art:[["🏎️",50,58,30,"drive"]],t:"The car can zip up the hill."},
 {bg:"farm",art:[["🏎️",50,68,30,"wiggle"],["💦",26,64,16,"bob"]],t:"Oh no! The car is in the mud."},
 {bg:"farm",art:[["PIP",26,62,26,"wiggle"],["🏎️",64,68,30,"wiggle"]],t:"Pip can tug and tug."},
 {bg:"road",art:[["🏎️",56,66,34,"drive"],["💨",22,66,20,"drive"]],t:"The car is out! Zip, zip, zip!"}],
 qs:[["Where did the car get stuck?","in the mud","in a box","up a tree"],["Who got the car out?","Pip","a cat","a bus"]]},
{id:"hotdog",lv:2,title:"Dot Is Hot",cover:["hill","🐶"],pages:[
 {bg:"hill",art:[["🐶",50,66,34,"bob"]],t:"Dot is a big dog."},
 {bg:"desert",art:[["☀️",74,22,24,"spin"],["🐶",44,68,32,""]],t:"Dot sat in the hot sun."},
 {bg:"desert",art:[["🥵",50,56,36,"wiggle"]],t:"Dot is so hot!"},
 {bg:"room",art:[["🛁",50,68,40,""],["🐶",50,50,22,"bob"]],t:"Dot got in the tub."},
 {bg:"room",art:[["🐶",50,64,34,"wiggle"],["💦",26,46,18,"bob"],["💦",76,46,18,"bob"]],t:"Dot is wet. Dot is not hot!"}],
 qs:[["Why did Dot get in the tub?","Dot was hot.","Dot was sad.","Dot was a cat."],["What is Dot?","a dog","a hen","a bug"]]},
{id:"van",lv:2,title:"Ten in the Van",cover:["farm","🚐"],pages:[
 {bg:"farm",art:[["🚐",60,64,36,""],["🐷",22,70,22,"hop"]],t:"A pig got in the van."},
 {bg:"farm",art:[["🚐",60,64,36,""],["🐔",22,72,20,"hop"]],t:"A hen got in the van."},
 {bg:"farm",art:[["🚐",60,64,36,""],["🦊",22,70,22,"hop"]],t:"A fox got in the van."},
 {bg:"farm",art:[["🚐",70,62,36,"wiggle"],["🐱",12,72,16,"hop"],["🐱",27,74,16,"hop"],["🐱",42,72,16,"hop"]],t:"Ten cats got in the van!"},
 {bg:"farm",art:[["🚐",50,64,36,"wiggle"],["💥",80,74,20,"bob"]],t:"Pop! The van can not go."},
 {bg:"road",art:[["🐷",16,70,18,"hop"],["🐔",36,72,16,"hop"],["🦊",56,70,18,"hop"],["🐱",78,72,16,"hop"]],t:"So they all ran home."}],
 qs:[["How many cats got in the van?","ten","two","six"],["What went pop?","the van","the pig","the fox"]]},
{id:"bug",lv:2,title:"Bug in a Jug",cover:["room","🐞"],pages:[
 {bg:"room",art:[["🐞",50,74,22,"wiggle"]],t:"A bug is on the rug."},
 {bg:"room",art:[["🏺",64,64,34,""],["🐞",24,76,16,"wiggle"]],t:"The bug can see a jug."},
 {bg:"room",art:[["🏺",50,64,38,"wiggle"],["🐞",50,34,14,"bob"]],t:"The bug fell in the jug!"},
 {bg:"room",art:[["PIP",26,62,28,""],["🏺",66,64,34,"wiggle"]],t:"Pip can tip the jug."},
 {bg:"room",art:[["PIP",42,62,32,"bob"],["🐞",68,56,16,"bob"]],t:"The bug is out. Pip got a hug!"}],
 qs:[["What did the bug fall in?","the jug","the tub","the van"],["What did Pip get?","a hug","a hat","a nap"]]},
{id:"race",lv:3,title:"Race Day",cover:["track","🏁"],pages:[
 {bg:"track",art:[["🏁",50,46,30,"wiggle"]],t:"Today is race day."},
 {bg:"track",art:[["PIP",30,58,24,"bob"],["🏎️",62,68,32,""]],t:"Pip has a fast green car."},
 {bg:"track",art:[["🦊",28,56,24,"bob"],["🛻",62,66,34,""]],t:"Fox has a big black truck."},
 {bg:"track",art:[["🏎️",30,72,26,"drive"],["🛻",68,62,26,"drive"]],t:"Go, go, go! They zoom down the track."},
 {bg:"track",art:[["🛻",40,66,30,"wiggle"],["📦",70,58,16,"hop"],["📦",82,70,16,"hop"],["💥",60,50,18,"bob"]],t:"Crash! Fox hits a stack of boxes."},
 {bg:"track",art:[["PIP",26,58,24,"bob"],["🦊",50,60,24,"bob"],["🛻",78,68,24,""]],t:"Pip stops to help his friend."},
 {bg:"party",art:[["PIP",34,60,26,"hop"],["🏆",50,40,22,"bob"],["🦊",66,60,26,"hop"]],t:"They cross the line side by side. They both win!"}],
 qs:[["What did Fox hit?","boxes","a tree","a bus"],["Why did Pip stop?","to help his friend","to eat lunch","to take a nap"]]},
{id:"wish",lv:3,title:"The Fish with a Wish",cover:["sea","🐠"],pages:[
 {bg:"sea",art:[["🐠",50,58,30,"swim"]],t:"This fish has a wish."},
 {bg:"sea",art:[["🐠",40,62,26,"swim"],["🎩",70,34,18,"bob"]],t:"She wants a hat."},
 {bg:"pond",art:[["🎩",50,52,26,"hop"],["💦",50,74,22,"bob"]],t:"Splash! A hat fell in the pond."},
 {bg:"sea",art:[["🎩",50,40,38,""],["🐠",50,66,20,"swim"]],t:"The hat is much too big."},
 {bg:"sea",art:[["🎩",50,66,40,""],["🐠",50,48,18,"bob"],["💤",70,32,16,"bob"]],t:"But the hat is a good bed for a fish!"}],
 qs:[["What did the fish wish for?","a hat","a ship","a cake"],["What did she use the hat for?","a bed","a boat","a cup"]]},
{id:"truck",lv:3,title:"Good Night, Little Truck",cover:["night","🚚"],pages:[
 {bg:"night",art:[["🌙",74,22,20,"bob"]],t:"The sun went down."},
 {bg:"night",art:[["🚜",50,68,34,""],["💤",72,46,16,"bob"]],t:"The tractor shut off its lights."},
 {bg:"night",art:[["🚒",50,66,36,""],["🥱",76,44,16,"bob"]],t:"The fire truck gave a big yawn."},
 {bg:"night",art:[["🚚",50,68,28,"hop"]],t:"The little truck said, one more race?"},
 {bg:"night",art:[["🌙",66,26,28,"bob"],["🚚",34,72,20,""]],t:"No, said the moon. Shut your eyes."},
 {bg:"night",art:[["🚚",50,70,28,""],["💤",68,48,18,"bob"],["⭐",24,22,12,"bob"],["⭐",80,18,12,"bob"]],t:"Good night, little truck."}],
 qs:[["What did the little truck want?","one more race","a snack","a red hat"],["Who said no?","the moon","the fire truck","Pip"]]},
{id:"snow",lv:3,title:"Snow on the Track",cover:["snow","⛄"],pages:[
 {bg:"snow",art:[["❄️",28,26,16,"bob"],["❄️",70,34,14,"bob"],["🏁",50,64,24,""]],t:"Snow fell on the track."},
 {bg:"snow",art:[["🚙",50,66,32,"drive"]],t:"The cars slid left and right."},
 {bg:"snow",art:[["PIP",40,60,30,"bob"],["⛏️",68,66,20,"wiggle"]],t:"Pip dug a path in the snow."},
 {bg:"snow",art:[["🚙",30,68,24,"drive"],["🏎️",68,70,24,"drive"]],t:"Then the cars could go fast."},
 {bg:"room",art:[["PIP",36,60,28,"bob"],["☕",66,68,22,"bob"]],t:"At home, Pip had a hot drink. Yum!"}],
 qs:[["What fell on the track?","snow","rocks","boxes"],["What did Pip dig?","a path","a pond","a bed"]]}
];
const OLD_ART={bus:{lv:1,cover:["road","🚌"],bg:["road","hill","hill","hill"]},pig:{lv:1,cover:["farm","🐷"],bg:["farm","farm","hill","hill"]},cat:{lv:1,cover:["room","🐱"],bg:["room","room","room","room"]},sun:{lv:1,cover:["beach","☀️"],bg:["beach","beach","sea","party"]}};
if(typeof module!=="undefined")module.exports={BOOKS};
