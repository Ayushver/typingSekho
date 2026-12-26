import {Routes} from '@angular/router';
import {TypingPracticeComponent} from './pages/typing-practice/typing-practice.component';
import {LearnTypingComponent} from './pages/learn-typing/learn-typing.component';
import {ChapterOneComponent} from './pages/chapter-one/chapter-one.component';
import {ChapterTwoComponent} from './pages/chapter-two/chapter-two.component';
import {ChapterThreeComponent} from './pages/chapter-three/chapter-three.component';
import {ChapterFourComponent} from './pages/chapter-four/chapter-four.component';
import {HindiPracticeComponent} from './pages/hindi-practice/hindi-practice.component';
import {TypingMasterComponent} from './pages/typing-master/typing-master.component';

export const routes:Routes=[
 {path:'',pathMatch:'full',redirectTo:'practice'},
 {path:'practice',component:TypingPracticeComponent,title:'English Typing Practice | TypingSekho'},
 {path:'hindi-practice',component:HindiPracticeComponent,title:'Hindi Typing Practice | TypingSekho'},
 {path:'learn',component:LearnTypingComponent,title:'Learn Typing | TypingSekho'},
 {path:'learn/chapter-1',component:ChapterOneComponent,title:'Chapter 1: Home Row | TypingSekho'},
 {path:'learn/chapter-2',component:ChapterTwoComponent,title:'Chapter 2: Upper Row | TypingSekho'},
 {path:'chapter-3',component:ChapterThreeComponent,title:'Chapter 3: Words and Sentences | TypingSekho'},
 {path:'chapter-4',component:ChapterFourComponent,title:'Chapter 4: Lower Row | TypingSekho'},
 {path:'learn/chapter-4',component:ChapterFourComponent,title:'Chapter 4: Lower Row | TypingSekho'},
 {path:'typing-master/learning-tactics/chapter-1',component:TypingMasterComponent,title:'Typing Master · Chapter 1: Home Row | TypingSekho'},
 {path:'**',redirectTo:'practice'}
];
