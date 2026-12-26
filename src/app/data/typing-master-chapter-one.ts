export const TYPING_MASTER_CHAPTER_ONE = {
  title: 'Chapter 1: Home Row',
  subtitle: 'Learn the home-row keys A, S, D, F, J, K, L, semicolon, and Space.',
  keySet: ['A', 'S', 'D', 'F', 'J', 'K', 'L', ';', 'Space'],
  lessons: [
    { title: 'Introduction', detail: 'Learn good typing posture, relaxed wrist position, the home-row position, the raised bumps on F and J, and how to type without looking at the keyboard.' },
    { title: 'Finger Guide', detail: 'Left hand: A = little finger, S = ring finger, D = middle finger, F = index finger. Right hand: J = index finger, K = middle finger, L = ring finger, ; = little finger. Either thumb can press Space.' },
    { title: 'Key Lessons', detail: 'Learn keys in this order: F and J, then D and K, then S and L, and finally A and semicolon.' }
  ],
  fingerMap: [
    { key: 'A', finger: 'Left little finger' },
    { key: 'S', finger: 'Left ring finger' },
    { key: 'D', finger: 'Left middle finger' },
    { key: 'F', finger: 'Left index finger' },
    { key: 'J', finger: 'Right index finger' },
    { key: 'K', finger: 'Right middle finger' },
    { key: 'L', finger: 'Right ring finger' },
    { key: ';', finger: 'Right little finger' },
    { key: 'Space', finger: 'Either thumb' }
  ],
  tests: [
    { title: 'Test 1 · Finger Quiz', detail: 'Answer 10 questions about which finger presses each key.', target: 'Pass with at least 9 correct answers out of 10.' },
    { title: 'Test 2 · F and J', detail: 'fff jjj fjf jfj fj jf ffjj jjff', target: 'At least 90% accuracy.' },
    { title: 'Test 3 · D and K', detail: 'ddd kkk dkd kdk fd jk dfk kjd', target: 'At least 90% accuracy.' },
    { title: 'Test 4 · S and L', detail: 'sss lll sls lsl ds kl fsl jls', target: 'At least 90% accuracy.' },
    { title: 'Test 5 · A and ;', detail: 'aaa ;;; a;a ;a; as l; asdf jkl;', target: 'At least 90% accuracy.' },
    { title: 'Test 6 · Mixed Keys', detail: 'Type 60 random home-row characters shown in small groups. The sequence changes on every attempt.', target: 'At least 90% accuracy.' },
    { title: 'Test 7 · Words', detail: 'a as ad ask all add dad sad lad fall flask salad lass falls salads flasks', target: 'At least 90% accuracy.' },
    { title: 'Test 8 · Short Lines', detail: 'a sad lad; ask dad; all fall; a lass asks a lad; dad adds salad;', target: 'At least 90% accuracy. Only use keys already taught.' },
    { title: 'Test 9 · Final Test', detail: 'Type for 60 seconds using random words and short lines made only from the taught keys.', target: 'At least 90% accuracy and at least 10 WPM.' }
  ],
  rules: [
    'Tests 2 to 8 require at least 90% accuracy.',
    'The final test requires at least 90% accuracy and 10 WPM.',
    'WPM = (correct characters / 5) / time in minutes.',
    'Accuracy = (correct keystrokes / total keystrokes) × 100.',
    'A wrong keystroke counts as a mistake even if the student corrects it later.',
    'If a student fails, show weak keys and a short practice drill, then allow a retake.',
    'After passing the final test, show “Chapter 1 Complete” and unlock Chapter 2.'
  ],
  experience: [
    'Show an on-screen keyboard and two hands. Highlight the next key and animate the correct finger.',
    'Show correct characters in green and wrong characters in red. Do not advance until the correct key is pressed.',
    'Show live WPM, accuracy, mistakes, time, and a progress bar.',
    'Show a result card after every test.'
  ]
} as const;
