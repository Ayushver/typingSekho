import {Component,OnDestroy} from '@angular/core';
import {CommonModule} from '@angular/common';
import {StatCardComponent} from '../../components/stat-card/stat-card.component';

@Component({selector:'ts-hindi-practice',standalone:true,imports:[CommonModule,StatCardComponent],template: `
<section class="intro"><div class="eyebrow">Separate language practice</div><h1>Hindi Typing Practice</h1><p>Practise Hindi typing separately from the English lessons. Use your preferred Hindi keyboard or input method.</p></section>
<section class="toolbar"><span class="tool-label">Practice text</span><button class="duration" [class.active]="sampleIndex===0" (click)="chooseSample(0)">Paragraph 1</button><button class="duration" [class.active]="sampleIndex===1" (click)="chooseSample(1)">Paragraph 2</button><button class="duration" [class.active]="sampleIndex===2" (click)="chooseSample(2)">Paragraph 3</button><button class="duration" (click)="customMode=!customMode">＋ Custom Text</button></section>
<section class="custom-box" *ngIf="customMode"><label for="hindiCustom">Paste your Hindi paragraph</label><textarea id="hindiCustom" rows="4" [value]="customText" (input)="customText=$any($event.target).value" placeholder="Paste Hindi text here..."></textarea><button class="action" [disabled]="!customText.trim()" (click)="useCustom()">Use This Text</button></section>
<section class="stats"><ts-stat-card label="Characters typed" [value]="typed.length"/><ts-stat-card label="Accuracy" [value]="accuracy+'%'"/><ts-stat-card label="Errors" [value]="errors"/><ts-stat-card label="Time" [value]="elapsed+'s'"/></section>
<section class="practice-card"><div class="passage" lang="hi"><span *ngFor="let ch of chars;let i=index" [class.correct]="i<typed.length&&typed[i]===ch" [class.wrong]="i<typed.length&&typed[i]!==ch" [class.current]="i===typed.length">{{ch}}</span></div><label class="input-label" for="hindiInput">Type or paste your Hindi text below</label><textarea id="hindiInput" lang="hi" rows="5" [value]="typed.join('')" (input)="onInput($event)" placeholder="Start typing in Hindi..."></textarea><div class="hint">Your browser's Hindi input method is supported. Paste text or type with your configured Hindi keyboard.</div><div class="actions"><button class="action" (click)="reset()">Restart</button><button class="action primary" (click)="clearInput()">Clear</button></div></section>
`,
styles:[`
:host{display:block;color:var(--text)}.intro h1{font-size:clamp(28px,4vw,42px);margin:8px 0}.intro p{color:var(--muted)}.eyebrow{font-size:11px;color:var(--gold);font-weight:800;letter-spacing:.15em;text-transform:uppercase}.toolbar{display:flex;align-items:center;flex-wrap:wrap;gap:8px;margin:24px 0;padding:14px;background:var(--panel);border:1px solid var(--line);border-radius:12px}.tool-label{color:var(--muted);font-size:11px;text-transform:uppercase}.duration,.action{background:var(--panel2);border:1px solid var(--line);color:var(--text);border-radius:8px;padding:9px 12px;cursor:pointer}.duration.active,.action.primary{color:var(--gold);border-color:var(--gold)}.stats{display:grid;grid-template-columns:repeat(4,1fr);gap:12px;margin:18px 0}.custom-box,.practice-card{background:var(--panel);border:1px solid var(--line);border-radius:14px;padding:18px;margin:16px 0}.custom-box label,.input-label{display:block;margin-bottom:8px;font-size:13px;font-weight:700}.custom-box textarea,.practice-card textarea{width:100%;background:#11151c;color:var(--text);border:1px solid var(--line);border-radius:9px;padding:12px;font:18px/1.7 system-ui;resize:vertical}.custom-box textarea{margin:8px 0}.passage{font:22px/2 system-ui;direction:rtl;text-align:right;word-break:break-word;min-height:130px;margin-bottom:20px}.passage .correct{color:var(--green)}.passage .wrong{color:var(--red);background:#e47b7b20}.passage .current{border-bottom:2px solid var(--gold)}.input-label{margin-top:12px}.hint{color:var(--muted);font-size:12px;margin:8px 0}.actions{display:flex;gap:10px;margin-top:14px}@media(max-width:680px){.stats{grid-template-columns:repeat(2,1fr)}.passage{font-size:19px}}`]
})
export class HindiPracticeComponent implements OnDestroy{
 private samples=[
 'नियमित अभ्यास से टाइपिंग की गति और शुद्धता दोनों बेहतर होती हैं। हर दिन थोड़ा समय अभ्यास के लिए निकालें और सही उंगलियों का उपयोग करें।',
 'समय का सही उपयोग सफलता की दिशा में एक महत्वपूर्ण कदम है। धैर्य, अनुशासन और निरंतर प्रयास से कठिन लक्ष्य भी प्राप्त किए जा सकते हैं।',
 'शिक्षा हमें सोचने, समझने और सही निर्णय लेने की क्षमता देती है। नई चीजें सीखते रहें और अपने ज्ञान को दूसरों के साथ साझा करें।'
 ];
 sampleIndex=0;customMode=false;customText='';text=this.samples[0];typed:string[]=[];errors=0;startedAt=0;elapsed=0;timer?:ReturnType<typeof setInterval>;
 get chars(){return [...this.text];}get accuracy(){return this.typed.length?Math.round((this.typed.length-this.errors)/this.typed.length*100):100;}
 chooseSample(i:number){this.sampleIndex=i;this.text=this.samples[i];this.reset();}
 useCustom(){if(this.customText.trim()){this.text=this.customText.trim();this.customMode=false;this.reset();}}
 onInput(event:Event){const value=(event.target as HTMLTextAreaElement).value;this.typed=[...value];this.errors=this.typed.reduce((n,ch,i)=>n+(ch!==this.chars[i]?1:0),0);if(value&&!this.startedAt){this.startedAt=Date.now();this.timer=setInterval(()=>this.elapsed=Math.floor((Date.now()-this.startedAt)/1000),500);}if(!value)this.stop();}
 clearInput(){this.typed=[];this.errors=0;this.stop();this.elapsed=0;}
 reset(){this.clearInput();}
 private stop(){if(this.timer)clearInterval(this.timer);this.timer=undefined;this.startedAt=0;}
 ngOnDestroy(){this.stop();}
}