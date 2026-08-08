import type { TrackContent, LevelContent, LevelTest } from './content.js';

type Lang = 'js' | 'py';

interface LangSpec {
  starter: string;
  solution: string;
  visible: LevelTest[];
  hidden: LevelTest[];
}

interface ContentSpec {
  intro: string[];
  objective: string;
  concept: string[];
  steps: string[];
  edges?: string[];
  example?: string;
}

interface LevelSpec {
  slug: string;
  title: string;
  theme: string;
  format: LevelContent['format'];
  xp: number;
  reward: LevelContent['reward'];
  jsFn?: string;
  pyFn?: string;
  js: LangSpec;
  py: LangSpec;
  content: ContentSpec;
  hints: string[];
}

const fmt = (s: string, name: string) => (name ? s.split('{fn}').join(name) : s.split('{fn}').join(''));

function instructionsFor(spec: LevelSpec, lang: Lang): string {
  const name = lang === 'js' ? spec.jsFn ?? '' : spec.pyFn ?? '';
  const c = spec.content;
  const out: string[] = [];
  out.push(...c.intro);
  out.push('', '**The Objective**', '');
  out.push(fmt(c.objective, name));
  out.push('', '**Under the Hood**', '');
  for (const p of c.concept) out.push(fmt(p, name));
  out.push('', '**Your Mission, Step by Step**', '');
  for (const s of c.steps) out.push('- ' + fmt(s, name));
  if (c.edges && c.edges.length) {
    out.push('', '**Edge Cases to Watch For**', '');
    for (const e of c.edges) out.push('- ' + fmt(e, name));
  }
  if (c.example) {
    out.push('', '**Example**', '');
    out.push(fmt(c.example, name));
  }
  out.push('', '**Final Check**', '');
  out.push('- Every test below must pass, including the hidden ones. Your output has to be exact, with no extra spaces or lines.');
  out.push('- Press **Run** to inspect your output as you go, then press **Check & Solve** when you are ready to submit.');
  return out.join('\n');
}

function buildLevel(spec: LevelSpec, lang: Lang, order: number): LevelContent {
  const l = lang === 'js' ? spec.js : spec.py;
  const fnName = lang === 'js' ? spec.jsFn : spec.pyFn;
  return {
    slug: `${lang}-${spec.slug}`,
    order,
    title: spec.title,
    theme: spec.theme,
    format: spec.format,
    language: lang,
    instructions: instructionsFor(spec, lang),
    starterCode: l.starter,
    solution: l.solution,
    functionName: fnName,
    visibleTests: l.visible,
    hiddenTests: l.hidden,
    hints: spec.hints.map((h) => fmt(h, fnName ?? '')),
    xp: spec.xp,
    reward: spec.reward,
  };
}

const LEVELS_PART_1: LevelSpec[] = [
  {
    slug: 'first-echo',
    title: 'First Echo',
    theme: 'Patch the Glitch',
    format: 'console',
    xp: 25,
    reward: { title: 'First Echo', icon: 'echo', badge: 'first_echo' },
    js: {
      starter: `console.log("Hello, Echo!");`,
      solution: `console.log("Hello, Echo!");`,
      visible: [{ name: 'First echo', input: null, expected: ['Hello, Echo!'] }],
      hidden: [],
    },
    py: {
      starter: `print("Hello, Echo!")`,
      solution: `print("Hello, Echo!")`,
      visible: [{ name: 'First echo', input: null, expected: ['Hello, Echo!'] }],
      hidden: [],
    },
    content: {
      intro: [
        'The lights flicker on inside the terminal of a long-abandoned data center. In front of you sits a single blinking cursor, hungry for instructions. This is Echo, a synthetic operator that has been waiting for someone to wake it up with a greeting.',
        'Your very first command in any language makes the machine talk back. Every hacker, engineer, and tinkerer who has ever touched a computer starts right here: with output. Get this step right and the rest of the grid follows.',
      ],
      objective:
        'Use the `console.log` command (in JavaScript) or the `print` function (in Python) to print the exact message `Hello, Echo!` to the output panel.',
      concept: [
        'Output is how a program communicates with the outside world. When you write a line of code and run it, whatever your program produces appears in the output panel below the editor.',
        '`console.log(...)` in JavaScript and `print(...)` in Python are the workhorses of output. Whatever value you place inside the parentheses (a number, some text, or the result of a calculation) is sent to the screen. Text must be wrapped in quotes so the machine knows it is a string rather than a variable name.',
      ],
      steps: [
        'Look at the starter code in the editor. It is nearly complete, but it needs the right message inside the parentheses.',
        'Type the exact text `Hello, Echo!` between the opening and closing quotes, with a capital H and a capital E.',
        'Press **Run** and check the output panel. It must show exactly one line: `Hello, Echo!`.',
        'When the visible test passes, press **Check & Solve** to earn your very first badge.',
      ],
      edges: [
        'Spelling matters: `Hello, Echo!` is not the same as `hello, echo!`. The machine compares characters exactly.',
        'The comma and the space between `Hello,` and `Echo!` must match exactly, and so must the exclamation mark.',
        'There must be no extra output: no trailing text and no second line.',
      ],
      example:
        'If you type `console.log("Hello, Echo!")` (in JavaScript) or `print("Hello, Echo!")` (in Python), running the code produces exactly one line of output: `Hello, Echo!`.',
    },
    hints: [
      '`console.log` (or `print`) is the command that prints things.',
      'Whatever you place inside the parentheses is printed, and text must be wrapped in quotes.',
      'Wrap the exact text in double quotes: `console.log("Hello, Echo!")` or `print("Hello, Echo!")`.',
    ],
  },
  {
    slug: 'glitch-variable',
    title: 'Glitch Variable',
    theme: 'Patch the Glitch',
    format: 'console',
    xp: 25,
    reward: { title: 'Patch Kit', icon: 'patch' },
    js: {
      starter: `// Create a variable named message with value "System Online"
// Then print it with console.log(message)
`,
      solution: `let message = "System Online";\nconsole.log(message);`,
      visible: [{ name: 'System back online', input: null, expected: ['System Online'] }],
      hidden: [],
    },
    py: {
      starter: `# Create a variable named message with value "System Online"
# Then print it with print(message)
`,
      solution: `message = "System Online"\nprint(message)`,
      visible: [{ name: 'System back online', input: null, expected: ['System Online'] }],
      hidden: [],
    },
    content: {
      intro: [
        'A rogue glitch has eaten the value of a critical system variable. Somewhere in the machine, the message `System Online` has been wiped clean, and every monitor on the grid is showing static instead of the green status readout the technicians depend on.',
        'Your job is to restore that value. This is where you meet one of the most important ideas in all of programming: the variable, a named box that can hold a value and reuse it later.',
      ],
      objective:
        'Create a variable named `message` that holds the value `"System Online"`, then print that variable to the output panel.',
      concept: [
        'A variable is a named container for data. You decide the name, and you put a value inside it. Once created, you can refer to that value anywhere else in your program just by writing the variable\'s name.',
        'In JavaScript you declare a variable with `let`, then assign it with `=` (for example, `let message = "System Online";`). In Python you simply write `message = "System Online"`, with no keyword needed. Notice that the value is a string, so it is wrapped in double quotes.',
        'To print a variable you pass its name to the print command without any quotes. If you wrote quotes around the name, the machine would print the word `message` instead of the value inside it.',
      ],
      steps: [
        'Declare a variable named `message` and assign it the string `"System Online"`.',
        'Do not modify the value itself: it must stay exactly `System Online`.',
        'Print the variable with `console.log(message)` in JavaScript or `print(message)` in Python.',
        'Run the code. The output panel must show exactly one line: `System Online`.',
        'Press **Check & Solve** once the test passes.',
      ],
      edges: [
        'Print the variable name, not the literal text; otherwise the output would be `message` instead of `System Online`.',
        'The value is case-sensitive: `System Online` must have a capital S and a capital O.',
        'Make sure the variable name is spelled the same way everywhere you use it.',
      ],
      example:
        'If you write `let message = "System Online"; console.log(message);` in JavaScript, or `message = "System Online"; print(message)` in Python, the output is exactly one line: `System Online`.',
    },
    hints: [
      'A variable is made with `let name = value;` in JavaScript or `name = value` in Python.',
      'Start with `let message = "System Online";` (JS) or `message = "System Online"` (Python).',
      'Print it afterwards: `console.log(message)`, with no quotes around a variable.',
    ],
  },
  {
    slug: 'sum-duo',
    title: 'Summon the Duo',
    theme: 'The Summoner\'s Duo',
    format: 'function',
    xp: 35,
    reward: { title: 'Summoner\'s Sigil', icon: 'sigil' },
    jsFn: 'add',
    pyFn: 'add',
    js: {
      starter: `function add(a, b) {
  // your code here
}
`,
      solution: `function add(a, b) {\n  return a + b;\n}`,
      visible: [
        { name: 'add(2, 3)', input: [2, 3], expected: 5 },
        { name: 'add(-1, 1)', input: [-1, 1], expected: 0 },
      ],
      hidden: [
        { name: 'add(0, 0)', input: [0, 0], expected: 0 },
        { name: 'add(-5, -7)', input: [-5, -7], expected: -12 },
        { name: 'add(123, 321)', input: [123, 321], expected: 444 },
      ],
    },
    py: {
      starter: `def add(a, b):
    # your code here
`,
      solution: `def add(a, b):\n    return a + b`,
      visible: [
        { name: 'add(2, 3)', input: [2, 3], expected: 5 },
        { name: 'add(-1, 1)', input: [-1, 1], expected: 0 },
      ],
      hidden: [
        { name: 'add(0, 0)', input: [0, 0], expected: 0 },
        { name: 'add(-5, -7)', input: [-5, -7], expected: -12 },
        { name: 'add(123, 321)', input: [123, 321], expected: 444 },
      ],
    },
    content: {
      intro: [
        'Deep in the Summoner\'s archives, two numerical spirits are bound together and refuse to be separated. The old tomes say the only way to pacify them is to teach the machine a new ritual: a function that joins any two numbers into a single sum.',
        'This is your introduction to functions: the building blocks that let you package a piece of logic, give it a name, and reuse it as many times as you like.',
      ],
      objective:
        'Write a function named `{fn}` that accepts two numbers, `a` and `b`, and returns their sum. For example, `{fn}(2, 3)` should return `5`.',
      concept: [
        'A function is a reusable block of code. It takes inputs (called parameters), does some work, and produces a result. In JavaScript you define it with the `function` keyword followed by the name and parentheses for the parameters. In Python you use the `def` keyword.',
        'The key word here is `return`. It sends the result back to whoever called the function. If you forget `return`, your function runs but hands back nothing, and the tests will fail because they expect the number `5`, not an empty result.',
        'The `+` operator adds two numbers together. Place it between the parameters inside your function body and hand the result back with `return`.',
      ],
      steps: [
        'Look at the starter code: the function `{fn}` is already declared with its two parameters, `a` and `b`.',
        'Inside the body of the function, write the addition `a + b`.',
        'Hand the result back using the `return` keyword.',
        'In Python, remember to indent the body of the function by 4 spaces.',
        'Press **Run** to test, then **Check & Solve** when the visible tests pass.',
      ],
      edges: [
        'Negative numbers work with `+` too: `{fn}(-5, -7)` should return `-12`.',
        'Zero is a valid input: `{fn}(0, 0)` should return `0`.',
        'Do not print anything. This challenge wants the value returned, not displayed.',
      ],
      example:
        'Calling `{fn}(2, 3)` should return `5`. Calling `{fn}(123, 321)` should return `444`.',
    },
    hints: [
      '`return` sends a value out of a function.',
      'Inside the braces, write `return a + b;` (JS) or `return a + b` (Python).',
      'Add the two numbers with `+`, then return the result.',
    ],
  },
  {
    slug: 'crack-vault',
    title: 'Crack the Vault',
    theme: 'Crack the Vault',
    format: 'visual',
    xp: 40,
    reward: { title: 'Master Key', icon: 'key' },
    js: {
      starter: `// Set the PIN, then unlock the vault.
// scene.setPin("...")  scene.unlock()
`,
      solution: `scene.setPin("7-3-0-1");\nscene.unlock();`,
      visible: [
        {
          name: 'The heist',
          expected: [
            { type: 'setPin', arg: '7-3-0-1' },
            { type: 'unlock' },
          ],
        },
      ],
      hidden: [{ name: 'No shortcuts', forbidden: ['spin'] }],
    },
    py: {
      starter: `# Set the PIN, then unlock the vault.
# scene.set_pin("...")   scene.unlock()
`,
      solution: `scene.set_pin("7-3-0-1")\nscene.unlock()`,
      visible: [
        {
          name: 'The heist',
          expected: [
            { type: 'setPin', arg: '7-3-0-1' },
            { type: 'unlock' },
          ],
        },
      ],
      hidden: [{ name: 'No shortcuts', forbidden: ['spin'] }],
    },
    content: {
      intro: [
        'You are standing in a vault chamber lit by cold blue light. Behind a thick steel door sits a prize worth a fortune, but the door\'s keypad only responds to a very specific sequence of commands.',
        'Vault security is stubborn: it ignores brute force and punishes anyone who tries to spin the dials the wrong way. The only path forward is to give it exactly what it asks for, in exactly the right order.',
      ],
      objective:
        'Control the `scene` object to set the vault PIN to `"7-3-0-1"` and then open the door with `scene.unlock()`.',
      concept: [
        'Some challenges hand you a `scene` object that represents a virtual world you can control. Instead of returning a value, you call methods on the object, and each call performs an action that the scene preview animates for you.',
        'Think of `scene` as a remote control. Every button you press records an action, and the checker verifies that your sequence of actions matches the expected sequence exactly, including the order.',
        'In JavaScript you call a method with `scene.setPin("7-3-0-1")`. In Python the naming style is different: `scene.set_pin("7-3-0-1")`. Both do the same thing, so pick the one that matches your language.',
      ],
      steps: [
        'First, set the PIN using `scene.setPin("7-3-0-1")` in JavaScript or `scene.set_pin("7-3-0-1")` in Python.',
        'Then open the door by calling `scene.unlock()`.',
        'In JavaScript, end each call with a semicolon. In Python, each call stands on its own line.',
        'Press **Run** to watch your bot perform the sequence in the scene preview.',
        'When the preview shows the door opening, press **Check & Solve**.',
      ],
      edges: [
        'Order matters: the PIN must be set before the unlock, or the door stays shut.',
        'The PIN text must be exactly `7-3-0-1`, including the dashes.',
        'Do not call `scene.spin()`; the vault\'s hidden test explicitly forbids it.',
      ],
      example:
        'The expected sequence is: set the PIN to `7-3-0-1`, then unlock. Any other order or any `spin` attempt will fail the check.',
    },
    hints: [
      '`scene` is an object you control with its methods.',
      'First set the code: `scene.setPin("7-3-0-1")` (JS) or `scene.set_pin("7-3-0-1")` (Python).',
      'Then open it: `scene.unlock()`. End each call with a semicolon in JavaScript.',
    ],
  },
  {
    slug: 'temp-check',
    title: 'Temperature Check',
    theme: 'Reactor Room',
    format: 'console',
    xp: 40,
    reward: { title: 'Coolant Pack', icon: 'coolant' },
    js: {
      starter: `const temp = ___INPUT___;
// your code here
`,
      solution: `const temp = ___INPUT___;\nif (temp > 80) {\n  console.log("HOT");\n} else {\n  console.log("COOL");\n}`,
      visible: [{ name: 'Running hot', input: 95, expected: ['HOT'] }],
      hidden: [
        { name: 'Just warm enough', input: 80, expected: ['COOL'] },
        { name: 'Cold start', input: 15, expected: ['COOL'] },
      ],
    },
    py: {
      starter: `temp = ___INPUT___
# your code here
`,
      solution: `temp = ___INPUT___\nif temp > 80:\n    print("HOT")\nelse:\n    print("COOL")`,
      visible: [{ name: 'Running hot', input: 95, expected: ['HOT'] }],
      hidden: [
        { name: 'Just warm enough', input: 80, expected: ['COOL'] },
        { name: 'Cold start', input: 15, expected: ['COOL'] },
      ],
    },
    content: {
      intro: [
        'Alarms are wailing in the reactor room. The coolant loop is fluctuating, and the crew needs a reliable automatic monitor: something that can read the core temperature and call out the right warning without a human watching the dials all day.',
        'A machine that makes decisions is what separates a script from a system. Today you build your first real decision-maker using a conditional statement.',
      ],
      objective:
        'Read the temperature stored in the variable `temp`. If it is **greater than 80**, print `HOT`. Otherwise, print `COOL`. The variable `temp` is already defined for you. Do not change the first line.',
      concept: [
        'A conditional statement lets your program choose between paths based on a test. The `if` keyword starts the test; when the condition is true, the code inside the first block runs. When it is false, the code inside the `else` block runs instead.',
        'The condition here is `temp > 80`; the `>` operator means "greater than". Note carefully what that means for a temperature of exactly 80: 80 is not greater than 80, so it counts as `COOL`. This boundary is exactly the kind of detail the hidden tests love to check.',
      ],
      steps: [
        'Look at the starter code. The variable `temp` is already assigned for you.',
        'Write an `if` statement that tests `temp > 80`.',
        'Inside the `if` block, print `HOT`.',
        'Add an `else` block that prints `COOL` for every other case.',
        'In Python, end the `if` line with a colon and indent the bodies with 4 spaces.',
        'Run the code, then press **Check & Solve**.',
      ],
      edges: [
        'Exactly 80 must print `COOL`. The condition is strictly greater than, not greater than or equal.',
        'Very low temperatures must still print `COOL`, not crash.',
        'Only print one line. No extra output is allowed.',
      ],
      example:
        'If `temp` is `95`, the output is `HOT`. If `temp` is `80` or `15`, the output is `COOL`.',
    },
    hints: [
      'An `if` runs code only when its condition is true.',
      '`if (temp > 80) { ... }` checks the hot case in JavaScript; use `if temp > 80:` with a colon in Python.',
      'Add `else { ... }` for every other case, and print inside the braces or indented block.',
    ],
  },
  {
    slug: 'odd-even',
    title: 'Odd or Even',
    theme: 'The Sorting Grid',
    format: 'function',
    xp: 45,
    reward: { title: 'Sorting Badge', icon: 'scale' },
    jsFn: 'oddOrEven',
    pyFn: 'odd_or_even',
    js: {
      starter: `function oddOrEven(n) {
  // your code here
}
`,
      solution: `function oddOrEven(n) {\n  return n % 2 === 0 ? "even" : "odd";\n}`,
      visible: [
        { name: 'oddOrEven(5)', input: [5], expected: 'odd' },
        { name: 'oddOrEven(4)', input: [4], expected: 'even' },
      ],
      hidden: [
        { name: 'oddOrEven(0)', input: [0], expected: 'even' },
        { name: 'oddOrEven(-3)', input: [-3], expected: 'odd' },
        { name: 'oddOrEven(7)', input: [7], expected: 'odd' },
      ],
    },
    py: {
      starter: `def odd_or_even(n):
    # your code here
`,
      solution: `def odd_or_even(n):\n    if n % 2 == 0:\n        return "even"\n    return "odd"`,
      visible: [
        { name: 'odd_or_even(5)', input: [5], expected: 'odd' },
        { name: 'odd_or_even(4)', input: [4], expected: 'even' },
      ],
      hidden: [
        { name: 'odd_or_even(0)', input: [0], expected: 'even' },
        { name: 'odd_or_even(-3)', input: [-3], expected: 'odd' },
        { name: 'odd_or_even(7)', input: [7], expected: 'odd' },
      ],
    },
    content: {
      intro: [
        'The Sorting Grid hums beneath a glass floor, shuttling data packets into one of two chutes. Every packet must be labelled as `odd` or `even` before it can travel onward, and the grid operators need a function that does the judging automatically.',
        'The secret trick behind parity checks has been used since the earliest computers: the remainder operator, which reveals the leftover of a division and instantly tells you whether a number splits evenly in two.',
      ],
      objective:
        'Write a function `{fn}` that takes a whole number `n` and returns the string `"odd"` when `n` is odd, or `"even"` when `n` is even.',
      concept: [
        'The `%` operator (called modulo) gives you the remainder of a division. For example, `7 % 2` is `1` because 7 divided by 2 leaves a remainder of 1, while `4 % 2` is `0` because 4 divides evenly.',
        'A number is even exactly when `n % 2` equals `0`. So your function can compare that remainder against zero and return the matching label. The tricky part is making sure the function returns the correct string for negative numbers too: in most languages, `-3 % 2` is `-1`, not `1`.',
      ],
      steps: [
        'Test whether `n % 2` equals `0`.',
        'If it does, `n` is even, so return the string `"even"`.',
        'Otherwise, return the string `"odd"`.',
        'In Python, note that comparing with `==` (not `===`) and the modulo operator is `%`.',
        'Run the visible tests, then **Check & Solve**.',
      ],
      edges: [
        'Zero is even: `{fn}(0)` must return `"even"`.',
        'Negative odd numbers like `-3` must still return `"odd"`.',
        'The returned strings must be lowercase, exactly `"odd"` and `"even"`.',
      ],
      example:
        '`{fn}(5)` returns `"odd"`. `{fn}(4)` returns `"even"`. `{fn}(0)` returns `"even"`.',
    },
    hints: [
      'The `%` operator gives the remainder of a division.',
      '`n % 2 === 0` (JS) or `n % 2 == 0` (Python) is true for even numbers.',
      'Return `"even"` when the remainder is 0, else return `"odd"`.',
    ],
  },
  {
    slug: 'coin-counter',
    title: 'Coin Counter',
    theme: 'The Counting Vault',
    format: 'console',
    xp: 45,
    reward: { title: 'Coin Pouch', icon: 'coins' },
    js: {
      starter: `const count = ___INPUT___;
// your code here
`,
      solution: `const count = ___INPUT___;\nfor (let i = 1; i <= count; i++) {\n  console.log(i);\n}`,
      visible: [{ name: 'Three coins', input: 3, expected: ['1', '2', '3'] }],
      hidden: [
        { name: 'Single coin', input: 1, expected: ['1'] },
        { name: 'Five coins', input: 5, expected: ['1', '2', '3', '4', '5'] },
      ],
    },
    py: {
      starter: `count = ___INPUT___
# your code here
`,
      solution: `count = ___INPUT___\nfor i in range(1, count + 1):\n    print(i)`,
      visible: [{ name: 'Three coins', input: 3, expected: ['1', '2', '3'] }],
      hidden: [
        { name: 'Single coin', input: 1, expected: ['1'] },
        { name: 'Five coins', input: 5, expected: ['1', '2', '3', '4', '5'] },
      ],
    },
    content: {
      intro: [
        'The Counting Vault is a vast hall where every coin falls through a series of numbered chutes. To audit the haul, you must print the number of every chute, from 1 up to the total the vault tells you.',
        'Writing the same line over and over is what beginners do. Writing a loop, code that repeats a fixed number of times, is what operators do. Today you move on to loops.',
      ],
      objective:
        'Print every whole number from `1` to `count`, one number per line. The variable `count` is already defined for you. Do not change the first line.',
      concept: [
        'A loop repeats a block of code. A counting loop typically uses a variable (call it `i`) that starts at a value, runs while a condition is true, and increases by one each time through.',
        'In JavaScript, `for (let i = 1; i <= count; i++)` starts `i` at 1, keeps going while `i` is less than or equal to `count`, and adds 1 after every pass. In Python, `for i in range(1, count + 1)` does the same; note that `range` stops before its second argument, so you add 1 to include `count`.',
        'Inside the loop, you print the current value of `i`, so each repetition shows the next number.',
      ],
      steps: [
        'Look at the starter code: `count` is already assigned for you.',
        'Create a loop that runs from 1 up to and including `count`.',
        'Inside the loop, print the current loop variable.',
        'In JavaScript use `for (let i = 1; i <= count; i++)`; in Python use `for i in range(1, count + 1)`.',
        'Run the code and press **Check & Solve**.',
      ],
      edges: [
        'The loop must include the final number: `count = 3` prints `1`, `2`, `3`, not stop at 2.',
        'When `count` is `1`, exactly one line must print.',
        'Each number goes on its own line.',
      ],
      example:
        'With `count` set to `3`, the output is exactly `1`, then `2`, then `3`, one per line.',
    },
    hints: [
      'A `for` loop repeats code a set number of times.',
      '`for (let i = 1; i <= count; i++)` counts up from 1 in JavaScript.',
      'Inside the loop, print the current number: `console.log(i)` (JS) or `print(i)` (Python).',
    ],
  },
  {
    slug: 'sum-stars',
    title: 'Sum the Stars',
    theme: 'Star Field',
    format: 'function',
    xp: 50,
    reward: { title: 'Star Chart', icon: 'galaxy' },
    jsFn: 'sumTo',
    pyFn: 'sum_to',
    js: {
      starter: `function sumTo(n) {
  // your code here
}
`,
      solution: `function sumTo(n) {\n  let total = 0;\n  for (let i = 1; i <= n; i++) {\n    total += i;\n  }\n  return total;\n}`,
      visible: [
        { name: 'sumTo(5)', input: [5], expected: 15 },
        { name: 'sumTo(3)', input: [3], expected: 6 },
      ],
      hidden: [
        { name: 'sumTo(1)', input: [1], expected: 1 },
        { name: 'sumTo(10)', input: [10], expected: 55 },
        { name: 'sumTo(0)', input: [0], expected: 0 },
      ],
    },
    py: {
      starter: `def sum_to(n):
    # your code here
`,
      solution: `def sum_to(n):\n    total = 0\n    for i in range(1, n + 1):\n        total += i\n    return total`,
      visible: [
        { name: 'sum_to(5)', input: [5], expected: 15 },
        { name: 'sum_to(3)', input: [3], expected: 6 },
      ],
      hidden: [
        { name: 'sum_to(1)', input: [1], expected: 1 },
        { name: 'sum_to(10)', input: [10], expected: 55 },
        { name: 'sum_to(0)', input: [0], expected: 0 },
      ],
    },
    content: {
      intro: [
        'A telescope on the Star Field grid has catalogued a chain of stars that must be counted one after another. The observatory wants the total of every star from the first one up to the star numbered `n`, and with the field stretching into the thousands, doing it by hand is out of the question.',
        'This challenge fuses two skills you now know into one tool: a loop that counts, and an accumulator that adds. Together they let you compute sums that would take a human all day.',
      ],
      objective:
        'Write a function `{fn}` that returns the sum of all whole numbers from `1` to `n`. For example, `{fn}(5)` should return `1 + 2 + 3 + 4 + 5`, which is `15`.',
      concept: [
        'The key idea is an accumulator: a variable that starts at a neutral value (for addition, that is `0`) and then grows with every pass of the loop.',
        'On each pass you add the current number to the accumulator. The `+=` operator is shorthand for "add and store": in JavaScript `total += i` means `total = total + i`, and in Python the same `+=` operator does the identical thing.',
        'After the loop finishes, you `return` the accumulator. If `n` is `0`, the loop never runs and the accumulator stays `0`, which is exactly correct.',
      ],
      steps: [
        'Create a variable called `total` and set it to `0`.',
        'Write a loop that counts from `1` up to and including `n`.',
        'Inside the loop, add the current number to `total` using `+=`.',
        'After the loop, return `total`.',
        'Run the visible tests, then **Check & Solve**.',
      ],
      edges: [
        '`{fn}(0)` must return `0`; the loop body should not run at all.',
        '`{fn}(1)` must return `1`.',
        'Large inputs like `10` must produce the right total (`55`); the loop must run all the way to `n`.',
      ],
      example:
        '`{fn}(5)` returns `15`. `{fn}(10)` returns `55`. `{fn}(0)` returns `0`.',
    },
    hints: [
      'Keep a running total with a variable, starting at 0.',
      'Use a loop from 1 up to `n`, adding each number to the total.',
      'Return the total after the loop finishes.',
    ],
  },
  {
    slug: 'word-builder',
    title: 'Word Builder',
    theme: 'The Message Forge',
    format: 'function',
    xp: 50,
    reward: { title: 'Forge Stamp', icon: 'forge' },
    jsFn: 'greet',
    pyFn: 'greet',
    js: {
      starter: `function greet(name) {
  // your code here
}
`,
      solution: `function greet(name) {\n  return "Hello, " + name + "!";\n}`,
      visible: [
        { name: 'greet("Ada")', input: ['Ada'], expected: 'Hello, Ada!' },
        { name: 'greet("Echo")', input: ['Echo'], expected: 'Hello, Echo!' },
      ],
      hidden: [
        { name: 'Short name', input: ['X'], expected: 'Hello, X!' },
        { name: 'Full name', input: ['Ada Lovelace'], expected: 'Hello, Ada Lovelace!' },
      ],
    },
    py: {
      starter: `def greet(name):
    # your code here
`,
      solution: `def greet(name):\n    return "Hello, " + name + "!"`,
      visible: [
        { name: 'greet("Ada")', input: ['Ada'], expected: 'Hello, Ada!' },
        { name: 'greet("Echo")', input: ['Echo'], expected: 'Hello, Echo!' },
      ],
      hidden: [
        { name: 'Short name', input: ['X'], expected: 'Hello, X!' },
        { name: 'Full name', input: ['Ada Lovelace'], expected: 'Hello, Ada Lovelace!' },
      ],
    },
    content: {
      intro: [
        'The Message Forge stamps personalized greetings onto every courier packet leaving the grid. But the forge\'s machinery only knows one greeting at a time, and the clerks are tired of retyping the whole sentence for every single name.',
        'You can fix this once and for all with string concatenation: gluing pieces of text together to build a new sentence on demand.',
      ],
      objective:
        'Write a function `{fn}` that takes a `name` and returns the greeting `"Hello, "` followed by the name and an exclamation mark. For example, `{fn}("Ada")` should return `"Hello, Ada!"`.',
      concept: [
        'Strings are sequences of characters, and the `+` operator joins them together; this is called concatenation. When you write `"Hello, " + name`, the machine builds a brand-new string from the literal text and the value stored in `name`.',
        'Notice the space: the literal must be `"Hello, "` with the space after the comma, otherwise your greeting becomes `Hello,Ada!`.',
        'Your function should do nothing more than build this string and hand it back with `return`. No printing, no extra punctuation.',
      ],
      steps: [
        'Start with the literal string `"Hello, "`, comma and space included.',
        'Join it to the `name` parameter using `+`.',
        'Join the result to the literal `"!"` using `+`.',
        'Return the completed string with `return`.',
        'Run the visible tests, then **Check & Solve**.',
      ],
      edges: [
        'Names with spaces work too: `{fn}("Ada Lovelace")` returns `"Hello, Ada Lovelace!"`.',
        'A single-character name still works: `{fn}("X")` returns `"Hello, X!"`.',
        'The space after the comma is required. Do not drop it.',
      ],
      example:
        '`{fn}("Ada")` returns `"Hello, Ada!"`. `{fn}("Echo")` returns `"Hello, Echo!"`.',
    },
    hints: [
      'The `+` operator joins strings together.',
      'Start with the literal `"Hello, "` and add `name`.',
      'Finish with `+ "!"` to add the exclamation mark.',
    ],
  },
  {
    slug: 'glitch-farm',
    title: 'Glitch Farm',
    theme: 'Glitch Farm',
    format: 'visual',
    xp: 55,
    reward: { title: 'Farm Pass', icon: 'grain' },
    js: {
      starter: `// Move the bot, then jump over the glitch.
// scene.move(4)  scene.jump()
`,
      solution: `scene.move(4);\nscene.jump();`,
      visible: [
        {
          name: 'Clear the lane',
          expected: [
            { type: 'move', arg: 4 },
            { type: 'jump' },
          ],
        },
      ],
      hidden: [{ name: 'No spinning', forbidden: ['spin'] }],
    },
    py: {
      starter: `# Move the bot, then jump over the glitch.
# scene.move(4)   scene.jump()
`,
      solution: `scene.move(4)\nscene.jump()`,
      visible: [
        {
          name: 'Clear the lane',
          expected: [
            { type: 'move', arg: 4 },
            { type: 'jump' },
          ],
        },
      ],
      hidden: [{ name: 'No spinning', forbidden: ['spin'] }],
    },
    content: {
      intro: [
        'The harvest bots on the Glitch Farm have been stopped in their tracks. A shimmering glitch, a corrupted patch of terrain, has materialized directly in the lane, and every bot behind the first one is stacking up like bumper cars.',
        'The lane is exactly four bot-lengths long, and the glitch sits right at the end. Clear it by walking the bot forward and then vaulting over the corrupted patch.',
      ],
      objective:
        'Control the `scene` object to move your bot **4 steps** forward with `scene.move(4)` and then clear the obstacle with `scene.jump()`.',
      concept: [
        'The `scene` object is your remote control for the virtual world. Each method call records an action, and the scene preview plays the actions back so you can watch your bot move.',
        '`scene.move(steps)` walks the bot forward by the given number of steps. `scene.jump()` makes the bot leap over whatever is in front of it. Order is critical: you must travel the lane first, then jump the glitch.',
        'In JavaScript use `scene.move(4)` and `scene.jump()`; in Python the method names are identical (`scene.move(4)` and `scene.jump()`), just without semicolons.',
      ],
      steps: [
        'Move the bot forward 4 steps using `scene.move(4)`.',
        'Then clear the glitch using `scene.jump()`.',
        'In JavaScript, end each call with a semicolon.',
        'Press **Run** to watch the bot clear the lane in the scene preview.',
        'Press **Check & Solve** when the sequence matches.',
      ],
      edges: [
        'The move must come before the jump; jumping first would land you inside the glitch.',
        'The move argument must be exactly `4`.',
        'Do not call `scene.spin()`; the hidden test forbids spinning.',
      ],
      example:
        'The expected sequence is: move 4 steps, then jump. The scene preview should show the bot reaching the glitch and leaping over it.',
    },
    hints: [
      '`scene.move(steps)` moves the bot that many steps.',
      'Call `scene.move(4)` first.',
      'Then call `scene.jump()` to leap over the glitch.',
    ],
  },
  {
    slug: 'count-vowels',
    title: 'Count the Vowels',
    theme: 'The Echo Choir',
    format: 'function',
    xp: 60,
    reward: { title: 'Choir Crystal', icon: 'music' },
    jsFn: 'countVowels',
    pyFn: 'count_vowels',
    js: {
      starter: `function countVowels(text) {
  // your code here
}
`,
      solution: `function countVowels(text) {\n  let count = 0;\n  const vowels = "aeiou";\n  for (let i = 0; i < text.length; i++) {\n    if (vowels.includes(text[i])) count++;\n  }\n  return count;\n}`,
      visible: [
        { name: 'countVowels("echo")', input: ['echo'], expected: 2 },
        { name: 'countVowels("sky")', input: ['sky'], expected: 0 },
      ],
      hidden: [
        { name: 'All vowels', input: ['aeiou'], expected: 5 },
        { name: 'Empty string', input: [''], expected: 0 },
        { name: 'HackEcho', input: ['hackecho'], expected: 3 },
      ],
    },
    py: {
      starter: `def count_vowels(text):
    # your code here
`,
      solution: `def count_vowels(text):\n    count = 0\n    for ch in text:\n        if ch in "aeiou":\n            count += 1\n    return count`,
      visible: [
        { name: 'count_vowels("echo")', input: ['echo'], expected: 2 },
        { name: 'count_vowels("sky")', input: ['sky'], expected: 0 },
      ],
      hidden: [
        { name: 'All vowels', input: ['aeiou'], expected: 5 },
        { name: 'Empty string', input: [''], expected: 0 },
        { name: 'HackEcho', input: ['hackecho'], expected: 3 },
      ],
    },
    content: {
      intro: [
        'The Echo Choir records every voice on the grid, but the sound engineer has a peculiar obsession: she needs to know exactly how many vowels are in each name before she assigns a harmony part.',
        'Counting characters one by one inside a string is one of the most common tasks in programming. It introduces two ideas at once: walking through a string, and checking membership.',
      ],
      objective:
        'Write a function `{fn}` that counts how many lowercase vowels (`a`, `e`, `i`, `o`, `u`) appear in a string. For example, `{fn}("echo")` should return `2`.',
      concept: [
        'A string is a sequence of characters you can visit one at a time. In JavaScript you index with `text[i]` inside a `for` loop that runs `text.length` times. In Python a `for ch in text` loop hands you each character directly.',
        'To test whether a character is a vowel, compare it against the set of vowels. JavaScript\'s `"aeiou".includes(ch)` returns true when `ch` is one of the five letters; Python\'s `ch in "aeiou"` does the same.',
        'You keep a counter that starts at `0` and increments (`count++` in JS, `count += 1` in Python) every time you find a vowel. Return the counter when the loop ends.',
      ],
      steps: [
        'Create a variable `count` and set it to `0`.',
        'Loop through every character in `text`.',
        'If the character is one of `a`, `e`, `i`, `o`, or `u`, increase the counter.',
        'After the loop, return the counter.',
        'Run the visible tests, then **Check & Solve**.',
      ],
      edges: [
        'The empty string has no vowels: `{fn}("")` returns `0`.',
        'A string with only consonants returns `0`: `{fn}("sky")` returns `0`.',
        'All five vowels together return `5`: `{fn}("aeiou")` returns `5`.',
      ],
      example:
        '`{fn}("echo")` returns `2` (the `e` and the `o`). `{fn}("hackecho")` returns `3` (an `a`, an `e`, and an `o`).',
    },
    hints: [
      'Loop through each character with `text[i]` (JS) or `for ch in text` (Python).',
      'Check if a character is in the string `"aeiou"` using `.includes()` (JS) or `in` (Python).',
      'Count up a variable each time the check is true, then return it.',
    ],
  },
  {
    slug: 'final-lock',
    title: 'The Final Lock',
    theme: 'FizzBuzz Vault',
    format: 'console',
    xp: 65,
    reward: { title: 'Vaultbreaker', icon: 'unlock', badge: 'js_graduate' },
    js: {
      starter: `const count = ___INPUT___;
// your code here
`,
      solution: `const count = ___INPUT___;\nfor (let i = 1; i <= count; i++) {\n  if (i % 15 === 0) {\n    console.log("FizzBuzz");\n  } else if (i % 3 === 0) {\n    console.log("Fizz");\n  } else if (i % 5 === 0) {\n    console.log("Buzz");\n  } else {\n    console.log(i);\n  }\n}`,
      visible: [
        {
          name: 'Up to fifteen',
          input: 15,
          expected: ['1', '2', 'Fizz', '4', 'Buzz', 'Fizz', '7', '8', 'Fizz', 'Buzz', '11', 'Fizz', '13', '14', 'FizzBuzz'],
        },
      ],
      hidden: [
        { name: 'Up to five', input: 5, expected: ['1', '2', 'Fizz', '4', 'Buzz'] },
        { name: 'Up to three', input: 3, expected: ['1', '2', 'Fizz'] },
      ],
    },
    py: {
      starter: `count = ___INPUT___
# your code here
`,
      solution: `count = ___INPUT___\nfor i in range(1, count + 1):\n    if i % 15 == 0:\n        print("FizzBuzz")\n    elif i % 3 == 0:\n        print("Fizz")\n    elif i % 5 == 0:\n        print("Buzz")\n    else:\n        print(i)`,
      visible: [
        {
          name: 'Up to fifteen',
          input: 15,
          expected: ['1', '2', 'Fizz', '4', 'Buzz', 'Fizz', '7', '8', 'Fizz', 'Buzz', '11', 'Fizz', '13', '14', 'FizzBuzz'],
        },
      ],
      hidden: [
        { name: 'Up to five', input: 5, expected: ['1', '2', 'Fizz', '4', 'Buzz'] },
        { name: 'Up to three', input: 3, expected: ['1', '2', 'Fizz'] },
      ],
    },
    content: {
      intro: [
        'Every challenge has a rite of passage, and for programmers it is this: FizzBuzz. The final lock of the vault refuses to open until you recite its ancient sequence perfectly: numbers, but with a twist that has baffled beginners for generations.',
        'This is the level where everything you have learned clicks together: loops for repetition, conditions for choice, and the modulo operator for divisibility. It is the classic test because it is small enough to write in minutes yet merciless about details.',
      ],
      objective:
        'Print every number from `1` to `count` following these rules: multiples of **3** print `Fizz`, multiples of **5** print `Buzz`, and multiples of **both** print `FizzBuzz`. Everything else prints as the number itself. The variable `count` is already defined for you.',
      concept: [
        'A number is a multiple of 3 when `i % 3` equals `0`. The same idea finds multiples of 5. And a number is a multiple of both 3 and 5 exactly when it is a multiple of 15, the first shared multiple.',
        'The order of your checks matters enormously. If you check "multiple of 3" before "multiple of both", then 15 would print `Fizz` instead of `FizzBuzz`. You must check the "both" case first, using `i % 15 === 0` (or `==` in Python), then fall through to the single cases.',
        'In JavaScript the chain is `if ... else if ... else`; in Python it is `if ... elif ... else`. Both stop at the first branch whose condition is true.',
      ],
      steps: [
        'Write a loop that counts from `1` up to and including `count`.',
        'First check whether the number is a multiple of `15`. If it is, print `FizzBuzz`.',
        'Next, check whether it is a multiple of `3`. If it is, print `Fizz`.',
        'Next, check whether it is a multiple of `5`. If it is, print `Buzz`.',
        'Otherwise, print the number itself.',
        'Run the code with the visible test (up to 15) and press **Check & Solve**.',
      ],
      edges: [
        'The number 15 must print `FizzBuzz`, never just `Fizz` or `Buzz`. Check the both-case first.',
        'Multiples of 3 like 3, 6, and 9 print `Fizz`; multiples of 5 like 5 and 10 print `Buzz`.',
        'Every non-multiple prints as its plain number.',
      ],
      example:
        'Counting to 15 produces: `1`, `2`, `Fizz`, `4`, `Buzz`, `Fizz`, `7`, `8`, `Fizz`, `Buzz`, `11`, `Fizz`, `13`, `14`, `FizzBuzz`.',
    },
    hints: [
      'Check the "both" case first with `i % 15 === 0` (JS) or `i % 15 == 0` (Python).',
      'Then check `i % 3 === 0` for Fizz.',
      'Then check `i % 5 === 0` for Buzz; otherwise print the number itself.',
    ],
  },
  {
    slug: 'multiply',
    title: 'Multiply the Might',
    theme: 'The Multiplier Array',
    format: 'function',
    xp: 40,
    reward: { title: 'Double Tap', icon: 'times' },
    jsFn: 'multiply',
    pyFn: 'multiply',
    js: {
      starter: `function multiply(a, b) {
  // your code here
}
`,
      solution: `function multiply(a, b) {\n  return a * b;\n}`,
      visible: [
        { name: 'multiply(6, 7)', input: [6, 7], expected: 42 },
        { name: 'multiply(3, 0)', input: [3, 0], expected: 0 },
      ],
      hidden: [
        { name: 'multiply(-4, 5)', input: [-4, 5], expected: -20 },
        { name: 'multiply(0, 0)', input: [0, 0], expected: 0 },
        { name: 'multiply(2, 2.5)', input: [2, 2.5], expected: 5 },
      ],
    },
    py: {
      starter: `def multiply(a, b):
    # your code here
`,
      solution: `def multiply(a, b):\n    return a * b`,
      visible: [
        { name: 'multiply(6, 7)', input: [6, 7], expected: 42 },
        { name: 'multiply(3, 0)', input: [3, 0], expected: 0 },
      ],
      hidden: [
        { name: 'multiply(-4, 5)', input: [-4, 5], expected: -20 },
        { name: 'multiply(0, 0)', input: [0, 0], expected: 0 },
        { name: 'multiply(2, 2.5)', input: [2, 2.5], expected: 5 },
      ],
    },
    content: {
      intro: [
        'The Multiplier Array is a rack of glowing rods that amplify every signal passing through it. The technicians need a function that multiplies any two values instantly, so the amplification is always correct no matter what they feed it.',
        'Multiplication is the sibling of addition: the same structure, a different operator. If you mastered the Summoner\'s Duo, this challenge should feel like a warm-up.',
      ],
      objective:
        'Write a function `{fn}` that takes two numbers, `a` and `b`, and returns their product. For example, `{fn}(6, 7)` should return `42`.',
      concept: [
        'The `*` operator multiplies two numbers. Place it between the parameters inside your function and hand the result back with `return`.',
        'Multiplication works with every kind of number: whole numbers, negatives, zero, and even decimals. `{fn}(2, 2.5)` should produce `5`.',
      ],
      steps: [
        'Inside the function `{fn}`, write `a * b`.',
        'Hand the result back with `return`.',
        'In Python, remember to indent the body by 4 spaces.',
        'Run the visible tests, then **Check & Solve**.',
      ],
      edges: [
        'Multiplying by zero always returns `0`: `{fn}(3, 0)` returns `0`.',
        'Negative numbers multiply normally: `{fn}(-4, 5)` returns `-20`.',
        'Decimal inputs must work: `{fn}(2, 2.5)` returns `5`.',
      ],
      example:
        '`{fn}(6, 7)` returns `42`. `{fn}(0, 0)` returns `0`.',
    },
    hints: [
      'The `*` operator multiplies two numbers.',
      'Write `return a * b;` inside the function (JS) or `return a * b` (Python).',
      'Return the product. Do not print it.',
    ],
  },
  {
    slug: 'repeat-echo',
    title: 'Echo Repeater',
    theme: 'The Echo Chamber',
    format: 'function',
    xp: 45,
    reward: { title: 'Echo Repeater', icon: 'repeat' },
    jsFn: 'repeat',
    pyFn: 'repeat',
    js: {
      starter: `function repeat(word, times) {
  // your code here
}
`,
      solution: `function repeat(word, times) {\n  return word.repeat(times);\n}`,
      visible: [
        { name: 'repeat("Echo", 3)', input: ['Echo', 3], expected: 'EchoEchoEcho' },
        { name: 'repeat("hi", 1)', input: ['hi', 1], expected: 'hi' },
      ],
      hidden: [
        { name: 'repeat("", 5)', input: ['', 5], expected: '' },
        { name: 'repeat("ab", 0)', input: ['ab', 0], expected: '' },
        { name: 'repeat("x", 4)', input: ['x', 4], expected: 'xxxx' },
      ],
    },
    py: {
      starter: `def repeat(word, times):
    # your code here
`,
      solution: `def repeat(word, times):\n    return word * times`,
      visible: [
        { name: 'repeat("Echo", 3)', input: ['Echo', 3], expected: 'EchoEchoEcho' },
        { name: 'repeat("hi", 1)', input: ['hi', 1], expected: 'hi' },
      ],
      hidden: [
        { name: 'repeat("", 5)', input: ['', 5], expected: '' },
        { name: 'repeat("ab", 0)', input: ['ab', 0], expected: '' },
        { name: 'repeat("x", 4)', input: ['x', 4], expected: 'xxxx' },
      ],
    },
    content: {
      intro: [
        'The Echo Chamber bounces every call around the grid a set number of times before it reaches its destination. The routing console needs a function that repeats any word exactly as many times as the operators tell it.',
        'Repeating strings is one of those small utilities that appears everywhere: in banners, in padding, in testing. Different languages have neat built-in tricks for it.',
      ],
      objective:
        'Write a function `{fn}` that takes a `word` and a `times` count, and returns the word repeated that many times, with no separators. For example, `{fn}("Echo", 3)` should return `"EchoEchoEcho"`.',
      concept: [
        'JavaScript has a built-in method `word.repeat(times)` that produces exactly this. Python uses the `*` operator on strings: `word * times` repeats the string that many times.',
        'The hidden tests are eager to catch edge cases, so think about what happens when the count is `0`: the result should be an empty string, not an error.',
      ],
      steps: [
        'In JavaScript, return `word.repeat(times)`.',
        'In Python, return `word * times`.',
        'Do not add spaces, commas, or any separator between repeats.',
        'Run the visible tests, then **Check & Solve**.',
      ],
      edges: [
        'Repeating `""` five times is still an empty string.',
        'Repeating anything zero times is an empty string.',
        'There are no separators. `"x"` four times is `"xxxx"`, not `"x x x x"`.',
      ],
      example:
        '`{fn}("Echo", 3)` returns `"EchoEchoEcho"`. `{fn}("x", 4)` returns `"xxxx"`.',
    },
    hints: [
      'Use the built-in `word.repeat(times)` in JavaScript.',
      'In Python, the `*` operator repeats strings: `word * times`.',
      'Zero repeats must return an empty string.',
    ],
  },
  {
    slug: 'max-of-two',
    title: 'Max of Two',
    theme: 'The Weigh Station',
    format: 'function',
    xp: 45,
    reward: { title: 'Balance Stone', icon: 'scale' },
    jsFn: 'maxOfTwo',
    pyFn: 'max_of_two',
    js: {
      starter: `function maxOfTwo(a, b) {
  // your code here
}
`,
      solution: `function maxOfTwo(a, b) {\n  return a > b ? a : b;\n}`,
      visible: [
        { name: 'maxOfTwo(3, 7)', input: [3, 7], expected: 7 },
        { name: 'maxOfTwo(9, 9)', input: [9, 9], expected: 9 },
      ],
      hidden: [
        { name: 'maxOfTwo(-2, -5)', input: [-2, -5], expected: -2 },
        { name: 'maxOfTwo(0, -1)', input: [0, -1], expected: 0 },
        { name: 'maxOfTwo(100, 10)', input: [100, 10], expected: 100 },
      ],
    },
    py: {
      starter: `def max_of_two(a, b):
    # your code here
`,
      solution: `def max_of_two(a, b):\n    return a if a > b else b`,
      visible: [
        { name: 'max_of_two(3, 7)', input: [3, 7], expected: 7 },
        { name: 'max_of_two(9, 9)', input: [9, 9], expected: 9 },
      ],
      hidden: [
        { name: 'max_of_two(-2, -5)', input: [-2, -5], expected: -2 },
        { name: 'max_of_two(0, -1)', input: [0, -1], expected: 0 },
        { name: 'max_of_two(100, 10)', input: [100, 10], expected: 100 },
      ],
    },
    content: {
      intro: [
        'Every parcel on the grid must be weighed, and the Weigh Station only forwards the heavier of any two crates that arrive together. The scale operator wants a function that picks the larger number so the station can run hands-free.',
        'Choosing between two values is the foundation of comparison logic, and the basis for finding maxima in lists later, when you search entire collections.',
      ],
      objective:
        'Write a function `{fn}` that takes two numbers, `a` and `b`, and returns the larger one. If they are equal, return either one. For example, `{fn}(3, 7)` should return `7`.',
      concept: [
        'The `>` operator compares two values. If `a > b`, then `a` is the larger; otherwise `b` is (either is fine when they are equal).',
        'JavaScript offers a compact conditional expression: `a > b ? a : b`, which means "if a is bigger, use a; otherwise use b". Python has an equally compact form: `a if a > b else b`. Either approach is a clean, single-line solution.',
      ],
      steps: [
        'Compare `a` and `b` with the `>` operator.',
        'Return `a` when the comparison is true, otherwise return `b`.',
        'You may use the ternary/conditional form for a one-liner.',
        'Run the visible tests, then **Check & Solve**.',
      ],
      edges: [
        'Negative numbers compare normally: `{fn}(-2, -5)` returns `-2`.',
        'When equal, the result is the same value either way: `{fn}(9, 9)` returns `9`.',
        'Zero and a negative number: `{fn}(0, -1)` returns `0`.',
      ],
      example:
        '`{fn}(3, 7)` returns `7`. `{fn}(100, 10)` returns `100`.',
    },
    hints: [
      'Compare with `a > b` using the greater-than operator.',
      'JavaScript one-liner: `return a > b ? a : b;`.',
      'Python one-liner: `return a if a > b else b`.',
    ],
  },
  {
    slug: 'echo-loop',
    title: 'The Echo Loop',
    theme: 'The Loudspeaker',
    format: 'console',
    xp: 50,
    reward: { title: 'Megaphone', icon: 'horn' },
    js: {
      starter: `const count = ___INPUT___;
// your code here
`,
      solution: `const count = ___INPUT___;\nfor (let i = 0; i < count; i++) {\n  console.log("Echo!");\n}`,
      visible: [{ name: 'Three echoes', input: 3, expected: ['Echo!', 'Echo!', 'Echo!'] }],
      hidden: [
        { name: 'Single echo', input: 1, expected: ['Echo!'] },
        { name: 'Silence', input: 0, expected: [] },
      ],
    },
    py: {
      starter: `count = ___INPUT___
# your code here
`,
      solution: `count = ___INPUT___\nfor i in range(count):\n    print("Echo!")`,
      visible: [{ name: 'Three echoes', input: 3, expected: ['Echo!', 'Echo!', 'Echo!'] }],
      hidden: [
        { name: 'Single echo', input: 1, expected: ['Echo!'] },
        { name: 'Silence', input: 0, expected: [] },
      ],
    },
    content: {
      intro: [
        'A faulty loudspeaker on the Loudspeaker level is repeating every announcement one too many times, or one too few. Nobody can agree on the count, so you are writing a loop that prints a fixed number of announcements, exactly as commanded.',
        'This level is all about controlling exactly how many times a loop runs. The same pattern powers messages, retries, and batch jobs everywhere.',
      ],
      objective:
        'Print the message `Echo!` exactly `count` times, once per line. The variable `count` is already defined for you. Do not change the first line.',
      concept: [
        'A counting loop that should run exactly `count` times has two classic shapes. Start at `0` and continue while less than `count`: `for (let i = 0; i < count; i++)` in JavaScript, or `for i in range(count)` in Python.',
        'Notice that `range(count)` produces `0, 1, ..., count-1`, exactly `count` values. This loop shape runs the body precisely `count` times, which is what you want when the count itself does not matter, only the number of repetitions.',
      ],
      steps: [
        'Look at the starter code: `count` is already assigned.',
        'Write a loop that runs exactly `count` times.',
        'Inside the loop, print `Echo!`.',
        'When `count` is `0`, the loop must print nothing at all.',
        'Run the visible tests, then **Check & Solve**.',
      ],
      edges: [
        'When `count` is `0`, the output must be completely empty, with no lines at all.',
        'When `count` is `1`, exactly one `Echo!` prints.',
        'Every line is identical: `Echo!`, with a capital E.',
      ],
      example:
        'With `count` set to `3`, the output is `Echo!` repeated on three lines. With `count` set to `0`, there is no output.',
    },
    hints: [
      'Use a loop that runs from 0 up to (but not including) `count`.',
      'JavaScript: `for (let i = 0; i < count; i++)`.',
      'Python: `for i in range(count)`. Print `Echo!` inside the loop.',
    ],
  },
  {
    slug: 'countdown',
    title: 'Countdown Engine',
    theme: 'The Launch Pad',
    format: 'console',
    xp: 50,
    reward: { title: 'Launch Key', icon: 'rocket' },
    js: {
      starter: `const n = ___INPUT___;
// your code here
`,
      solution: `const n = ___INPUT___;\nfor (let i = n; i >= 1; i--) {\n  console.log(i);\n}`,
      visible: [{ name: 'Countdown from three', input: 3, expected: ['3', '2', '1'] }],
      hidden: [
        { name: 'Countdown from one', input: 1, expected: ['1'] },
        { name: 'No countdown', input: 0, expected: [] },
      ],
    },
    py: {
      starter: `n = ___INPUT___
# your code here
`,
      solution: `n = ___INPUT___\nfor i in range(n, 0, -1):\n    print(i)`,
      visible: [{ name: 'Countdown from three', input: 3, expected: ['3', '2', '1'] }],
      hidden: [
        { name: 'Countdown from one', input: 1, expected: ['1'] },
        { name: 'No countdown', input: 0, expected: [] },
      ],
    },
    content: {
      intro: [
        'The rocket on the Launch Pad is wired to a countdown engine that ticks off the seconds before ignition. A botched countdown, skipping a number or counting the wrong direction, would abort the entire launch.',
        'Loops do not only count upward. Reversing the direction of a loop is a tiny change in syntax but a big idea: you can move through a range in any order you like.',
      ],
      objective:
        'Print every whole number from `n` down to `1`, one per line. The variable `n` is already defined for you. Do not change the first line.',
      concept: [
        'A reverse loop starts at `n` and works its way down to `1`. In JavaScript, `for (let i = n; i >= 1; i--)` starts at `n`, continues while `i` is at least 1, and subtracts 1 after each pass.',
        'In Python, `range(n, 0, -1)` is a reversed range: it starts at `n`, stops just before `0`, and steps by `-1` each time. That yields `n, n-1, ..., 1`.',
      ],
      steps: [
        'Look at the starter code: `n` is already assigned.',
        'Write a loop that starts at `n` and counts downward, stopping after printing `1`.',
        'Inside the loop, print the current value.',
        'When `n` is `0`, print nothing.',
        'Run the visible tests, then **Check & Solve**.',
      ],
      edges: [
        'The countdown must reach exactly `1`. Do not stop early or include `0`.',
        'When `n` is `1`, exactly one line prints.',
        'When `n` is `0`, no lines print.',
      ],
      example:
        'With `n` set to `3`, the output is `3`, `2`, `1`, each on its own line.',
    },
    hints: [
      'Start the loop at `n` and decrement each pass.',
      'JavaScript: `for (let i = n; i >= 1; i--)`.',
      'Python: `for i in range(n, 0, -1)`.',
    ],
  },
];

const LEVELS_PART_2: LevelSpec[] = [
  {
    slug: 'sum-array',
    title: 'Sum of the Array',
    theme: 'The Tally Hall',
    format: 'function',
    xp: 55,
    reward: { title: 'Tally Stick', icon: 'coins' },
    jsFn: 'sumArray',
    pyFn: 'sum_array',
    js: {
      starter: `function sumArray(arr) {
  // your code here
}
`,
      solution: `function sumArray(arr) {\n  let total = 0;\n  for (let i = 0; i < arr.length; i++) {\n    total += arr[i];\n  }\n  return total;\n}`,
      visible: [
        { name: 'sumArray([1, 2, 3])', input: [[1, 2, 3]], expected: 6 },
        { name: 'sumArray([])', input: [[]], expected: 0 },
      ],
      hidden: [
        { name: 'sumArray([-1, 1])', input: [[-1, 1]], expected: 0 },
        { name: 'sumArray([10])', input: [[10], 10], expected: 10 },
        { name: 'sumArray([1, 2, 3, 4, 5])', input: [[1, 2, 3, 4, 5]], expected: 15 },
      ],
    },
    py: {
      starter: `def sum_array(arr):
    # your code here
`,
      solution: `def sum_array(arr):\n    total = 0\n    for n in arr:\n        total += n\n    return total`,
      visible: [
        { name: 'sum_array([1, 2, 3])', input: [[1, 2, 3]], expected: 6 },
        { name: 'sum_array([])', input: [[]], expected: 0 },
      ],
      hidden: [
        { name: 'sum_array([-1, 1])', input: [[-1, 1]], expected: 0 },
        { name: 'sum_array([10])', input: [[10]], expected: 10 },
        { name: 'sum_array([1, 2, 3, 4, 5])', input: [[1, 2, 3, 4, 5]], expected: 15 },
      ],
    },
    content: {
      intro: [
        'The Tally Hall is where the grid keeps its ledgers: rows of numbers that must be added up at the end of every shift. The clerks are tired of cranking handheld calculators, so the hall needs a function that totals an entire list in one call.',
        'This is the first challenge that asks you to work with a whole collection of values at once. It generalizes the sum loop you wrote for `sumTo` from a range to any list of numbers.',
      ],
      objective:
        'Write a function `{fn}` that takes an array (or list) of numbers and returns the sum of all of them. For example, `{fn}([1, 2, 3])` should return `6`. An empty array should return `0`.',
      concept: [
        'An array is an ordered collection of values. Its length tells you how many values it holds, and you can visit each one by index or by a "for each" style loop.',
        'In JavaScript, `arr.length` gives the size and `arr[i]` gives the value at position `i`. In Python, a plain `for n in arr` loop hands you each value directly, and `len(arr)` gives the size.',
        'The accumulator pattern from Sum the Stars returns: start `total` at `0`, add every element to it, then return the result.',
      ],
      steps: [
        'Create a variable `total` and set it to `0`.',
        'Loop through every number in `arr`.',
        'Add each number to `total`.',
        'After the loop, return `total`.',
        'Run the visible tests, then **Check & Solve**.',
      ],
      edges: [
        'An empty array sums to `0`: `{fn}([])` returns `0`.',
        'Negative numbers work in the total: `{fn}([-1, 1])` returns `0`.',
        'A single-element array sums to that element.',
      ],
      example:
        '`{fn}([1, 2, 3])` returns `6`. `{fn}([1, 2, 3, 4, 5])` returns `15`.',
    },
    hints: [
      'Keep a running total, starting at 0.',
      'Loop through the array and add each element with `+=`.',
      'Return the total after the loop.',
    ],
  },
  {
    slug: 'average',
    title: 'The Average',
    theme: 'The Mean Machine',
    format: 'function',
    xp: 55,
    reward: { title: 'Balanced Dice', icon: 'dice' },
    jsFn: 'average',
    pyFn: 'average',
    js: {
      starter: `function average(arr) {
  // your code here
}
`,
      solution: `function average(arr) {\n  if (arr.length === 0) return 0;\n  let total = 0;\n  for (let i = 0; i < arr.length; i++) total += arr[i];\n  return total / arr.length;\n}`,
      visible: [
        { name: 'average([1, 2, 3])', input: [[1, 2, 3]], expected: 2 },
        { name: 'average([2, 4])', input: [[2, 4]], expected: 3 },
      ],
      hidden: [
        { name: 'average([10, 20, 30, 40])', input: [[10, 20, 30, 40]], expected: 25 },
        { name: 'average([0])', input: [[0]], expected: 0 },
        { name: 'average([1, 2])', input: [[1, 2]], expected: 1.5 },
      ],
    },
    py: {
      starter: `def average(arr):
    # your code here
`,
      solution: `def average(arr):\n    if len(arr) == 0:\n        return 0\n    return sum(arr) / len(arr)`,
      visible: [
        { name: 'average([1, 2, 3])', input: [[1, 2, 3]], expected: 2 },
        { name: 'average([2, 4])', input: [[2, 4]], expected: 3 },
      ],
      hidden: [
        { name: 'average([10, 20, 30, 40])', input: [[10, 20, 30, 40]], expected: 25 },
        { name: 'average([0])', input: [[0]], expected: 0 },
        { name: 'average([1, 2])', input: [[1, 2]], expected: 1.5 },
      ],
    },
    content: {
      intro: [
        'The Mean Machine crunches the performance scores of every bot on the grid and posts a single daily average on the big board. Lately it has been crashing on days with no data, so the operators need you to make it bulletproof.',
        'An average is just a sum divided by a count, but the "no data" case hides a trap that has broken many a program.',
      ],
      objective:
        'Write a function `{fn}` that takes an array of numbers and returns their average (the sum divided by how many there are). An empty array should return `0`. For example, `{fn}([1, 2, 3])` should return `2`.',
      concept: [
        'The average is the total of all values divided by the number of values. In JavaScript, dividing by `arr.length`; in Python, dividing by `len(arr)`.',
        'The trap: dividing by zero is undefined and will crash your program. An empty array has length `0`, so you must check for that case first and return `0` instead of dividing.',
        'Averages are often fractional: `{fn}([1, 2])` is `1.5`. Both languages handle this with normal division.',
      ],
      steps: [
        'Check whether the array is empty. If it is, return `0`.',
        'Add up all the numbers (sum them).',
        'Divide the total by the number of values in the array.',
        'Return the result.',
        'Run the visible tests, then **Check & Solve**.',
      ],
      edges: [
        'An empty array must return `0`, never crash.',
        'A single value averages to itself: `{fn}([0])` returns `0`.',
        'Fractions must work: `{fn}([1, 2])` returns `1.5`.',
      ],
      example:
        '`{fn}([1, 2, 3])` returns `2`. `{fn}([10, 20, 30, 40])` returns `25`. `{fn}([])` returns `0`.',
    },
    hints: [
      'Average = sum of the values / number of values.',
      'Guard against division by zero for an empty array.',
      'Return 0 when the array is empty.',
    ],
  },
  {
    slug: 'find-max',
    title: 'Find the Max',
    theme: 'The Summit',
    format: 'function',
    xp: 55,
    reward: { title: 'Peak Finder', icon: 'mountain' },
    jsFn: 'maxInArray',
    pyFn: 'max_in_array',
    js: {
      starter: `function maxInArray(arr) {
  // your code here
}
`,
      solution: `function maxInArray(arr) {\n  let best = arr[0];\n  for (let i = 1; i < arr.length; i++) {\n    if (arr[i] > best) best = arr[i];\n  }\n  return best;\n}`,
      visible: [
        { name: 'maxInArray([3, 7, 2])', input: [[3, 7, 2]], expected: 7 },
        { name: 'maxInArray([-5, -1, -8])', input: [[-5, -1, -8]], expected: -1 },
      ],
      hidden: [
        { name: 'maxInArray([42])', input: [[42]], expected: 42 },
        { name: 'maxInArray([1, 2, 3, 4])', input: [[1, 2, 3, 4]], expected: 4 },
        { name: 'maxInArray([-1, 0, 1])', input: [[-1, 0, 1]], expected: 1 },
      ],
    },
    py: {
      starter: `def max_in_array(arr):
    # your code here
`,
      solution: `def max_in_array(arr):\n    best = arr[0]\n    for n in arr[1:]:\n        if n > best:\n            best = n\n    return best`,
      visible: [
        { name: 'max_in_array([3, 7, 2])', input: [[3, 7, 2]], expected: 7 },
        { name: 'max_in_array([-5, -1, -8])', input: [[-5, -1, -8]], expected: -1 },
      ],
      hidden: [
        { name: 'max_in_array([42])', input: [[42]], expected: 42 },
        { name: 'max_in_array([1, 2, 3, 4])', input: [[1, 2, 3, 4]], expected: 4 },
        { name: 'max_in_array([-1, 0, 1])', input: [[-1, 0, 1]], expected: 1 },
      ],
    },
    content: {
      intro: [
        'At the Summit, weather stations report the day\'s highest reading from every valley. The grid needs a scout that looks at a whole list of numbers and returns the single largest one, no matter where it hides in the list.',
        'Finding the maximum of a collection is one of the most-used patterns in data processing, and it builds directly on the comparison skills you practised with `maxOfTwo`.',
      ],
      objective:
        'Write a function `{fn}` that takes an array of numbers and returns the largest one. For example, `{fn}([3, 7, 2])` should return `7`.',
      concept: [
        'The classic technique is a "running champion". Start by assuming the first element is the largest. Then walk through the rest of the list, and whenever you find a value bigger than your current champion, promote it.',
        'In JavaScript you iterate with an index, starting at `1` because index `0` already seeded the champion. In Python, `arr[1:]` is the list minus its first element, which you can loop over directly.',
        'At the end, your champion is the maximum.',
      ],
      steps: [
        'Create a variable `best` and set it to the first element of the array.',
        'Loop through the remaining elements.',
        'If an element is greater than `best`, update `best` to that element.',
        'After the loop, return `best`.',
        'Run the visible tests, then **Check & Solve**.',
      ],
      edges: [
        'A single-element array returns that element: `{fn}([42])` returns `42`.',
        'Negative numbers work: `{fn}([-5, -1, -8])` returns `-1`.',
        'Zeros compare normally: `{fn}([-1, 0, 1])` returns `1`.',
      ],
      example:
        '`{fn}([3, 7, 2])` returns `7`. `{fn}([1, 2, 3, 4])` returns `4`.',
    },
    hints: [
      'Start with the first element as your running maximum.',
      'Compare each later element and update when it is bigger.',
      'Return the running maximum after the loop.',
    ],
  },
  {
    slug: 'reverse-echo',
    title: 'Reverse the Echo',
    theme: 'The Mirror Maze',
    format: 'function',
    xp: 55,
    reward: { title: 'Mirror Shard', icon: 'mirror' },
    jsFn: 'reverseString',
    pyFn: 'reverse_string',
    js: {
      starter: `function reverseString(text) {
  // your code here
}
`,
      solution: `function reverseString(text) {\n  return text.split('').reverse().join('');\n}`,
      visible: [
        { name: 'reverseString("echo")', input: ['echo'], expected: 'ohce' },
        { name: 'reverseString("abc")', input: ['abc'], expected: 'cba' },
      ],
      hidden: [
        { name: 'reverseString("a")', input: ['a'], expected: 'a' },
        { name: 'reverseString("")', input: [''], expected: '' },
        { name: 'reverseString("Hello, Echo!")', input: ['Hello, Echo!'], expected: '!ohcE ,olleH' },
      ],
    },
    py: {
      starter: `def reverse_string(text):
    # your code here
`,
      solution: `def reverse_string(text):\n    return text[::-1]`,
      visible: [
        { name: 'reverse_string("echo")', input: ['echo'], expected: 'ohce' },
        { name: 'reverse_string("abc")', input: ['abc'], expected: 'cba' },
      ],
      hidden: [
        { name: 'reverse_string("a")', input: ['a'], expected: 'a' },
        { name: 'reverse_string("")', input: [''], expected: '' },
        { name: 'reverse_string("Hello, Echo!")', input: ['Hello, Echo!'], expected: '!ohcE ,olleH' },
      ],
    },
    content: {
      intro: [
        'The Mirror Maze is full of signs written in reverse, and every new visitor gets lost trying to read them. You have been asked to build a tool that flips any text backwards so the maze can finally post readable directions.',
        'Reversing strings is a classic trick, and the good news is that most languages hide a one-liner for it once you understand what it is doing under the surface.',
      ],
      objective:
        'Write a function `{fn}` that takes a string and returns it with its characters in reverse order. For example, `{fn}("echo")` should return `"ohce"`.',
      concept: [
        'JavaScript\'s approach splits the string into an array of characters, reverses the array, then joins it back together: `text.split(\'\').reverse().join(\'\')`.',
        'Python uses slice notation: `text[::-1]` creates a new string built from every character taken in reverse; the `-1` step means "go backwards, one character at a time".',
        'Whichever trick you use, remember that an empty string reversed is still empty, and a single character reversed is itself.',
      ],
      steps: [
        'In JavaScript, split the string into characters, reverse them, and join them back with no separator.',
        'In Python, return `text[::-1]`.',
        'Make sure there is no separator between the reversed characters.',
        'Run the visible tests, then **Check & Solve**.',
      ],
      edges: [
        'An empty string reverses to itself: `{fn}("")` returns `""`.',
        'A single character reverses to itself: `{fn}("a")` returns `"a"`.',
        'Punctuation and spaces reverse too: `"Hello, Echo!"` becomes `"!ohcE ,olleH"`.',
      ],
      example:
        '`{fn}("echo")` returns `"ohce"`. `{fn}("Hello, Echo!")` returns `"!ohcE ,olleH"`.',
    },
    hints: [
      'JavaScript: split into characters, reverse, then join.',
      'Python: `text[::-1]` reverses a string.',
      'Empty and single-character strings reverse to themselves.',
    ],
  },
  {
    slug: 'capitalize',
    title: 'Capitalize It',
    theme: 'The Name Generator',
    format: 'function',
    xp: 55,
    reward: { title: 'Title Deed', icon: 'feather' },
    jsFn: 'capitalize',
    pyFn: 'capitalize',
    js: {
      starter: `function capitalize(word) {
  // your code here
}
`,
      solution: `function capitalize(word) {\n  if (word.length === 0) return "";\n  return word[0].toUpperCase() + word.slice(1).toLowerCase();\n}`,
      visible: [
        { name: 'capitalize("echo")', input: ['echo'], expected: 'Echo' },
        { name: 'capitalize("hACK")', input: ['hACK'], expected: 'Hack' },
      ],
      hidden: [
        { name: 'capitalize("x")', input: ['x'], expected: 'X' },
        { name: 'capitalize("")', input: [''], expected: '' },
        { name: 'capitalize("echo echo")', input: ['echo echo'], expected: 'Echo echo' },
      ],
    },
    py: {
      starter: `def capitalize(word):
    # your code here
`,
      solution: `def capitalize(word):\n    if len(word) == 0:\n        return ""\n    return word[0].upper() + word[1:].lower()`,
      visible: [
        { name: 'capitalize("echo")', input: ['echo'], expected: 'Echo' },
        { name: 'capitalize("hACK")', input: ['hACK'], expected: 'Hack' },
      ],
      hidden: [
        { name: 'capitalize("x")', input: ['x'], expected: 'X' },
        { name: 'capitalize("")', input: [''], expected: '' },
        { name: 'capitalize("echo echo")', input: ['echo echo'], expected: 'Echo echo' },
      ],
    },
    content: {
      intro: [
        'The Name Generator stamps official titles onto every new bot on the grid, but it has a formatting bug: some names come out all-caps, some lowercase, and none of them follow the proper "first letter big, rest small" style that the grid\'s registry demands.',
        'Formatting strings properly is a daily chore in real programming: cleaning up user input so it looks polished. You get to fix the registry with a single function.',
      ],
      objective:
        'Write a function `{fn}` that takes a word and returns it with the first character uppercased and every other character lowercased. For example, `{fn}("echo")` should return `"Echo"`.',
      concept: [
        'A string is a sequence you can slice. `word[0]` is the first character, and everything after it is the "rest".',
        'Make the first character uppercase with `toUpperCase()` (JS) or `.upper()` (Python), and make the rest lowercase with `toLowerCase()` (JS) or `.lower()` (Python). Then glue the two halves together with `+`.',
        'There is one trap: an empty string has no first character. Guard against it before indexing.',
      ],
      steps: [
        'If the word is empty, return an empty string immediately.',
        'Take the first character and convert it to uppercase.',
        'Take the rest of the string (everything after the first character) and convert it to lowercase.',
        'Join the two parts together and return them.',
        'Run the visible tests, then **Check & Solve**.',
      ],
      edges: [
        'An empty string must return `""` without crashing.',
        'A single letter becomes uppercase: `{fn}("x")` returns `"X"`.',
        'Only the first letter is uppercased. Later letters are lowered but kept: `{fn}("echo echo")` returns `"Echo echo"`.',
      ],
      example:
        '`{fn}("echo")` returns `"Echo"`. `{fn}("hACK")` returns `"Hack"`.',
    },
    hints: [
      'Uppercase the first character, lowercase the rest.',
      'Slice the rest with `word.slice(1)` (JS) or `word[1:]` (Python).',
      'Guard against the empty string before indexing.',
    ],
  },
  {
    slug: 'contains-echo',
    title: 'Hunt for Echo',
    theme: 'The Scanner',
    format: 'function',
    xp: 55,
    reward: { title: 'Scanner Lens', icon: 'scan' },
    jsFn: 'containsEcho',
    pyFn: 'contains_echo',
    js: {
      starter: `function containsEcho(text) {
  // your code here
}
`,
      solution: `function containsEcho(text) {\n  return text.toLowerCase().includes("echo");\n}`,
      visible: [
        { name: 'containsEcho("hackecho")', input: ['hackecho'], expected: true },
        { name: 'containsEcho("hello")', input: ['hello'], expected: false },
      ],
      hidden: [
        { name: 'containsEcho("ECHO")', input: ['ECHO'], expected: true },
        { name: 'containsEcho("")', input: [''], expected: false },
        { name: 'containsEcho("echo!")', input: ['echo!'], expected: true },
      ],
    },
    py: {
      starter: `def contains_echo(text):
    # your code here
`,
      solution: `def contains_echo(text):\n    return "echo" in text.lower()`,
      visible: [
        { name: 'contains_echo("hackecho")', input: ['hackecho'], expected: true },
        { name: 'contains_echo("hello")', input: ['hello'], expected: false },
      ],
      hidden: [
        { name: 'contains_echo("ECHO")', input: ['ECHO'], expected: true },
        { name: 'contains_echo("")', input: [''], expected: false },
        { name: 'contains_echo("echo!")', input: ['echo!'], expected: true },
      ],
    },
    content: {
      intro: [
        'The Scanner sweeps the chatter channels looking for a specific keyword: `echo`. It must flag any message that contains it, no matter whether the word is typed in capitals, lowercase, or a mix of both.',
        'Searching text for a substring is everywhere in software, from search bars to spam filters. This challenge teaches you to search without being fooled by letter case.',
      ],
      objective:
        'Write a function `{fn}` that returns `true` when the string `text` contains the word `"echo"` anywhere in it, ignoring letter case, and `false` otherwise. For example, `{fn}("hackecho")` should return `true`.',
      concept: [
        'The trick is to normalize the text first: convert it to lowercase so every version of `echo` becomes identical. In JavaScript, `text.toLowerCase()`; in Python, `text.lower()`.',
        'Then test membership. JavaScript\'s `"hackecho".includes("echo")` returns true if the substring appears anywhere. Python\'s `"echo" in "hackecho"` does the same.',
      ],
      steps: [
        'Convert `text` to lowercase.',
        'Check whether the lowercase text contains the substring `"echo"`.',
        'Return the result of that check (`true` or `false`).',
        'Run the visible tests, then **Check & Solve**.',
      ],
      edges: [
        'Uppercase variants must match: `{fn}("ECHO")` returns `true`.',
        'An empty string contains nothing: `{fn}("")` returns `false`.',
        'The word can be inside a longer word or followed by punctuation: `{fn}("echo!")` returns `true`.',
      ],
      example:
        '`{fn}("hackecho")` returns `true`. `{fn}("hello")` returns `false`. `{fn}("ECHO")` returns `true`.',
    },
    hints: [
      'Lowercase the whole string first.',
      'JavaScript: `text.toLowerCase().includes("echo")`.',
      'Python: `"echo" in text.lower()`.',
    ],
  },
  {
    slug: 'rect-area',
    title: 'Rectangle Area',
    theme: 'The Blueprint',
    format: 'function',
    xp: 50,
    reward: { title: 'Blueprint', icon: 'ruler' },
    jsFn: 'area',
    pyFn: 'area',
    js: {
      starter: `function area(width, height) {
  // your code here
}
`,
      solution: `function area(width, height) {\n  return width * height;\n}`,
      visible: [
        { name: 'area(4, 5)', input: [4, 5], expected: 20 },
        { name: 'area(10, 10)', input: [10, 10], expected: 100 },
      ],
      hidden: [
        { name: 'area(0, 5)', input: [0, 5], expected: 0 },
        { name: 'area(7, 3)', input: [7, 3], expected: 21 },
        { name: 'area(1, 1)', input: [1, 1], expected: 1 },
      ],
    },
    py: {
      starter: `def area(width, height):
    # your code here
`,
      solution: `def area(width, height):\n    return width * height`,
      visible: [
        { name: 'area(4, 5)', input: [4, 5], expected: 20 },
        { name: 'area(10, 10)', input: [10, 10], expected: 100 },
      ],
      hidden: [
        { name: 'area(0, 5)', input: [0, 5], expected: 0 },
        { name: 'area(7, 3)', input: [7, 3], expected: 21 },
        { name: 'area(1, 1)', input: [1, 1], expected: 1 },
      ],
    },
    content: {
      intro: [
        'The Blueprint office drafts the floor plans for every new sector on the grid. Before a single wall goes up, the architects need the area of each rectangular plot (width times height) calculated a hundred times a day.',
        'Real-world functions are often nothing more than a formula packaged into a reusable tool. This one is about as simple as it gets: turn a formula into a function.',
      ],
      objective:
        'Write a function `{fn}` that takes a `width` and a `height` and returns the area of the rectangle, which is `width` times `height`. For example, `{fn}(4, 5)` should return `20`.',
      concept: [
        'The area of a rectangle is its width multiplied by its height. The `*` operator does the work, and `return` hands the result back.',
        'Keep the parameters in the same order as the tests expect: width first, height second. Since multiplication is commutative, the answer is the same either way, but good habits matter.',
      ],
      steps: [
        'Multiply `width` and `height` using `*`.',
        'Return the product.',
        'Run the visible tests, then **Check & Solve**.',
      ],
      edges: [
        'A zero width means zero area: `{fn}(0, 5)` returns `0`.',
        'A unit square works: `{fn}(1, 1)` returns `1`.',
        'Any rectangular dimensions work: `{fn}(7, 3)` returns `21`.',
      ],
      example:
        '`{fn}(4, 5)` returns `20`. `{fn}(10, 10)` returns `100`.',
    },
    hints: [
      'Area = width times height.',
      'Return `width * height`.',
      'Do not print. Return the value.',
    ],
  },
  {
    slug: 'rect-perimeter',
    title: 'Fence the Perimeter',
    theme: 'The Fence Line',
    format: 'function',
    xp: 50,
    reward: { title: 'Fence Post', icon: 'shield' },
    jsFn: 'perimeter',
    pyFn: 'perimeter',
    js: {
      starter: `function perimeter(width, height) {
  // your code here
}
`,
      solution: `function perimeter(width, height) {\n  return 2 * (width + height);\n}`,
      visible: [
        { name: 'perimeter(4, 5)', input: [4, 5], expected: 18 },
        { name: 'perimeter(10, 10)', input: [10, 10], expected: 40 },
      ],
      hidden: [
        { name: 'perimeter(0, 5)', input: [0, 5], expected: 10 },
        { name: 'perimeter(7, 3)', input: [7, 3], expected: 20 },
        { name: 'perimeter(1, 1)', input: [1, 1], expected: 4 },
      ],
    },
    py: {
      starter: `def perimeter(width, height):
    # your code here
`,
      solution: `def perimeter(width, height):\n    return 2 * (width + height)`,
      visible: [
        { name: 'perimeter(4, 5)', input: [4, 5], expected: 18 },
        { name: 'perimeter(10, 10)', input: [10, 10], expected: 40 },
      ],
      hidden: [
        { name: 'perimeter(0, 5)', input: [0, 5], expected: 10 },
        { name: 'perimeter(7, 3)', input: [7, 3], expected: 20 },
        { name: 'perimeter(1, 1)', input: [1, 1], expected: 4 },
      ],
    },
    content: {
      intro: [
        'The Fence Line wraps every new sector with a perimeter barrier. To order the right amount of fencing, the builders need the distance all the way around each rectangular plot: width plus height on two sides each.',
        'This is the perfect companion to the area challenge, and it adds one tiny new idea: parentheses, which control the order of arithmetic.',
      ],
      objective:
        'Write a function `{fn}` that takes a `width` and a `height` and returns the perimeter of the rectangle, which is twice the sum of the two sides. For example, `{fn}(4, 5)` should return `18`.',
      concept: [
        'The perimeter is `width + height + width + height`, which simplifies to `2 * (width + height)`.',
        'The parentheses matter: `2 * (width + height)` adds first, then doubles. Without them, `2 * width + height` would double only the width, leaving the fence order short by an entire side.',
      ],
      steps: [
        'Add `width` and `height` together inside parentheses.',
        'Multiply the sum by `2`.',
        'Return the result.',
        'Run the visible tests, then **Check & Solve**.',
      ],
      edges: [
        'A zero width still needs two sides of height: `{fn}(0, 5)` returns `10`.',
        'A square works: `{fn}(10, 10)` returns `40`.',
        'A unit square returns `4`: `{fn}(1, 1)` returns `4`.',
      ],
      example:
        '`{fn}(4, 5)` returns `18` (2 × 9). `{fn}(7, 3)` returns `20` (2 × 10).',
    },
    hints: [
      'Perimeter = 2 × (width + height).',
      'Add the sides first, then double the sum.',
      'Return the result.',
    ],
  },
  {
    slug: 'count-words',
    title: 'Count the Words',
    theme: 'The Word Counter',
    format: 'function',
    xp: 60,
    reward: { title: 'Tally Quill', icon: 'book' },
    jsFn: 'countWords',
    pyFn: 'count_words',
    js: {
      starter: `function countWords(text) {
  // your code here
}
`,
      solution: `function countWords(text) {\n  const trimmed = text.trim();\n  if (trimmed === "") return 0;\n  return trimmed.split(/\\s+/).length;\n}`,
      visible: [
        { name: 'countWords("hello echo")', input: ['hello echo'], expected: 2 },
        { name: 'countWords("one two three")', input: ['one two three'], expected: 3 },
      ],
      hidden: [
        { name: 'countWords("")', input: [''], expected: 0 },
        { name: 'countWords("hello  world")', input: ['hello  world'], expected: 2 },
        { name: 'countWords("a")', input: ['a'], expected: 1 },
      ],
    },
    py: {
      starter: `def count_words(text):
    # your code here
`,
      solution: `def count_words(text):\n    return len(text.split())`,
      visible: [
        { name: 'count_words("hello echo")', input: ['hello echo'], expected: 2 },
        { name: 'count_words("one two three")', input: ['one two three'], expected: 3 },
      ],
      hidden: [
        { name: 'count_words("")', input: [''], expected: 0 },
        { name: 'count_words("hello  world")', input: ['hello  world'], expected: 2 },
        { name: 'count_words("a")', input: ['a'], expected: 1 },
      ],
    },
    content: {
      intro: [
        'The Word Counter is the grid\'s proofreader; it checks the length of every report before it is filed. But it keeps miscounting whenever a typist leaves extra spaces between words, and the editors are losing faith in its tallies.',
        'Counting words sounds trivial until you meet the real villain: inconsistent whitespace. A solid counter must treat any run of spaces as one separator.',
      ],
      objective:
        'Write a function `{fn}` that returns the number of words in a string. Words are separated by spaces. For example, `{fn}("hello echo")` should return `2`.',
      concept: [
        'Python gives you this for free: `text.split()` splits on any run of whitespace and discards empties, so `"hello  world".split()` yields `["hello", "world"]`. The word count is just `len(text.split())`.',
        'JavaScript needs a little more care: trim leading and trailing spaces, split on one-or-more whitespace characters with the pattern `/\\s+/`, and guard the empty case so an empty string counts as `0` words, not `1`.',
      ],
      steps: [
        'Split the string on spaces, treating runs of spaces as a single separator.',
        'Count how many pieces result from the split.',
        'For an empty string, return `0`.',
        'Run the visible tests, then **Check & Solve**.',
      ],
      edges: [
        'An empty string has zero words.',
        'Double spaces still separate words: `"hello  world"` is `2` words.',
        'A single word is `1`: `{fn}("a")` returns `1`.',
      ],
      example:
        '`{fn}("hello echo")` returns `2`. `{fn}("hello  world")` returns `2`. `{fn}("")` returns `0`.',
    },
    hints: [
      'Python: `len(text.split())` counts words cleanly.',
      'JavaScript: trim, then split on `/\\s+/`.',
      'Guard the empty-string case so it returns 0.',
    ],
  },
  {
    slug: 'palindrome',
    title: 'Palindrome Gate',
    theme: 'The Mirror Gate',
    format: 'function',
    xp: 65,
    reward: { title: 'Gate Mirror', icon: 'gem' },
    jsFn: 'isPalindrome',
    pyFn: 'is_palindrome',
    js: {
      starter: `function isPalindrome(text) {
  // your code here
}
`,
      solution: `function isPalindrome(text) {\n  const t = text.toLowerCase();\n  return t === t.split('').reverse().join('');\n}`,
      visible: [
        { name: 'isPalindrome("racecar")', input: ['racecar'], expected: true },
        { name: 'isPalindrome("echo")', input: ['echo'], expected: false },
      ],
      hidden: [
        { name: 'isPalindrome("Racecar")', input: ['Racecar'], expected: true },
        { name: 'isPalindrome("a")', input: ['a'], expected: true },
        { name: 'isPalindrome("")', input: [''], expected: true },
      ],
    },
    py: {
      starter: `def is_palindrome(text):
    # your code here
`,
      solution: `def is_palindrome(text):\n    t = text.lower()\n    return t == t[::-1]`,
      visible: [
        { name: 'is_palindrome("racecar")', input: ['racecar'], expected: true },
        { name: 'is_palindrome("echo")', input: ['echo'], expected: false },
      ],
      hidden: [
        { name: 'is_palindrome("Racecar")', input: ['Racecar'], expected: true },
        { name: 'is_palindrome("a")', input: ['a'], expected: true },
        { name: 'is_palindrome("")', input: [''], expected: true },
      ],
    },
    content: {
      intro: [
        'The Mirror Gate only opens for words that read the same forwards and backwards. Guards at the gate test every password by holding it up to a mirror, and they want a machine to do the checking instead.',
        'A word that reads the same in both directions is a palindrome, and detecting one is a perfect excuse to use the string-reversal trick you just learned.',
      ],
      objective:
        'Write a function `{fn}` that returns `true` when `text` is a palindrome (reads the same forwards and backwards, ignoring letter case) and `false` otherwise. For example, `{fn}("racecar")` should return `true`.',
      concept: [
        'Compare a string with its own reverse. If they are identical, the word is a palindrome.',
        'First normalize the case by converting to lowercase; otherwise `"Racecar"` would not match its reverse `"racecaR"` and the gate would reject a valid password.',
        'In JavaScript, reverse with `split(\'\').reverse().join(\'\')`; in Python, with `text[::-1]`. Then compare with `===` (JS) or `==` (Python).',
      ],
      steps: [
        'Convert `text` to lowercase.',
        'Compute the reversed version of the lowercase string.',
        'Return whether the two strings are equal.',
        'Run the visible tests, then **Check & Solve**.',
      ],
      edges: [
        'A single character is a palindrome: `{fn}("a")` returns `true`.',
        'An empty string is a palindrome: `{fn}("")` returns `true`.',
        'Case must be ignored: `{fn}("Racecar")` returns `true`.',
      ],
      example:
        '`{fn}("racecar")` returns `true`. `{fn}("echo")` returns `false`.',
    },
    hints: [
      'A palindrome equals its own reverse.',
      'Lowercase the string before comparing.',
      'JavaScript: reverse via split/reverse/join. Python: `text[::-1]`.',
    ],
  },
  {
    slug: 'square-array',
    title: 'Square the Array',
    theme: 'The Grid Squared',
    format: 'function',
    xp: 60,
    reward: { title: 'Grid Square', icon: 'grid' },
    jsFn: 'squares',
    pyFn: 'squares',
    js: {
      starter: `function squares(arr) {
  // your code here
}
`,
      solution: `function squares(arr) {\n  return arr.map((n) => n * n);\n}`,
      visible: [
        { name: 'squares([1, 2, 3])', input: [[1, 2, 3]], expected: [1, 4, 9] },
        { name: 'squares([])', input: [[]], expected: [] },
      ],
      hidden: [
        { name: 'squares([0])', input: [[0]], expected: [0] },
        { name: 'squares([-2, 3])', input: [[-2, 3]], expected: [4, 9] },
        { name: 'squares([1, 1, 1])', input: [[1, 1, 1]], expected: [1, 1, 1] },
      ],
    },
    py: {
      starter: `def squares(arr):
    # your code here
`,
      solution: `def squares(arr):\n    return [n * n for n in arr]`,
      visible: [
        { name: 'squares([1, 2, 3])', input: [[1, 2, 3]], expected: [1, 4, 9] },
        { name: 'squares([])', input: [[]], expected: [] },
      ],
      hidden: [
        { name: 'squares([0])', input: [[0]], expected: [0] },
        { name: 'squares([-2, 3])', input: [[-2, 3]], expected: [4, 9] },
        { name: 'squares([1, 1, 1])', input: [[1, 1, 1]], expected: [1, 1, 1] },
      ],
    },
    content: {
      intro: [
        'The Grid Squared is a display wall where every data point is shown as its own square. The wall needs a function that transforms a whole list of numbers into a new list of their squares, one new value per original value.',
        'This is your first taste of "mapping": applying the same operation to every element of a collection and collecting the results. It is one of the most important ideas in data work.',
      ],
      objective:
        'Write a function `{fn}` that takes an array of numbers and returns a new array where each number has been squared (multiplied by itself). For example, `{fn}([1, 2, 3])` should return `[1, 4, 9]`.',
      concept: [
        'The simplest approach is a manual loop that builds a new array: create an empty result, push `arr[i] * arr[i]` for every element, then return the result.',
        'Languages also offer concise tools. JavaScript\'s `arr.map(n => n * n)` applies the arrow function to every element. Python\'s list comprehension `[n * n for n in arr]` does the same in a single line.',
        'The original array must not be modified; you produce a brand-new one.',
      ],
      steps: [
        'Create a new, empty array to hold the results.',
        'Loop through every number in the input array.',
        'Multiply each number by itself and add the result to the new array.',
        'Return the new array.',
        'Run the visible tests, then **Check & Solve**.',
      ],
      edges: [
        'An empty array maps to an empty array: `{fn}([])` returns `[]`.',
        'Negative numbers square to positive values: `{fn}([-2, 3])` returns `[4, 9]`.',
        'Zero and ones keep their values: `{fn}([0])` returns `[0]`.',
      ],
      example:
        '`{fn}([1, 2, 3])` returns `[1, 4, 9]`. `{fn}([1, 1, 1])` returns `[1, 1, 1]`.',
    },
    hints: [
      'Build a new array with each value multiplied by itself.',
      'JavaScript: `arr.map((n) => n * n)`.',
      'Python: `[n * n for n in arr]`.',
    ],
  },
  {
    slug: 'filter-evens',
    title: 'Even Selector',
    theme: 'The Even Door',
    format: 'function',
    xp: 60,
    reward: { title: 'Even Key', icon: 'door' },
    jsFn: 'evensOnly',
    pyFn: 'evens_only',
    js: {
      starter: `function evensOnly(arr) {
  // your code here
}
`,
      solution: `function evensOnly(arr) {\n  return arr.filter((n) => n % 2 === 0);\n}`,
      visible: [
        { name: 'evensOnly([1, 2, 3, 4, 5, 6])', input: [[1, 2, 3, 4, 5, 6]], expected: [2, 4, 6] },
        { name: 'evensOnly([1, 3])', input: [[1, 3]], expected: [] },
      ],
      hidden: [
        { name: 'evensOnly([2, 4, 6])', input: [[2, 4, 6]], expected: [2, 4, 6] },
        { name: 'evensOnly([])', input: [[]], expected: [] },
        { name: 'evensOnly([0, 5, 10])', input: [[0, 5, 10]], expected: [0, 10] },
      ],
    },
    py: {
      starter: `def evens_only(arr):
    # your code here
`,
      solution: `def evens_only(arr):\n    return [n for n in arr if n % 2 == 0]`,
      visible: [
        { name: 'evens_only([1, 2, 3, 4, 5, 6])', input: [[1, 2, 3, 4, 5, 6]], expected: [2, 4, 6] },
        { name: 'evens_only([1, 3])', input: [[1, 3]], expected: [] },
      ],
      hidden: [
        { name: 'evens_only([2, 4, 6])', input: [[2, 4, 6]], expected: [2, 4, 6] },
        { name: 'evens_only([])', input: [[]], expected: [] },
        { name: 'evens_only([0, 5, 10])', input: [[0, 5, 10]], expected: [0, 10] },
      ],
    },
    content: {
      intro: [
        'The Even Door admits only even-numbered visitors. The bouncer needs a list-filtering tool that looks at a whole crowd of numbers and lets through only the even ones, in their original order.',
        'Filtering is the second great collection operation (after mapping): you keep some elements and discard others, based on a test.',
      ],
      objective:
        'Write a function `{fn}` that takes an array of numbers and returns a new array containing only the even numbers, in the same order they appeared. For example, `{fn}([1, 2, 3, 4, 5, 6])` should return `[2, 4, 6]`.',
      concept: [
        'You already know how to test evenness: a number is even when `n % 2` equals `0`.',
        'Build the result by looping and keeping only values that pass the test. JavaScript\'s `arr.filter(n => n % 2 === 0)` is purpose-built for this; Python\'s comprehension `[n for n in arr if n % 2 == 0]` does the same.',
        'The original order must be preserved, and the original array must not be changed.',
      ],
      steps: [
        'Create an empty array for the even numbers.',
        'Loop through the input array.',
        'If a number is even (remainder 0 when divided by 2), add it to the result.',
        'Return the result array.',
        'Run the visible tests, then **Check & Solve**.',
      ],
      edges: [
        'An array with no evens returns an empty array: `{fn}([1, 3])` returns `[]`.',
        'Zero is even: `{fn}([0, 5, 10])` returns `[0, 10]`.',
        'An empty array stays empty.',
      ],
      example:
        '`{fn}([1, 2, 3, 4, 5, 6])` returns `[2, 4, 6]`. `{fn}([0, 5, 10])` returns `[0, 10]`.',
    },
    hints: [
      'An even number has remainder 0 when divided by 2.',
      'JavaScript: `arr.filter((n) => n % 2 === 0)`.',
      'Python: `[n for n in arr if n % 2 == 0]`.',
    ],
  },
  {
    slug: 'sum-digits',
    title: 'Sum of Digits',
    theme: 'The Number Line',
    format: 'function',
    xp: 65,
    reward: { title: 'Digit Charm', icon: 'hash' },
    jsFn: 'sumDigits',
    pyFn: 'sum_digits',
    js: {
      starter: `function sumDigits(n) {
  // your code here
}
`,
      solution: `function sumDigits(n) {\n  let sum = 0;\n  while (n > 0) {\n    sum += n % 10;\n    n = Math.floor(n / 10);\n  }\n  return sum;\n}`,
      visible: [
        { name: 'sumDigits(123)', input: [123], expected: 6 },
        { name: 'sumDigits(9)', input: [9], expected: 9 },
      ],
      hidden: [
        { name: 'sumDigits(0)', input: [0], expected: 0 },
        { name: 'sumDigits(100)', input: [100], expected: 1 },
        { name: 'sumDigits(999)', input: [999], expected: 27 },
      ],
    },
    py: {
      starter: `def sum_digits(n):
    # your code here
`,
      solution: `def sum_digits(n):\n    total = 0\n    while n > 0:\n        total += n % 10\n        n //= 10\n    return total`,
      visible: [
        { name: 'sum_digits(123)', input: [123], expected: 6 },
        { name: 'sum_digits(9)', input: [9], expected: 9 },
      ],
      hidden: [
        { name: 'sum_digits(0)', input: [0], expected: 0 },
        { name: 'sum_digits(100)', input: [100], expected: 1 },
        { name: 'sum_digits(999)', input: [999], expected: 27 },
      ],
    },
    content: {
      intro: [
        'The Number Line is a ticker tape that flashes the checksum of every document. To verify a document, the grid adds up all the digits of its ID, but with numbers stretching into the millions, the clerks need a function to do it automatically.',
        'Peeling digits off a number, one at a time, is a classic while-loop exercise that shows how remainders and division work together.',
      ],
      objective:
        'Write a function `{fn}` that takes a positive whole number `n` and returns the sum of its digits. For example, `{fn}(123)` should return `1 + 2 + 3 = 6`.',
      concept: [
        'The remainder `n % 10` gives you the last digit of `n`. For `123`, `123 % 10` is `3`.',
        'Integer division by 10 chops off that last digit: `123 / 10` is `12` (using `Math.floor` in JavaScript or `//` in Python for whole-number division).',
        'A `while` loop can repeat this: collect the last digit, chop it off, and repeat until nothing is left. That is exactly the accumulator pattern applied to a shrinking number.',
      ],
      steps: [
        'Create a variable `total` and set it to `0`.',
        'While `n` is greater than `0`:',
        'Add `n % 10` (the last digit) to `total`.',
        'Remove the last digit by dividing `n` by 10 (integer division).',
        'After the loop, return `total`.',
        'Run the visible tests, then **Check & Solve**.',
      ],
      edges: [
        '`{fn}(0)` returns `0`. The loop must not run for zero.',
        'Trailing zeros contribute nothing: `{fn}(100)` returns `1`.',
        'All-nines numbers sum correctly: `{fn}(999)` returns `27`.',
      ],
      example:
        '`{fn}(123)` returns `6`. `{fn}(100)` returns `1`.',
    },
    hints: [
      '`n % 10` gives the last digit.',
      'Integer-divide by 10 to remove the last digit.',
      'Use a while loop until the number reaches 0.',
    ],
  },
  {
    slug: 'is-prime',
    title: 'Prime Time',
    theme: 'The Prime Vault',
    format: 'function',
    xp: 70,
    reward: { title: 'Prime Crystal', icon: 'crown' },
    jsFn: 'isPrime',
    pyFn: 'is_prime',
    js: {
      starter: `function isPrime(n) {
  // your code here
}
`,
      solution: `function isPrime(n) {\n  if (n < 2) return false;\n  for (let i = 2; i * i <= n; i++) {\n    if (n % i === 0) return false;\n  }\n  return true;\n}`,
      visible: [
        { name: 'isPrime(7)', input: [7], expected: true },
        { name: 'isPrime(4)', input: [4], expected: false },
      ],
      hidden: [
        { name: 'isPrime(1)', input: [1], expected: false },
        { name: 'isPrime(2)', input: [2], expected: true },
        { name: 'isPrime(97)', input: [97], expected: true },
      ],
    },
    py: {
      starter: `def is_prime(n):
    # your code here
`,
      solution: `def is_prime(n):\n    if n < 2:\n        return False\n    i = 2\n    while i * i <= n:\n        if n % i == 0:\n            return False\n        i += 1\n    return True`,
      visible: [
        { name: 'is_prime(7)', input: [7], expected: true },
        { name: 'is_prime(4)', input: [4], expected: false },
      ],
      hidden: [
        { name: 'is_prime(1)', input: [1], expected: false },
        { name: 'is_prime(2)', input: [2], expected: true },
        { name: 'is_prime(97)', input: [97], expected: true },
      ],
    },
    content: {
      intro: [
        'The Prime Vault locks its most precious data behind numbers that refuse to divide evenly by anything except 1 and themselves. The vault\'s guard needs a function that can instantly tell whether a candidate number is prime.',
        'Primality is the mathematical heart of modern cryptography. The test you will write here is the same idea, in miniature: check whether any smaller number divides the candidate.',
      ],
      objective:
        'Write a function `{fn}` that returns `true` when `n` is a prime number and `false` otherwise. A prime number is greater than 1 and divisible only by 1 and itself. For example, `{fn}(7)` should return `true`.',
      concept: [
        'The naive test: try dividing `n` by every number from `2` up to `n - 1`. If any of them divides evenly (remainder `0`), `n` is not prime.',
        'You can stop far earlier: if `n` had a divisor larger than its square root, the matching smaller divisor would already have been found. So checking up to `sqrt(n)`, that is, while `i * i <= n`, is enough.',
        'Two special cases matter: numbers below 2 are not prime, and `2` itself is the smallest prime.',
      ],
      steps: [
        'If `n` is less than `2`, return `false`.',
        'Start a divisor `i` at `2`.',
        'While `i * i <= n`, check whether `n % i` equals `0`. If it does, return `false`.',
        'Otherwise increase `i` and keep checking.',
        'If no divisor was found, return `true`.',
        'Run the visible tests, then **Check & Solve**.',
      ],
      edges: [
        'Numbers below 2 are not prime: `{fn}(1)` returns `false`.',
        '`2` is prime: `{fn}(2)` returns `true`.',
        'A large prime like `97` must return `true` without timing out.',
      ],
      example:
        '`{fn}(7)` returns `true`. `{fn}(4)` returns `false`. `{fn}(97)` returns `true`.',
    },
    hints: [
      'A prime has no divisors other than 1 and itself.',
      'Check divisors from 2 up to the square root of n.',
      'Return false immediately if n is less than 2.',
    ],
  },
  {
    slug: 'fibonacci',
    title: 'Fibonacci Spiral',
    theme: 'The Golden Spiral',
    format: 'function',
    xp: 75,
    reward: { title: 'Golden Leaf', icon: 'shell' },
    jsFn: 'fib',
    pyFn: 'fib',
    js: {
      starter: `function fib(n) {
  // your code here
}
`,
      solution: `function fib(n) {\n  if (n < 2) return n;\n  let a = 0, b = 1;\n  for (let i = 2; i <= n; i++) {\n    const next = a + b;\n    a = b;\n    b = next;\n  }\n  return b;\n}`,
      visible: [
        { name: 'fib(0)', input: [0], expected: 0 },
        { name: 'fib(5)', input: [5], expected: 5 },
      ],
      hidden: [
        { name: 'fib(1)', input: [1], expected: 1 },
        { name: 'fib(10)', input: [10], expected: 55 },
        { name: 'fib(7)', input: [7], expected: 13 },
      ],
    },
    py: {
      starter: `def fib(n):
    # your code here
`,
      solution: `def fib(n):\n    if n < 2:\n        return n\n    a, b = 0, 1\n    for i in range(2, n + 1):\n        a, b = b, a + b\n    return b`,
      visible: [
        { name: 'fib(0)', input: [0], expected: 0 },
        { name: 'fib(5)', input: [5], expected: 5 },
      ],
      hidden: [
        { name: 'fib(1)', input: [1], expected: 1 },
        { name: 'fib(10)', input: [10], expected: 55 },
        { name: 'fib(7)', input: [7], expected: 13 },
      ],
    },
    content: {
      intro: [
        'The Golden Spiral is the most beautiful structure on the grid; every chamber grows in size according to a famous sequence where each number is the sum of the two before it: 0, 1, 1, 2, 3, 5, 8, 13…',
        'The Fibonacci sequence appears all over nature and computer science. Computing it with a loop (rather than repeatedly recomputing) is your first encounter with the idea of keeping track of a rolling pair of values.',
      ],
      objective:
        'Write a function `{fn}` that returns the `n`-th Fibonacci number, where `{fn}(0)` is `0`, `{fn}(1)` is `1`, and every later value is the sum of the two previous ones. For example, `{fn}(5)` should return `5`.',
      concept: [
        'The sequence is defined by its first two values and one rule: `F(n) = F(n-1) + F(n-2)`.',
        'A loop can compute it forward. Keep two variables, `a` and `b`, holding the two most recent values. Each step, the next value is `a + b`, then you slide the pair forward.',
        'In Python the slide is beautifully concise: `a, b = b, a + b`. In JavaScript it takes a temporary variable: store `a + b` in `next`, then set `a = b` and `b = next`.',
      ],
      steps: [
        'If `n` is less than 2, return `n` (covers `fib(0)` and `fib(1)`).',
        'Set `a` to `0` and `b` to `1`. These are the first two numbers.',
        'Loop from `2` up to and including `n`.',
        'Each pass, compute the next value as `a + b`, then advance the pair.',
        'After the loop, return `b`.',
        'Run the visible tests, then **Check & Solve**.',
      ],
      edges: [
        '`{fn}(0)` returns `0` and `{fn}(1)` returns `1`. These are the base cases.',
        '`{fn}(10)` returns `55`.',
        'The loop must run all the way to `n` for larger inputs.',
      ],
      example:
        '`{fn}(5)` returns `5`. `{fn}(7)` returns `13`. `{fn}(10)` returns `55`.',
    },
    hints: [
      'Fib(0)=0 and Fib(1)=1 are your base cases.',
      'Keep two rolling values and update them each step.',
      'Return the latest value after the loop.',
    ],
  },
  {
    slug: 'factorial',
    title: 'Factorial Forge',
    theme: 'The Factorial Forge',
    format: 'function',
    xp: 70,
    reward: { title: 'Forge Hammer', icon: 'hammer' },
    jsFn: 'factorial',
    pyFn: 'factorial',
    js: {
      starter: `function factorial(n) {
  // your code here
}
`,
      solution: `function factorial(n) {\n  let result = 1;\n  for (let i = 2; i <= n; i++) result *= i;\n  return result;\n}`,
      visible: [
        { name: 'factorial(5)', input: [5], expected: 120 },
        { name: 'factorial(0)', input: [0], expected: 1 },
      ],
      hidden: [
        { name: 'factorial(1)', input: [1], expected: 1 },
        { name: 'factorial(10)', input: [10], expected: 3628800 },
        { name: 'factorial(3)', input: [3], expected: 6 },
      ],
    },
    py: {
      starter: `def factorial(n):
    # your code here
`,
      solution: `def factorial(n):\n    result = 1\n    for i in range(2, n + 1):\n        result *= i\n    return result`,
      visible: [
        { name: 'factorial(5)', input: [5], expected: 120 },
        { name: 'factorial(0)', input: [0], expected: 1 },
      ],
      hidden: [
        { name: 'factorial(1)', input: [1], expected: 1 },
        { name: 'factorial(10)', input: [10], expected: 3628800 },
        { name: 'factorial(3)', input: [3], expected: 6 },
      ],
    },
    content: {
      intro: [
        'The Factorial Forge stamps orders in arrangements: how many ways can `n` parts be lined up? The answer is `n` factorial: the product of every number from 1 up to `n`. The forge needs a function that computes this instantly.',
        'Factorials are the engine behind combinations, permutations, and probability. And computing one is the cleanest possible use of the accumulator pattern.',
      ],
      objective:
        'Write a function `{fn}` that returns `n` factorial: the product of every whole number from `1` to `n`. By convention, `{fn}(0)` is `1`. For example, `{fn}(5)` should return `120`.',
      concept: [
        'The factorial of `n` is `1 × 2 × 3 × … × n`. For example, `5! = 1 × 2 × 3 × 4 × 5 = 120`.',
        'The accumulator starts at `1` (the neutral value for multiplication, since multiplying by 1 changes nothing) and then multiplies in every number from 2 up to `n`.',
        'The convention that `0! = 1` is handled naturally: when `n` is `0`, the loop never runs and the result stays `1`.',
      ],
      steps: [
        'Create a variable `result` and set it to `1`.',
        'Loop from `2` up to and including `n`.',
        'Each pass, multiply `result` by the current number using `*=`.',
        'After the loop, return `result`.',
        'Run the visible tests, then **Check & Solve**.',
      ],
      edges: [
        '`{fn}(0)` returns `1` by convention.',
        '`{fn}(1)` returns `1`.',
        '`{fn}(10)` returns `3628800`. Make sure the loop reaches all the way to 10.',
      ],
      example:
        '`{fn}(5)` returns `120`. `{fn}(10)` returns `3628800`.',
    },
    hints: [
      'Multiply every number from 1 up to n together.',
      'Start the accumulator at 1.',
      'The loop from 2 to n keeps 0! and 1! equal to 1 automatically.',
    ],
  },
  {
    slug: 'gcd',
    title: 'Greatest Common Divisor',
    theme: 'The Common Ground',
    format: 'function',
    xp: 75,
    reward: { title: 'Common Stone', icon: 'anvil' },
    jsFn: 'gcd',
    pyFn: 'gcd',
    js: {
      starter: `function gcd(a, b) {
  // your code here
}
`,
      solution: `function gcd(a, b) {\n  while (b !== 0) {\n    const t = b;\n    b = a % b;\n    a = t;\n  }\n  return a;\n}`,
      visible: [
        { name: 'gcd(12, 8)', input: [12, 8], expected: 4 },
        { name: 'gcd(17, 5)', input: [17, 5], expected: 1 },
      ],
      hidden: [
        { name: 'gcd(0, 5)', input: [0, 5], expected: 5 },
        { name: 'gcd(5, 0)', input: [5, 0], expected: 5 },
        { name: 'gcd(48, 36)', input: [48, 36], expected: 12 },
      ],
    },
    py: {
      starter: `def gcd(a, b):
    # your code here
`,
      solution: `def gcd(a, b):\n    while b != 0:\n        a, b = b, a % b\n    return a`,
      visible: [
        { name: 'gcd(12, 8)', input: [12, 8], expected: 4 },
        { name: 'gcd(17, 5)', input: [17, 5], expected: 1 },
      ],
      hidden: [
        { name: 'gcd(0, 5)', input: [0, 5], expected: 5 },
        { name: 'gcd(5, 0)', input: [5, 0], expected: 5 },
        { name: 'gcd(48, 36)', input: [48, 36], expected: 12 },
      ],
    },
    content: {
      intro: [
        'The Common Ground is a workshop that must cut two lengths of cable into equal pieces, as large as possible, with no waste. The size of those pieces is the greatest common divisor of the two lengths, a number with a 2,300-year-old algorithm behind it.',
        'Euclid\'s algorithm is one of the oldest programs in history, and it is astonishingly short. You are about to write a piece of ancient mathematical machinery.',
      ],
      objective:
        'Write a function `{fn}` that returns the greatest common divisor of `a` and `b`: the largest number that divides both evenly. For example, `{fn}(12, 8)` should return `4`.',
      concept: [
        'Euclid\'s insight: the gcd of `a` and `b` is the same as the gcd of `b` and `a % b` (the remainder of dividing `a` by `b`). Repeat until the remainder is `0`; the last non-zero value is the answer.',
        'The loop does this naturally: while `b` is not `0`, replace `a` with `b` and `b` with `a % b`. When `b` hits `0`, `a` holds the gcd.',
        'In Python, `a, b = b, a % b` swaps and computes in one elegant line. In JavaScript, use a temporary variable since the new `b` depends on the old `a`.',
      ],
      steps: [
        'While `b` is not `0`:',
        'Remember the current `b`.',
        'Compute the remainder `a % b`.',
        'Set `a` to the old `b`, and `b` to the remainder.',
        'When the loop ends, return `a`.',
        'Run the visible tests, then **Check & Solve**.',
      ],
      edges: [
        '`{fn}(0, 5)` returns `5`. Zero divides evenly into the other number.',
        '`{fn}(5, 0)` returns `5`.',
        'Coprime numbers share only 1: `{fn}(17, 5)` returns `1`.',
      ],
      example:
        '`{fn}(12, 8)` returns `4`. `{fn}(48, 36)` returns `12`.',
    },
    hints: [
      'Repeat: replace (a, b) with (b, a % b) until b is 0.',
      'The last non-zero value is the gcd.',
      'Watch the order when updating both values.',
    ],
  },
];

const LEVELS_PART_3: LevelSpec[] = [
  {
    slug: 'lcm',
    title: 'Least Common Multiple',
    theme: 'The Shared Beat',
    format: 'function',
    xp: 75,
    reward: { title: 'Twin Gears', icon: 'cog' },
    jsFn: 'lcm',
    pyFn: 'lcm',
    js: {
      starter: `function lcm(a, b) {
  // your code here
}
`,
      solution: `function lcm(a, b) {\n  const gcd = (x, y) => {\n    while (y) {\n      const t = y;\n      y = x % y;\n      x = t;\n    }\n    return x;\n  };\n  if (a === 0 || b === 0) return 0;\n  return (a / gcd(a, b)) * b;\n}`,
      visible: [
        { name: 'lcm(4, 6)', input: [4, 6], expected: 12 },
        { name: 'lcm(7, 5)', input: [7, 5], expected: 35 },
      ],
      hidden: [
        { name: 'lcm(0, 5)', input: [0, 5], expected: 0 },
        { name: 'lcm(1, 1)', input: [1, 1], expected: 1 },
        { name: 'lcm(12, 18)', input: [12, 18], expected: 36 },
      ],
    },
    py: {
      starter: `def lcm(a, b):
    # your code here
`,
      solution: `def lcm(a, b):\n    def gcd(x, y):\n        while y != 0:\n            x, y = y, x % y\n        return x\n    if a == 0 or b == 0:\n        return 0\n    return (a // gcd(a, b)) * b`,
      visible: [
        { name: 'lcm(4, 6)', input: [4, 6], expected: 12 },
        { name: 'lcm(7, 5)', input: [7, 5], expected: 35 },
      ],
      hidden: [
        { name: 'lcm(0, 5)', input: [0, 5], expected: 0 },
        { name: 'lcm(1, 1)', input: [1, 1], expected: 1 },
        { name: 'lcm(12, 18)', input: [12, 18], expected: 36 },
      ],
    },
    content: {
      intro: [
        'The Shared Beat is a clock tower with two gears of different sizes that must click together at the same moment. The first time they both tick together depends on their least common multiple, the smallest number both sizes divide into evenly.',
        'The least common multiple has a neat relationship with the greatest common divisor you just computed, which makes this challenge a perfect partner for the previous one.',
      ],
      objective:
        'Write a function `{fn}` that returns the least common multiple of `a` and `b`: the smallest positive number that both `a` and `b` divide into evenly. For example, `{fn}(4, 6)` should return `12`.',
      concept: [
        'The classic identity: `lcm(a, b) * gcd(a, b) = a * b`. Rearranged, `lcm(a, b) = (a / gcd(a, b)) * b`.',
        'Dividing `a` by the gcd first keeps the numbers smaller and guarantees an integer result.',
        'One guard is needed: if either input is `0`, the lcm is conventionally `0`, because dividing would otherwise go wrong.',
      ],
      steps: [
        'If either `a` or `b` is `0`, return `0`.',
        'Divide `a` by `gcd(a, b)`.',
        'Multiply that result by `b`.',
        'Return the product.',
        'Run the visible tests, then **Check & Solve**.',
      ],
      edges: [
        '`{fn}(0, 5)` returns `0`. Guard the zero case.',
        '`{fn}(1, 1)` returns `1`.',
        '`{fn}(12, 18)` returns `36`.',
      ],
      example:
        '`{fn}(4, 6)` returns `12`. `{fn}(7, 5)` returns `35`.',
    },
    hints: [
      'lcm(a, b) = (a / gcd(a, b)) * b.',
      'Guard the zero case by returning 0.',
      'Define a small gcd helper inside {fn} using the Euclidean algorithm, then apply lcm(a, b) = (a / gcd(a, b)) * b.',
    ],
  },
  {
    slug: 'times-table',
    title: 'Multiplication Table',
    theme: 'The Grid Forge',
    format: 'console',
    xp: 65,
    reward: { title: 'Tablet', icon: 'table' },
    js: {
      starter: `const n = ___INPUT___;
// your code here
`,
      solution: `const n = ___INPUT___;\nfor (let i = 1; i <= 10; i++) {\n  console.log(n + " x " + i + " = " + (n * i));\n}`,
      visible: [
        {
          name: 'Table of three',
          input: 3,
          expected: ['3 x 1 = 3', '3 x 2 = 6', '3 x 3 = 9', '3 x 4 = 12', '3 x 5 = 15', '3 x 6 = 18', '3 x 7 = 21', '3 x 8 = 24', '3 x 9 = 27', '3 x 10 = 30'],
        },
      ],
      hidden: [
        {
          name: 'Table of one',
          input: 1,
          expected: ['1 x 1 = 1', '1 x 2 = 2', '1 x 3 = 3', '1 x 4 = 4', '1 x 5 = 5', '1 x 6 = 6', '1 x 7 = 7', '1 x 8 = 8', '1 x 9 = 9', '1 x 10 = 10'],
        },
        {
          name: 'Table of seven',
          input: 7,
          expected: ['7 x 1 = 7', '7 x 2 = 14', '7 x 3 = 21', '7 x 4 = 28', '7 x 5 = 35', '7 x 6 = 42', '7 x 7 = 49', '7 x 8 = 56', '7 x 9 = 63', '7 x 10 = 70'],
        },
      ],
    },
    py: {
      starter: `n = ___INPUT___
# your code here
`,
      solution: `n = ___INPUT___\nfor i in range(1, 11):\n    print(f"{n} x {i} = {n * i}")`,
      visible: [
        {
          name: 'Table of three',
          input: 3,
          expected: ['3 x 1 = 3', '3 x 2 = 6', '3 x 3 = 9', '3 x 4 = 12', '3 x 5 = 15', '3 x 6 = 18', '3 x 7 = 21', '3 x 8 = 24', '3 x 9 = 27', '3 x 10 = 30'],
        },
      ],
      hidden: [
        {
          name: 'Table of one',
          input: 1,
          expected: ['1 x 1 = 1', '1 x 2 = 2', '1 x 3 = 3', '1 x 4 = 4', '1 x 5 = 5', '1 x 6 = 6', '1 x 7 = 7', '1 x 8 = 8', '1 x 9 = 9', '1 x 10 = 10'],
        },
        {
          name: 'Table of seven',
          input: 7,
          expected: ['7 x 1 = 7', '7 x 2 = 14', '7 x 3 = 21', '7 x 4 = 28', '7 x 5 = 35', '7 x 6 = 42', '7 x 7 = 49', '7 x 8 = 56', '7 x 9 = 63', '7 x 10 = 70'],
        },
      ],
    },
    content: {
      intro: [
        'The Grid Forge prints a multiplication table for every new sector: ten rows, from `n x 1` up to `n x 10`. The printer\'s firmware is corrupt, so you are writing the loop that regenerates the whole table from a single starting number.',
        'This challenge combines two skills: a counting loop and building a string that includes computed values. It is also the first one where the output format itself is strictly judged.',
      ],
      objective:
        'Print the multiplication table for `n`: ten lines of the form `n x i = n*i`, for every `i` from `1` to `10`. The variable `n` is already defined for you. Do not change the first line.',
      concept: [
        'Loop `i` from 1 to 10. On each pass, compute `n * i` and print a line that shows the multiplier, the multiplicand, and the product.',
        'The format must be exactly `n x i = product`, with spaces around the `x` and the `=`.',
        'In JavaScript, build the line by concatenation: `n + " x " + i + " = " + (n * i)`. In Python, an f-string does it cleanly: `f"{n} x {i} = {n * i}"`.',
      ],
      steps: [
        'Write a loop that counts `i` from `1` to `10`.',
        'Compute the product `n * i`.',
        'Print the line in the exact format `n x i = product`.',
        'Run the visible test (table of 3) and press **Check & Solve**.',
      ],
      edges: [
        'The table always has exactly ten lines, from `i = 1` to `i = 10`.',
        'Spacing is part of the expected output: `3 x 1 = 3`, not `3x1=3`.',
        'Every product must be correct, including the last row.',
      ],
      example:
        'For `n` = 3, the first line is `3 x 1 = 3` and the last line is `3 x 10 = 30`.',
    },
    hints: [
      'Loop from 1 to 10.',
      'Build each line as `n x i = (n * i)` with spaces around `x` and `=`.',
      'Python: use an f-string; JavaScript: use concatenation.',
    ],
  },
  {
    slug: 'pyramid',
    title: 'Pyramid Printer',
    theme: 'The Grand Hall',
    format: 'console',
    xp: 70,
    reward: { title: 'Pyramid Stone', icon: 'triangle' },
    js: {
      starter: `const n = ___INPUT___;
// your code here
`,
      solution: `const n = ___INPUT___;\nfor (let i = 1; i <= n; i++) {\n  console.log(" ".repeat(n - i) + "*".repeat(2 * i - 1));\n}`,
      visible: [{ name: 'Pyramid of three', input: 3, expected: ['  *', ' ***', '*****'] }],
      hidden: [
        { name: 'Pyramid of one', input: 1, expected: ['*'] },
        { name: 'Pyramid of two', input: 2, expected: [' *', '***'] },
      ],
    },
    py: {
      starter: `n = ___INPUT___
# your code here
`,
      solution: `n = ___INPUT___\nfor i in range(1, n + 1):\n    print(" " * (n - i) + "*" * (2 * i - 1))`,
      visible: [{ name: 'Pyramid of three', input: 3, expected: ['  *', ' ***', '*****'] }],
      hidden: [
        { name: 'Pyramid of one', input: 1, expected: ['*'] },
        { name: 'Pyramid of two', input: 2, expected: [' *', '***'] },
      ],
    },
    content: {
      intro: [
        'The Grand Hall\'s ceiling is decorated with rows of light-tiles arranged in a pyramid. The maintenance droids need a program that reproduces the pattern for any hall size, and they refuse to draw it by hand ever again.',
        'Printing shapes with loops is the classic way to understand how spacing and repetition combine, and it makes your output feel like real art.',
      ],
      objective:
        'Print a pyramid of height `n` made of `*` characters. Row 1 has one star, and each row adds two more stars, centered with spaces so the pyramid is symmetrical. The variable `n` is already defined for you. Do not change the first line.',
      concept: [
        'For row number `i` (starting at 1), the number of stars is `2 * i - 1`, and the number of leading spaces is `n - i`.',
        'So row 1 of a height-3 pyramid has `3 - 1 = 2` spaces and `1` star: `  *`. Row 2 has 1 space and 3 stars: ` ***`. Row 3 has 0 spaces and 5 stars: `*****`.',
        'Both languages can repeat a string: JavaScript\'s `" ".repeat(n - i)` and `"*".repeat(2 * i - 1)`; Python\'s `" " * (n - i)` and `"*" * (2 * i - 1)`.',
      ],
      steps: [
        'Write a loop where `i` goes from `1` to `n`.',
        'For each row, print `n - i` spaces followed by `2 * i - 1` stars, with no extra space between them.',
        'In JavaScript use `.repeat()`; in Python use the `*` string multiplier.',
        'Run the visible test (pyramid of 3) and press **Check & Solve**.',
      ],
      edges: [
        'A pyramid of height 1 is exactly one star: `*`.',
        'Height 2 is ` *` then `***`.',
        'The spacing must be exact; the visible test compares character for character.',
      ],
      example:
        'For `n` = 3, the output is exactly `  *`, ` ***`, `*****`. One row per line.',
    },
    hints: [
      'Row i has 2*i - 1 stars.',
      'Row i has n - i leading spaces.',
      'Repeat strings with `.repeat()` (JS) or `*` (Python).',
    ],
  },
  {
    slug: 'deep-vault',
    title: 'The Deep Vault',
    theme: 'The Deep Vault',
    format: 'visual',
    xp: 70,
    reward: { title: 'Vault Seal', icon: 'lock' },
    js: {
      starter: `// Set the PIN, advance, then unlock.
// scene.setPin("...")  scene.move(3)  scene.unlock()
`,
      solution: `scene.setPin("9-4-2-8");\nscene.move(3);\nscene.unlock();`,
      visible: [
        {
          name: 'The deep descent',
          expected: [
            { type: 'setPin', arg: '9-4-2-8' },
            { type: 'move', arg: 3 },
            { type: 'unlock' },
          ],
        },
      ],
      hidden: [{ name: 'No shortcuts', forbidden: ['spin'] }],
    },
    py: {
      starter: `# Set the PIN, advance, then unlock.
# scene.set_pin("...")  scene.move(3)  scene.unlock()
`,
      solution: `scene.set_pin("9-4-2-8")\nscene.move(3)\nscene.unlock()`,
      visible: [
        {
          name: 'The deep descent',
          expected: [
            { type: 'setPin', arg: '9-4-2-8' },
            { type: 'move', arg: 3 },
            { type: 'unlock' },
          ],
        },
      ],
      hidden: [{ name: 'No shortcuts', forbidden: ['spin'] }],
    },
    content: {
      intro: [
        'Deeper than the first vault, the Deep Vault sits at the bottom of a long corridor. Its lock needs a PIN, but the keypad is positioned beyond three security pylons; you must approach before you can unlock.',
        'This challenge strings together the skills from your first two vault missions: a PIN, a movement, and the final unlock, all in one precise sequence.',
      ],
      objective:
        'Control the `scene` object: set the PIN to `"9-4-2-8"`, move forward **3** steps, and then call `scene.unlock()`.',
      concept: [
        'You can call as many scene methods as you like, and each one is recorded in order. The checker verifies the full sequence, so the order and the arguments both matter.',
        'In JavaScript use `scene.setPin`, `scene.move`, and `scene.unlock`. In Python the PIN method is snake_case: `scene.set_pin`, while `move` and `unlock` keep the same names.',
      ],
      steps: [
        'Set the PIN first: `scene.setPin("9-4-2-8")` (JS) or `scene.set_pin("9-4-2-8")` (Python).',
        'Move forward 3 steps: `scene.move(3)`.',
        'Finish with the unlock: `scene.unlock()`.',
        'Watch the scene preview, then press **Check & Solve**.',
      ],
      edges: [
        'The PIN must be entered before the move and the unlock.',
        'The move argument must be exactly `3`.',
        'Do not call `scene.spin()`; the hidden test forbids it.',
      ],
      example:
        'The expected sequence is: set PIN to `9-4-2-8`, move 3 steps, unlock.',
    },
    hints: [
      'Set the PIN first.',
      'Then move 3 steps with `scene.move(3)`.',
      'Finish with `scene.unlock()`.',
    ],
  },
  {
    slug: 'caesar',
    title: 'Caesar Cipher',
    theme: 'The Cipher Wheel',
    format: 'function',
    xp: 80,
    reward: { title: 'Cipher Wheel', icon: 'wheel' },
    jsFn: 'caesar',
    pyFn: 'caesar',
    js: {
      starter: `function caesar(text, shift) {
  // your code here
}
`,
      solution: `function caesar(text, shift) {\n  let out = "";\n  for (let i = 0; i < text.length; i++) {\n    const code = text.charCodeAt(i);\n    if (code >= 65 && code <= 90) {\n      out += String.fromCharCode(((code - 65 + shift) % 26) + 65);\n    } else if (code >= 97 && code <= 122) {\n      out += String.fromCharCode(((code - 97 + shift) % 26) + 97);\n    } else {\n      out += text[i];\n    }\n  }\n  return out;\n}`,
      visible: [
        { name: 'caesar("abc", 1)', input: ['abc', 1], expected: 'bcd' },
        { name: 'caesar("xyz", 3)', input: ['xyz', 3], expected: 'abc' },
      ],
      hidden: [
        { name: 'caesar("Echo", 2)', input: ['Echo', 2], expected: 'Gejq' },
        { name: 'caesar("a b", 1)', input: ['a b', 1], expected: 'b c' },
        { name: 'caesar("zzz", 1)', input: ['zzz', 1], expected: 'aaa' },
      ],
    },
    py: {
      starter: `def caesar(text, shift):
    # your code here
`,
      solution: `def caesar(text, shift):\n    out = ""\n    for ch in text:\n        if ch.isupper():\n            out += chr((ord(ch) - 65 + shift) % 26 + 65)\n        elif ch.islower():\n            out += chr((ord(ch) - 97 + shift) % 26 + 97)\n        else:\n            out += ch\n    return out`,
      visible: [
        { name: 'caesar("abc", 1)', input: ['abc', 1], expected: 'bcd' },
        { name: 'caesar("xyz", 3)', input: ['xyz', 3], expected: 'abc' },
      ],
      hidden: [
        { name: 'caesar("Echo", 2)', input: ['Echo', 2], expected: 'Gejq' },
        { name: 'caesar("a b", 1)', input: ['a b', 1], expected: 'b c' },
        { name: 'caesar("zzz", 1)', input: ['zzz', 1], expected: 'aaa' },
      ],
    },
    content: {
      intro: [
        'The Cipher Wheel is a device from the ancient world: a rotating ring that shifts every letter of a message forward by a fixed amount. The grid\'s archivists still use it to protect old records, but they have lost the mechanical wheel and need a function that reproduces it.',
        'This is the legendary Caesar cipher, and it introduces the idea of working with characters as numbers, which is the gateway to all of cryptography.',
      ],
      objective:
        'Write a function `{fn}` that takes `text` and a positive `shift`, and returns the text with every letter shifted forward by `shift` places in the alphabet. Letters wrap around from `z` to `a`, case is preserved, and non-letter characters stay unchanged. For example, `{fn}("abc", 1)` should return `"bcd"`.',
      concept: [
        'Every character has a numeric code. In JavaScript, `text.charCodeAt(i)` gives the code and `String.fromCharCode(code)` builds a character from a code. In Python, `ord(ch)` and `chr(code)` do the same.',
        'Uppercase letters occupy codes 65-90; lowercase letters 97-122. To shift a letter, subtract its base (65 or 97), add the shift, take the result modulo 26 to wrap around the alphabet, then add the base back.',
        'Anything that is not a letter (spaces, punctuation, digits) passes through unchanged.',
      ],
      steps: [
        'Create an empty string `out` to build the result.',
        'Loop through every character of `text`.',
        'If it is an uppercase letter, shift it within 65-90 and append the result.',
        'If it is a lowercase letter, shift it within 97-122 and append the result.',
        'Otherwise, append the character unchanged.',
        'Return `out`.',
        'Run the visible tests, then **Check & Solve**.',
      ],
      edges: [
        'Wrapping works: `{fn}("xyz", 3)` returns `"abc"`.',
        'Case is preserved: `{fn}("Echo", 2)` returns `"Gejq"`.',
        'Spaces stay put: `{fn}("a b", 1)` returns `"b c"`.',
      ],
      example:
        '`{fn}("abc", 1)` returns `"bcd"`. `{fn}("zzz", 1)` returns `"aaa"`.',
    },
    hints: [
      'Characters have numeric codes; shift the code, then convert back.',
      'Use modulo 26 so letters wrap from z back to a.',
      'Check uppercase and lowercase ranges separately; leave other characters alone.',
    ],
  },
  {
    slug: 'anagram',
    title: 'Anagram Checker',
    theme: 'The Scramble Den',
    format: 'function',
    xp: 75,
    reward: { title: 'Scrambled Sigil', icon: 'shuffle' },
    jsFn: 'isAnagram',
    pyFn: 'is_anagram',
    js: {
      starter: `function isAnagram(a, b) {
  // your code here
}
`,
      solution: `function isAnagram(a, b) {\n  const norm = (s) => s.toLowerCase().split('').sort().join('');\n  return norm(a) === norm(b);\n}`,
      visible: [
        { name: 'isAnagram("listen", "silent")', input: ['listen', 'silent'], expected: true },
        { name: 'isAnagram("echo", "choe")', input: ['echo', 'choe'], expected: true },
      ],
      hidden: [
        { name: 'isAnagram("", "")', input: ['', ''], expected: true },
        { name: 'isAnagram("abc", "abd")', input: ['abc', 'abd'], expected: false },
        { name: 'isAnagram("Echo", "Choe")', input: ['Echo', 'Choe'], expected: true },
      ],
    },
    py: {
      starter: `def is_anagram(a, b):
    # your code here
`,
      solution: `def is_anagram(a, b):\n    return sorted(a.lower()) == sorted(b.lower())`,
      visible: [
        { name: 'is_anagram("listen", "silent")', input: ['listen', 'silent'], expected: true },
        { name: 'is_anagram("echo", "choe")', input: ['echo', 'choe'], expected: true },
      ],
      hidden: [
        { name: 'is_anagram("", "")', input: ['', ''], expected: true },
        { name: 'is_anagram("abc", "abd")', input: ['abc', 'abd'], expected: false },
        { name: 'is_anagram("Echo", "Choe")', input: ['Echo', 'Choe'], expected: true },
      ],
    },
    content: {
      intro: [
        'The Scramble Den scrambles the letters of every password before letting agents in; the doorman knows the trick: two words that use the same letters are really the same word. Your job is to write the doorman\'s brain: a function that decides if two strings are anagrams.',
        'Anagram detection is a classic interview-style problem with a beautifully simple solution once you spot the trick.',
      ],
      objective:
        'Write a function `{fn}` that returns `true` when `a` and `b` are anagrams: made of exactly the same letters, ignoring case. It returns `false` otherwise. For example, `{fn}("listen", "silent")` should return `true`.',
      concept: [
        'The trick: if you sort the letters of two strings, anagrams become identical. `"listen"` sorted is `"eilnst"`, and `"silent"` sorted is also `"eilnst"`.',
        'Normalize case first with `toLowerCase()` (JS) or `lower()` (Python), then split into characters, sort, and compare.',
        'In JavaScript: `s.toLowerCase().split(\'\').sort().join(\'\')`. In Python: `sorted(s.lower())` returns a sorted list directly.',
      ],
      steps: [
        'Lowercase both strings.',
        'Sort the characters of each string.',
        'Return whether the two sorted results are equal.',
        'Run the visible tests, then **Check & Solve**.',
      ],
      edges: [
        'Two empty strings are anagrams: `{fn}("", "")` returns `true`.',
        'Different letters fail: `{fn}("abc", "abd")` returns `false`.',
        'Case is ignored: `{fn}("Echo", "Choe")` returns `true`.',
      ],
      example:
        '`{fn}("listen", "silent")` returns `true`. `{fn}("echo", "choe")` returns `true`.',
    },
    hints: [
      'Sort the characters of both strings and compare.',
      'Lowercase both strings first so case does not matter.',
      'Equal lengths are not enough. The sorted letters must match.',
    ],
  },
  {
    slug: 'unique',
    title: 'Unique Squad',
    theme: 'The One of a Kind',
    format: 'function',
    xp: 70,
    reward: { title: 'Unique Token', icon: 'star' },
    jsFn: 'unique',
    pyFn: 'unique',
    js: {
      starter: `function unique(arr) {
  // your code here
}
`,
      solution: `function unique(arr) {\n  const seen = [];\n  for (const v of arr) {\n    if (!seen.includes(v)) seen.push(v);\n  }\n  return seen;\n}`,
      visible: [
        { name: 'unique([1, 2, 2, 3])', input: [[1, 2, 2, 3]], expected: [1, 2, 3] },
        { name: 'unique([])', input: [[]], expected: [] },
      ],
      hidden: [
        { name: 'unique([1, 1, 1])', input: [[1, 1, 1]], expected: [1] },
        { name: 'unique(["a", "b", "a"])', input: [['a', 'b', 'a']], expected: ['a', 'b'] },
        { name: 'unique([5, 5, 5, 5])', input: [[5, 5, 5, 5]], expected: [5] },
      ],
    },
    py: {
      starter: `def unique(arr):
    # your code here
`,
      solution: `def unique(arr):\n    out = []\n    for v in arr:\n        if v not in out:\n            out.append(v)\n    return out`,
      visible: [
        { name: 'unique([1, 2, 2, 3])', input: [[1, 2, 2, 3]], expected: [1, 2, 3] },
        { name: 'unique([])', input: [[]], expected: [] },
      ],
      hidden: [
        { name: 'unique([1, 1, 1])', input: [[1, 1, 1]], expected: [1] },
        { name: 'unique(["a", "b", "a"])', input: [['a', 'b', 'a']], expected: ['a', 'b'] },
        { name: 'unique([5, 5, 5, 5])', input: [[5, 5, 5, 5]], expected: [5] },
      ],
    },
    content: {
      intro: [
        'The One of a Kind registry is compiling the definitive list of unique visitor IDs. The raw logs are full of repeats, and the registry wants each ID to appear exactly once, keeping the first appearance\'s position.',
        'Removing duplicates while preserving order is a task you will meet again and again: in data cleaning, in search results, and in recommendation systems.',
      ],
      objective:
        'Write a function `{fn}` that takes an array and returns a new array with all duplicate values removed, keeping only the first occurrence of each value in its original order. For example, `{fn}([1, 2, 2, 3])` should return `[1, 2, 3]`.',
      concept: [
        'The classic approach: build a new, empty array. Walk through the input, and only add a value if it is not already in the new array.',
        'Membership tests do the work: JavaScript\'s `seen.includes(v)` and Python\'s `v not in seen`.',
        'This keeps the order of first appearances automatically, because you only ever append.',
      ],
      steps: [
        'Create an empty array `seen` for the results.',
        'Loop through every value in `arr`.',
        'If the value is not already in `seen`, add it.',
        'Return `seen`.',
        'Run the visible tests, then **Check & Solve**.',
      ],
      edges: [
        'An empty array returns an empty array.',
        'All-identical values collapse to one: `{fn}([5, 5, 5, 5])` returns `[5]`.',
        'Strings are deduplicated the same way: `{fn}(["a", "b", "a"])` returns `["a", "b"]`.',
      ],
      example:
        '`{fn}([1, 2, 2, 3])` returns `[1, 2, 3]`. `{fn}([1, 1, 1])` returns `[1]`.',
    },
    hints: [
      'Build a fresh array and add only unseen values.',
      'Check membership with `includes` (JS) or `in` (Python).',
      'Order of first appearance is preserved automatically.',
    ],
  },
  {
    slug: 'flatten',
    title: 'Flatten the Array',
    theme: 'The Press',
    format: 'function',
    xp: 75,
    reward: { title: 'Press Plate', icon: 'layers' },
    jsFn: 'flatten',
    pyFn: 'flatten',
    js: {
      starter: `function flatten(arr) {
  // your code here
}
`,
      solution: `function flatten(arr) {\n  return [].concat(...arr);\n}`,
      visible: [
        { name: 'flatten([[1, 2], [3]])', input: [[[1, 2], [3]]], expected: [1, 2, 3] },
        { name: 'flatten([[1], [2], [3]])', input: [[[1], [2], [3]]], expected: [1, 2, 3] },
      ],
      hidden: [
        { name: 'flatten([])', input: [[]], expected: [] },
        { name: 'flatten([[],[1]])', input: [[[], [1]]], expected: [1] },
        { name: 'flatten([[1, 2, 3]])', input: [[[1, 2, 3]]], expected: [1, 2, 3] },
      ],
    },
    py: {
      starter: `def flatten(arr):
    # your code here
`,
      solution: `def flatten(arr):\n    out = []\n    for sub in arr:\n        out.extend(sub)\n    return out`,
      visible: [
        { name: 'flatten([[1, 2], [3]])', input: [[[1, 2], [3]]], expected: [1, 2, 3] },
        { name: 'flatten([[1], [2], [3]])', input: [[[1], [2], [3]]], expected: [1, 2, 3] },
      ],
      hidden: [
        { name: 'flatten([])', input: [[]], expected: [] },
        { name: 'flatten([[],[1]])', input: [[[], [1]]], expected: [1] },
        { name: 'flatten([[1, 2, 3]])', input: [[[1, 2, 3]]], expected: [1, 2, 3] },
      ],
    },
    content: {
      intro: [
        'The Press squashes nested crates into a single layer for shipping. The warehouse feeds it crates of crates, and it must produce one flat list of every item, in order.',
        'Flattening a nested structure is a gentle first step into the world of working with data that is shaped in layers, the kind you will meet again in JSON documents.',
      ],
      objective:
        'Write a function `{fn}` that takes an array of arrays and returns a single array containing all of the inner values in order. For example, `{fn}([[1, 2], [3]])` should return `[1, 2, 3]`.',
      concept: [
        'The input is a list where every element is itself a list. You must gather all the elements of all the inner lists into one flat list.',
        'In Python, `out.extend(sub)` appends every element of `sub` to `out`, which is perfect for this. In JavaScript, `[].concat(...arr)` spreads all the inner arrays into one new array and flattens a single level.',
      ],
      steps: [
        'Create an empty array `out`.',
        'Loop through each inner array in `arr`.',
        'Add all of that inner array\'s elements to `out` (not the inner array itself).',
        'Return `out`.',
        'Run the visible tests, then **Check & Solve**.',
      ],
      edges: [
        'An empty array of arrays returns an empty array.',
        'Empty inner arrays contribute nothing: `{fn}([[], [1]])` returns `[1]`.',
        'A single inner array flattens to its contents.',
      ],
      example:
        '`{fn}([[1, 2], [3]])` returns `[1, 2, 3]`. `{fn}([[1], [2], [3]])` returns `[1, 2, 3]`.',
    },
    hints: [
      'Loop over the inner arrays and add their elements.',
      'Python: use `out.extend(sub)`; JavaScript: `[].concat(...arr)`.',
      'Do not push the inner arrays themselves.',
    ],
  },
  {
    slug: 'word-frequency',
    title: 'Word Frequency',
    theme: 'The Census',
    format: 'function',
    xp: 80,
    reward: { title: 'Census Scroll', icon: 'scroll' },
    jsFn: 'wordFrequency',
    pyFn: 'word_frequency',
    js: {
      starter: `function wordFrequency(text) {
  // your code here
}
`,
      solution: `function wordFrequency(text) {\n  const counts = {};\n  const words = text.trim().split(/\\s+/).filter(Boolean);\n  for (const w of words) {\n    const k = w.toLowerCase();\n    counts[k] = (counts[k] ?? 0) + 1;\n  }\n  return counts;\n}`,
      visible: [
        { name: 'wordFrequency("echo echo hey")', input: ['echo echo hey'], expected: { echo: 2, hey: 1 } },
        { name: 'wordFrequency("")', input: [''], expected: {} },
      ],
      hidden: [
        { name: 'wordFrequency("a b a")', input: ['a b a'], expected: { a: 2, b: 1 } },
        { name: 'wordFrequency("hey hey hey")', input: ['hey hey hey'], expected: { hey: 3 } },
      ],
    },
    py: {
      starter: `def word_frequency(text):
    # your code here
`,
      solution: `def word_frequency(text):\n    counts = {}\n    for w in text.split():\n        k = w.lower()\n        counts[k] = counts.get(k, 0) + 1\n    return counts`,
      visible: [
        { name: 'word_frequency("echo echo hey")', input: ['echo echo hey'], expected: { echo: 2, hey: 1 } },
        { name: 'word_frequency("")', input: [''], expected: {} },
      ],
      hidden: [
        { name: 'word_frequency("a b a")', input: ['a b a'], expected: { a: 2, b: 1 } },
        { name: 'word_frequency("hey hey hey")', input: ['hey hey hey'], expected: { hey: 3 } },
      ],
    },
    content: {
      intro: [
        'The Census bureau must count how many times every word appears in the grid\'s public chatter. The report it produces is a dictionary: each word, paired with how often it showed up.',
        'Counting occurrences with a dictionary (or object) is a cornerstone of data analysis, from word clouds to search rankings.',
      ],
      objective:
        'Write a function `{fn}` that takes a string of space-separated words and returns an object mapping each word (in lowercase) to the number of times it appears. For example, `{fn}("echo echo hey")` should return `{ echo: 2, hey: 1 }`.',
      concept: [
        'Split the text into words, then count each one in a dictionary. The keys are the words; the values are the running counts.',
        'The pattern for "increment a counter in a dictionary" is: get the current count (defaulting to 0), add 1, store it back. In JavaScript, `counts[k] = (counts[k] ?? 0) + 1`; in Python, `counts[k] = counts.get(k, 0) + 1`.',
        'Normalize to lowercase so `Echo` and `echo` count as the same word.',
      ],
      steps: [
        'Create an empty object/dictionary `counts`.',
        'Split the text into words.',
        'For each word, lowercase it to get the key.',
        'Set its count in `counts` to one more than its current value (starting from 0).',
        'Return `counts`.',
        'Run the visible tests, then **Check & Solve**.',
      ],
      edges: [
        'An empty string returns an empty object.',
        'Words are case-insensitive: the key is the lowercase form.',
        'Repeated words accumulate their true total.',
      ],
      example:
        '`{fn}("echo echo hey")` returns `{ echo: 2, hey: 1 }`. `{fn}("a b a")` returns `{ a: 2, b: 1 }`.',
    },
    hints: [
      'Split the text into words and loop over them.',
      'Store counts in a dictionary keyed by the lowercase word.',
      'Get the current count (default 0), add 1, store it back.',
    ],
  },
  {
    slug: 'two-sum',
    title: 'Two Sum',
    theme: 'The Pairing Puzzle',
    format: 'function',
    xp: 85,
    reward: { title: 'Pair Bond', icon: 'link' },
    jsFn: 'twoSum',
    pyFn: 'two_sum',
    js: {
      starter: `function twoSum(nums, target) {
  // your code here
}
`,
      solution: `function twoSum(nums, target) {\n  for (let i = 0; i < nums.length; i++) {\n    for (let j = i + 1; j < nums.length; j++) {\n      if (nums[i] + nums[j] === target) return [i, j];\n    }\n  }\n  return [];\n}`,
      visible: [
        { name: 'twoSum([2, 7, 11, 15], 9)', input: [[2, 7, 11, 15], 9], expected: [0, 1] },
        { name: 'twoSum([3, 2, 4], 6)', input: [[3, 2, 4], 6], expected: [1, 2] },
      ],
      hidden: [
        { name: 'twoSum([1, 5, 7, 9], 10)', input: [[1, 5, 7, 9], 10], expected: [0, 3] },
        { name: 'twoSum([0, 4, 3, 0], 0)', input: [[0, 4, 3, 0], 0], expected: [0, 3] },
        { name: 'twoSum([-3, 4, 3, 90], 0)', input: [[-3, 4, 3, 90], 0], expected: [0, 2] },
      ],
    },
    py: {
      starter: `def two_sum(nums, target):
    # your code here
`,
      solution: `def two_sum(nums, target):\n    for i in range(len(nums)):\n        for j in range(i + 1, len(nums)):\n            if nums[i] + nums[j] == target:\n                return [i, j]\n    return []`,
      visible: [
        { name: 'two_sum([2, 7, 11, 15], 9)', input: [[2, 7, 11, 15], 9], expected: [0, 1] },
        { name: 'two_sum([3, 2, 4], 6)', input: [[3, 2, 4], 6], expected: [1, 2] },
      ],
      hidden: [
        { name: 'two_sum([1, 5, 7, 9], 10)', input: [[1, 5, 7, 9], 10], expected: [0, 3] },
        { name: 'two_sum([0, 4, 3, 0], 0)', input: [[0, 4, 3, 0], 0], expected: [0, 3] },
        { name: 'two_sum([-3, 4, 3, 90], 0)', input: [[-3, 4, 3, 90], 0], expected: [0, 2] },
      ],
    },
    content: {
      intro: [
        'The Pairing Puzzle presents a tray of numbered tiles and a target sum. Your task: find two tiles whose values add up to the target and report their positions. The catch is you may not use the same tile twice.',
        'This is one of the most famous coding problems in the world, the kind that appears in interviews everywhere. The brute-force approach is perfectly fine at this scale.',
      ],
      objective:
        'Write a function `{fn}` that takes an array `nums` and a `target` number, and returns an array of two indices `[i, j]` (with `i < j`) whose values add up to `target`. If no pair exists, return an empty array. For example, `{fn}([2, 7, 11, 15], 9)` should return `[0, 1]`.',
      concept: [
        'Nested loops let you try every pair exactly once: the outer loop fixes the first index `i`, and the inner loop tries every later index `j`. That guarantees `i < j` and never reuses an element.',
        'For each pair, check whether `nums[i] + nums[j]` equals the target. The moment you find a match, return the pair.',
        'The return value must be an array of two numbers. If the loop finishes without a match, return an empty array.',
      ],
      steps: [
        'Write an outer loop over index `i`.',
        'Write an inner loop over index `j`, starting at `i + 1`.',
        'If `nums[i] + nums[j]` equals the target, return `[i, j]`.',
        'If no pair matches, return `[]`.',
        'Run the visible tests, then **Check & Solve**.',
      ],
      edges: [
        'Duplicate values are fine: `{fn}([1, 5, 5, 9], 10)` returns `[1, 2]`.',
        'Negative numbers work: `{fn}([-3, 4, 3, 90], 0)` returns `[0, 2]`.',
        'Zeros pair up: `{fn}([0, 4, 3, 0], 0)` returns `[0, 3]`.',
      ],
      example:
        '`{fn}([2, 7, 11, 15], 9)` returns `[0, 1]` because `2 + 7 = 9`.',
    },
    hints: [
      'Use two nested loops to try every pair.',
      'The inner loop should start after the outer index.',
      'Return the pair of indices immediately when found.',
    ],
  },
  {
    slug: 'chunk',
    title: 'Array Chunks',
    theme: 'The Crate Loader',
    format: 'function',
    xp: 80,
    reward: { title: 'Crate Stamp', icon: 'box' },
    jsFn: 'chunk',
    pyFn: 'chunk',
    js: {
      starter: `function chunk(arr, size) {
  // your code here
}
`,
      solution: `function chunk(arr, size) {\n  const out = [];\n  for (let i = 0; i < arr.length; i += size) {\n    out.push(arr.slice(i, i + size));\n  }\n  return out;\n}`,
      visible: [
        { name: 'chunk([1, 2, 3, 4], 2)', input: [[1, 2, 3, 4], 2], expected: [[1, 2], [3, 4]] },
        { name: 'chunk([1, 2, 3], 2)', input: [[1, 2, 3], 2], expected: [[1, 2], [3]] },
      ],
      hidden: [
        { name: 'chunk([], 2)', input: [[], 2], expected: [] },
        { name: 'chunk([1], 1)', input: [[1], 1], expected: [[1]] },
        { name: 'chunk([1, 2, 3, 4, 5], 3)', input: [[1, 2, 3, 4, 5], 3], expected: [[1, 2, 3], [4, 5]] },
      ],
    },
    py: {
      starter: `def chunk(arr, size):
    # your code here
`,
      solution: `def chunk(arr, size):\n    return [arr[i:i + size] for i in range(0, len(arr), size)]`,
      visible: [
        { name: 'chunk([1, 2, 3, 4], 2)', input: [[1, 2, 3, 4], 2], expected: [[1, 2], [3, 4]] },
        { name: 'chunk([1, 2, 3], 2)', input: [[1, 2, 3], 2], expected: [[1, 2], [3]] },
      ],
      hidden: [
        { name: 'chunk([], 2)', input: [[], 2], expected: [] },
        { name: 'chunk([1], 1)', input: [[1], 1], expected: [[1]] },
        { name: 'chunk([1, 2, 3, 4, 5], 3)', input: [[1, 2, 3, 4, 5], 3], expected: [[1, 2, 3], [4, 5]] },
      ],
    },
    content: {
      intro: [
        'The Crate Loader packs loose items into crates of a fixed size. Each crate holds at most `size` items, the last crate may be smaller, and the order of items must never change.',
        'Grouping a list into fixed-size slices is a handy utility. It powers pagination, batching, and grid layouts.',
      ],
      objective:
        'Write a function `{fn}` that takes an array and a chunk `size`, and returns an array of arrays where each inner array holds at most `size` consecutive items from the original. For example, `{fn}([1, 2, 3, 4], 2)` should return `[[1, 2], [3, 4]]`.',
      concept: [
        'Walk through the array in steps of `size`. At each step, take the slice from the current position to the current position plus `size`.',
        'In JavaScript, `arr.slice(i, i + size)` gives the chunk, and the loop advances by `size` each time. In Python, `arr[i:i + size]` does the same, elegantly written as a comprehension.',
        'The final chunk may be shorter than `size`. Slicing simply returns whatever remains.',
      ],
      steps: [
        'Create an empty array `out`.',
        'Loop over the array in steps of `size`.',
        'At each step, slice out the next chunk and add it to `out`.',
        'Return `out`.',
        'Run the visible tests, then **Check & Solve**.',
      ],
      edges: [
        'An empty array produces no chunks: `{fn}([], 2)` returns `[]`.',
        'A chunk size of 1 produces one chunk per item: `{fn}([1], 1)` returns `[[1]]`.',
        'The last chunk may be smaller than the size: `{fn}([1, 2, 3, 4, 5], 3)` returns `[[1, 2, 3], [4, 5]]`.',
      ],
      example:
        '`{fn}([1, 2, 3, 4], 2)` returns `[[1, 2], [3, 4]]`. `{fn}([1, 2, 3], 2)` returns `[[1, 2], [3]]`.',
    },
    hints: [
      'Walk the array in steps of `size`.',
      'Slice each chunk with `arr.slice(i, i + size)` (JS) or `arr[i:i+size]` (Python).',
      'The last chunk may be shorter than `size`.',
    ],
  },
  {
    slug: 'merge-sorted',
    title: 'Merge the Sorted',
    theme: 'The Merge Station',
    format: 'function',
    xp: 85,
    reward: { title: 'Merge Key', icon: 'merge' },
    jsFn: 'mergeSorted',
    pyFn: 'merge_sorted',
    js: {
      starter: `function mergeSorted(a, b) {
  // your code here
}
`,
      solution: `function mergeSorted(a, b) {\n  const out = [];\n  let i = 0, j = 0;\n  while (i < a.length && j < b.length) {\n    if (a[i] <= b[j]) { out.push(a[i]); i++; }\n    else { out.push(b[j]); j++; }\n  }\n  while (i < a.length) { out.push(a[i]); i++; }\n  while (j < b.length) { out.push(b[j]); j++; }\n  return out;\n}`,
      visible: [
        { name: 'mergeSorted([1, 3, 5], [2, 4])', input: [[1, 3, 5], [2, 4]], expected: [1, 2, 3, 4, 5] },
        { name: 'mergeSorted([], [1, 2])', input: [[], [1, 2]], expected: [1, 2] },
      ],
      hidden: [
        { name: 'mergeSorted([1, 2, 3], [])', input: [[1, 2, 3], []], expected: [1, 2, 3] },
        { name: 'mergeSorted([], [])', input: [[], []], expected: [] },
        { name: 'mergeSorted([1, 1, 3], [1, 2])', input: [[1, 1, 3], [1, 2]], expected: [1, 1, 1, 2, 3] },
      ],
    },
    py: {
      starter: `def merge_sorted(a, b):
    # your code here
`,
      solution: `def merge_sorted(a, b):\n    out = []\n    i = j = 0\n    while i < len(a) and j < len(b):\n        if a[i] <= b[j]:\n            out.append(a[i]); i += 1\n        else:\n            out.append(b[j]); j += 1\n    out.extend(a[i:])\n    out.extend(b[j:])\n    return out`,
      visible: [
        { name: 'merge_sorted([1, 3, 5], [2, 4])', input: [[1, 3, 5], [2, 4]], expected: [1, 2, 3, 4, 5] },
        { name: 'merge_sorted([], [1, 2])', input: [[], [1, 2]], expected: [1, 2] },
      ],
      hidden: [
        { name: 'merge_sorted([1, 2, 3], [])', input: [[1, 2, 3], []], expected: [1, 2, 3] },
        { name: 'merge_sorted([], [])', input: [[], []], expected: [] },
        { name: 'merge_sorted([1, 1, 3], [1, 2])', input: [[1, 1, 3], [1, 2]], expected: [1, 1, 1, 2, 3] },
      ],
    },
    content: {
      intro: [
        'The Merge Station combines two already-sorted conveyor belts into one single sorted line. Both belts are tidy, but nobody wants to re-sort the whole output. The trick is to weave the two sorted lists together.',
        'Merging two sorted lists is the beating heart of merge sort, one of the most important sorting algorithms ever devised.',
      ],
      objective:
        'Write a function `{fn}` that takes two sorted arrays, `a` and `b`, and returns a single sorted array containing all their elements. For example, `{fn}([1, 3, 5], [2, 4])` should return `[1, 2, 3, 4, 5]`.',
      concept: [
        'Keep two pointers, `i` for `a` and `j` for `b`. Repeatedly compare the two current values and take the smaller one, advancing that pointer. When one array runs out, append everything remaining from the other.',
        'The comparison `a[i] <= b[j]` keeps the merge stable and handles equal values correctly. They simply come out adjacent.',
        'After the main loop, one array is usually not exhausted; append its leftover slice wholesale.',
      ],
      steps: [
        'Create an empty array `out` and two pointers `i` and `j`, both starting at `0`.',
        'While both arrays still have elements, compare `a[i]` and `b[j]` and push the smaller one, advancing its pointer.',
        'When one array is exhausted, append all remaining elements of the other array.',
        'Return `out`.',
        'Run the visible tests, then **Check & Solve**.',
      ],
      edges: [
        'One empty input returns the other input unchanged.',
        'Two empty inputs return an empty array.',
        'Duplicate values merge correctly: `{fn}([1, 1, 3], [1, 2])` returns `[1, 1, 1, 2, 3]`.',
      ],
      example:
        '`{fn}([1, 3, 5], [2, 4])` returns `[1, 2, 3, 4, 5]`.',
    },
    hints: [
      'Use two pointers and always take the smaller current value.',
      'When one list is exhausted, append the rest of the other.',
      'Use `<=` in the comparison to handle duplicates cleanly.',
    ],
  },
  {
    slug: 'binary-search',
    title: 'Binary Search',
    theme: 'The Archive',
    format: 'function',
    xp: 90,
    reward: { title: 'Archivist Badge', icon: 'archive' },
    jsFn: 'binarySearch',
    pyFn: 'binary_search',
    js: {
      starter: `function binarySearch(arr, target) {
  // your code here
}
`,
      solution: `function binarySearch(arr, target) {\n  let lo = 0, hi = arr.length - 1;\n  while (lo <= hi) {\n    const mid = Math.floor((lo + hi) / 2);\n    if (arr[mid] === target) return mid;\n    if (arr[mid] < target) lo = mid + 1;\n    else hi = mid - 1;\n  }\n  return -1;\n}`,
      visible: [
        { name: 'binarySearch([1, 3, 5, 7, 9], 5)', input: [[1, 3, 5, 7, 9], 5], expected: 2 },
        { name: 'binarySearch([1, 3, 5, 7, 9], 4)', input: [[1, 3, 5, 7, 9], 4], expected: -1 },
      ],
      hidden: [
        { name: 'binarySearch([1], 1)', input: [[1], 1], expected: 0 },
        { name: 'binarySearch([], 5)', input: [[], 5], expected: -1 },
        { name: 'binarySearch([1, 2, 3, 4, 5, 6, 7, 8, 9, 10], 10)', input: [[1, 2, 3, 4, 5, 6, 7, 8, 9, 10], 10], expected: 9 },
      ],
    },
    py: {
      starter: `def binary_search(arr, target):
    # your code here
`,
      solution: `def binary_search(arr, target):\n    lo, hi = 0, len(arr) - 1\n    while lo <= hi:\n        mid = (lo + hi) // 2\n        if arr[mid] == target:\n            return mid\n        if arr[mid] < target:\n            lo = mid + 1\n        else:\n            hi = mid - 1\n    return -1`,
      visible: [
        { name: 'binary_search([1, 3, 5, 7, 9], 5)', input: [[1, 3, 5, 7, 9], 5], expected: 2 },
        { name: 'binary_search([1, 3, 5, 7, 9], 4)', input: [[1, 3, 5, 7, 9], 4], expected: -1 },
      ],
      hidden: [
        { name: 'binary_search([1], 1)', input: [[1], 1], expected: 0 },
        { name: 'binary_search([], 5)', input: [[], 5], expected: -1 },
        { name: 'binary_search([1, 2, 3, 4, 5, 6, 7, 8, 9, 10], 10)', input: [[1, 2, 3, 4, 5, 6, 7, 8, 9, 10], 10], expected: 9 },
      ],
    },
    content: {
      intro: [
        'The Archive holds a million records, sorted by number. Searching them one by one would take forever, but there is a faster way. Instead of checking every entry, you can look at the middle, decide which half the target must be in, and discard the other half entirely.',
        'This is binary search: the algorithm behind every fast lookup on the grid, and the reason sorted data is so valuable.',
      ],
      objective:
        'Write a function `{fn}` that takes a **sorted** array and a `target` value, and returns the index where the target appears, or `-1` if it is not present. For example, `{fn}([1, 3, 5, 7, 9], 5)` should return `2`.',
      concept: [
        'Track two boundaries: `lo` (start) and `hi` (end) of the current search range. While `lo <= hi`, the range still has candidates.',
        'Compute the middle index `mid` and compare `arr[mid]` with the target. If they match, return `mid`. If `arr[mid] < target`, the target must be in the right half, so set `lo = mid + 1`. Otherwise it is in the left half, so set `hi = mid - 1`.',
        'If the loop ends without a match, the target is absent, so return `-1`. Each step halves the search space.',
      ],
      steps: [
        'Set `lo` to `0` and `hi` to `arr.length - 1` (or `len(arr) - 1`).',
        'While `lo <= hi`, compute `mid` as the floor of the average of `lo` and `hi`.',
        'If `arr[mid]` equals the target, return `mid`.',
        'If `arr[mid]` is less than the target, search the right half (`lo = mid + 1`).',
        'Otherwise search the left half (`hi = mid - 1`).',
        'If the loop ends, return `-1`.',
        'Run the visible tests, then **Check & Solve**.',
      ],
      edges: [
        'A single-element array finds the target at index 0.',
        'An empty array returns `-1`. The loop never runs.',
        'The very last element is found: index `9` in a 10-element array.',
      ],
      example:
        '`{fn}([1, 3, 5, 7, 9], 5)` returns `2`. `{fn}([1, 3, 5, 7, 9], 4)` returns `-1`.',
    },
    hints: [
      'Compare against the middle element and halve the range.',
      'Use `Math.floor((lo + hi) / 2)` (JS) or `(lo + hi) // 2` (Python).',
      'Return -1 when the range is exhausted.',
    ],
  },
  {
    slug: 'obstacle-course',
    title: 'The Obstacle Course',
    theme: 'The Obstacle Course',
    format: 'visual',
    xp: 75,
    reward: { title: 'Course Medal', icon: 'trophy' },
    js: {
      starter: `// Weave through the course.
// scene.move(2)  scene.jump()  scene.move(3)  scene.jump()  scene.move(1)
`,
      solution: `scene.move(2);\nscene.jump();\nscene.move(3);\nscene.jump();\nscene.move(1);`,
      visible: [
        {
          name: 'Weave the course',
          expected: [
            { type: 'move', arg: 2 },
            { type: 'jump' },
            { type: 'move', arg: 3 },
            { type: 'jump' },
            { type: 'move', arg: 1 },
          ],
        },
      ],
      hidden: [{ name: 'No spinning', forbidden: ['spin'] }],
    },
    py: {
      starter: `# Weave through the course.
# scene.move(2)  scene.jump()  scene.move(3)  scene.jump()  scene.move(1)
`,
      solution: `scene.move(2)\nscene.jump()\nscene.move(3)\nscene.jump()\nscene.move(1)`,
      visible: [
        {
          name: 'Weave the course',
          expected: [
            { type: 'move', arg: 2 },
            { type: 'jump' },
            { type: 'move', arg: 3 },
            { type: 'jump' },
            { type: 'move', arg: 1 },
          ],
        },
      ],
      hidden: [{ name: 'No spinning', forbidden: ['spin'] }],
    },
    content: {
      intro: [
        'The Obstacle Course is the final proving ground for the grid\'s traversal bots: move forward a couple of steps, jump a gap, advance three more, leap again, and finish the last stretch.',
        'This is the longest action sequence you have choreographed, a test of whether you can keep a multi-step plan straight in a single, exact order.',
      ],
      objective:
        'Control the `scene` object to traverse the course: move **2** steps, jump, move **3** steps, jump, and finally move **1** step.',
      concept: [
        'Every scene method call is recorded in sequence, and the checker compares your entire action list against the expected list, order and arguments included.',
        'The pattern here alternates movement with jumps: `move(2)`, `jump()`, `move(3)`, `jump()`, `move(1)`. Keep them in exactly this order.',
        'JavaScript and Python use the same method names (`scene.move` and `scene.jump`); only the semicolons differ.',
      ],
      steps: [
        'Move 2 steps: `scene.move(2)`.',
        'Jump: `scene.jump()`.',
        'Move 3 steps: `scene.move(3)`.',
        'Jump again: `scene.jump()`.',
        'Move 1 final step: `scene.move(1)`.',
        'Watch the scene preview, then press **Check & Solve**.',
      ],
      edges: [
        'The order is strict. Swaps or reordered arguments will fail.',
        'Each move uses its exact argument: 2, then 3, then 1.',
        'Do not call `scene.spin()`; the hidden test forbids it.',
      ],
      example:
        'The expected sequence is: move 2, jump, move 3, jump, move 1.',
    },
    hints: [
      'Alternate movement and jumps exactly as shown.',
      'Move 2, jump, move 3, jump, move 1.',
      'Keep the exact order and arguments.',
    ],
  },
  {
    slug: 'roman',
    title: 'Roman Numerals',
    theme: 'The Colosseum',
    format: 'function',
    xp: 90,
    reward: { title: 'Roman Laurel', icon: 'laurel' },
    jsFn: 'toRoman',
    pyFn: 'to_roman',
    js: {
      starter: `function toRoman(n) {
  // your code here
}
`,
      solution: `function toRoman(n) {\n  const vals = [1000, 900, 500, 400, 100, 90, 50, 40, 10, 9, 5, 4, 1];\n  const syms = ["M", "CM", "D", "CD", "C", "XC", "L", "XL", "X", "IX", "V", "IV", "I"];\n  let out = "";\n  for (let i = 0; i < vals.length; i++) {\n    while (n >= vals[i]) {\n      out += syms[i];\n      n -= vals[i];\n    }\n  }\n  return out;\n}`,
      visible: [
        { name: 'toRoman(4)', input: [4], expected: 'IV' },
        { name: 'toRoman(9)', input: [9], expected: 'IX' },
      ],
      hidden: [
        { name: 'toRoman(1)', input: [1], expected: 'I' },
        { name: 'toRoman(58)', input: [58], expected: 'LVIII' },
        { name: 'toRoman(1994)', input: [1994], expected: 'MCMXCIV' },
      ],
    },
    py: {
      starter: `def to_roman(n):
    # your code here
`,
      solution: `def to_roman(n):\n    vals = [1000, 900, 500, 400, 100, 90, 50, 40, 10, 9, 5, 4, 1]\n    syms = ["M", "CM", "D", "CD", "C", "XC", "L", "XL", "X", "IX", "V", "IV", "I"]\n    out = ""\n    for i in range(len(vals)):\n        while n >= vals[i]:\n            out += syms[i]\n            n -= vals[i]\n    return out`,
      visible: [
        { name: 'to_roman(4)', input: [4], expected: 'IV' },
        { name: 'to_roman(9)', input: [9], expected: 'IX' },
      ],
      hidden: [
        { name: 'to_roman(1)', input: [1], expected: 'I' },
        { name: 'to_roman(58)', input: [58], expected: 'LVIII' },
        { name: 'to_roman(1994)', input: [1994], expected: 'MCMXCIV' },
      ],
    },
    content: {
      intro: [
        'The Colosseum engraves every champion\'s number in Roman numerals. The stonemason is fast with a chisel but slow with arithmetic, so the grid needs a function that converts any number up to 3999 into its Roman form.',
        'Roman numerals are a greedy puzzle: build the number from the largest symbols down, using the subtractive forms like `IV` for 4 and `IX` for 9.',
      ],
      objective:
        'Write a function `{fn}` that takes a whole number `n` and returns its Roman numeral representation. For example, `{fn}(4)` should return `"IV"` and `{fn}(9)` should return `"IX"`.',
      concept: [
        'The system pairs descending values with symbols: 1000=M, 900=CM, 500=D, 400=CD, 100=C, 90=XC, 50=L, 40=XL, 10=X, 9=IX, 5=V, 4=IV, 1=I.',
        'The greedy algorithm: walk the value/symbol pairs from largest to smallest. While the remaining number is at least the current value, append the symbol and subtract the value. Because the pairs include the subtractive forms, the output is always correct and as short as possible.',
        'For example, 1994 becomes M, then CM, then XC, then IV, which is `MCMXCIV`.',
      ],
      steps: [
        'Define two parallel arrays: values (from 1000 down to 1) and their symbols.',
        'Create an empty string `out`.',
        'Loop over the pairs from largest to smallest.',
        'While the remaining number is at least the current value, append the symbol and subtract the value.',
        'Return `out`.',
        'Run the visible tests, then **Check & Solve**.',
      ],
      edges: [
        '`{fn}(1)` returns `"I"`. The loop must reach the smallest symbol.',
        '`{fn}(58)` returns `"LVIII"` (50 + 5 + 3).',
        '`{fn}(1994)` returns `"MCMXCIV"`. The subtractive forms are essential.',
      ],
      example:
        '`{fn}(4)` returns `"IV"`. `{fn}(1994)` returns `"MCMXCIV"`.',
    },
    hints: [
      'Walk values from 1000 down to 1, subtracting greedily.',
      'Include the subtractive pairs (900, 400, 90, 40, 9, 4) in the table.',
      'Append the symbol and subtract while the number is large enough.',
    ],
  },
  {
    slug: 'power',
    title: 'The Grand Accelerator',
    theme: 'The Grand Accelerator',
    format: 'function',
    xp: 95,
    reward: { title: 'Grand Accelerator', icon: 'zap' },
    jsFn: 'power',
    pyFn: 'power',
    js: {
      starter: `function power(base, exp) {
  // your code here
}
`,
      solution: `function power(base, exp) {\n  let result = 1;\n  for (let i = 0; i < exp; i++) result *= base;\n  return result;\n}`,
      visible: [
        { name: 'power(2, 3)', input: [2, 3], expected: 8 },
        { name: 'power(5, 0)', input: [5, 0], expected: 1 },
      ],
      hidden: [
        { name: 'power(3, 4)', input: [3, 4], expected: 81 },
        { name: 'power(7, 2)', input: [7, 2], expected: 49 },
        { name: 'power(0, 5)', input: [0, 5], expected: 0 },
      ],
    },
    py: {
      starter: `def power(base, exp):
    # your code here
`,
      solution: `def power(base, exp):\n    result = 1\n    for i in range(exp):\n        result *= base\n    return result`,
      visible: [
        { name: 'power(2, 3)', input: [2, 3], expected: 8 },
        { name: 'power(5, 0)', input: [5, 0], expected: 1 },
      ],
      hidden: [
        { name: 'power(3, 4)', input: [3, 4], expected: 81 },
        { name: 'power(7, 2)', input: [7, 2], expected: 49 },
        { name: 'power(0, 5)', input: [0, 5], expected: 0 },
      ],
    },
    content: {
      intro: [
        'The Grand Accelerator boosts particles by repeatedly multiplying their energy by the same factor. To tune it, the engineers need to compute `base` raised to the power of `exp`: the result of multiplying `base` by itself `exp` times.',
        'This is the final challenge of the track. It combines everything you have learned: functions, loops, accumulators, and edge cases, all in a single tool.',
      ],
      objective:
        'Write a function `{fn}` that returns `base` multiplied by itself `exp` times. For example, `{fn}(2, 3)` should return `2 × 2 × 2 = 8`. Remember that any number raised to the power of `0` is `1`.',
      concept: [
        'The accumulator pattern again: start at `1` (the neutral value for multiplication) and multiply by `base` once for each unit of `exp`.',
        'When `exp` is `0`, the loop body never runs and the result stays `1`, which is the correct answer for `x^0`.',
        'This is exactly the loop-based equivalent of the built-in power operator, but built by your own hands.',
      ],
      steps: [
        'Create a variable `result` and set it to `1`.',
        'Run a loop that repeats `exp` times.',
        'Each pass, multiply `result` by `base` using `*=`.',
        'After the loop, return `result`.',
        'Run the visible tests, then **Check & Solve** to complete the track!',
      ],
      edges: [
        '`{fn}(5, 0)` returns `1`. This is the exponent 0 case.',
        '`{fn}(0, 5)` returns `0`. Zero to any positive power is zero.',
        '`{fn}(3, 4)` returns `81`.',
      ],
      example:
        '`{fn}(2, 3)` returns `8`. `{fn}(3, 4)` returns `81`. `{fn}(5, 0)` returns `1`.',
    },
    hints: [
      'Start the result at 1 and multiply by base exp times.',
      'The exponent-0 case returns 1 naturally.',
      'Use a loop from 0 to exp, multiplying the accumulator each pass.',
    ],
  },
];

export const LEVEL_SPECS: LevelSpec[] = [...LEVELS_PART_1, ...LEVELS_PART_2, ...LEVELS_PART_3];

export const TRACKS: TrackContent[] = [
  {
    key: 'javascript',
    title: 'JavaScript Track',
    language: 'js',
    description: 'Make the browser do your bidding, from your very first console.log to your final cipher.',
    levels: LEVEL_SPECS.map((s, i) => buildLevel(s, 'js', i + 1)),
  },
  {
    key: 'python',
    title: 'Python Track',
    language: 'py',
    description: 'Speak Python fluently, from your very first print to your final algorithm.',
    levels: LEVEL_SPECS.map((s, i) => buildLevel(s, 'py', i + 1)),
  },
];

export const BADGES = [
  { key: 'first_echo', title: 'First Echo', description: 'Solve your very first challenge.', icon: 'echo' },
  { key: 'pathfinder', title: 'Pathfinder', description: 'Unlock level 5 in any track.', icon: 'compass' },
  { key: 'var_wizard', title: 'Variable Wizard', description: 'Solve both variable challenges.', icon: 'flask' },
  { key: 'loop_master', title: 'Loop Master', description: 'Solve both loop challenges.', icon: 'repeat' },
  { key: 'streak_3', title: 'On Fire', description: 'Reach a 3-day streak.', icon: 'flame' },
  { key: 'streak_7', title: 'Unstoppable', description: 'Reach a 7-day streak.', icon: 'zap' },
  { key: 'perfect', title: 'Clean Solve', description: 'Solve a challenge without any hints.', icon: 'target' },
  { key: 'js_graduate', title: 'JS Graduate', description: 'Complete the entire JavaScript track.', icon: 'trophy' },
  { key: 'py_graduate', title: 'Python Graduate', description: 'Complete the entire Python track.', icon: 'python' },
  { key: 'dual_track', title: 'Polyglot', description: 'Complete level 1 in both tracks.', icon: 'star' },
  { key: 'friend_first', title: 'First Friend', description: 'Add your first friend.', icon: 'handshake' },
  { key: 'chatterbox', title: 'Chatterbox', description: 'Send your first message.', icon: 'chat' },
];

export const ROOMS = [
  { key: 'global', title: 'Global', description: 'Talk to every hacker on the grid.' },
  { key: 'javascript', title: 'JavaScript', description: 'Braces, promises, and bracket talk.' },
  { key: 'python', title: 'Python', description: 'Spaces over tabs, mostly.' },
];
