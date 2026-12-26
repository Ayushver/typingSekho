import {Component,Input} from '@angular/core';
import {CommonModule} from '@angular/common';
import {KeyboardKey} from '../../models/lesson.model';

@Component({selector:'ts-keyboard-guide',standalone:true,imports:[CommonModule],templateUrl:'./keyboard-guide.component.html',styleUrl:'./keyboard-guide.component.css'})
export class KeyboardGuideComponent {
 @Input({required:true}) keys:KeyboardKey[]=[];
 @Input() activeFinger:number|null=null;
 @Input() activeFingers:number[]=[];
 @Input() activeKey:string|null=null;
 @Input() activeKeys:string[]=[];
 @Input() reachingKey:string|null=null;
 readonly fingers=[{x1:62,y1:372,x2:38,y2:304},{x1:91,y1:365,x2:83,y2:287},{x1:119,y1:365,x2:127,y2:279},{x1:145,y1:379,x2:170,y2:285},{x1:515,y1:379,x2:490,y2:285},{x1:541,y1:365,x2:559,y2:279},{x1:569,y1:365,x2:600,y2:287},{x1:598,y1:372,x2:646,y2:304},{x1:158,y1:423,x2:220,y2:403},{x1:502,y1:423,x2:440,y2:403}];
 fingerIndex(i:number){return i>7?8:i;}
 keyLabel(k:KeyboardKey){return k.ch==='⇧'?'SHIFT':k.ch===' '?'SPACE':k.ch==="'"?"' \"":k.ch==='/'?'/ ?':k.ch===','?', <':k.ch==='.'?'. >':k.ch.toUpperCase();}
 keyFontSize(k:KeyboardKey){return k.ch===' '||k.ch==='⇧'||k.ch==="'"||k.ch==='/'||k.ch===','||k.ch==='.'?10:14;}
 isFingerActive(i:number){return this.activeFingers.includes(this.fingerIndex(i))||this.activeFinger===this.fingerIndex(i);}
 isKeyActive(k:KeyboardKey){
  if(k.ch==='⇧')return k.x<300?this.activeKeys.includes('SHIFT_LEFT'):this.activeKeys.includes('SHIFT_RIGHT');
  const normalized=k.ch.toLowerCase();
  return this.activeKeys.includes(k.ch)||this.activeKeys.includes(normalized)||this.activeKey===k.ch||this.activeKey?.toLowerCase()===normalized;
 }
 offsetX(i:number){const key=this.reachingKey?this.keys.find(x=>x.ch===this.reachingKey||(this.reachingKey==='"'&&x.ch==="'")):undefined;return key&&this.fingerIndex(i)===key.finger?key.x+key.w/2-this.fingers[i].x2:0;}
 offsetY(i:number){const key=this.reachingKey?this.keys.find(x=>x.ch===this.reachingKey||(this.reachingKey==='"'&&x.ch==="'")):undefined;return key&&this.fingerIndex(i)===key.finger?key.y+key.h+10-this.fingers[i].y2:0;}
}