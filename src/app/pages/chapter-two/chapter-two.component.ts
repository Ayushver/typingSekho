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
 {title:'जल्दी दोहराव',tip:'बहुत अच्छा! पहले घर वाली पंक्ति दोहराएँ। आराम से बैठें और खाली जगह के लिए अंगूठे का उपयोग करें। रोज़ थोड़ा अभ्यास करें।',text:'asdf jkl; asdf jkl; asdf jkl;'},
 {title:'G और H की पहुँच',tip:'हार मत मानिए। G के लिए बाएँ हाथ की तर्जनी और H के लिए दाएँ हाथ की तर्जनी आगे बढ़ाएँ। हर बार F और J पर लौटें।',text:'fgf hjh g h fg hg jh gj'},
 {title:'एकल और दोहरा उद्धरण, तिरछी रेखा',tip:'धैर्य रखें। एकल उद्धरण और तिरछी रेखा दाएँ हाथ की छोटी उँगली से दबाएँ। दोहरे उद्धरण के लिए बाएँ शिफ्ट को दबाकर रखें।',text:`'' "" // '' "" //`},
 {title:'ऊपरी पंक्ति: बायाँ हाथ',tip:'बहुत बढ़िया! Q, W, E, R और T तक पहुँचें। हर अक्षर के बाद उँगली को A, S, D या F पर लौटाएँ।',text:'q w e r t qwert trewq'},
 {title:'ऊपरी पंक्ति: दायाँ हाथ',tip:'अच्छा कर रहे हैं! Y और U तर्जनी से, I मध्यमा से, O अनामिका से और P तथा [ ] छोटी उँगली से दबाएँ। फिर घर वाली जगह लौटें।',text:'y u i o p [ ] yuiop [] poiuy'},
 {title:'ऊपरी पंक्ति के शब्द',tip:'अब अक्षरों को शब्दों में जोड़ें। जल्दी न करें। पहले सही उँगली और सही अक्षर पर ध्यान दें, फिर गति बढ़ेगी।',text:'we you type quit root pretty require quiet tower power'},
 {title:'मिले-जुले वाक्य',tip:'आप अच्छा सीख रहे हैं। घर और ऊपर वाली पंक्ति को मिलाकर लिखें। गलती हो तो रुकें और फिर कोशिश करें।',text:'we are ready to type you are ready to type we write you type'},
 {title:'खुला अभ्यास',tip:'अब खुद अभ्यास करें। कोई भी अक्षर दबाएँ और देखें कि कौन-सी उँगली काम करती है। रोज़ अभ्यास करें और कभी हार न मानें।',text:''}
 ];
 readonly fingerNames=['बाएँ हाथ की छोटी उँगली','बाएँ हाथ की अनामिका','बाएँ हाथ की मध्यमा','बाएँ हाथ की तर्जनी','दाएँ हाथ की तर्जनी','दाएँ हाथ की मध्यमा','दाएँ हाथ की अनामिका','दाएँ हाथ की छोटी उँगली','अंगूठा'];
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
 get nextMessage(){return !this.complete?'पहले इस अभ्यास को पूरा करें।':this.canAdvance?'शानदार! आपकी शुद्धता 90% या उससे अधिक है। अब अगला पाठ खोल सकते हैं।':'अगले पाठ के लिए 90% शुद्धता ज़रूरी है। फिर से कोशिश करें।';}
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