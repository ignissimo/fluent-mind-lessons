(function(root){'use strict';const data={
 title:'Backup Power',roles:['leader','engineer','medic','scout'],
 locations:[
 {id:'station',name:'Station exit',image:'bp-station',links:['street'],intro:'The transmitter has no power. Search the station exit.'},
 {id:'street',name:'Broken street',image:'bp-street',links:['station','pharmacy','yard'],intro:'A car blocks the road. You hear a noise in the alley.'},
 {id:'pharmacy',name:'Old pharmacy',image:'bp-pharmacy',links:['street'],intro:'The pharmacy is empty. A medical cabinet is still locked.'},
 {id:'yard',name:'Service yard',image:'bp-yard',links:['street','depot'],intro:'The container has a damaged lock. An amber light is blinking.'},
 {id:'depot',name:'Repair depot',image:'bp-depot',links:['yard'],intro:'A damaged security drone is moving inside. Stay behind cover.'}
 ],
 objects:[
 {id:'security',loc:'station',name:'Security locker',x:15,y:38,w:18,h:31,description:'An old guard locker. The door is open.',result:'Some ammo is still here.',resource:12},
 {id:'bag',loc:'station',name:'Abandoned bag',x:38,y:64,w:15,h:19,description:'A small bag. There is a note inside.',result:'Backup power is in the repair depot. Bring the power unit back to this station.',note:true},
 {id:'car',loc:'street',name:'Car trunk',x:18,y:55,w:22,h:25,description:'The car is empty. You can open the trunk.',result:'You found some spare ammo.',resource:6},
 {id:'roadbox',loc:'street',name:'Road crate',x:88,y:60,w:16,h:23,description:'Fresh marks lead to the yard.',result:'Someone was here. There are no supplies in this box.'},
 {id:'counter',loc:'pharmacy',name:'Counter',x:19,y:59,w:30,h:25,description:'Dust covers the counter.',result:'Empty. Someone took the supplies.'},
 {id:'medical',loc:'pharmacy',name:'Medical cabinet',x:88,y:42,w:17,h:38,description:'The medical cabinet is locked. Ask your engineer.',result:'An improved medkit. It can heal more.',loot:'improved_medkit'},
 {id:'container',loc:'yard',name:'Locked container',x:15,y:39,w:30,h:36,description:'The lock is damaged. An amber light is blinking. This may be dangerous.',result:'A scanner. Your scout can find hidden supplies.',loot:'scanner'},
 {id:'tools',loc:'yard',name:'Toolbox',x:44,y:70,w:17,h:20,description:'A strong toolbox beside the wall.',result:'A better toolkit. It can open the weapon locker.',loot:'advanced_toolkit'},
 {id:'door',loc:'yard',name:'Depot entrance',x:72,y:35,w:18,h:42,description:'The main entrance is locked. A small side door is nearby.',result:'Your engineer opened the side door.'},
 {id:'bench',loc:'depot',name:'Workbench',x:14,y:51,w:28,h:26,description:'There is a label on the workbench.',result:'P-7: portable power. Use the amber socket. Take the amber power unit.',note:true},
 {id:'weapons',loc:'depot',name:'Weapon locker',x:52,y:35,w:16,h:35,description:'A heavy locker. Better tools can open it.',result:'Choose one upgrade for the team.',choice:true},
 {id:'generator',loc:'depot',name:'Generator room',x:82,y:36,w:18,h:37,description:'Two power units: amber and grey. Read the label at the workbench.',result:'The power unit is ready to move.'}
 ],
 items:{
 painkillers:{name:'painkillers',phrase:'some painkillers',image:'painkillers',slot:'painkillers',roles:['medic'],benefit:'Medicine for pain.'},
 antiseptic:{name:'antiseptic',phrase:'some antiseptic',image:'antiseptic',slot:'antiseptic',roles:['medic'],benefit:'For a small cut.'},
 binoculars:{name:'binoculars',phrase:'some binoculars',image:'binoculars',slot:'binoculars',roles:['scout'],benefit:'See far away.'},
 extra_tools:{name:'extra tools',phrase:'some extra tools',image:'toolkit',slot:'extra_tools',roles:['engineer'],benefit:'For a stuck lock.'},
 spare_parts:{name:'spare parts',phrase:'some spare parts',image:'spare_parts',slot:'spare_parts',roles:['engineer'],benefit:'For machines.'},
 electrical_tape:{name:'electrical tape',phrase:'some electrical tape',image:'electrical_tape',slot:'electrical_tape',roles:['engineer'],benefit:'For a damaged wire.'},
 improved_medkit:{name:'improved medkit',phrase:'an improved medkit',image:'medkit',slot:'medical',roles:['medic'],benefit:'Heals up to 100 health.'},
 advanced_toolkit:{name:'better toolkit',phrase:'a better toolkit',image:'toolkit',slot:'tool',roles:['engineer'],benefit:'Opens the weapon locker.'},
 scanner:{name:'scanner',phrase:'a scanner',image:'binoculars',slot:'scanner',roles:['scout'],benefit:'Finds a hidden ammo cache.'},
 field_carbine:{name:'field carbine',phrase:'a field carbine',image:'rifle',slot:'weapon',roles:['leader','scout','engineer'],benefit:'More damage, or stronger covering fire.'},
 light_armour:{name:'light armour',phrase:'light armour',image:'armour',slot:'armour',roles:['leader','engineer','medic','scout'],benefit:'Reduces damage to its wearer.'}
 },
 commands:{follow:'Follow me.',wait:'Wait here.',scout:'Check the area.',car:'Check the car.',open:'Open the box.',engineer:'Check the device.',door:'Open the door.',medic:'Help our teammate.',power:'Take the power unit.',left:'Move left.',right:'Move right.',cover:'Take cover.',ammo:'More ammo!'},
 message:'Station Seven... people inside... east tunnel... please help us...',
 text:['The transmitter has no power.','Find backup power in the depot.','Someone was here. I cannot see inside.','Wait. It is a trap!','Star first. Moon next. Sun last.','The alley is clear.','A damaged drone is inside. Use cover.','We can use the side door.','The power unit is inside.','Take the amber power unit.','Connect the power unit.','Power is on.','Station Seven. People inside. East tunnel. Please help us.','I found a medkit.','Give the medkit to our medic.','I found a scanner.','The scanner is for our scout.','We found the power unit.','Write on paper.','A hidden ammo cache.','Drone disabled.','Your team is safe.','Use the side door.','The door is locked.','The way is blocked. Find the bypass.','Choose a teammate on the scene.','Move left.','Move right.','Wait here.','Check the car.','Open the box.','Check the device.','Help our teammate.','Take the power unit.','More ammo!'],
 translations:{backup:'резервный',power:'питание / энергия',unit:'блок',depot:'депо',pharmacy:'аптека',cabinet:'шкаф',trunk:'багажник',car:'машина',container:'контейнер',damaged:'повреждённый',blinking:'мигающий',trap:'ловушка',drone:'дрон',scanner:'сканер',amber:'янтарный',socket:'разъём',portable:'переносной',transmitter:'передатчик',cache:'тайник',rubble:'завал',bypass:'обход',improved:'улучшенный',health:'здоровье',noise:'шум',east:'восточный',tunnel:'туннель',seven:'семь',better:'улучшенный',supplies:'припасы',spare:'запасной'}
 };if(typeof module!=='undefined')module.exports=data;root.GreyBackupData=data;})(typeof window!=='undefined'?window:globalThis);
