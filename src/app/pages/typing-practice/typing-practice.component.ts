import {Component,OnDestroy} from '@angular/core';
import {CommonModule} from '@angular/common';
import {TypingEngineService} from '../../services/typing-engine.service';
import {Passage} from '../../models/passage.model';
import {StatCardComponent} from '../../components/stat-card/stat-card.component';

@Component({selector:'ts-typing-practice',standalone:true,imports:[CommonModule,StatCardComponent],templateUrl:'./typing-practice.component.html',styleUrl:'./typing-practice.component.css'})
export class TypingPracticeComponent implements OnDestroy{
 durations:number[];duration=30;passage!:Passage;typed:string[]=[];startedAt=0;remaining=30;wpm=0;accuracy=100;errors=0;finished=false;showResults=false;timer?:ReturnType<typeof setInterval>;wrongKeys:Record<string,number>={};
 showCustomEditor=false;customText='';
 constructor(private engine:TypingEngineService){this.durations=engine.durations;this.reset(true);}
 get correctChars():number{return this.typed.filter((ch,i)=>ch===this.passage.text[i]).length;}
 get displayPassage():string[]{return [...this.passage.text];}
 chooseDuration(seconds:number):void{this.duration=seconds;this.reset(false);}
 onCustomText(event:Event):void{this.customText=(event.target as HTMLTextAreaElement).value;}
 openCustomEditor():void{this.showCustomEditor=!this.showCustomEditor;}
 useCustomParagraph():void{const text=this.customText.trim();if(text.length<10)return;this.stopTimer();this.passage={topic:'Custom paragraph',text};this.showCustomEditor=false;this.reset(false);}
 reset(newPassage:boolean):void{this.stopTimer();if(newPassage||!this.passage)this.passage=this.engine.nextPassage();this.typed=[];this.startedAt=0;this.remaining=this.duration;this.wpm=0;this.accuracy=100;this.errors=0;this.finished=false;this.showResults=false;this.wrongKeys={};}
 onKey(event:KeyboardEvent):void{if(this.finished||event.ctrlKey||event.metaKey||event.altKey)return;if(event.key==='Tab'){event.preventDefault();return;}if(event.key==='Enter'&&event.shiftKey){event.preventDefault();this.reset(false);return;}if(event.key==='Backspace'){event.preventDefault();if(this.typed.length)this.typed.pop();this.updateStats();return;}if(event.key.length!==1)return;event.preventDefault();if(this.typed.length>=this.passage.text.length)return;if(!this.startedAt){this.startedAt=Date.now();this.timer=setInterval(()=>this.tick(),200);}const expected=this.passage.text[this.typed.length];this.typed.push(event.key);if(event.key!==expected){this.errors++;const key=event.key===' '?'Space':event.key.toUpperCase();this.wrongKeys[key]=(this.wrongKeys[key]||0)+1;}this.updateStats();if(this.typed.length===this.passage.text.length)this.finish();}
 private tick():void{this.remaining=Math.max(0,this.duration-Math.floor((Date.now()-this.startedAt)/1000));this.updateStats();if(this.remaining<=0)this.finish();}
 private updateStats():void{const correct=this.correctChars;this.wpm=this.engine.calculateWpm(correct,Date.now()-this.startedAt);this.accuracy=this.engine.calculateAccuracy(correct,this.typed.length);}
 private finish():void{this.finished=true;this.stopTimer();this.showResults=true;this.updateStats();}
 private stopTimer():void{if(this.timer)clearInterval(this.timer);this.timer=undefined;}
 ngOnDestroy():void{this.stopTimer();}
}