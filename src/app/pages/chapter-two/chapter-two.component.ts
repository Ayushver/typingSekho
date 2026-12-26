import { Component, HostListener, OnDestroy } from '@angular/core';
import { CommonModule } from '@angular/common';
import { RouterLink } from '@angular/router';
import { LessonService } from '../../services/lesson.service';
import { KeyboardGuideComponent } from '../../components/keyboard-guide/keyboard-guide.component';
interface Lesson { title:string; tip:string; text:string; }
interface Attempt { key:string; correct:boolean; }
@Component({selector:'ts-chapter-two',standalone:true,imports:[CommonModule,RouterLink,KeyboardGuideComponent],templateUrl:'./chapter-two.component.html',styleUrl:'./chapter-two.component.css'})
export class ChapterTwoComponent implements OnDestroy {
 readonly lessons:Lesson[]=[
 {title:'Quick Revision',tip:'Great work! Revise the home row first. Sit comfortably and use your thumbs for the space bar. Practise a little every day.',text:'asdf jkl; asdf jkl; asdf jkl;'},
 {title:'G and H Reach',tip:'Keep going! Reach for G with your left index finger and H with your right index finger. Return to F and J each time.',text:'fgf hjh g h fg hg jh gj'},
 {title:'Apostrophe, Double Quote and Slash',tip:'Be patient. Press apostrophe and slash with your right little finger. Hold the left Shift key for a double quote.',text:`'' "" // '' "" //`},
 {title:'Upper Row: Left Hand',tip:'Well done! Reach for Q, W, E, R and T. Return your finger to A, S, D or F after every key.',text:'q w e r t qwert trewq'},
 {title:'Upper Row: Right Hand',tip:'You are doing well! Press Y and U with your index finger, I with your middle finger, O with your ring finger, and P and [ ] with your little finger. Return to home position.',text:'y u i o p [ ] yuiop [] poiuy'},
 {title:'Upper-Row Words',tip:'Now combine letters into words. Do not rush. Focus on the correct finger and key first; speed will follow.',text:'we you type quit root pretty require quiet tower power'},
 {title:'Mixed Sentences',tip:'You are making good progress. Combine home-row and upper-row letters. If you make a mistake, pause and try again.',text:'we are ready to type you are ready to type we write you type'},
 {title:'Free Practice',tip:'Now practise independently. Press any key and see which finger is used. Practise daily and never give up.',text:''}
 ];
 readonly fingerNames=['Left little finger','Left ring finger','Left middle finger','Left index finger','Right index finger','Right middle finger','Right ring finger','Right little finger','Thumb'];
 lessonIndex=0; position=0; errors=0; correct=0; wrong=false; startedAt=0; now=0; lastKey=''; reachingKey:string|null=null; history:Attempt[]=[];
 private clock?:ReturnType<typeof setInterval>; private reachTimer?:ReturnType<typeof setTimeout>;
 constructor(public lessonService:LessonService){}
 get lesson(){return this.lessons[this.lessonIndex];} get characters(){return [...this.lesson.text];}
 get complete(){return !!this.lesson.text&&this.position>=this.characters.length;}
 get target():string|null{return this.lesson.text?(this.characters[this.position]??null):(this.lastKey||null);}
 get activeFinger():number|null{const key=this.reachingKey??this.target;return key===null?null:this.lessonService.fingerFor(key);}
 get accuracy(){const n=this.correct+this.errors;return n?Math.round(this.correct/n*100):100;}
 get wpm(){const m=this.startedAt?Math.max((this.now-this.startedAt)/60000,1/60000):0;return m?Math.round((this.correct/5)/m):0;}
 get elapsedSeconds(){return this.startedAt?Math.max(0,Math.floor((this.now-this.startedAt)/1000)):0;}
 get progressPercent(){return this.lesson.text?Math.round(this.position/this.characters.length*100):0;}
 get canAdvance(){return this.complete&&this.accuracy>=90;}
 get nextMessage(){return !this.complete?'Complete this exercise first.':this.canAdvance?'Excellent! Your accuracy is at least 90%. You can now open the next lesson.':'You need at least 90% accuracy to unlock the next lesson. Try again.';}
 openLesson(i:number){if(i<0||i>=this.lessons.length||(i>this.lessonIndex&&!this.canAdvance))return;this.lessonIndex=i;this.reset();}
 next(){if(this.canAdvance&&this.lessonIndex<this.lessons.length-1)this.openLesson(this.lessonIndex+1);}
 reset(){this.stopClock();this.clearReach();this.position=0;this.errors=0;this.correct=0;this.wrong=false;this.startedAt=0;this.now=0;this.lastKey='';this.history=[];}
 @HostListener('document:keydown',['$event']) onKey(e:KeyboardEvent){
  if(e.ctrlKey||e.metaKey||e.altKey||e.repeat)return;
  const el=e.target as HTMLElement|null;if(el?.isContentEditable||['INPUT','TEXTAREA','SELECT'].includes(el?.tagName??''))return;
  if(e.key==='Backspace'){if(this.history.length){e.preventDefault();this.undo();}return;}
  if(e.key.length!==1)return;
  const key=/^[a-z]$/i.test(e.key)?e.key.toLowerCase():e.key;
  if(!this.lessonService.keys.some(k=>k.ch===key)&&key!=='"')return;
  e.preventDefault();if(this.lesson.text&&this.complete)return;
  this.startClock();this.lastKey=key;this.reachingKey=key;if(this.reachTimer)clearTimeout(this.reachTimer);this.reachTimer=setTimeout(()=>this.reachingKey=null,240);
  if(!this.lesson.text){this.history.push({key,correct:true});this.correct++;this.wrong=false;this.now=Date.now();return;}
  const ok=key===this.characters[this.position];this.history.push({key,correct:ok});
  if(ok){this.position++;this.correct++;this.wrong=false;}else{this.errors++;this.wrong=true;}this.now=Date.now();
 }
 private undo(){const a=this.history.pop();if(!a)return;if(a.correct){this.correct=Math.max(0,this.correct-1);if(this.lesson.text)this.position=Math.max(0,this.position-1);}else this.errors=Math.max(0,this.errors-1);this.wrong=false;this.lastKey=this.history[this.history.length-1]?.key??'';this.now=Date.now();if(!this.history.length){this.stopClock();this.startedAt=0;this.now=0;}}
 private startClock(){if(this.startedAt)return;this.startedAt=Date.now();this.now=this.startedAt;this.clock=setInterval(()=>this.now=Date.now(),1000);}
 private stopClock(){if(this.clock)clearInterval(this.clock);this.clock=undefined;}
 private clearReach(){if(this.reachTimer)clearTimeout(this.reachTimer);this.reachTimer=undefined;this.reachingKey=null;}
 ngOnDestroy(){this.stopClock();this.clearReach();}
}