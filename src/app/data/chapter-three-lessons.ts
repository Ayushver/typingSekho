import { ChapterStep } from '../models/chapter-step.model';

export const SPEED_SENTENCES: readonly string[] = [
  'You are right.',
  'Where are you?',
  'He is poor.',
  'Old is gold.',
  'All is well.',
  'All is good.',
  'She is a girl.'
];

export const CHAPTER_THREE_STEPS: readonly ChapterStep[] = [
  {
    title: 'Warm-up: Home and Upper Rows',
    help: 'Begin by reviewing the home row and the upper row. Press each key with the correct finger, then return that finger to its home position.',
    text: 'asdf jkl; qwert yuiop asdf jkl; qwert yuiop'
  },
  {
    title: 'Capital Letters and Shift',
    help: 'To type a capital letter, hold the Shift key with the little finger of the opposite hand while pressing the letter. Watch both highlighted fingers on the keyboard guide.',
    text: 'A S D F J K L Q W E R T Y U I O P'
  },
  {
    title: 'Full Stops and Question Marks',
    help: 'Type a full stop (.) with your right ring finger. To type a question mark (?), hold the left Shift key and press the slash (/) key with your right little finger.',
    text: '. . . ? ? . . ?'
  },
  {
    title: 'Typing Short Sentences',
    help: 'Type each complete sentence carefully. Match every capital letter, space and punctuation mark exactly as shown.',
    text: 'You are right. Where are you? He is poor.'
  },
  {
    title: 'Practising More Sentences',
    help: 'Keep a steady rhythm and focus on accuracy. Remember to use a capital letter at the beginning of each sentence and a full stop at the end.',
    text: 'Old is gold. All is well. All is good. She is a girl.'
  },
  {
    title: 'Learning a Few Bottom-Row Keys',
    help: 'Practise the N and B keys. Press N with your right index finger and B with your left index finger. Return each finger to its home position after every reach.',
    text: 'going bad going bad'
  },
  {
    title: 'Keeping Your Fingers in Position',
    help: 'Your fingers may drift when you look at the screen. If you press the wrong key, feel the raised bumps on F and J to find the home position again. A reminder appears after three consecutive mistakes.',
    text: 'f j f j f j f j'
  },
  {
    title: 'Speed and Accuracy Challenge',
    help: 'Type the sentence shown on the screen. Aim for a steady rhythm, maintain at least 90% accuracy and try to beat your personal best words per minute (WPM).',
    text: ''
  }
];
