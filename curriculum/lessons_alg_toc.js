// Complete GATE CS Curriculum: Algorithms (6 topics) + Theory of Computation (3 topics)

const ALG_TOC_LESSONS = {
  // ================= ALGORITHMS (6 TOPICS) =================
  'Algorithm Foundations: Pseudocode, Flowcharts, Loops and Recursion': {
    intro_meaning: 'An algorithm is a finite, unambiguous, step-by-step computational procedure that transforms valid Input into verified Output in bounded time and space.',
    intro_importance: 'Before tackling Asymptotic Notation or Dynamic Programming, GATE tests your ability to read arbitrary pseudocode, flowcharts, non-trivial loop increments (`i *= 2`, `i = i*i`, dependent inner loops), and recursion trees accurately.',
    intro_prereqs: 'None — begins from absolute programming scratch.',
    intro_basics: 'Think of an algorithm as an unambiguous kitchen recipe: every loop adds repeated work (`+=` adds linearly, `*=` multiplies logarithmically, `sqrt` roots step exponentially faster!).',
    lessons: [
      {
        title: 'Lesson 1: What is an Algorithm? Properties, Input, Output & Flowcharts',
        simple_explanation: 'Every true algorithm must terminate in finite steps (Finiteness) and give exact deterministic meaning to every instruction (Definiteness). Infinite operating system loops are computational processes, not algorithms.',
        theory: `### Knuth’s Five Essential Properties of an Algorithm
1. **Input:** Zero or more externally supplied quantities.
2. **Output:** At least one produced result.
3. **Definiteness:** Each instruction is crisp and unambiguous.
4. **Finiteness:** Must terminate after a **finite** number of steps on every valid input!
5. **Effectiveness:** Every step is basic enough to execute using pencil and paper in finite time.

### Standard Flowchart Symbols (Visual Tracing)
| Symbol | Shape | Role in Flowcharts |
|---|---|---|
| **Terminal** | Rounded Oval | \`Start\` / \`Stop\` |
| **Input / Output** | Parallelogram | \`Read A, B\` / \`Print max\` |
| **Process** | Rectangle | Variable assignment \`sum ← sum + i\` |
| **Decision** | Diamond | Branch condition (\`Yes / No\` or \`T / F\`) |`,
        definitions: [
          'Algorithm vs Program: An algorithm is language-independent abstract logic guaranteeing termination; a program is a concrete implementation that may even run infinitely (e.g. a web server).'
        ],
        diagram_svg: '<svg viewBox="0 0 380 140" width="100%" style="max-width:400px"><ellipse cx="60" cy="25" rx="45" ry="16" fill="none" stroke="currentColor" stroke-width="2"/><text x="60" y="29" text-anchor="middle" fill="currentColor" font-size="11">Start / Input n</text><line x1="105" y1="25" x2="145" y2="25" stroke="currentColor" stroke-width="1.6"/><polygon points="185,5 230,25 185,45 145,25" fill="none" stroke="currentColor" stroke-width="2"/><text x="187" y="29" text-anchor="middle" fill="currentColor" font-size="11">i ≤ n ?</text><line x1="230" y1="25" x2="275" y2="25" stroke="currentColor" stroke-width="1.6"/><rect x="275" y="9" width="90" height="32" rx="4" fill="none" stroke="currentColor" stroke-width="2"/><text x="320" y="29" text-anchor="middle" fill="currentColor" font-size="11">sum += i; i++</text><line x1="185" y1="45" x2="185" y2="85" stroke="currentColor" stroke-width="1.6"/><ellipse cx="185" cy="105" rx="58" ry="18" fill="none" stroke="currentColor" stroke-width="2"/><text x="185" y="109" text-anchor="middle" fill="currentColor" font-size="11">Output sum / Stop</text><text x="252" y="18" fill="currentColor" font-size="10">Yes</text><text x="192" y="70" fill="currentColor" font-size="10">No</text></svg>',
        example_problem: 'Write pseudocode to find BOTH minimum and maximum of A[1..n] using the optimal tournament pair method (~3n/2 comparisons).',
        example_steps: 'Initialize min & max from A[1] (odd n) or compare A[1], A[2] (even n).\nProcess pairs (A[i], A[i+1]): 1 comp between A[i] & A[i+1], then larger compares with max, smaller with min ⇒ 3 comparisons per 2 elements ≈ ⌊3n/2⌋ − 2 total!',
        common_mistakes: 'Initializing `max = 0` before scanning an array of all negative integers (always initialize to `A[1]`).',
        gate_relevance: 'Optimal simultaneous min-max comparison count `⌈3n/2⌉ − 2` is a classic GATE Divide-and-Conquer benchmark.'
      },
      {
        title: 'Lesson 2: Loop Iteration Counting — Arithmetic, Geometric & Sqrt Loops',
        simple_explanation: 'Linear steps `i++` take n iterations, doubling `i *= 2` takes log₂ n iterations, and squaring `i = i * i` takes ONLY log₂(log₂ n) iterations!',
        theory: `### Master Loop Iteration Patterns (Memorize All 6!)
1. **Linear (\`for i = 1 to n step +c\`):** $\\approx n/c = \\Theta(n)$ iterations.
2. **Geometric (\`for i = 1; i <= n; i *= 2\`):** Values $2^0, 2^1, \\dots, 2^k \\le n \\implies \\mathbf{\\Theta(\\log n)}$.
3. **Square-Root Loop (\`for i = 1; sum <= n; sum += ++i\`):** $1 + 2 + \\dots + k \\approx k^2/2 \\le n \\implies \\mathbf{\\Theta(\\sqrt{n})}$!
4. **Squared Doubling (\`for i = 2; i < n; i = i * i\`):** $2^{2^k} < n \\implies \\mathbf{\\Theta(\\log\\log n)}$!
5. **Dependent Triangle Double Loop:** \`for(i=1..n) for(j=1..i)\` $\\implies \\sum_{i=1}^n i = \\frac{n(n+1)}{2} = \\mathbf{\\Theta(n^2)}$.
6. **Harmonic Sieve Loop (\`for(i=1..n) for(j=i; j<=n; j+=i)\`):** $\\sum_{i=1}^n \\frac{n}{i} = n \\cdot H_n = \\mathbf{\\Theta(n \\log n)}$!`,
        definitions: [
          'Harmonic Series Sum Hₙ: ∑_{i=1}^n (1/i) = ln(n) + O(1) = Θ(log n).'
        ],
        diagram_svg: '',
        example_problem: 'Find tight Θ complexity of:\n```c\nfor(int i = n/2; i <= n; i++)\n  for(int j = 1; j <= n; j *= 2)\n    for(int k = 1; k <= n; k += k)\n      count++;\n```',
        example_steps: 'Step 1: Outer `i` runs n/2 times = Θ(n).\nStep 2: Middle `j` doubles ⇒ Θ(log n).\nStep 3: Notice `k += k` means `k = k * 2`! So inner `k` ALSO doubles ⇒ Θ(log n)!\nStep 4: Independent loops multiply: Θ(n · log n · log n) = Θ(n log² n)!',
        common_mistakes: 'Reading `k += k` as an arithmetic increment instead of `k *= 2`, or thinking `for(i=n; i>0; i/=2) for(j=0; j<i; j++)` is `Θ(n log n)` when the geometric sum `n + n/2 + n/4 + ... = 2n = Θ(n)`.',
        gate_relevance: 'Harmonic `O(n log n)`, geometric-halving `n + n/2 + n/4 = Θ(n)`, and `log log n` loops appear EVERY year in GATE Algorithms!'
      },
      {
        title: 'Lesson 3: Functions, Call Stack & Recursion Fundamentals',
        simple_explanation: 'Every recursive function needs a shrinking subproblem reaching a reachable base case; stack memory equals recursion depth (NOT total calls!).',
        theory: `### Time vs Space Complexity in Recursion
• **Time Complexity:** Proportional to total nodes in the **Recursion Tree** (sum of non-recursive work at all nodes).
• **Auxiliary Space Complexity:** Determined by **maximum recursion depth** (longest root-to-leaf path on the Call Stack), NOT total recursive calls!
  - E.g. Fibonacci \`fib(n)\` makes $\\Theta(\\phi^n)$ calls (exponential time!), yet uses only **$\\Theta(n)$ stack space** because the left branch pops before the right branch runs!`,
        definitions: [
          'Recurrence Relation: Equation expressing T(n) of input size n in terms of smaller subproblem costs T(n−1) or T(n/2).'
        ],
        diagram_svg: '',
        example_problem: 'Write and solve the time and space complexity of binary search implemented recursively vs iteratively.',
        example_steps: 'Recurrence: T(n) = T(n/2) + O(1) ⇒ Time = Θ(log n) for both.\nSpace: Recursive uses Θ(log n) call stack frames; Iterative uses Θ(1) extra space!',
        common_mistakes: 'Equating space complexity of tree traversal or Fibonacci with total recursive call count ($O(2^n)$) instead of max active stack depth ($O(n)$ or $O(h)$)!',
        gate_relevance: 'Stack depth vs call count distinguishes 10% top scorers from everyone else in GATE!'
      },
      {
        title: 'Lesson 4: Loop Invariants & Correctness Verification',
        simple_explanation: 'A Loop Invariant proves an algorithm is always mathematically right across Initialization, Maintenance, and Termination — especially tricky edge cases like n = 0 or duplicates.',
        theory: `### Three Loop Invariant Steps (CLRS Standard)
1. **Initialization:** Invariant holds true BEFORE first iteration.
2. **Maintenance:** If true before an iteration, remains true after the iteration.
3. **Termination:** When the loop condition flips False, the invariant + negation of loop guard together imply the desired postcondition!`,
        definitions: [
          'Termination Argument (Variant): Integer expression strictly decreasing toward a lower bound each iteration, guaranteeing loop halts.'
        ],
        diagram_svg: '',
        example_problem: 'Why does Binary Search fail into an infinite loop if `low = 0, high = 1` sets `mid = (low + high) / 2` and assigns `low = mid` instead of `low = mid + 1`?',
        example_steps: 'With `low=0, high=1`, integer division gives `mid = 0`. Assigning `low = mid` leaves `low=0, high=1` unchanged forever! Must narrow strictly with `low = mid + 1` and `high = mid − 1`!',
        common_mistakes: 'Off-by-one `<` vs `<=` loop guards skipping the last element (`low == high`) in Binary Search.',
        gate_relevance: 'Spotting faulty binary search / partition loop bounds in C pseudocode MCQs.'
      }
    ]
  },

  'Asymptotic Analysis and Recurrences': {
    intro_meaning: 'Quantifies worst-case, best-case, and average-case growth rates via $O, \\Omega, \\Theta, o, \\omega$ notations and solves divide-and-conquer or subtractive recurrences via Recursion Trees, Substitution, and the Master Theorem.',
    intro_importance: 'Guaranteed 2–4 marks EVERY GATE year — ranking asymptotic functions ($n^{\\log n}$ vs $2^n$ vs $n!$) and Extended Master Theorem Case 2 ($\\Theta(n^c \\log^{k+1} n)$)!',
    intro_prereqs: 'Logarithm identities ($a^{\\log_b c} = c^{\\log_b a}$, $\\log(n!) = \\Theta(n\\log n)$ by Stirling).',
    intro_basics: 'Forget constant factors like $500$ or lower-order $+n$ terms; Big-$O$ acts like $\\le$, Big-$\\Omega$ acts like $\\ge$, Big-$\\Theta$ acts like $=$, and little-$o$ acts like strictly $<$.',
    lessons: [
      {
        title: 'Lesson 1: Five Asymptotic Notations ($O, \\Omega, \\Theta, o, \\omega$) & Ranking',
        simple_explanation: 'Big-O is upper bound (≤), Omega is lower bound (≥), Theta is tight match (=); Little-o (<) and Little-omega (>) forbid ties even up to constant multiples!',
        theory: `### Exact Definitions & Master Growth Hierarchy
$$1 < \\log\\log n < \\sqrt{\\log n} < \\log n < \\log^2 n < n^{0.01} < \\sqrt{n} < n < n\\log n < n^2 < n^{\\log n} < 2^{\\sqrt{n}} < 2^n < n! < n^n$$

### Must-Know Logarithm & Factorial Equivalents
• **Stirling’s Approximation:** $\\log_2(n!) = \\Theta(n \\log n)$ (strictly **slower** than $2^n$, faster than $n^k$!).
• **Base Swap Identity:** $n^{\\log_2 3} = 3^{\\log_2 n}$ (polynomial! exponent $\\approx 1.585$).
• **Exponential Dominates Quasi-Polynomial:** $n^{\\log n} = 2^{(\\log n)^2} \\ll 2^n$ because $(\\log n)^2 = o(n)$!
• **Taking Log Caution:** If $f(n) = O(g(n))$, is $2^{f(n)} = O(2^{g(n)})$? **NO!** Take $f(n)=2n, g(n)=n$: $2n=O(n)$, yet $2^{2n} = 4^n \\neq O(2^n)$! *(Conversely, $\\log f(n) = O(\\log g(n))$ works ONLY when $g(n) \\ge 2$!)*`,
        definitions: [
          'Little-o o(g): lim_{n→∞} f(n)/g(n) = 0 (strictly smaller order; e.g. n = o(n²), whereas n ≠ o(2n)).',
          'Polynomial Boundedness: 2^(f) preserves Big-O only if the gap is at most additive constant, NOT multiplicative factor!'
        ],
        diagram_svg: '',
        example_problem: 'Arrange in strictly increasing asymptotic order: f₁ = 2^(2ⁿ), f₂ = n!, f₃ = (log n)^(log n), f₄ = n^(1/log n).',
        example_steps: 'Step 1: Simplify f₄ = 2^{(1/log₂ n)·log₂ n} = 2¹ = **O(1)** (CONSTANT!!).\nStep 2: Simplify f₃ = 2^{(log n)(log log n)} = n^{\\log\\log n} (super-polynomial, sub-exponential).\nStep 3: f₂ = n! = 2^{\\Theta(n \\log n)} (beats 2ⁿ!).\nStep 4: f₁ = 2^(2ⁿ) doubly exponential!\nExact Order: f₄ (1) < f₃ < f₂ < f₁.',
        common_mistakes: 'Assuming n^(1/log n) grows to infinity — take log₂: (1/log₂ n)·log₂ n = 1, so it is literally equal to constant 2!',
        gate_relevance: 'Log-simplification traps ($n^{1/\\log n}$, $n^{\\log\\log n}$, $2^{2n}$ vs $2^n$) appear almost every GATE year.'
      },
      {
        title: 'Lesson 2: Master Theorem & Extended Case 2 (Log Factors)',
        simple_explanation: 'In T(n) = aT(n/b) + f(n), n^(log_b a) is total work at the leaves and f(n) is work at the root. Whichever grows faster by a polynomial factor n^ε wins; if they tie (even up to log^k n), multiply by an extra log n!',
        theory: `### Extended Master Theorem ($T(n) = aT(n/b) + f(n),\\; a \\ge 1, b > 1$)
Let $c_{\\text{crit}} = \\log_b a$ (leaf cost $n^{c_{\\text{crit}}}$):
1. **Case 1 (Leaves Dominate):** If $f(n) = O(n^{c_{\\text{crit}} - \\epsilon})$ for some $\\epsilon > 0 \\implies T(n) = \\Theta(n^{\\log_b a})$.
2. **Extended Case 2 (Balanced Tie):** If $f(n) = \\Theta(n^{c_{\\text{crit}}} \\log^k n)$ for **$k \\ge 0$** $\\implies$ **$T(n) = \\Theta(n^{\\log_b a} \\log^{k+1} n)$**!
   *(Also for $k = -1$: $T(n) = \\Theta(n^{c_{\\text{crit}}} \\log\\log n)$; for $k < -1$: leaves win $\\Theta(n^{c_{\\text{crit}}})$!)*
3. **Case 3 (Root Dominates):** If $f(n) = \\Omega(n^{c_{\\text{crit}} + \\epsilon})$ AND regularity $a f(n/b) \\le c f(n)$ ($c<1$) $\\implies T(n) = \\Theta(f(n))$.

### Akra-Bazzi Method (When Split Sizes Differ: $T(n) = T(n/3) + T(2n/3) + n$)
Find $p$ such that $(1/3)^p + (2/3)^p = 1 \\implies p = 1$! If $f(n) = \\Theta(n^1)$, solution is $\\Theta(n \\log n)$!`,
        definitions: [
          'Polynomial Gap Requirement: Master Case 1 and Case 3 demand factor n^ε (cannot be just a log n gap!).'
        ],
        diagram_svg: '',
        example_problem: 'Solve BOTH: (A) T(n) = 2T(n/2) + n / log n  and  (B) T(n) = 4T(n/2) + n² log n.',
        example_steps: '(A) c_crit = log₂ 2 = 1 ⇒ leaf work n. Here f(n) = n · (log n)⁻¹ matches k = −1 edge case ⇒ Θ(n log log n)!\n(B) c_crit = log₂ 4 = 2 ⇒ leaf work n². Here f(n) = n² log¹ n matches Extended Case 2 (k=1) ⇒ Θ(n² log² n)!',
        common_mistakes: 'Applying Master Case 3 to `2T(n/2) + n log n` and answering `Θ(n log n)` — `log n` is NOT a polynomial gap `n^ε`, so Extended Case 2 applies and yields `Θ(n log² n)`!',
        gate_relevance: 'Extended Case 2 (`k = 1`, `k = −1`) and Akra-Bazzi unequal splits (`T(n/3)+T(2n/3)+n`) are regular 2-mark GATE questions.'
      },
      {
        title: 'Lesson 3: Subtractive Recurrences, Recursion Trees & Change of Variables',
        simple_explanation: 'Master Theorem only handles multiplicative division (n/b). For subtractive recurrences like T(n) = T(n−1) + f(n) or root splits T(√n), unroll the Recursion Tree or substitute n = 2^k!',
        theory: `### Fast Subtractive & Substitution Reference
| Recurrence Pattern | Closed-Form Solution | Intuition |
|---|---|---|
| $T(n) = T(n-1) + c$ | $\\Theta(n)$ | Sum of $1$ repeated $n$ times |
| $T(n) = T(n-1) + n$ | $\\Theta(n^2)$ | Arithmetic sum $1+2+\\dots+n$ |
| $T(n) = T(n-1) + \\log n$ | $\\Theta(n \\log n)$ | $\\sum \\log i = \\log(n!)$ |
| $T(n) = 2T(n-1) + c$ | $\\Theta(2^n)$ | Geometric branching $2^0 + 2^1 + \\dots + 2^n$ |
| $T(n) = T(n-1) + T(n-2) + c$ | $\\Theta(\\phi^n)$ ($\\phi \\approx 1.618$) | Fibonacci tree |
| $T(n) = T(\\sqrt{n}) + 1$ | $\\Theta(\\log\\log n)$ | Substitute $n = 2^m \\implies S(m) = S(m/2) + 1$! |`,
        definitions: [
          'Change of Variables: Replacing n = 2^m turns T(√n) into S(m) where Master Theorem applies cleanly.'
        ],
        diagram_svg: '',
        example_problem: 'Solve T(n) = 2T(√n) + log₂ n.',
        example_steps: 'Step 1: Let n = 2^m (so m = log₂ n, and √n = 2^(m/2)).\nStep 2: Define S(m) = T(2^m) ⇒ S(m) = 2 S(m/2) + m.\nStep 3: Master Theorem gives S(m) = Θ(m log m).\nStep 4: Substitute m = log n back ⇒ T(n) = Θ(log n · log log n)!',
        common_mistakes: 'Unrolling `T(n) = 2T(√n) + c` linearly as `O(log n)` — careful! `S(m) = 2S(m/2) + c` gives `Θ(m) = Θ(log n)`, NOT `Θ(log log n)` (only `T(√n) + c` gives `Θ(log log n)`)!',
        gate_relevance: '`T(√n)` variable substitutions appear frequently in 2-mark Algorithms problems.'
      },
      {
        title: 'Lesson 4: Amortized Analysis (Aggregate, Accounting & Potential)',
        simple_explanation: 'Even if an occasional operation is expensive (like resizing a dynamic table or flipping many bits in a binary counter), Amortized Analysis proves the AVERAGE cost per operation over any worst-case sequence is small!',
        theory: `### Classic Amortized Costs Tested in GATE
• **Dynamic Array Doubling (Push):** Resizing at powers of 2 ($1,2,4,\\dots,n$) copies total $\\sum 2^i < 2n$ elements over $n$ pushes $\\implies \\mathbf{O(1)}$ **amortized per push!** (Worst-case single push $= O(n)$.)
• **Multi-Pop Stack ($n$ Push/Pop/Multipop ops):** Total pops $\\le$ total pushes $\\le n \\implies$ **$O(1)$ amortized per op!**
• **Binary Counter Increment:** Bit $i$ flips every $2^i$ increments $\\implies \\sum_{i=0}^{k-1} \\lfloor n/2^i \\rfloor < 2n \\implies$ **$O(1)$ amortized per increment!**
• **Disjoint Set Union (Union-by-Rank + Path Compression):** **$O(\\alpha(n))$** amortized (practically constant $\\le 4$!).`,
        definitions: [
          'Amortized vs Average-Case: Amortized is a WORST-CASE guarantee averaged over a sequence of operations (NO probability assumptions!).'
        ],
        diagram_svg: '',
        example_problem: 'A dynamic array starts at size 1 and doubles capacity ONLY by adding +1 fixed slot each time (bad resize: k → k + 1). What is amortized Push cost over n pushes?',
        example_steps: 'Push #i forces copying (i − 1) elements ⇒ Total work = 1 + 2 + ... + (n − 1) = Θ(n²).\nAmortized cost per operation = Θ(n²) / n = Θ(n) (MUCH worse than multiplicative doubling!).',
        common_mistakes: 'Confusing Amortized Time (worst-case deterministic sequence bound) with Probabilistic Average-Case Time.',
        gate_relevance: 'Dynamic table resizing and Multipop / Binomial-Heap / Union-Find amortized bounds appear often.'
      }
    ]
  },

  'Searching and Sorting Algorithms': {
    intro_meaning: 'Covers Linear & Binary Search (plus variant bounds), comparison sorting algorithms (Insertion, Selection, Bubble, Merge, Quick, Heap), stability & in-place properties, linear-time Counting/Radix/Bucket sorts, and the $\\Omega(n\\log n)$ comparison lower bound.',
    intro_importance: 'Sorting comparisons (minimum comparisons, worst-case pivots in Quicksort, best-case Insertion sort on nearly sorted arrays, stability, minimum swaps in Selection sort) earn 3–5 marks regularly!',
    intro_prereqs: 'Arrays, recursion, binary trees, and Master Theorem.',
    intro_basics: 'Every comparison sort chooses between pairs $a_i < a_j$ forming a **Decision Tree** with $n!$ leaves — forcing worst-case height $\\ge \\log_2(n!) = \\Omega(n \\log n)$! Only non-comparison sorts using integer bounds beat $n \\log n$.',
    lessons: [
      {
        title: 'Lesson 1: Binary Search Variants & Comparison Bounds',
        simple_explanation: 'Binary Search halves the search space each probe using O(log n) worst-case comparisons on sorted random-access arrays.',
        theory: `### Exact Searching Complexities
• **Linear Search:** Best $O(1)$, Worst $\\Theta(n)$, Unsorted average $n/2$ (works on Linked Lists too!).
• **Binary Search ($n$ sorted elements):**
  - Requires **Sorted Array** (fails in $O(\\log n)$ on Linked Lists because midpoint jump takes $O(n)$!).
  - Worst-case comparisons $\\approx \\lfloor \\log_2 n \\rfloor + 1$ (3-way) or $\\lceil \\log_2 n \\rceil$ (2-way branch).
• **Interpolation Search:** $O(\\log \\log n)$ expected on **uniformly distributed** sorted keys; $O(n)$ worst case.`,
        definitions: [
          'Decision Tree Lower Bound: A binary decision tree with n leaves has height at least ⌈log₂ n⌉ ⇒ Search is Ω(log n).'
        ],
        diagram_svg: '',
        example_problem: 'Can Ternary Search (splitting into 3 parts, comparing 2 midpoints per iteration) beat Binary Search in asymptotic worst-case comparisons?',
        example_steps: 'Binary Search recurrence: T₂(n) = T₂(n/2) + 1 ≈ log₂ n comparisons.\nTernary Search recurrence: T₃(n) = T₃(n/3) + 2 ≈ 2 · log₃ n = (2 / log₂ 3) log₂ n ≈ 1.262 log₂ n!\nBoth are Θ(log n), and Binary Search actually does FEWER comparisons (1.0 vs 1.262)!',
        common_mistakes: 'Thinking dividing into 3 parts makes Ternary Search fewer comparisons than Binary Search (each 3-way split costs 2 comparisons!).',
        gate_relevance: 'Binary-vs-Ternary comparison counts and linked-list binary search complexity are classic 1-mark MCQs.'
      },
      {
        title: 'Lesson 2: Quadratic Sorts (Insertion, Selection, Bubble) & Adaptivity',
        simple_explanation: 'Bubble & Insertion count/fix adjacent inversions and speed up to O(n) when almost sorted; Selection sort ignores input order and ALWAYS takes Θ(n²), yet wins on MINIMUM SWAPS!',
        theory: `### Master Comparison Matrix of Classic Sorting Algorithms
| Algorithm | Best Case | Average Case | Worst Case | Extra Space | **Stable?** | **In-Place?** |
|---|---|---|---|---|---|---|
| **Insertion Sort** | **$\\Theta(n)$** *(sorted)* | $\\Theta(n^2)$ | $\\Theta(n^2)$ *(reverse)* | $O(1)$ | **Yes** | Yes |
| **Selection Sort** | **$\\Theta(n^2)$** | $\\Theta(n^2)$ | $\\Theta(n^2)$ | $O(1)$ | **No** *(standard)* | Yes |
| **Bubble Sort** (flagged) | **$\\Theta(n)$** | $\\Theta(n^2)$ | $\\Theta(n^2)$ | $O(1)$ | **Yes** | Yes |
| **Merge Sort** | $\\Theta(n\\log n)$ | $\\Theta(n\\log n)$ | **$\\Theta(n\\log n)$** | **$O(n)$** | **Yes** | **No** |
| **Quicksort** | $\\Theta(n\\log n)$ | $\\Theta(n\\log n)$ | **$\\Theta(n^2)$** *(sorted/equal!)* | $O(\\log n)$ avg | **No** | Yes |
| **Heap Sort** | $\\Theta(n\\log n)$ | $\\Theta(n\\log n)$ | **$\\Theta(n\\log n)$** | **$O(1)$** | **No** | Yes |

### Inversions & Exact Swaps Theorem (GATE Goldmine!)
• Every **inversion** $(i < j,\\; A[i] > A[j])$ takes **exactly 1 swap** in Insertion/Bubble Sort $\\implies$ Running time of Insertion Sort $= \\Theta(n + I)$ where $I =$ number of inversions! Max inversions $= \\frac{n(n-1)}{2}$; average $= \\frac{n(n-1)}{4}$.
• **Fewest Writes/Swaps:** Selection Sort performs at most **$n - 1$ swaps** total!`,
        definitions: [
          'Stable Sort: Preserves the relative original order of records with equal keys.',
          'In-Place Sort: Uses at most O(1) or O(log n) stack auxiliary memory.'
        ],
        diagram_svg: '',
        example_problem: 'An array of n elements has every element at most k positions away from its sorted spot. How fast is Insertion Sort?',
        example_steps: 'Each element moves left at most k places (at most k inversions per element).\nTotal comparisons/shifts = Θ(nk). When k is constant, Insertion Sort runs in O(n) linear time; using a Min-Heap of size k+1 gives O(n log k).',
        common_mistakes: 'Assuming Selection Sort has $O(n)$ best case on sorted data — Selection Sort STILL scans the remaining unsorted suffix on every pass ($\Theta(n^2)$ always!).',
        gate_relevance: '`Θ(n + I)` inversion-count runtime for Insertion sort, stability checks, and Selection sort min-swaps appear constantly.'
      },
      {
        title: 'Lesson 3: Divide-and-Conquer Sorts (Merge Sort & Quicksort Partitioning)',
        simple_explanation: 'Merge Sort splits blindly in half and works hard during Merge (guaranteed O(n log n), stable, needs O(n) buffer); Quicksort works hard in Partition first (in-place, fastest in practice, O(n²) worst case if pivot is min/max).',
        theory: `### Quicksort Pivot & Recurrence Nuances
• **Best Split ($n/2$):** $T(n) = 2T(n/2) + n = \\Theta(n \\log n)$.
• **Imbalanced Constant Split (e.g. $99:1$):** $T(n) = T(0.99n) + T(0.01n) + n = \\mathbf{\\Theta(n \\log n)}$ STILL! (Stack depth $O(\\log n)$!)
• **Worst Split (Sorted / Reverse / ALL EQUAL ELEMENTS with standard Lomuto partition!):** $T(n) = T(n-1) + n = \\mathbf{\\Theta(n^2)}$!
• **Randomized Quicksort / Median-of-Medians Pivot:** Finding exact median in worst-case $O(n)$ (BFPRT) guarantees worst-case **$O(n \\log n)$** Quicksort!
• **Best-Case Input for Merge Sort:** Sorted array actually reduces merge comparisons to **$(n/2)\\log_2 n$** (still $\\Theta(n\\log n)$, fewest comparisons!).`,
        definitions: [
          'Lomuto vs Hoare Partition: Hoare (two inward pointers) does ~3× fewer swaps and avoids O(n²) degradation on all-equal elements when coded properly!'
        ],
        diagram_svg: '',
        example_problem: 'Quicksort ALWAYS picks the 2nd smallest element as pivot (or splits n into √n and n − √n). Find the asymptotic runtime of T(n) = T(2) + T(n − 2) + n vs T(n) = T(√n) + T(n − √n) + n.',
        example_steps: '1. T(n) = T(n−2) + n (2nd smallest): decreases only by constant 2 ⇒ n + (n−2) + ... = Θ(n²).\n2. T(n) = T(n/10) + T(9n/10) + n (any constant fraction split!): Recursion tree depth log_{10/9}(n) with ≤ n work per level ⇒ Θ(n log n).',
        common_mistakes: 'Thinking a 90%-10% split makes Quicksort $O(n^2)$ — any constant proportional split stays $\\Theta(n \\log n)$!',
        gate_relevance: 'Quicksort worst-case inputs (including all-identical keys!) and proportional-split recurrences appear practically every year.'
      },
      {
        title: 'Lesson 4: Linear Sorts (Counting, Radix, Bucket) & Decision Tree Lower Bound',
        simple_explanation: 'Any comparison-based sort needs Ω(n log n) comparisons in worst case. Counting Sort and Radix Sort avoid comparing keys at all to achieve O(n + k)!',
        theory: `### Decision Tree Lower Bound Proof (Crucial GATE Theory!)
• Sorting $n$ distinct items must distinguish **$n!$ possible permutations** (leaves).
• A binary comparison tree of height $h$ has at most $2^h$ leaves $\\implies 2^h \\ge n! \\implies h \\ge \\lceil \\log_2(n!) \\rceil = \\Omega(n \\log n)$!
  *(For **4 elements**, $4! = 24$, so $\\lceil \\log_2 24 \\rceil = \\mathbf{5}$ minimum worst-case comparisons!)*

### Non-Comparison Linear Sorts
• **Counting Sort ($n$ integers in $0..k$):** Time **$\\Theta(n + k)$**, Space $\\Theta(n + k)$, **STABLE** (must iterate backward when placing!). Linear $O(n)$ iff $k = O(n)$.
• **Radix Sort ($d$ digits in base $b$):** Runs Counting Sort from **LSD → MSD** (MUST use a **Stable** sub-sort!): Time $\\Theta(d(n + b))$.
  *GATE Classic:* Sorting $n$ integers in range **$0$ to $n^3 - 1$**: write in **base $n$** ($d = 3$ digits!) $\\implies \\Theta(3(n + n)) = \\mathbf{\\Theta(n)}$ linear time!`,
        definitions: [
          'Optimal Merge Pattern: Greedy Huffman-style merging of sorted lists always picks the two smallest lists first.'
        ],
        diagram_svg: '',
        example_problem: 'Sort n integers in the range [0, n² − 1] in worst-case O(n) time. Which algorithm and base achieves this?',
        example_steps: 'Step 1: Counting Sort alone would take Θ(n²) time & space (range k = n²!).\nStep 2: Use Radix Sort with base b = n ⇒ each integer in [0, n²−1] has ONLY d = 2 digits in base n!\nStep 3: Runtime = d · (n + b) = 2 · (n + n) = Θ(n) linear time!',
        common_mistakes: 'Running Radix Sort from MSD without bucketing, or using Counting Sort directly on $[0, n^3]$ without switching to Radix base-$n$!',
        gate_relevance: 'Sorting $n$ numbers in $[0, n^k]$ in $\\Theta(n)$ via base-$n$ Radix Sort and Decision Tree $n!$ lower bounds appear routinely.'
      }
    ]
  },

  'Divide and Conquer & Greedy Algorithms': {
    intro_meaning: 'Divide & Conquer breaks problems into independent subproblems and combines results (Binary Search, Strassen Matrix Multiply, Karatsuba, Quickselect $O(n)$, Closest Pair); Greedy commits to locally optimal choices (Activity Selection, Fractional Knapsack, Huffman Coding, Job Sequencing).',
    intro_importance: 'Huffman coding (max depth/weighted path length), Activity Selection sorting by Finish Time, and Fractional vs 0/1 Knapsack appear regularly for 2–4 marks.',
    intro_prereqs: 'Recurrences, heaps/priority queues, and sorting.',
    intro_basics: 'Think of **Divide & Conquer** as splitting work among independent workers then merging; **Greedy** makes one irrevocable best-looking pick right now without ever backtracking!',
    lessons: [
      {
        title: 'Lesson 1: Divide & Conquer Classics — Strassen, Karatsuba & Selection',
        simple_explanation: 'Algebraic cleverness trades multiplications for extra additions to shrink recursive branching factor a in aT(n/b), dropping Strassen matrix multiply below n³!',
        theory: `### Landmark Divide & Conquer Algorithms
| Problem | Recurrence | Time Complexity | Key Trick |
|---|---|---|---|
| **Strassen Matrix Multiply ($n\\times n$)** | $T(n) = \\mathbf{7}\\,T(n/2) + \\Theta(n^2)$ | $\\mathbf{\\Theta(n^{\\log_2 7}) \\approx \\Theta(n^{2.81})}$ | $7$ mults + $18$ adds/subs instead of $8$ mults! |
| **Karatsuba Integer Multiply ($n$ bits)** | $T(n) = \\mathbf{3}\\,T(n/2) + \\Theta(n)$ | $\\mathbf{\\Theta(n^{\\log_2 3}) \\approx \\Theta(n^{1.585})}$ | $3$ half-size mults instead of $4$! |
| **Randomized Quickselect ($k$-th smallest)** | Expected $O(n)$ | Avg **$\\Theta(n)$**, Worst $\\Theta(n^2)$ | Recurses into ONLY **1** partition side! |
| **Median-of-Medians (BFPRT)** | $T(n) \\le T(n/5) + T(7n/10) + \\Theta(n)$ | **Worst-case $\\Theta(n)$!** | $1/5 + 7/10 = 9/10 < 1$! |
| **Closest Pair of Points (2D)** | $T(n) = 2T(n/2) + O(n)$ | $\\mathbf{\\Theta(n \\log n)}$ | Check max 7 strip neighbors! |`,
        definitions: [
          'Why Divide & Conquer Works: Subproblems must be INDEPENDENT (non-overlapping); if subproblems overlap, switch to Dynamic Programming!'
        ],
        diagram_svg: '',
        example_problem: 'Why does BFPRT (groups of 5) run in O(n), whereas groups of 3 fails into O(n log n)?',
        example_steps: 'With groups of 5: median of medians beats at least 3 of every 5 in half the groups ≈ 3n/10 elements, leaving worst-case 7n/10!\nWork: T(n) = T(n/5) + T(7n/10) + n ⇒ 1/5 + 7/10 = 0.9 < 1 ⇒ Geometric decay sums to Θ(n)!\nWith groups of 3: T(n) = T(n/3) + T(2n/3) + n ⇒ 1/3 + 2/3 = 1 ⇒ Θ(n log n)!',
        common_mistakes: 'Thinking Strassen reduces Big-O below n² — $n^{2.807}$ is still larger than $n^2$ because 7 subproblems exist; also forgetting Strassen works on arbitrary ring matrices (addition/subtraction, no division needed!).',
        gate_relevance: 'Strassen $7T(n/2)+n^2$, Karatsuba $3T(n/2)+n$, and median-of-medians $T(n/5)+T(7n/10)+cn$ are classic Master/Akra-Bazzi GATE questions.'
      },
      {
        title: 'Lesson 2: Greedy Method — Activity Selection & Job Sequencing',
        simple_explanation: 'Greedy works iff the problem satisfies Optimal Substructure AND the Greedy Choice Property. For interval scheduling, ALWAYS pick the activity that FINISHES EARLIEST!',
        theory: `### Greedy Interval & Scheduling Checklist
1. **Activity Selection (Max non-overlapping intervals):**
   - **Sort by EARLIEST FINISH TIME ($f_i$ ascending)** $\\implies \\Theta(n \\log n)$ (or $O(n)$ if pre-sorted!).
   - *Counterexamples that FAIL:* Picking Earliest Start Time (one giant 0–100 task blocks 50 tasks!), Shortest Duration (straddles two gaps!), Fewest Conflicts!
2. **Minimum Meeting Rooms (Interval Partitioning):** Sort start/end events by time $\\implies$ min rooms = **max simultaneous overlap depth**!
3. **Job Sequencing with Deadlines ($d_i$, profit $p_i$):**
   - Sort jobs by **Profit $p_i$ descending**; place each job in the **latest free slot $\\le d_i$**!
   - Naive slot scan: $O(n^2)$; with **Disjoint Set Union (Union-Find)**: **$O(n \\log n)$ / $O(n \\alpha(n))$**!`,
        definitions: [
          'Greedy Choice Property: Global optimal solution can always be reached by making a locally optimal choice first.',
          'Fractional Knapsack: Sort by Value/Weight ratio descending ⇒ O(n log n) greedy IS optimal (unlike 0/1 Knapsack where greedy FAILS!).'
        ],
        diagram_svg: '',
        example_problem: 'Jobs (Profit, Deadline): J1(100, 2), J2(19, 1), J3(27, 2), J4(25, 1), J5(15, 3). Find maximum profit schedule.',
        example_steps: 'Sort profit descending: J1(100, d=2), J3(27, d=2), J4(25, d=1), J2(19, d=1), J5(15, d=3).\n• Place J1 in slot 2: [ _ , J1 , _ ]\n• J3 (d=2): slot 2 full ⇒ place in slot 1: [ J3 , J1 , _ ]\n• J4 (d=1): slots ≤1 full ⇒ skip!\n• J2 (d=1): skip!\n• J5 (d=3): place in slot 3: [ J3 , J1 , J5 ].\nMax Profit = 27 + 100 + 15 = 142!',
        common_mistakes: 'Scheduling J1 at slot 1 instead of latest available slot 2 (wasting slot 2 for jobs with deadline 1!).',
        gate_relevance: 'Counterexamples proving wrong greedy heuristics fail and exact Job Sequencing / Activity Selection traces appear frequently.'
      },
      {
        title: 'Lesson 3: Huffman Coding (Optimal Prefix Codes)',
        simple_explanation: 'Huffman builds a variable-length prefix-free binary code by repeatedly merging the TWO lowest-frequency nodes in a Min-Heap, giving short bit-codes to frequent symbols!',
        theory: `### Exact Huffman Properties ($n$ symbols with frequencies $f_1, \\dots, f_n$)
• **Prefix-Free Code:** No codeword is a prefix of another (stored cleanly as **leaves** of a full binary tree) $\\implies$ uniquely & instantaneously decodable!
• **Algorithm:** Extract 2 minimums from Min-Heap, create internal parent with $f_{\\text{sum}}$, re-insert; repeat **$n - 1$ times** $\\implies \\mathbf{\\Theta(n \\log n)}$ (or **$O(n)$** if frequencies are already sorted, using 2 queues!).
• **Optimal Weighted Cost:** $\\text{Total Bits} = \\sum_{i=1}^n f_i \\cdot \\text{depth}(i) = \\sum_{\\text{all } n-1 \\text{ internal nodes}} \\text{freq}(\\text{internal})$!
• **Max Possible Depth ($L_{\\max}$):** If frequencies are Fibonacci numbers ($1, 1, 2, 3, 5, 8, \\dots$), longest codeword reaches **$n - 1$ bits**!`,
        definitions: [
          'Prefix Property: No codeword sits on the root-to-leaf path of another codeword (fixed-length codes also satisfy the prefix property, though rarely optimal).'
        ],
        diagram_svg: '',
        example_problem: 'Characters {a:5, b:9, c:12, d:13, e:16, f:45}. Compute total encoded bits in an optimal Huffman code.',
        example_steps: 'Repeatedly merge 2 smallest:\n1. (5+9=14) ⇒ pool {12, 13, 14, 16, 45}\n2. (12+13=25) ⇒ pool {14, 16, 25, 45}\n3. (14+16=30) ⇒ pool {25, 30, 45}\n4. (25+30=55) ⇒ pool {45, 55}\n5. (45+55=100).\nTotal bits = sum of internal merges = 14 + 25 + 30 + 55 + 100 = 224 bits (Avg 2.24 bits/char vs fixed 3 bits/char = 300)!',
        common_mistakes: 'Using fixed-length $\\lceil \\log_2 n \\rceil$ instead of Huffman internal-sum shortcut, or breaking frequency ties inconsistently when asked longest/shortest depth (check whether merge tie prefers leaf vs internal!).',
        gate_relevance: 'Computing average code length $\\sum p_i l_i$, total merged bits, and max Fibonacci codeword length appear every 1–2 years in GATE!'
      },
      {
        title: 'Lesson 4: Greedy Fails vs Exact Choice & Coin Change',
        simple_explanation: 'Understand clearly when Greedy breaks so you immediately switch to Dynamic Programming in the exam!',
        theory: `### Greedy Fails! Switch to DP on These:
1. **0/1 Knapsack:** Cannot split items! Example: Capacity $W = 50$, items $(v=60,w=10), (100,20), (120,30)$ $\\implies$ ratios $6, 5, 4$: Greedy picks $10 + 20$ (value **160**), while Optimal 0/1 picks $20 + 30$ (value **220**)!
2. **Coin Change (Arbitrary Coins):** With coins \`{1, 3, 4}\` for target \`6\`: Greedy takes \`4 + 1 + 1\` (3 coins), Optimal takes \`3 + 3\` (**2 coins**)! *(Greedy ONLY works for canonical coin systems like \`{1, 2, 5, 10}\`!)*
3. **Longest Simple Path / TSP / Shortest Path with Negative Edges (Dijkstra greedy fails on negative cycles/edges!).**`,
        definitions: [
          'Matroid Property: Algebraic structure guaranteeing Greedy finds exact optimum for any weight function.'
        ],
        diagram_svg: '',
        example_problem: 'Fractional Knapsack vs 0/1 Knapsack with Capacity W = 10 and items: I1(val=40, wt=2), I2(val=60, wt=5), I3(val=70, wt=7). Find optimal profit for BOTH.',
        example_steps: 'Value/wt ratios: I1 = 20, I2 = 12, I3 = 10.\n• Fractional: Take I1 (wt 2, +40), I2 (wt 5, +60), and 3/7 of I3 (+30) ⇒ Total = 130.\n• 0/1 Knapsack: Compare valid subsets ≤10: {I1, I2} = 100; {I1, I3} = 110; {I2, I3} wt=12 > 10. Optimal 0/1 = 110!',
        common_mistakes: 'Applying Greedy Ratio sorting to 0/1 Knapsack in an exam NAT question!',
        gate_relevance: 'Distinguishing polynomial Greedy problems from DP / NP-Complete problems.'
      }
    ]
  },

  'Dynamic Programming': {
    intro_meaning: 'Solves optimization & counting problems possessing **Optimal Substructure** AND **Overlapping Subproblems** by tabulating subproblem answers bottom-up (or memoizing top-down) once each.',
    intro_importance: 'Matrix Chain Multiplication ($O(n^3)$ scalar ops!), Longest Common Subsequence ($O(mn)$), 0/1 Knapsack ($O(nW)$ pseudo-polynomial!), Subset Sum, and Coin Change earn 2–4 marks routinely!',
    intro_prereqs: 'Recursion and 2D array indexing.',
    intro_basics: 'Recursion recomputes the same subproblem exponentially often (like `fib(5)` computing `fib(2)` three times); Dynamic Programming computes each unique subproblem **once** and stores it in a table!',
    lessons: [
      {
        title: 'Lesson 1: Hallmarks of DP & Memoization vs Tabulation',
        simple_explanation: 'Dynamic Programming trades O(states) memory to turn exponential recursive re-computation into polynomial time!',
        theory: `### Two Prerequisites for Dynamic Programming
1. **Optimal Substructure:** An optimal solution to the whole problem contains optimal solutions to its subproblems.
2. **Overlapping Subproblems:** Recursive breakdown revisits the **same subproblems repeatedly** (unlike Merge Sort where left & right halves are disjoint!).

### Top-Down (Memoization) vs Bottom-Up (Tabulation)
• **Top-Down Memoization:** Recursive + hash/array cache; computes **only reachable** subproblems, easy to write, uses call stack.
• **Bottom-Up Tabulation:** Iterative loops filling table from base cases; zero recursion overhead, allows easy **space optimization** (e.g., rolling 1D array in Knapsack/LCS!).`,
        definitions: [
          'Pseudo-Polynomial Time: Running time like O(nW) that is polynomial in the NUMERICAL VALUE W, hence exponential O(n·2^b) in bit-length b = log W!'
        ],
        diagram_svg: '',
        example_problem: 'Why is 0/1 Knapsack in O(nW) NOT a proof that P = NP?',
        example_steps: 'Because input size encodes weight W in log₂ W bits! O(nW) = O(n · 2^{log W}) is exponential in the bit-length of W ("pseudo-polynomial"), whereas P requires polynomial in input BIT length!',
        common_mistakes: 'Thinking $O(nW)$ proves 0/1 Knapsack is strictly polynomial in $P$!',
        gate_relevance: 'Pseudo-polynomial complexity of 0/1 Knapsack / Subset Sum and DP vs Greedy preconditions appear in Algorithms & TOC.'
      },
      {
        title: 'Lesson 2: Matrix Chain Multiplication (MCM) & Optimal BST',
        simple_explanation: 'Matrix multiplication is associative (same final answer!), yet parenthesization changes scalar multiplications drastically. MCM tests every split point k to minimize total scalar products.',
        theory: `### Exact MCM Recurrence ($A_i$ has dimensions $p_{i-1} \\times p_i$)
Multiplying $(A_i\\dots A_k) \\times (A_{k+1}\\dots A_j)$ yields $(p_{i-1}\\times p_k) \\cdot (p_k \\times p_j)$:
$$m[i, j] = \\begin{cases} 0 & \\text{if } i = j \\\\ \\min_{i \\le k < j} \\left\\{ m[i, k] + m[k+1, j] + p_{i-1} p_k p_j \\right\\} & \\text{if } i < j \\end{cases}$$
• **Time Complexity:** **$\\Theta(n^3)$** ($\\Theta(n^2)$ table cells $\\times$ $O(n)$ splits per cell); **Space:** $\\Theta(n^2)$.
• **Number of Parenthesizations ($n$ matrices):** $(n-1)$-th Catalan number $C_{n-1} = \\frac{1}{n}\\binom{2n-2}{n-1}$!
• **Optimal Binary Search Tree (OBST):** Same interval DP structure: $e[i, j] = \\min_{i\\le r\\le j}(e[i,r-1] + e[r+1,j] + w(i,j))$ in $\\Theta(n^3)$ (or $\\Theta(n^2)$ with Knuth optimization).`,
        definitions: [
          'Scalar Multiplications for (a×b) · (b×c): Exactly a · b · c scalar multiplications.'
        ],
        diagram_svg: '',
        example_problem: 'Matrices A₁(10×30), A₂(30×5), A₃(5×60). Compare ((A₁A₂)A₃) vs (A₁(A₂A₃)).',
        example_steps: '• ((A₁A₂)A₃): (10×30×5) + (10×5×60) = 1500 + 3000 = **4500** scalar multiplications!\n• (A₁(A₂A₃)): (30×5×60) + (10×30×60) = 9000 + 18000 = **27000** multiplications (6× slower!!).',
        common_mistakes: 'Filling the MCM DP table row-by-row instead of strictly by **increasing chain length** $L = 2, 3, \\dots, n$ (diagonal-by-diagonal!).',
        gate_relevance: 'Finding min scalar multiplications for 4 matrices (`A1..A4`) is practically a guaranteed GATE 2-mark NAT!'
      },
      {
        title: 'Lesson 3: Longest Common Subsequence (LCS), LIS & Edit Distance',
        simple_explanation: 'A subsequence skips elements while keeping left-to-right order (unlike contiguous substrings). LCS compares character pairs (i, j) diagonally on match or takes max(top, left) on mismatch.',
        theory: `### Exact DP Transitions
1. **Longest Common Subsequence ($X[1..m], Y[1..n]$):**
   $$c[i, j] = \\begin{cases} 0 & i=0 \\lor j=0 \\\\ c[i-1, j-1] + 1 & X[i] = Y[j] \\\\ \\max(c[i-1, j],\\; c[i, j-1]) & X[i] \\neq Y[j] \\end{cases}$$
   • Time $= \\Theta(mn)$; Space $= \\Theta(mn)$ (reducible to **$\\Theta(\\min(m,n))$** for length only!).
2. **Edit Distance (Levenshtein):** Insert/Delete/Replace cost: if $X[i] = Y[j]$, $dp[i-1,j-1]$; else $1 + \\min(dp[i-1,j], dp[i,j-1], dp[i-1,j-1])$.
3. **Longest Increasing Subsequence (LIS):** $O(n^2)$ DP OR **$O(n \\log n)$** via Patience Sorting / Binary Search — note: **$\text{LIS}(A) = \text{LCS}(A, \text{sorted}(A))$**!`,
        definitions: [
          'Subsequence vs Substring: For string of length n, total subsequences = 2^n, total contiguous substrings = n(n+1)/2 + 1.'
        ],
        diagram_svg: '',
        example_problem: 'Find the LCS length and an actual LCS of `ABCBDAB` and `BDCABA`.',
        example_steps: 'Trace DP table (m=7, n=6):\nMatches yield length **4** (`BCBA` or `BDAB` or `BCAB`). Multiple distinct LCSs can exist cleanly with the same max length 4!',
        common_mistakes: 'Confusing **Longest Common Substring** (resets $c[i,j] = 0$ on mismatch!) with **Longest Common Subsequence** (takes $\\max(c[i-1,j], c[i,j-1])$ on mismatch!).',
        gate_relevance: 'LCS recurrence, counting how many distinct LCS exist, and Substring vs Subsequence reset contrast appear often.'
      },
      {
        title: 'Lesson 4: 0/1 Knapsack, Subset Sum & Coin Change Variants',
        simple_explanation: 'Every subset/knapsack DP either EXCLUDES item i (staying in same capacity w) or INCLUDES item i (spending wᵢ capacity and adding vᵢ). Watch loop direction in 1D rolling arrays!',
        theory: `### Subset / Knapsack / Coin Change Comparison ($n$ items/coins, target/cap $W$)
• **0/1 Knapsack (each item used $\\le 1$ time):**
  $$K[i, w] = \\begin{cases} K[i-1, w] & w_i > w \\\\ \\max(K[i-1, w],\\; v_i + K[i-1, w - w_i]) & w_i \\le w \\end{cases}$$
  *1D Space Optimization:* Iterate $w$ **BACKWARD** from $W$ down to $w_i$ (prevents reusing the same item multiple times!).
• **Unbounded Knapsack / Coin Change (COUNT WAYS, unlimited copies):**
  Iterate $w$ **FORWARD** from $w_i$ up to $W$: \`dp[w] += dp[w - coin]\` (outer loop over coins = **combinations**; outer loop over target $w$ = **ordered permutations**!).
• **Subset Sum & Equal Partition:** Reduces from Partition $\\to$ Subset Sum with $W = (\\sum a_i)/2$ in $\\Theta(nW)$ time!`,
        definitions: [
          'NP-Completeness Note: Decision Subset Sum & 0/1 Knapsack are Weakly NP-Complete because of O(nW) pseudo-polynomial DP!'
        ],
        diagram_svg: '',
        example_problem: 'Given coins {1, 2, 5}, find the NUMBER OF COMBINATIONS (order ignored) to make sum 5 vs minimum coins.',
        example_steps: 'Process coins outer-loop (Combinations):\nInit dp = [1, 0, 0, 0, 0, 0].\n• Coin 1: [1, 1, 1, 1, 1, 1]\n• Coin 2 (w=2..5): dp[2]+=dp[0]→2, dp[3]+=dp[1]→2, dp[4]+=dp[2]→3, dp[5]+=dp[3]→3.\n• Coin 5 (w=5): dp[5] += dp[0] = 3 + 1 = **4 ways** ({5}, {2+2+1}, {2+1+1+1}, {1×5}).\nMinimum coins for 5 = 1 (using coin 5).',
        common_mistakes: 'Putting target sum `w` in the outer loop when counting coin COMBINATIONS — that counts `{1+2}` and `{2+1}` twice as different permutations!',
        gate_relevance: 'Coin-change loop nesting order and 0/1 Knapsack backward rolling array are classic subtle GATE DP traps.'
      }
    ]
  },

  'Graph Algorithms (BFS, DFS, MST, Shortest Paths)': {
    intro_meaning: 'Covers Graph Traversals (BFS shortest unweighted paths, DFS Tree/Back/Forward/Cross edge classification), Topological Sort & Strongly Connected Components (Kosaraju), Minimum Spanning Trees (Kruskal/Prim + Cut/Cycle properties), and Shortest Paths (Dijkstra, Bellman-Ford, Floyd-Warshall, DAG shortest path).',
    intro_importance: 'GRAPH ALGORITHMS IS A TOP-2 SCORING POWERHOUSE IN GATE CS (4–7 marks practically EVERY year!): DFS edge timestamps, SCC counts, MST uniqueness/Cut property, Dijkstra vs Bellman-Ford negative edges, and Floyd-Warshall.',
    intro_prereqs: 'Graphs (Adj List vs Matrix), Queues, Stacks, Heaps, and Union-Find.',
    intro_basics: '**BFS** expands outward in concentric distance rings using a **Queue** (guarantees shortest paths in unweighted graphs!); **DFS** dives deep along one path using a **Stack / Recursion** (unlocking cycle detection, topological ordering, and SCCs!).',
    lessons: [
      {
        title: 'Lesson 1: BFS, DFS Timestamps & Edge Classification',
        simple_explanation: 'During DFS, discovery time d[u] and finish time f[u] form cleanly nested parentheses! Edge types immediately reveal cycles, DAGs, and 2-connectivity.',
        theory: `### BFS vs DFS Core Facts ($O(V + E)$ in Adj List, $O(V^2)$ in Adj Matrix)
• **Parenthesis Theorem (DFS):** For any $u, v$, intervals $[d[u], f[u]]$ and $[d[v], f[v]]$ are **either completely disjoint OR one sits strictly inside the other** (descendant)!
• **Edge Types in Directed DFS:**
  1. **Tree Edge:** Discovers a WHITE (unvisited) vertex.
  2. **Back Edge:** Connects $u \\to v$ where $v$ is **GRAY** (currently active ancestor on stack). **Cycle Exists $\\iff$ DFS finds at least one Back Edge!**
  3. **Forward Edge:** $u \\to v$ where $v$ is BLACK descendant (impossible in Undirected DFS!).
  4. **Cross Edge:** $u \\to v$ where $v$ is BLACK non-descendant (**impossible in Undirected DFS!**).
• **Undirected DFS Edge Law:** ONLY **Tree Edges** and **Back Edges** can ever exist! Cross & Forward edges NEVER occur in undirected DFS!`,
        definitions: [
          'Articulation Point (Cut Vertex): Removing vertex splits undirected graph into more components (Root with ≥ 2 DFS tree children OR non-root u with child v having low[v] ≥ d[u]).',
          'Bridge: Edge whose removal disconnects component (no Back Edge passes above it: low[v] > d[u]).'
        ],
        diagram_svg: '',
        example_problem: 'In a BFS tree of an UNDIRECTED graph rooted at s, if an edge (u, v) is NOT in the BFS tree, how far apart can level(u) and level(v) be?',
        example_steps: 'Suppose level(u) ≤ level(v). When u was dequeued in BFS, v MUST be discovered within 1 step! So either v was already at level(u), or discovered at level(u)+1.\nTherefore |level(u) − level(v)| ≤ 1 ALWAYS! (Any non-tree edge connects same-level or ±1-level vertices; odd cycle exists iff edge connects SAME level!)`',
        common_mistakes: 'Claiming an undirected graph’s DFS can produce Forward or Cross edges, OR thinking BFS can detect ALL cycles only via Back edges (in BFS undirected graphs have Cross edges across same/adjacent levels!).',
        gate_relevance: 'DFS edge classification, Parenthesis theorem nesting, and Bipartite check via BFS (`|lvl(u)-lvl(v)|` same-level = odd cycle) appear constantly.'
      },
      {
        title: 'Lesson 2: Topological Sort (Kahn & DFS) and Strongly Connected Components',
        simple_explanation: 'Topological ordering arranges a DAG left-to-right so every edge points forward; SCCs collapse cyclic mutual-reachability clusters into a DAG of condensation components.',
        theory: `### Topological Sort ($G = (V, E)$ is a DAG)
1. Exists **iff $G$ is a DAG** (has ZERO directed cycles).
2. **DFS Method:** Sort vertices in **decreasing order of finish time $f[u]$** $\\implies \\Theta(V + E)$!
3. **Kahn’s (Indegree) Method:** Queue vertices with $\\text{indeg} = 0$, pop and decrement neighbors $\\implies \\Theta(V + E)$; uniquely ordered iff queue NEVER holds $> 1$ vertex at once (equivalently has a Hamiltonian path!).

### Strongly Connected Components (Kosaraju’s Two-DFS Algorithm)
1. Run DFS on $G$ to compute finish times $f[u]$.
2. Compute transpose $G^T$ (reverse all edges!).
3. Run DFS on $G^T$ starting outer vertices in **decreasing order of $f[u]$** from Step 1 $\\implies$ each DFS tree IS one **SCC**! Total time $= \\mathbf{\\Theta(V + E)}$!`,
        definitions: [
          'Condensation Graph: Compressing every SCC to a single super-node ALWAYS produces a DAG!'
        ],
        diagram_svg: '',
        example_problem: 'Does reversing all edges of a DAG change its number of SCCs? Does reversing all edges of ANY directed graph change its SCCs?',
        example_steps: 'In ANY directed graph G, u ↔ v mutual reachability in G holds iff v ↔ u in G^T!\nTherefore G and G^T ALWAYS have the EXACT same SCC partition!',
        common_mistakes: 'Running Kosaraju’s second DFS on $G^T$ in **increasing** finish order or topological order on $G$ instead of **decreasing** $f[u]$!',
        gate_relevance: 'Unique topological ordering conditions, DAG edge max $|V|(|V|-1)/2$, and Kosaraju $G^T$ properties are frequent GATE questions.'
      },
      {
        title: 'Lesson 3: Minimum Spanning Trees — Kruskal, Prim, Cut & Cycle Properties',
        simple_explanation: 'An MST spans all V vertices using V − 1 edges of minimum total weight. Kruskal sorts edges globally using Union-Find; Prim grows one tree outward using a Min-Heap.',
        theory: `### MST Cut Property, Cycle Property & Uniqueness
• **Cut Property:** For ANY partition $(S, V - S)$, the **minimum-weight edge crossing the cut** MUST belong to **some MST** (and to ALL MSTs if strictly unique light edge!).
• **Cycle Property (GATE Classic!):** On ANY simple cycle $C$, the **strictly heaviest edge $e_{\\max}$** CANNOT belong to ANY MST!
• **Uniqueness Theorem:** If all edge weights are **distinct**, the MST is **STRICTLY UNIQUE**! (Even with repeated weights, MST is unique if every equal-weight group doesn’t create alternate choices across cuts/cycles!)

### Complexities Comparison ($V$ vertices, $E$ edges)
| MST Algorithm | Binary Heap / Sorting | Fibonacci Heap | Best For |
|---|---|---|---|
| **Kruskal** (Disjoint Set Union) | **$O(E \\log E) = O(E \\log V)$** | $O(E \\log V)$ | **Sparse graphs** (or pre-sorted edges!) |
| **Prim** (Dense Adj Matrix) | **$O(V^2)$** | — | **Dense graphs ($E \\approx V^2$)** |
| **Prim** (Binary Min-Heap) | **$O((V + E)\\log V)$** | **$O(E + V \\log V)$** | General / Sparse graphs |

*GATE Edge-Update Trick:* Adding $+k$ to **every** edge preserves the SAME MST edges (though total MST weight rises by $(V - 1)k$!). Notice **Shortest Paths DO NOT stay invariant** when adding $+k$ to every edge (favors fewer-hop paths)!`,
        definitions: [
          'Minimum Bottleneck Spanning Tree: Every MST is ALSO a minimum-bottleneck spanning tree (minimizes maximum single edge weight!).'
        ],
        diagram_svg: '',
        example_problem: 'Suppose every edge weight in a connected undirected graph is squared (w → w², with w > 0) vs shifted (+10 to each edge). Which preserves (a) the MST and (b) Shortest Paths?',
        example_steps: '• MST depends ONLY on relative ordering of edge weights (and cut comparisons): any strictly increasing monotone transform (like w + 10 OR w² for w > 0) PRESERVES the MST!\n• Shortest Paths compare SUMS of path weights: both `w + 10` (penalizes paths with more edges!) and `w²` (penalizes single heavy edges differently from two small edges: 5 < 3+3 yet 25 > 9+9!) can CHANGE Shortest Paths!',
        common_mistakes: 'Thinking adding $+10$ to all edge weights leaves Shortest Paths unchanged — a 3-edge path gains $+30$ while a 1-edge path gains only $+10$!',
        gate_relevance: 'Constant $+c$ weight-shift effect on MST vs Shortest Path, distinct-weight MST uniqueness, and Prim $O(V^2)$ vs Binary/Fibonacci Heap complexities appear practically EVERY year!'
      },
      {
        title: 'Lesson 4: Shortest Paths — Dijkstra, Bellman-Ford, DAG-SP & Floyd-Warshall',
        simple_explanation: 'Choose the shortest-path algorithm strictly by edge weights: DAG runs in linear O(V+E); non-negative edges use fast greedy Dijkstra; arbitrary negative edges (detecting negative cycles!) need Bellman-Ford; All-Pairs uses Floyd-Warshall.',
        theory: `### Shortest Path Master Comparison Matrix
| Algorithm | Scope | Negative Weights Allowed? | Handles Negative Cycles? | Time Complexity |
|---|---|---|---|---|
| **BFS** | SSSP (Unweighted / unit weight) | No | No | $O(V + E)$ |
| **DAG Shortest Path** | SSSP (DAG only) | **Yes** | N/A (no cycles!) | **$O(V + E)$** *(Topo sort + 1 relax)* |
| **Dijkstra** | SSSP | **NO!** *(Fails greedily!)* | No | $O((V+E)\\log V)$ binary heap / $O(E + V\\log V)$ Fib / $O(V^2)$ matrix |
| **Bellman-Ford** | SSSP | **Yes** | **Detects!** ($V$-th pass changes) | **$O(V \\cdot E)$** |
| **Floyd-Warshall** | **All-Pairs (APSP)** | **Yes** | **Detects!** ($D[i][i] < 0$) | **$\\Theta(V^3)$**, Space $\\Theta(V^2)$ |
| **Johnson’s Algorithm** | All-Pairs (Sparse) | **Yes** | Detects | $O(V^2\\log V + VE)$ |`,
        definitions: [
          'Edge Relaxation (u → v, w): if d[u] + w < d[v], update d[v] = d[u] + w.',
          'Bellman-Ford Invariant: After k passes relaxing all edges, d[v] holds exact shortest path using at most k edges!'
        ],
        diagram_svg: '',
        example_problem: 'Can Dijkstra EVER fail on a graph with negative edge weights even if NO negative-weight cycle exists? Construct a 3-vertex counterexample.',
        example_steps: 'Consider directed edges: s→a (cost 2), s→b (cost 5), **b→a (cost −10)**.\nTrace: Dijkstra pops smallest unvisited vertex `a` first (finalizing d[a] = 2!), then pops `b` (d[b] = 5), and relaxes b→a giving 5 + (−10) = −5 — too late because `a` was already finalized and never re-opened!\nAnswer: YES, Dijkstra fails on negative edges even without negative cycles.',
        common_mistakes: 'Thinking Bellman-Ford runs $V$ full relaxation passes for shortest paths — paths have at most **$V - 1$ edges** ($V-1$ passes find shortest paths; the **$V$-th pass** solely checks for negative cycles!).',
        gate_relevance: 'Dijkstra failure with negative edges, Bellman-Ford $V-1$ passes, and Floyd-Warshall intermediate vertex update $d_{ij}^{(k)} = \\min(d_{ij}^{(k-1)}, d_{ik}^{(k-1)} + d_{kj}^{(k-1)})$ appear regularly!'
      }
    ]
  },

  // ================= THEORY OF COMPUTATION (3 TOPICS) =================
  'Regular Expressions and Finite Automata (DFA/NFA)': {
    intro_meaning: 'Covers Regular Languages, Deterministic & Non-Deterministic Finite Automata (DFA/NFA/ε-NFA), subset construction, Regular Expressions, Arden’s theorem, Myhill-Nerode DFA minimization, and Regular Pumping Lemma.',
    intro_importance: 'COUNTING MINIMUM DFA STATES (divisibility mod k, substring/suffix matching, complementary counts), NFA→DFA bounds ($2^n$), Closure properties, and deciding Regular vs Non-Regular languages via Pumping/Myhill-Nerode earn 3–5 marks practically EVERY year!',
    intro_prereqs: 'Formal sets, strings $\\Sigma^*$, and discrete induction.',
    intro_basics: 'A **DFA** has finite memory (states) — it can count **mod $k$** or match finite fixed substrings forever, yet it **CANNOT** count arbitrarily high (like matching $\\{a^n b^n\\}$ or balanced parentheses)!',
    lessons: [
      {
        title: 'Lesson 1: Alphabet, Languages & DFA vs NFA Power Equivalence',
        simple_explanation: 'DFAs allow exactly ONE transition per (state, symbol); NFAs allow zero, multiple, or ε transitions — yet EVERY NFA recognizes a Regular Language and converts into an equivalent DFA!',
        theory: `### DFA vs NFA & ε-NFA Summary
• **DFA $(Q, \\Sigma, \\delta, q_0, F)$:** $\\delta: Q \\times \\Sigma \\to Q$ (**total** function: every state must have an outgoing edge for every symbol in $\\Sigma$, using a dead/trap state if needed!).
• **NFA:** $\\delta: Q \\times \\Sigma \\to 2^Q$; accepts string $w$ iff **at least ONE** computation path ends in $F$.
• **Subset Construction Bound:** An $n$-state NFA converts to a DFA with **at most $2^n$ states** (and this worst-case $2^n$ is tight for languages like "$n$-th symbol from the right is $1$"!).
• **Complementation Trap (GATE CLASSIC!):**
  - Complementing a **DFA** simply swaps Final and Non-Final states ($F \\to Q - F$) — works **ONLY for complete DFAs**!
  - Swapping accept/non-accept states in an **NFA does NOT compute the complement!** (Must determinize to DFA first!)`,
        definitions: [
          'ε-Closure(q): Set of all states reachable from q using zero or more ε-transitions alone.',
          'Dead (Trap) State: Non-final state looping back to itself on every symbol ∈ Σ.'
        ],
        diagram_svg: '',
        example_problem: 'How many minimum states does a DFA require for the language L over {0, 1} of all strings whose binary value is divisible by 5 (leading zeros allowed)? What about L = "3rd symbol from right end is a"?',
        example_steps: '1. Divisible by 5: Remainders mod 5 are {0, 1, 2, 3, 4} ⇒ **5 states** (start=final=rem 0; transitions δ(r, b) = (2r + b) mod 5).\n2. "k-th symbol from right end is a": NFA takes **(k + 1)** states, minimum DFA MUST remember the last k symbols ⇒ **$2^k$ states** (for k=3: 2³ = 8 states)!',
        common_mistakes: 'Negating an NFA directly by flipping its final states ($F \\to Q - F$) without determinizing first — a string rejected on branch A may be accepted on branch B!',
        gate_relevance: 'Binary divisibility DFA state counts (`mod 5`, `mod 7`), "k-th from right end" $2^k$ state blowup, and NFA complement trap appear annually!'
      },
      {
        title: 'Lesson 2: Regular Expressions, Algebraic Identities & Arden’s Theorem',
        simple_explanation: 'Regular expressions build languages algebraically using Union (+), Concatenation (·), and Kleene Star (*). Arden’s theorem solves linear regex equations directly from state diagrams.',
        theory: `### Key Regular Expression Identities
• $(r^*)^* = r^*$; $\\; \\varepsilon + r r^* = r^*$; $\\; (r^* s^*)^* = (r + s)^* = (r^* + s^*)^*$.
• **$\emptyset$ Identities (CAREFUL!):** $\\emptyset^* = \\{\\varepsilon\\}$ (NOT $\\emptyset$!!), while $r \\cdot \\emptyset = \\emptyset \\cdot r = \\emptyset$!
• **Arden’s Theorem (DFA/NFA → Regex):**
  Equation $R = Q + R P$ has **unique** solution **$R = Q P^*$** provided **$P$ does NOT contain $\\varepsilon$**! (If $\\varepsilon \\in P$, solutions are not unique!)
• **Finite Languages:** EVERY finite language is ALWAYS Regular (easily built via a trie/DAG DFA!).`,
        definitions: [
          'Kleene’s Theorem: DFA ≡ NFA ≡ ε-NFA ≡ Regular Expressions ≡ Right-Linear / Left-Linear Grammars!'
        ],
        diagram_svg: '',
        example_problem: 'Simplify: `((0 + 1)* + ε) · (∅* + 1)` vs `0* (1 0* 1 0*)*` and state what language it describes.',
        example_steps: '• First: `((0+1)* + ε)` = `(0+1)*`; `∅* = ε`, so `(∅* + 1) = (ε + 1)` ⇒ `(0+1)*(ε+1) = (0+1)*`!\n• Second: `0*(10*10*)*` matches every string with an **EVEN number of 1s**!',
        common_mistakes: 'Simplifying `∅*` to `∅` instead of `{ε}`! Think: 0 concatenations of ∅ always yields ε!',
        gate_relevance: 'Matching Regex to English descriptions ("no two consecutive a’s", "even 0s & even 1s") and testing regex equivalences appear every year.'
      },
      {
        title: 'Lesson 3: Myhill-Nerode Theorem & DFA Minimization',
        simple_explanation: 'Myhill-Nerode defines exact distinguishability equivalence classes R_L: two prefixes x and y belong to the same minimum-DFA state iff NO suffix z can ever separate them (xz ∈ L ⇔ yz ∈ L)!',
        theory: `### Myhill-Nerode Equivalence Theorem (Gold Standard Proof!)
Define $x \\equiv_L y \\iff \\forall z \\in \\Sigma^*:\\; (xz \\in L \\iff yz \\in L)$.
**Exact Theorem:** A language $L$ is **Regular $\\iff$ index (number of equivalence classes) of $\\equiv_L$ is FINITE**, AND **Minimum DFA state count $= \\text{index}(\\equiv_L)$**!

### Table-Filling (Moore’s Equivalence Partition) Minimization Algorithm
1. First discard all **unreachable states** from $q_0$!
2. Partition $Q$ initially into $\\{F,\\; Q - F\\}$ ($0$-equivalent).
3. Refine repeatedly: two states $(p, q)$ stay together iff $\\forall a \\in \\Sigma$, $\\delta(p, a)$ and $\\delta(q, a)$ fall in the **same current equivalence block**!
4. Stop when a pass splits NO blocks — resulting blocks are the unique (up to isomorphism) minimum DFA states!`,
        definitions: [
          'Distinguishable Pair (p, q): There exists a separating string z such that one of δ*(p,z), δ*(q,z) accepts and the other rejects.'
        ],
        diagram_svg: '',
        example_problem: 'Use Myhill-Nerode equivalence classes to find the EXACT minimum DFA states for L = { a^n b^m | n ≥ 1, m ≥ 1 } (strings of a⁺b⁺).',
        example_steps: 'Look at prefix classes separated by future suffixes:\n1. [ε]: needs a⁺b⁺ (distinguished by `ab` vs `a`)\n2. [a⁺]: needs a*b⁺ (still expects ≥1 `b`; accepts `b`, rejects `ε`)\n3. [a⁺b⁺]: ACCEPTING! stays accepting on more `b`, goes dead on `a`.\n4. [Dead/Trap] (starts with `b` or `b` then `a`): rejects ALL suffixes!\nAll 4 prefixes are mutually distinguishable ⇒ Minimum DFA has **4 states**!',
        common_mistakes: 'Forgetting to count the **Dead/Trap state** OR omitting the empty prefix `[ε]` class when finding minimum DFA state count!',
        gate_relevance: 'Finding minimum DFA state counts cleanly via Myhill-Nerode classes avoids drawing bloated DFAs!'
      },
      {
        title: 'Lesson 4: Pumping Lemma for Regular Languages & Closure Traps',
        simple_explanation: 'Pumping Lemma says every sufficiently long string w (|w| ≥ p) in a regular language MUST repeat some state (cycle y of length ≥ 1 inside first p chars: |xy| ≤ p, |y| ≥ 1) so xy^i z stays inside L for ALL i ≥ 0!',
        theory: `### Pumping Lemma Usage (STRICTLY for Proving NON-Regularity!)
• **Logic Warning:** Pumping Lemma is **NECESSARY**, **NOT SUFFICIENT**! Passing the Pumping Lemma does NOT guarantee $L$ is regular (use Myhill-Nerode if needing iff!).
• **Standard Trick to Break $L$:** Pick an adversarial $w \\in L$ depending on $p$ (e.g. $w = a^p b^p$), force $xy$ inside the $a^p$ block ($y = a^k,\\; k \\ge 1$), pump **$i = 0$ or $i = 2$** to break counts ($a^{p+k} b^p \\notin L$)!

### Regular Languages Closure Summary (CLOSED UNDER EVERYTHING REASONABLE!)
• **CLOSED under:** Union, Intersection, **Complement**, Difference ($L_1 - L_2$), Concatenation, Kleene Star, Reversal, Homomorphism, Inverse Homomorphism, Quotient ($L_1 / L_2$)!
• **Trap — Infinite Union / Subset:** Regular languages are **NOT closed under Infinite Union** (every $\{w\}$ is finite/regular, yet $\\bigcup_{n\\ge 0} \\{a^n b^n\\}$ is non-regular!) and **NOT closed under Subset** ($a^*b^*$ regular $\\supseteq a^n b^n$ non-regular)!`,
        definitions: [
          'Decision Properties (ALL DECIDABLE for DFA!): Emptiness (DFS q₀→F), Finiteness (cycle on path q₀→F), Equivalence (L₁ Δ L₂ = ∅), Membership O(|w|).'
        ],
        diagram_svg: '',
        example_problem: 'Is L = { w ∈ {a,b}* | #_a(w) = #_b(w) } regular? What about L′ = { w | #_ab(w) = #_ba(w) } (number of `ab` substrings equals `ba` substrings)?',
        example_steps: '• L (`#a = #b`): NOT regular! Infinite equivalence classes a^1, a^2, a^3... each needs different #b.\n• L′ (`#ab = #ba` **SUBSTRINGS**): CLASSIC GATE SHOCK! Whenever you go from `a` to `b` (`ab`), you must return from `b` back to `a` (`ba`)! This happens **iff string starts & ends with the SAME letter** (plus length ≤ 1)! So `L′ = ε + a + b + a(a+b)*a + b(a+b)*b` IS **REGULAR**!!',
        common_mistakes: 'Rejecting `#_ab(w) = #_ba(w)` as non-regular without realizing adjacent transitions between two symbols alternate strictly (`| #_ab − #_ba | ≤ 1` ALWAYS)!',
        gate_relevance: '`#_ab(w) = #_ba(w)` is one of the most iconic GATE TOC trap questions ever asked!'
      }
    ]
  },

  'Context-Free Grammars and Pushdown Automata': {
    intro_meaning: 'Covers Context-Free Grammars (derivations, ambiguity, inherent ambiguity), Normal Forms (Chomsky CNF & Greibach GNF), Deterministic vs Non-Deterministic PDAs (DPDA ≠ NPDA!), CFL Pumping Lemma, and CFL vs DCFL closure properties.',
    intro_importance: 'CFL vs DCFL vs Regular classification, **DPDA ≠ NPDA** (palindromes $ww^R$ need NPDA, $wcw^R$ works with DPDA!), Closure matrix (**CFL NOT closed under Intersection or Complement!**), and CYK $O(n^3)$ parsing yield 3–5 marks EVERY year!',
    intro_prereqs: 'DFAs, Stacks, and induction.',
    intro_basics: 'Think of a **PDA** as a Finite Automaton given **ONE Stack**: it can remember arbitrary counts (`aⁿbⁿ`) and nested matches (`( )`), yet cannot check TWO independent equalities simultaneously (`aⁿbⁿcⁿ` fails with 1 stack!).',
    lessons: [
      {
        title: 'Lesson 1: CFG Derivations, Ambiguity & Simplification / CNF',
        simple_explanation: 'A CFG is Ambiguous if EVEN ONE string has two distinct Parse Trees (equivalently two different Leftmost Derivations). Removing ε-productions, unit rules, and useless symbols cleans it into CNF.',
        theory: `### Ambiguity vs Inherent Ambiguity
• **Ambiguous Grammar:** Same string has $\\ge 2$ Parse Trees (= $\\ge 2$ Leftmost Derivations = $\\ge 2$ Rightmost Derivations).
  *Caution:* Having both a Leftmost AND a Rightmost derivation for the same string is **normal** — compare two *Leftmost* derivations!
• **Inherently Ambiguous CFL:** NO unambiguous CFG exists at all (e.g., $\\{a^i b^j c^k \\mid i=j \\text{ or } j=k\\}$).
• **Grammar Ambiguity is UNDECIDABLE** for arbitrary CFGs!

### Chomsky Normal Form (CNF) & CYK
• **CNF Rules Only Allow:** $A \\to B C$ (two non-terminals) or $A \\to a$ (one terminal), plus $S \\to \\varepsilon$ only if $\\varepsilon \\in L$ and $S$ never appears on RHS.
• **Height / Derivation Length Fact (GATE Favorite!):** In CNF, deriving a string of length $n \\ge 1$ takes **EXACTLY $2n - 1$ derivation steps** ($n - 1$ binary internal expansions + $n$ terminal steps)!
• **CYK Membership Algorithm:** Tests $w \\in L(G)$ using $O(n^3 |G|)$ Dynamic Programming (requires CNF!).`,
        definitions: [
          'Greibach Normal Form (GNF): Rules look like A → a α (one terminal followed by zero or more non-terminals), removing left recursion cleanly!'
        ],
        diagram_svg: '',
        example_problem: 'A CFG in CNF derives a string w of length 12. How many total derivation steps occur, and how many non-terminal→two-non-terminal (A → BC) steps occur?',
        example_steps: 'Step 1: Total steps for |w| = n in CNF is ALWAYS 2n − 1 = 2(12) − 1 = 23 steps!\nStep 2: Exactly n = 12 steps replace non-terminals with terminals (`A → a`), leaving n − 1 = 11 internal branching steps (`A → BC`).',
        common_mistakes: 'Counting $n$ steps instead of $2n - 1$ steps in CNF, or assuming every ambiguous grammar means the language itself is inherently ambiguous.',
        gate_relevance: '`2n − 1` CNF derivation length and identifying ambiguous expression grammars (`E → E + E | E * E | id`) appear every year!'
      },
      {
        title: 'Lesson 2: Pushdown Automata — NPDA vs DPDA (Strict Hierarchy!)',
        simple_explanation: 'Unlike DFAs matching NFAs in power, **Deterministic PDAs (DCFLs) are STRICTLY WEAKER than Non-Deterministic PDAs (CFLs)**!',
        theory: `### DCFL vs CFL Comparison (Crucial Distinction!)
| Feature | **DCFL (Deterministic PDA)** | **CFL (Non-Deterministic PDA)** |
|---|---|---|
| **Acceptance Mode Equivalence?** | Final State (**strictly stronger** than Empty Stack for prefix-free!) | Final State **≡** Empty Stack (same power!) |
| **Palindrome Example** | **$wcw^R$** (center marker \`c\` tells when to start popping!) | **$ww^R$** (must GUESS midpoint!) |
| **Closed under Complement?** | **YES!** | **NO!** |
| **Closed under Intersection?** | **NO!** | **NO!** |
| **Closed under Union / Star?** | **NO!** | **YES!** |
| **Ambiguity** | Every DCFL has an **unambiguous** CFG! | Includes ambiguous & inherently ambiguous CFLs |

*Remember:* **Both DCFL and CFL ARE closed under Intersection with a REGULAR Language ($\\text{CFL} \\cap \\text{Reg} = \\text{CFL}$; $\\text{DCFL} \\cap \\text{Reg} = \\text{DCFL}$)!**`,
        definitions: [
          'Prefix Property for DPDA: Empty-stack DPDA accepts ONLY prefix-free languages; Final-state DPDA accepts ALL DCFLs.'
        ],
        diagram_svg: '',
        example_problem: 'Why is { aⁿ bⁿ cⁿ } NOT Context-Free, and how does CFL ∩ Regular prove it cleanly for `{ w ∈ {a,b,c}* | #a = #b = #c }`?',
        example_steps: 'Suppose L_equal = { w | #a(w) = #b(w) = #c(w) } were Context-Free.\nIntersect with Regular language `a*b*c*`: L_equal ∩ a*b*c* = { aⁿbⁿcⁿ | n ≥ 0 }.\nSince CFL ∩ Regular MUST stay Context-Free and {aⁿbⁿcⁿ} fails the CFL Pumping Lemma, L_equal CANNOT be a CFL!',
        common_mistakes: 'Assuming `L_1 ∩ L_2` is CFL whenever both are CFL (`{aⁿbⁿcᵐ} ∩ {aᵐbⁿcⁿ} = {aⁿbⁿcⁿ}`!). Conversely, intersecting CFL with a REGULAR language IS always CFL!',
        gate_relevance: '`CFL ∩ Reg = CFL`, `DCFL closed under complement` vs `CFL NOT closed under complement/intersection`, and `ww^R` vs `wcw^R` appear practically EVERY year!'
      },
      {
        title: 'Lesson 3: Pumping Lemma for CFLs & Closure Summary Matrix',
        simple_explanation: 'In any large derivation tree of height ≥ |V|, some non-terminal A repeats on a path, allowing us to pump TWO linked substrings (v and x) simultaneously: u v^i w x^i y ∈ L!',
        theory: `### CFL Pumping Lemma Statement
If $L$ is Context-Free, $\\exists p \\ge 1$ such that $\\forall z \\in L$ with $|z| \\ge p$, $z = u v w x y$ with:
1. $|v w x| \\le p$ (the two pumped parts stay within window $p$!)
2. $|v x| \\ge 1$ (at least one of $v, x$ is non-empty)
3. $\\forall i \\ge 0,\\; u v^i w x^i y \\in L$!

### Complete Regular / DCFL / CFL / CSL Closure Matrix (Memorize!)
| Operation | Regular | **DCFL** | **CFL** | **REC (Decidable)** | **RE** |
|---|---|---|---|---|---|
| **Union ($\\cup$)** | ✔ | ✘ | ✔ | ✔ | ✔ |
| **Concatenation & Star** | ✔ | ✘ | ✔ | ✔ | ✔ |
| **Intersection ($\\cap$)** | ✔ | **✘** | **✘** | ✔ | ✔ |
| **Complement ($\\bar{L}$)** | ✔ | **✔** | **✘** | ✔ | **✘** |
| **Intersection with Regular** | ✔ | **✔** | **✔** | ✔ | ✔ |`,
        definitions: [
          'Ogden’s Lemma: Stronger CFL pumping lemma marking distinguished positions; catches languages even standard pumping misses.'
        ],
        diagram_svg: '',
        example_problem: 'Is L = { a^p | p is prime } Context-Free?',
        example_steps: 'NO! Parikh’s Theorem states EVERY unary CFL (over single letter `{a}`) is **ALWAYS REGULAR**! And arithmetic progression pumping fails immediately for primes ⇒ {a^p | p prime} is neither Regular nor Context-Free!',
        common_mistakes: 'Thinking a language over a 1-letter alphabet (`unary language`) can be Context-Free without being Regular — impossible by Parikh’s Theorem!',
        gate_relevance: 'Unary CFL = Regular (Parikh’s theorem) and the Closure Matrix appear directly in TOC 2-mark MCQs.'
      },
      {
        title: 'Lesson 4: Decision Properties of CFGs & PDAs',
        simple_explanation: 'Basic structural questions about a CFG (is L empty? is L finite? is w ∈ L?) are decidable, whereas comparing two CFGs or checking Universality (L = Σ*) is UNDECIDABLE!',
        theory: `### CFG Decidability Table (Compare Strictly vs DFA!)
• **DECIDABLE for CFGs:**
  1. **Membership ($w \\in L(G)$):** CYK $O(n^3)$.
  2. **Emptiness ($L(G) = \\emptyset$):** Check if Start symbol $S$ is generating!
  3. **Finiteness ($L(G)$ is finite):** Eliminate useless symbols & cycles in dependency graph.
• **UNDECIDABLE for CFGs (All decidable for DFAs!!):**
  1. **Universality ($L(G) = \\Sigma^*$)** — UNDECIDABLE!
  2. **Equivalence ($L(G_1) = L(G_2)$)** — UNDECIDABLE! *(Exception: Equivalence between two DPDAs WAS proved decidable by Sénizergues, though usually tested for general CFGs!)*
  3. **Disjointness ($L(G_1) \\cap L(G_2) = \\emptyset$)** — UNDECIDABLE!
  4. **Is $L(G)$ Regular? / Is $G$ Ambiguous?** — UNDECIDABLE!`,
        definitions: [
          'Generating Non-Terminal: Can derive at least one string of pure terminals (bottom-up mark reachable terminals).'
        ],
        diagram_svg: '',
        example_problem: 'Which of these are Decidable for an arbitrary CFG G: (1) L(G) = ∅, (2) L(G) = Σ*, (3) "aba" ∈ L(G)?',
        example_steps: '(1) Emptiness L(G) = ∅ is DECIDABLE.\n(3) Membership "aba" ∈ L(G) is DECIDABLE (CYK).\n(2) Universality L(G) = Σ* is UNDECIDABLE (reduction from Turing Machine invalid computations)!',
        common_mistakes: 'Mixing up $L(G) = \\emptyset$ (Decidable!) with $L(G) = \\Sigma^*$ (Undecidable!) — remember $L(G) = \\Sigma^*$ cannot be reduced to emptiness because CFLs are NOT closed under complement!',
        gate_relevance: 'CFG Decidable-vs-Undecidable comparisons are tested directly alongside Turing Machine undecidability!'
      }
    ]
  },

  'Turing Machines and Decidability': {
    intro_meaning: 'Covers Deterministic/Non-Deterministic/Multi-Tape Turing Machines (all equal in computability power!), Church-Turing Thesis, Recursive (Decidable) vs Recursively Enumerable (Semi-decidable) languages, Diagonalization, Halting Problem, Reductions, Rice’s Theorem, and Post Correspondence Problem (PCP).',
    intro_importance: 'UNDICIDABILITY & CLOSURE OF REC vs RE is a 100% ANNUAL GUARANTEE IN GATE TOC (3–5 marks every year!): telling Decidable vs RE vs Co-RE vs Neither-RE-nor-Co-RE apart cleanly, plus Rice’s Theorem!',
    intro_prereqs: 'DFAs, CFGs, and Countable vs Uncountable sets (Cantor’s diagonalization).',
    intro_basics: 'A **Recursive (Decidable)** TM **ALWAYS HALTS** on both YES and NO inputs (Decider). An **RE (Turing-Recognizable)** TM halts and accepts on YES inputs, yet may **loop forever** on NO inputs!',
    lessons: [
      {
        title: 'Lesson 1: Turing Machine Variants & Chomsky Hierarchy',
        simple_explanation: 'Unlike PDAs where multi-stack or non-determinism adds power, giving a Turing Machine multiple tapes, 2D tapes, or Non-Determinism NEVER adds any extra computability power — all recognize the exact same RE class!',
        theory: `### Chomsky Hierarchy & TM Variants
| Level | Language Class | Automaton | Closure Highlights |
|---|---|---|---|
| **Type 3** | Regular | DFA / NFA | All ops (∪, ∩, complement, *, etc.) |
| **Type 2** | Context-Free | NPDA (strictly > DPDA) | ∪, ·, *, ∩Reg (**NOT ∩, NOT comp!**) |
| **Type 1** | Context-Sensitive (CSL) | **Linear Bounded Automaton (LBA)** ($n$-cell tape) | **ALL** (including **Complement!** — Immerman–Szelepcsényi!) |
| **Type 0** | Recursively Enumerable (RE) | **Turing Machine (TM)** | ∪, ∩, ·, * (**NOT Complement!**) |

### TM Equivalence Facts (All Equal Computability!)
• Multi-tape TM ($k$ tapes) $\\equiv$ 1-tape TM (simulated in quadratic $O(T^2)$ time!).
• Non-Deterministic TM (NTM) $\\equiv$ Deterministic TM (simulated via BFS over configuration tree; **no computability gain**, only exponential slowdown!).
• TM with read-only / finite-memory-only / 1-stack restriction drops down to DFA / PDA; **2-Stack PDA $\\equiv$ full Turing Machine!**`,
        definitions: [
          'Countability Fact: Set of all TMs (and all strings Σ*) is Countably Infinite (ℵ₀); set of ALL Languages (2^(Σ*)) is Uncountable (c) ⇒ Most languages have NO TM recognizing them!'
        ],
        diagram_svg: '',
        example_problem: 'True or False: A Turing Machine with 3 infinite stacks AND no tape is strictly more powerful than a 2-Stack PDA.',
        example_steps: 'FALSE! A 2-Stack PDA ALREADY equals a full Turing Machine (simulate left-of-head on Stack 1, right-of-head on Stack 2!). Adding a 3rd stack adds ZERO extra computability power!',
        common_mistakes: 'Thinking a Non-Deterministic TM can solve undecidable problems like the Halting Problem (it only changes time complexity NP vs P, NOT decidability!).',
        gate_relevance: 'TM variant equivalence (2-stack PDA = TM, LBA = CSL closed under complement!) and countability arguments appear frequently.'
      },
      {
        title: 'Lesson 2: Recursive (DEC), RE, Co-RE & Post’s Theorem',
        simple_explanation: 'If you have a TM that recognizes L (halts on YES) AND another TM that recognizes complement L̄ (halts on NO), run them in parallel — one MUST halt! Therefore L ∈ REC ⟺ (L ∈ RE AND L̄ ∈ RE)!',
        theory: `### Post’s Theorem & RE/Co-RE Region Map
1. **$L \\in \\text{REC (Decidable)}$** $\\iff$ Both **$L \\in \\text{RE}$** AND **$\\bar{L} \\in \\text{RE}$ (i.e. $L \\in \\text{co-RE}$)**!
2. **Classic Examples Placement:**
   - **In REC (Decidable):** $A_{\\text{DFA}},\\; E_{\\text{DFA}},\\; EQ_{\\text{DFA}},\\; A_{\\text{CFG}},\\; E_{\\text{CFG}},\\; \\{\\langle M, w, k\\rangle \\mid M \\text{ halts on } w \\text{ within } k \\text{ steps}\\}$!
   - **In RE \\ REC (Undecidable, Semi-Decidable):** **$HALT_{\\text{TM}}$**, **$A_{\\text{TM}} = \\{\\langle M, w\\rangle \\mid M \\text{ accepts } w\\}$**, **$E_{\\text{TM}}^c$ ($L(M) \\neq \\emptyset$)**!
   - **In co-RE \\ REC (Complement is RE):** **$\\overline{A_{\\text{TM}}}$**, **$\\overline{HALT_{\\text{TM}}}$**, **$E_{\\text{TM}} = \\{\\langle M\\rangle \\mid L(M) = \\emptyset\\}$**, **$ALL_{\\text{CFG}}$ ($L(G) = \\Sigma^*$)**!
   - **NEITHER RE nor co-RE:** **$EQ_{\\text{TM}}$ ($L(M_1)=L(M_2)$)**, **$FIN_{\\text{TM}}$ ($L(M)$ finite)**, **$REG_{\\text{TM}}$ ($L(M)$ regular)**, **$TOTAL_{\\text{TM}}$ ($M$ halts on ALL inputs)**!`,
        definitions: [
          'Dovetailing: Running parallel simulation across (input 1 step 1, input 1 step 2 + input 2 step 1...) so one infinite loop never blocks discovering an accepting run elsewhere.'
        ],
        diagram_svg: '',
        example_problem: 'Why is `L = { <M> | M accepts AT LEAST ONE string }` in RE \\ REC, while `E_TM = { <M> | L(M) = ∅ }` is in co-RE \\ REC?',
        example_steps: 'For `L = { <M> | L(M) ≠ ∅ }`: Run dovetailed TM over all w ∈ Σ* on M — if ANY string accepts, halt and accept! (Hence **RE**; Rice’s theorem proves non-trivial ⇒ Undecidable!).\nIts complement IS `E_TM` (`L(M) = ∅`). Since `E_TM` is undecidable and its complement IS RE, `E_TM` CANNOT be RE (otherwise both RE & co-RE ⇒ Decidable contradiction!), so `E_TM ∈ co-RE \\ REC`!',
        common_mistakes: 'Thinking $L(M) = \\emptyset$ ($E_{\\text{TM}}$) is RE (you can verify non-emptiness by finding ONE witness, never emptiness in finite time without checking all strings/runs!).',
        gate_relevance: 'Classifying $A_{\\text{TM}}, HALT, E_{\\text{TM}}, \\overline{E_{\\text{TM}}}, EQ_{\\text{TM}}, REG_{\\text{TM}}$ into REC / RE / co-RE / Neither is tested almost every year!'
      },
      {
        title: 'Lesson 3: Many-One Reductions ($A \\le_m B$) & Rice’s Theorem',
        simple_explanation: 'Reduction A ≤_m B solves A using a solver for B: so if B is easy (Decidable/RE), A is easy; contrapositively, if A is HARD (Undecidable/Non-RE), B MUST be at least as HARD!',
        theory: `### Reduction Rules (Direction Matters!)
If $A \\le_m B$ (computable function $f$ where $w \\in A \\iff f(w) \\in B$):
• $B \\in \\text{DEC} \\implies A \\in \\text{DEC}$; contrapositive: **$A \\notin \\text{DEC} \\implies B \\notin \\text{DEC}$**!
• $B \\in \\text{RE} \\implies A \\in \\text{RE}$; contrapositive: **$A \\notin \\text{RE} \\implies B \\notin \\text{RE}$**!

### Rice’s Theorem (INSTANT 2-Second GATE Test!)
**Statement:** ANY **non-trivial SEMANTIC (language) property** $\\mathcal{P}$ of Turing Machine languages $L(M)$ is **ALWAYS UNDECIDABLE!**
• **Two Conditions Required:**
  1. **Language-only (Semantic):** Depends strictly on $L(M)$, NOT syntax ($L(M_1)=L(M_2) \\implies$ both have $\\mathcal{P}$ or neither!).
  2. **Non-trivial:** At least one TM satisfies $\\mathcal{P}$ AND at least one TM violates $\\mathcal{P}$!
• **WHERE RICE DOES NOT APPLY (Syntactic / Bounded Properties!):**
  - "Does TM $M$ have $\\le 5$ states?" $\\to$ **DECIDABLE!** (Inspect transition table!)
  - "Does TM $M$ move head LEFT on input \`01\` within 10 steps?" $\\to$ **DECIDABLE!** (Simulate 10 steps!)`,
        definitions: [
          'Semantic vs Syntactic: Semantic = property of L(M) behavior (decidability kills it via Rice); Syntactic = property of <M> description / finite step bound (often Decidable!).'
        ],
        diagram_svg: '',
        example_problem: 'Apply Rice’s Theorem: Decide which are Undecidable vs Decidable for TM M:\n(A) L(M) contains "010"\n(B) M uses more than 100 tape cells on input ε\n(C) M takes more than 100 steps on input ε.',
        example_steps: '• (A) Semantic language property ("010" ∈ L(M)); non-trivial (universal TM has it, empty TM does not) ⇒ **UNDECIDABLE** by Rice’s Theorem.\n• (B) Uses > 100 tape cells on ε: A TM either touches cell 101 or repeats one of at most $|Q| \\cdot |\\Gamma|^{100} \\cdot 100$ configurations inside the first 100 cells and loops forever. Simulating up to that bounded step count decides it ⇒ **DECIDABLE**.\n• (C) > 100 steps on ε: Simulate M on ε for at most 101 steps and stop ⇒ **DECIDABLE**.',
        common_mistakes: 'Confusing Rice’s theorem (semantic properties of L(M)) with syntactic or step-bounded properties: "`M` halts on `ε` in ≤ 50 steps" is **Decidable**, whereas "state `q` is ever entered on some input" is **Undecidable** by Halting reduction.',
        gate_relevance: 'Spotting Rice’s Theorem vs bounded-simulation Decidables is one of GATE TOC’s top favorite traps.'
      },
      {
        title: 'Lesson 4: Post Correspondence Problem (PCP) & Finite-Step Undecidables',
        simple_explanation: 'PCP asks whether a finite collection of dominoes (top string / bottom string) can be arranged in a sequence (repeats allowed) so top concatenation equals bottom concatenation — and it is UNDECIDABLE!',
        theory: `### Post Correspondence Problem (PCP) & Variants
• **General PCP over $\\Sigma$ with $|\\Sigma| \\ge 2$:** **UNDECIDABLE!**
• **Unary PCP ($|\\Sigma| = 1$, e.g. only \`a\`s):** **DECIDABLE!** (Notice simply check if there is a tile with $|t_i| = |b_i|$, OR one tile with $|t_i| > |b_i|$ and another with $|t_j| < |b_j|$ — linear algebra solves unary match!).
• **MPCP (Modified PCP, first tile fixed):** Also **UNDECIDABLE**.
• **Reduction Power:** PCP proves **CFG Ambiguity**, **CFG Disjointness ($L_1 \\cap L_2 = \\emptyset$)**, and **$L_1 \\subseteq L_2$** are all **UNDECIDABLE**!`,
        definitions: [
          'Valid PCP Solution: Non-empty finite index sequence i₁, i₂, ..., iₖ (k ≥ 1) such that Top(i₁)...Top(iₖ) = Bot(i₁)...Bot(iₖ).'
        ],
        diagram_svg: '',
        example_problem: 'Does this PCP instance over {0, 1} have a match? Tiles: T1 = (1 / 111), T2 = (10111 / 10), T3 = (10 / 0).',
        example_steps: 'Try sequence: T2 → T1 → T1 → T3:\n• Top: `10111` + `1` + `1` + `10` = `101111110`\n• Bot: `10` + `111` + `111` + `0` = `101111110`!\nEXACT MATCH via sequence (2, 1, 1, 3)!',
        common_mistakes: 'Thinking PCP over a 1-letter alphabet `{a}` is undecidable (unary PCP IS trivially decidable!) or forgetting you can reuse tiles arbitrarily many times.',
        gate_relevance: 'PCP decidability over unary vs binary alphabets and solving concrete 3-tile PCP puzzles appear in GATE TOC.'
      }
    ]
  }
};

const ALG_TOC_EXTRA_FORMULAS = [
  // ALG extra formulas
  {
    subject: 'Algorithms', topic: 'Asymptotic Analysis and Recurrences', category: 'Asymptotic & Recurrences', entry_type: 'Formula',
    title: 'Stirling Factorial, Log Hierarchy &Akra-Bazzi Split',
    expression: 'log(n!) = Θ(n log n)   ·   n^{1/log n} = O(1)   ·   T(n)=T(√n)+1 ⇒ Θ(log log n)',
    variables: [{ sym: 'n', desc: 'Input size' }],
    explanation: 'Stirling places n! between 2^n and n^n; log substitution reduces T(√n) recurrences into binary division recurrences.',
    when_to_use: 'Ranking tricky logarithmic exponents and solving root/exponential recurrences.',
    conditions: 'Positive bases with n ≥ 2.',
    derivation: 'Substitutes n = 2^m into T(√n) = T(2^(m/2)).',
    worked_example: 'Compare n^(log n) vs 2^n: log₂ gives (log n)² vs n ⇒ n^(log n) = o(2^n).',
    common_mistakes: 'Assuming f(n) = O(g(n)) implies 2^f(n) = O(2^g(n)).'
  },
  {
    subject: 'Algorithms', topic: 'Searching and Sorting Algorithms', category: 'Sorting & Search Bounds', entry_type: 'Formula',
    title: 'Linear Radix/Counting Sort, Inversions & Ternary Search',
    expression: 'Counting = Θ(n+k) · Radix(base b) = Θ(d(n+b)) · Insertion = Θ(n + Inversions) · Decision Bound = ⌈log₂(n!)⌉',
    variables: [{ sym: 'k', desc: 'Max key value' }, { sym: 'd', desc: 'Digits in base b' }],
    explanation: 'Sorting n integers in [0, n^k−1] in base n takes k passes of Θ(n) = Θ(kn) linear time. Insertion sort runtime scales strictly with existing inversions.',
    when_to_use: 'Choosing optimal sort for bounded ranges or counting comparisons/swaps.',
    conditions: 'Counting/Radix require integer keys (or fixed finite strings) and Radix requires stable inner sort.',
    derivation: 'n^k in base n has d = k digits, each pass costing Θ(n + n).',
    worked_example: 'Minimum worst-case comparisons to sort 5 elements: ⌈log₂(5!)⌉ = ⌈log₂(120)⌉ = 7 comparisons.',
    common_mistakes: 'Using Counting Sort directly when keys reach n² without converting to base-n Radix Sort.'
  },
  {
    subject: 'Algorithms', topic: 'Divide and Conquer & Greedy Algorithms', category: 'D&C Recurrences & Greedy', entry_type: 'Formula',
    title: 'Strassen, Karatsuba, BFPRT & Simultaneous Min-Max',
    expression: 'Strassen = Θ(n^{log₂7}) · Karatsuba = Θ(n^{log₂3}) · MinMax Comps = ⌈3n/2⌉ − 2 · BFPRT: T(n/5)+T(7n/10)+O(n)=Θ(n)',
    variables: [{ sym: 'n', desc: 'Matrix/bit/array size' }],
    explanation: 'Strassen saves 1 out of 8 recursive matrix multiplications; Karatsuba saves 1 out of 4; tournament pairing finds both min & max in ~1.5n comparisons.',
    when_to_use: 'Complexity matching for algebraic D&C and greedy interval/job scheduling.',
    conditions: 'BFPRT uses group size 5 (group size 3 degrades to Θ(n log n)).',
    derivation: 'Master Theorem with a=7, b=2, f(n)=n² gives Θ(n^{log₂7}).',
    worked_example: 'Finding simultaneous min & max of n = 100 integers takes 3(100)/2 − 2 = 148 comparisons (vs 197 naively).',
    common_mistakes: 'Applying greedy ratio heuristic to 0/1 Knapsack where fractional splitting is forbidden.'
  },
  {
    subject: 'Algorithms', topic: 'Dynamic Programming', category: 'DP Complexities & Counts', entry_type: 'Formula',
    title: 'Catalan Parenthesizations, OBST, Subset Sum & Edit Distance',
    expression: 'MCM Ops = Θ(n³) · Ways = C_{n−1} · LCS/Edit = Θ(mn) · 0/1 Knapsack = O(nW) pseudo-poly',
    variables: [{ sym: 'n, m', desc: 'Sequence/chain lengths' }, { sym: 'W', desc: 'Numeric knapsack capacity' }],
    explanation: 'MCM tests O(n) split points across O(n²) subchains; Knapsack O(nW) is exponential in the O(log W) bit representation of W.',
    when_to_use: 'Identifying time/space bounds and parenthesization counts of classic DP problems.',
    conditions: 'Positive integer weights W for tabular Knapsack.',
    derivation: 'Table cells i ≤ j total n(n+1)/2, each taking O(n) min loop.',
    worked_example: 'Number of parenthesizations of 5 matrices A₁A₂A₃A₄A₅ is C₄ = (1/5)·C(8,4) = 14.',
    common_mistakes: 'Evaluating MCM row-by-row instead of by increasing diagonal chain length.'
  },
  {
    subject: 'Algorithms', topic: 'Graph Algorithms (BFS, DFS, MST, Shortest Paths)', category: 'DFS, SCC & APSP', entry_type: 'Conceptual Rule',
    title: 'DFS Undirected Edge Law, Kosaraju SCC & Uniform Edge Shift',
    expression: 'Undirected DFS: Tree + Back ONLY · Cycle ⟺ Back Edge · +k shift keeps MST same, breaks Shortest Path!',
    variables: [{ sym: 'k', desc: 'Constant added to all positive weights' }],
    explanation: 'Undirected graphs never exhibit Cross or Forward edges in DFS. Adding +k to all edges preserves minimum spanning cuts but favors paths with fewer edges in Shortest Path!',
    when_to_use: 'Predicting MST vs Shortest Path stability under weight transforms and detecting cycles/bipartiteness.',
    conditions: 'Connected graph; positive transformed weights for MST comparison.',
    derivation: 'Path P of e hops gains +e·k, whereas every spanning tree always has exact same (V − 1) edges gaining +(V−1)k.',
    worked_example: 'Triangle A-B (3), B-C (3), A-C (5): Shortest A→C is direct (5 < 6). Add +5: weights become 8, 8, 10 (still 10 < 16); instead try 1+1 < 3 (shift? no, subtract −1 from negative or compare 3+3=6 vs 5: wait on DAG A→B(2)+B→C(2)=4 < A→C(5); add +3: 5+5=10 > A→C=8 switches!).',
    common_mistakes: 'Thinking shortest paths remain unchanged under uniform +k additive shifts.'
  },
  // TOC extra formulas
  {
    subject: 'Theory of Computation', topic: 'Regular Expressions and Finite Automata (DFA/NFA)', category: 'Myhill-Nerode & Pumping', entry_type: 'Conceptual Rule',
    title: 'Myhill-Nerode Theorem & NFA Complement Trap',
    expression: 'Min DFA States = Index(≡_L)   ·   k-th from right = 2^k DFA states   ·   ∅* = {ε}',
    variables: [{ sym: '≡_L', desc: 'Indistinguishability equivalence relation on Σ*' }],
    explanation: 'A language is Regular iff ≡_L partitions Σ* into finitely many equivalence classes, and that exact count IS the minimum DFA size. Swapping final states complements DFAs ONLY, never NFAs.',
    when_to_use: 'Finding exact minimum DFA state counts and avoiding NFA complement traps.',
    conditions: 'Complete DFA (with dead state included in count).',
    derivation: 'Each equivalence class maps bijectively to one reachable minimal DFA state.',
    worked_example: 'Over Σ={0,1}, "3rd bit from right is 1" takes 4 NFA states vs 2³ = 8 minimum DFA states.',
    common_mistakes: 'Omitting the trap/dead state or flipping NFA accepting states to find L̄.'
  },
  {
    subject: 'Theory of Computation', topic: 'Context-Free Grammars and Pushdown Automata', category: 'DPDA, CFG & Pumping', entry_type: 'Conceptual Rule',
    title: 'DCFL vs CFL Strict Separation & Decidability Matrix',
    expression: 'REG ⊂ DCFL ⊂ CFL ⊂ CSL ⊂ REC ⊂ RE   ·   DCFL closed under Comp, CFL is NOT!',
    variables: [],
    explanation: 'NPDA is strictly stronger than DPDA (e.g., ww^R ∈ CFL \\ DCFL). CFLs are decidable for Emptiness, Finiteness, and Membership, yet UNDECIDABLE for Equivalence, Universality, and Ambiguity.',
    when_to_use: 'Classifying palindromes/complemented languages and checking CFG decidability.',
    conditions: 'General CFGs vs Deterministic PDAs.',
    derivation: 'If CFL were closed under both Union and Complement, it would be closed under Intersection (false!).',
    worked_example: 'Complement of { aⁿbⁿcⁿ } IS a CFL (check mismatch or bad order via NPDA), proving CFL is NOT closed under complement!',
    common_mistakes: 'Assuming L₁ ∩ L₂ is always CFL or that CFG equivalence is decidable.'
  },
  {
    subject: 'Theory of Computation', topic: 'Turing Machines and Decidability', category: 'RE / co-RE / PCP', entry_type: 'Conceptual Rule',
    title: 'Post’s Theorem, TM Benchmarks & PCP Alphabet Rule',
    expression: 'L ∈ REC ⟺ (L ∈ RE ∧ L̄ ∈ RE)   ·   Unary PCP ∈ REC, Binary PCP ∉ REC',
    variables: [],
    explanation: 'E_TM (L(M)=∅) and ALL_CFG (L(G)=Σ*) lie in co-RE \\ REC; HALT_TM and A_TM lie in RE \\ REC; EQ_TM and TOTAL_TM lie in neither RE nor co-RE.',
    when_to_use: 'Separating RE, co-RE, REC, and Neither-RE-nor-co-RE problems quickly in GATE.',
    conditions: 'Binary+ alphabets for general undecidable PCP.',
    derivation: 'Running semi-deciders for L and L̄ in parallel guarantees termination.',
    worked_example: 'Since A_TM ∈ RE \\ REC, its complement ¬A_TM ∈ co-RE \\ REC!',
    common_mistakes: 'Confusing E_TM (co-RE) with non-empty E_TM^c (RE), or applying Rice’s theorem to ≤ k step syntactic checks.'
  }
];

module.exports = { ALG_TOC_LESSONS, ALG_TOC_EXTRA_FORMULAS };
