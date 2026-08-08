interface Friendly {
  label: string;
  plain: string;
  next: string;
}

const JS_RULES: [RegExp, Friendly][] = [
  [/Unexpected token|Unexpected end|Missing (?:closing|parenthesis)|Unexpected string/, {
    label: 'Syntax snag',
    plain: 'There is a typo in your code: a missing bracket, parenthesis, or quote.',
    next: 'Count your opening and closing brackets. Every ( and { needs a partner.',
  }],
  [/is not defined|Cannot access .* before initialization/, {
    label: 'Unknown name',
    plain: 'You are using a name that has not been defined yet.',
    next: 'Check the spelling of your variable and function names, and make sure you created them first.',
  }],
  [/not a function/, {
    label: 'Not a function',
    plain: 'You tried to call something that is not a function.',
    next: 'Check that you defined the function before calling it, and that the name is spelled exactly right.',
  }],
  [/Cannot read properties of (undefined|null)/, {
    label: 'Nothing there',
    plain: 'You tried to use a value that is undefined or null.',
    next: 'Print the value first with console.log to see what it actually is.',
  }],
  [/is not iterable|not iterable/, {
    label: 'Not iterable',
    plain: 'You tried to loop over something that cannot be looped over.',
    next: 'Make sure you are looping over an array or string, not a number.',
  }],
  [/NaN|Infinity/, {
    label: 'Weird number',
    plain: 'Your math produced NaN or Infinity. This often comes from dividing by zero.',
    next: 'Check for division by zero, or values that are not numbers.',
  }],
];

const PY_RULES: [RegExp, Friendly][] = [
  [/IndentationError/, {
    label: 'Indentation',
    plain: 'Python cares about indentation. Lines that belong together must be aligned.',
    next: 'Indent code inside if/else/for with 4 spaces, and keep every block lined up.',
  }],
  [/SyntaxError/, {
    label: 'Syntax snag',
    plain: 'Python could not understand your code. Often a missing colon or quote is to blame.',
    next: 'Add a colon after if/else/for lines and check your quotes.',
  }],
  [/NameError/, {
    label: 'Unknown name',
    plain: 'You are using a name that has not been defined yet.',
    next: 'Check the spelling of your variables and functions, and make sure you created them first.',
  }],
  [/TypeError/, {
    label: 'Type mismatch',
    plain: 'You used a value in a way its type does not allow.',
    next: 'Print the value with print() to inspect it, and check what type it really is.',
  }],
  [/ZeroDivisionError/, {
    label: 'Divide by zero',
    plain: 'You divided by zero.',
    next: 'Make sure the number you divide by is never zero.',
  }],
  [/IndexError/, {
    label: 'Out of range',
    plain: 'You tried to grab an index that does not exist.',
    next: 'Lists start at index 0, so the last item is at len(items) - 1.',
  }],
];

export function explainError(language: 'js' | 'py', raw: string): Friendly {
  const rules = language === 'js' ? JS_RULES : PY_RULES;
  for (const [re, friendly] of rules) {
    if (re.test(raw)) return friendly;
  }
  return {
    label: 'Oops',
    plain: 'Something in your code threw an error.',
    next: 'Read the message above carefully. It points at the exact spot to fix.',
  };
}
