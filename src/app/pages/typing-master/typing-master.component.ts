import { Component } from '@angular/core';
import { RouterLink } from '@angular/router';
import { TYPING_MASTER_CHAPTER_ONE } from '../../data/typing-master-chapter-one';

@Component({
  selector: 'ts-typing-master',
  standalone: true,
  imports: [RouterLink],
  templateUrl: './typing-master.component.html',
  styleUrl: './typing-master.component.css'
})
export class TypingMasterComponent {
  readonly chapter = TYPING_MASTER_CHAPTER_ONE;
}
