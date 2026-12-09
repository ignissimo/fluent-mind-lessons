(function(root){const data={
title:'Lost Signal',
encounters:[
[{position:'roof',x:79,y:7,w:8,h:6},{position:'window',x:29,y:30,w:8,h:15},{position:'barricade',x:52,y:40,w:7,h:15}],
[{position:'roof',x:68,y:10,w:8,h:14},{position:'window',x:28,y:37,w:12,h:19}]
],
order:['The North District is silent.','Go to the radio station.','Stay together.'],
steps:[
{id:'order',kind:'read',scene:'street',title:'No signal',message:'The North District is silent. Go to the radio station. Stay together.'},
{id:'follow',kind:'command',scene:'street',title:'Through the gate',command:'Follow me.',role:null,message:'Your team is ready. Lead the way.',reply:'We are with you.'},
{id:'scout',kind:'command',scene:'street',title:'Find a route',command:'Scout, check the area.',role:'scout',message:'The main road is blocked. Send your scout.',reply:'The road is blocked. Go left. The alley is clear.',item:'map'},
{id:'route',kind:'route',scene:'street',title:'Choose your route',message:'Go left. The alley is clear.'},
{id:'left',kind:'command',scene:'street',title:'Into the alley',command:'Go left.',role:null,message:'Show your team the way.',reply:'Left. Stay together.'},
{id:'cover-one',kind:'command',scene:'crossfire',title:'Contact!',command:'Take cover!',role:null,message:'Enemies ahead! Get your team behind cover.',reply:'In cover. We are ready.'},
{id:'fight-one',kind:'combat',fight:0,scene:'crossfire',title:'Clear the street',message:'Choose cover. Click the enemies. Reload when your magazine is empty.',reply:'Clear! We can move.'},
{id:'cover-me',kind:'command',scene:'crossfire',title:'Cross the street',command:'Cover me!',role:null,replyRole:'scout',message:'Your team can cover you. Give the command.',reply:'We have you. Move!'},
{id:'cross',kind:'move',scene:'crossfire',title:'Move between cover',message:'Your team is covering you. Follow points one, two and three.',reply:'Across! Everyone is here.'},
{id:'medic',kind:'command',scene:'crossfire',title:'Help your team',command:'Medic, help!',role:'medic',message:'Your team took a hit. Call your medic.',reply:'Everyone is OK. Ready to move.',item:'medkit'},
{id:'gate',kind:'command',scene:'crossfire',title:'The side gate',command:'Engineer, open the gate.',role:'engineer',message:'The side gate is locked. Your engineer has a toolkit.',reply:'The gate is open. Go!',item:'toolkit'},
{id:'cover-two',kind:'command',scene:'station',title:'The last approach',command:'Take cover!',role:null,message:'Two enemies at the station. Take cover!',reply:'We are ready. Clear the way!'},
{id:'fight-two',kind:'combat',fight:1,scene:'station',title:'Secure the courtyard',message:'Choose cover. Clear the way to the station.',reply:'Clear! The courtyard is safe.'},
{id:'check',kind:'command',scene:'station',title:'Check the station',command:'Check the area.',role:'scout',message:'Ask your scout to check the entrance.',reply:'The station is clear. The radio is not working.',item:'map'},
{id:'arrive',kind:'command',scene:'station',title:'Bring everyone in',command:'Follow me.',role:null,message:'All four people are here. Lead your team to the station.',reply:'We are at the station. The whole team is here.'},
{id:'reward',kind:'reward',scene:'station',title:'Mission complete',message:'You reached the station. Choose your reward.'}
],
rewards:[{id:'vanguard',name:'Vanguard R5',image:'rifle',text:'A new field carbine. A bigger magazine. Your weapon for the next mission.'},{id:'armour_plus',name:'Reinforced armour',image:'armour',text:'Extra protection for your leader. Keep your current weapon.'}],
text:['Lost Signal','The main road is blocked.','Go left.','Go right.','Take cover!','Cover me!','Medic, help!','Engineer, open the gate.','Reload!','Behind cover.','More ammo.','The magazine is empty. Reload!','The right road is blocked. Go left.','The street is clear.','The station is clear.','Click a cover point first.','Move to the next point.','Your squad is covering you.','The radio is still off.','Next mission: Radio Down.','The whole team is here.','Choose your reward.','Enemy in sight.','More ammo!','Enemy wounded.','Enemy eliminated.','Miss. Try again.','Your team sent more ammo. Reload.','Vanguard R5','Reinforced armour','We reached the station.','We need to fix the radio.','Take the rifle.','Take the armour.'],
translations:{wounded:'ранен',eliminated:'устранён',miss:'промах',dead:'погиб',signal:'сигнал',silent:'молчит / нет связи',blocked:'перекрыт',enemy:'противник',enemies:'противники',cover:'укрытие / прикрывать',contact:'контакт с противником',reload:'перезаряжай',magazine:'магазин',empty:'пустой',hit:'попадание / удар',clear:'чисто / безопасно',courtyard:'двор',secure:'обезопасить',carbine:'карабин',reinforced:'усиленный',protection:'защита',reward:'награда',reached:'добрались',point:'точка',points:'точки',behind:'за',covering:'прикрывает',bigger:'больше',current:'текущий',took:'получили / взяли',everyone:'все',move:'двигаться',way:'путь',rifle:'винтовка',vanguard:'название вымышленного оружия',effects:'эффекты'}
};if(typeof module!=='undefined')module.exports=data;root.GreyLostData=data;})(typeof window!=='undefined'?window:globalThis);
