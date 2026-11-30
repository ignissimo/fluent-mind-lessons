(function(root){const data={
commands:[
{id:'follow',role:null,command:'Follow me.',blank:'Follow ___.',word:'me',title:'At the entrance',message:'Your team is at the entrance. Lead your team to the training area.',reply:'We are with you.',item:null},
{id:'medic',role:'medic',command:'Medic, help him.',blank:'Medic, help ___.',word:'him',title:'The training dummy',message:'The training dummy needs help. Choose your medic.',reply:'He is OK now.',item:'medkit'},
{id:'engineer',role:'engineer',command:'Engineer, disable it.',blank:'Engineer, disable ___.',word:'it',title:'The practice door',message:'A training device is on the door. Choose your engineer.',reply:'The device is off. The door is open.',item:'toolkit'},
{id:'scout',role:'scout',command:'Scout, check the area.',blank:'Scout, check the ___.',word:'area',title:'Beyond the gates',message:'We do not know the way. Choose your scout.',reply:'The left gate is locked. The right gate is open. Go right.',item:'map'},
{id:'move',role:null,command:'Team, move out.',blank:'Team, move ___.',word:'out',title:'Ready to go',message:'The team is ready. Give the last command.',reply:'Ready. Let us go.',item:null}
],
phaseNames:['Choose the command','Complete one word','Lead your team'],
sequences:[['star','moon','sun'],['moon','sun','star'],['sun','star','moon']],
missionSequence:['star','sun','moon'],
missionOrder:'Our supplies are in the old depot. The main gate is locked. Find another way in. Stay together. Bring back the blue supply box.',
missionSteps:[
{id:'order',kind:'read',scene:'street',title:'The Silent Depot',message:'Our supplies are in the old depot. The main gate is locked. Find another way in. Stay together. Bring back the blue supply box.'},
{id:'street-scout',kind:'command',role:'scout',command:'Check the area.',scene:'street',title:'The locked main gate',message:'The main gate is locked. Send your scout to find a way in.',reply:'The main gate is locked. There is a small door in the alley. The alley is clear.',item:'map'},
{id:'route',kind:'route',scene:'street',title:'Choose the way',message:'The main gate is locked. There is a small door in the alley. The alley is clear.'},
{id:'follow',kind:'command',role:null,command:'Follow me.',scene:'street',title:'To the alley',message:'Lead your team into the alley.',reply:'We are following you.'},
{id:'guard-help',kind:'command',role:'medic',command:'Help him.',scene:'alley',title:'The depot guard',message:'My leg hurts. I cannot walk. Please help me.',reply:'His leg is better now.',item:'medkit'},
{id:'guard-message',kind:'read',scene:'alley',title:'A way inside',message:'Thank you. The blue box is inside. There is a training device on the door. Ask your engineer for help.'},
{id:'door-engineer',kind:'command',role:'engineer',command:'Engineer, disable it.',scene:'alley',title:'The side door',message:'The training device is on the door. Choose your engineer.',reply:'I can disable it.',item:'toolkit'},
{id:'device',kind:'puzzle',scene:'alley',title:'The symbol device',message:'Star first. Sun next. Moon last.'},
{id:'box',kind:'box',scene:'inside',title:'Find your supplies',message:'Bring back the blue supply box.'},
{id:'take',kind:'command',role:null,command:'Take the blue box.',scene:'inside',title:'Take the supplies',message:'The blue box has ammo and radios. Give your team a command.',reply:'We have the blue supply box.'},
{id:'exit-check',kind:'command',role:'scout',command:'Check the area.',scene:'inside',title:'Check the exit',message:'Your team has the box. Ask your scout to check the way back.',reply:'The alley is clear. We can go back.',item:'map'},
{id:'return',kind:'command',role:null,command:'Stay together.',scene:'inside',title:'Back to base',message:'Bring all four people and the box back to base.',reply:'The whole team is back. The blue box is here.'},
{id:'report',kind:'report',scene:'base',title:'Mission report',message:'Your team is back at base. Write your report.'},
{id:'deliver',kind:'deliver',scene:'base',title:'Deliver the blue box',message:'All four people are back. Your report is ready. Deliver the supplies.'}
],
boxes:[{id:'red',label:'Red box',text:'medical supplies'},{id:'blue',label:'Blue box',text:'ammo and radios'},{id:'grey',label:'Grey box',text:'tools'}],
text:['Training','The Silent Depot','Training complete.','Mission complete.','Choose a teammate.','Your command','Say it aloud.','Use the words.','Try again.','The left gate is locked.','The right gate is open.','Go right.','Star first. Moon next. Sun last.','Moon first. Sun next. Star last.','Sun first. Star next. Moon last.','Star first. Sun next. Moon last.','The medic can help.','The engineer can disable devices.','The scout can check the area.','We found the blue box.','Our medic helped the guard.','Our engineer opened the door.','Your team gets a map of a new district.','The next point is on your map.','The training device is off.','The door is unlocked.','The right gate is checked.','The blue box is delivered.','The whole team is back.','The main gate','The alley','Right gate','Left gate','New district map','Training report','Mission report','Take the blue box.','Stay together.','Medic, help him.','Engineer, disable it.','Scout, check the area.','Team, move out.','Follow me.','Check the area.','Help him.'],
translations:{disable:'отключать',device:'устройство',devices:'устройства',area:'участок / территория',dummy:'манекен',moon:'луна',star:'звезда',sun:'солнце',first:'первый / сначала',next:'следующий / затем',last:'последний / в конце',left:'левый / налево',right:'правый / направо',locked:'заперт',open:'открыт',depot:'склад',supplies:'припасы',supply:'снабжение',main:'главный',alley:'переулок',clear:'здесь безопасно',guard:'охранник',leg:'нога',hurts:'болит',inside:'внутри',box:'ящик',blue:'синий',red:'красный',grey:'серый',tools:'инструменты',together:'вместе',bring:'принеси / принести',back:'назад',found:'нашли',helped:'помог / помогли',opened:'открыл / открыли',whole:'весь / целый',delivered:'доставлен',entrance:'вход',exit:'выход',out:'наружу',him:'ему / его',it:'это / его',move:'двигаться',ready:'готов',better:'лучше'}
};if(typeof module!=='undefined')module.exports=data;root.GreyAdventureData=data;})(typeof window!=='undefined'?window:globalThis);
