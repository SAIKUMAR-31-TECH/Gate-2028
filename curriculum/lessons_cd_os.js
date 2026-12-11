// Complete GATE CS Curriculum: Compiler Design (4 topics) + Operating Systems (6 topics)

const CD_OS_LESSONS = {
  // ================= COMPILER DESIGN (4 TOPICS) =================
  'Lexical Analysis': {
    intro_meaning: 'Lexical Analysis (Scanning) is the first phase of a compiler: it reads raw character streams, strips whitespace/comments, and emits categorized `<token-name, attribute-value>` pairs while detecting invalid characters.',
    intro_importance: 'Counting exact tokens emitted from C code snippets (with **Maximal Munch / Longest Match**, operator disambiguation `a+++b`, and macros) earns 1–2 easy marks regularly in GATE!',
    intro_prereqs: 'Regular Expressions, DFAs, and basic C tokens.',
    intro_basics: 'Think of the Lexical Analyzer as a greedy reader: when it sees `whilex` or `a+++b`, it grabs the **longest valid token** (`whilex` as 1 identifier, NOT `while` + `x`; `a++ + b`, NOT `a + ++b`)!',
    lessons: [
      {
        title: 'Lesson 1: Compiler Phases, Tokens, Patterns & Lexemes',
        simple_explanation: 'A Pattern is a rule (Regex); a Lexeme is the actual matching substring in source code; a Token is the symbolic `<class, attr>` tuple returned to the Parser.',
        theory: `### Front-End vs Back-End Phases of a Compiler
1. **Lexical Analyzer:** Characters $\\to$ **Tokens** (uses RegEx/DFA).
2. **Syntax Analyzer (Parser):** Tokens $\\to$ **Parse Tree / AST** (uses CFG — checks balanced parentheses, missing \`;\`, nested \`if-else\`, NOT undeclared types!).
3. **Semantic Analyzer:** Checks **Type compatibility**, **Undeclared variables**, **Array bounds/args** (uses Annotated Tree / Symbol Table).
4. **Intermediate Code Gen:** Produces machine-independent **3-Address Code (TAC)**.
5. **Code Optimizer + Target Code Gen:** Improves TAC and allocates CPU registers!

### Token vs Pattern vs Lexeme Comparison
• **Pattern:** Regex specifying valid forms (e.g., \`[a-zA-Z_][a-zA-Z0-9_]*\` for identifier).
• **Lexeme:** Concrete matched text (e.g., \`sum\`, \`total_1\`, \`42\`).
• **Token:** \`<ID, ptr_to_symtab>\`, \`<NUMBER, 42>\`, \`<KEYWORD_IF>\`.`,
        definitions: [
          'Symbol Table: Central data structure touched by ALL compiler phases storing identifiers, types, scopes, and memory offsets.'
        ],
        diagram_svg: '',
        example_problem: 'Which compiler phase flags `(A) missing semicolon`, `(B) type mismatch int + struct`, `(C) unrecognized character $`, and `(D) unreachable divide-by-zero loop logic`?',
        example_steps: '• (A) missing `;` → Syntax Analysis (Parser)\n• (B) int + struct type mismatch → Semantic Analysis\n• (C) invalid symbol `$` → Lexical Analysis\n• (D) runtime zero division / logic → Runtime / Optimization warning (NOT lexical or syntax!).',
        common_mistakes: 'Blaming Lexical Analysis for type mismatches (`int x = "hi";`) or unmatched parentheses (Lexer ignores parenthesis balancing completely — that is CFG/Syntax!).',
        gate_relevance: 'Matching specific errors to exact compiler phases (Lexical vs Syntax vs Semantic) is a perennial 1-mark GATE MCQ!'
      },
      {
        title: 'Lesson 2: Longest Match (Maximal Munch) & Priority Rules',
        simple_explanation: 'When multiple regex patterns can match a prefix, the scanner ALWAYS picks the LONGEST matching prefix; on equal length ties, it picks the pattern listed FIRST (so keywords beat identifiers!).',
        theory: `### Exact Lexical Scanning Rules (Lex / Flex Style)
1. **Maximal Munch (Longest Match):** Always read characters until no valid regex matches; roll back to the **longest valid prefix** matched!
   • \`intx\` $\\to$ ONE identifier \`intx\` (4 chars > 3 chars for \`int\`!).
   • \`a+++b\` $\\to$ \`a\` | \`++\` | \`+\` | \`b\` (**4 tokens**: \`a++\` then \`+\` \`b\`, NOT \`a + ++b\`!).
   • \`12.3.4\` $\\to$ \`12.3\` (float), then \`.\`, then \`4\`!
2. **Rule Priority (Tie-Breaker):** If two rules match the **exact same length**, earlier rule wins $\\implies$ place **Keywords (\`if\`, \`while\`, \`int\`) BEFORE Identifier rule!**
3. **Preprocessor Happens BEFORE Lexical Analysis:** \`#define MAX 10\` is substituted textually BEFORE tokens are counted (comments \`/* ... */\` and \`// ...\` are stripped and emit ZERO tokens; string literals \`"hello world"\` count as **1 single STRING_LITERAL token** regardless of spaces!).`,
        definitions: [
          'Sentinel Buffering (Buffer Pairs): Uses two N-byte buffers ended by `EOF` sentinels to cut system-call boundary checks in half!'
        ],
        diagram_svg: '',
        example_problem: 'Count total C tokens in:\n```c\nprintf("i = %d, x = %d", i++, /* note */ x>=10);\n```',
        example_steps: 'Trace token by token (comments stripped!):\n1. `printf`\n2. `(`\n3. `"i = %d, x = %d"` (ONE string literal token!)\n4. `,`\n5. `i`\n6. `++`\n7. `,`\n8. `x`\n9. `>=`\n10. `10`\n11. `)`\n12. `;`\nTotal = **12 tokens**!',
        common_mistakes: 'Splitting a string literal `"a + b"` into inner tokens (`a`, `+`, `b`), or splitting `>=` into `>` and `=`, or forgetting the final `;`!',
        gate_relevance: 'Exact C token counting (`printf` snippets with string literals, comments, `a+++b`, macros) is the #1 Lexical Analysis GATE NAT!'
      },
      {
        title: 'Lesson 3: Lexical Errors & Input Buffering',
        simple_explanation: 'Few errors can even be detected purely at the lexical level because the scanner lacks program context; recovery typically uses Panic Mode (drop invalid chars) or lookahead repair.',
        theory: `### Lexical Errors & Lookahead
• **Detectable Lexical Errors:** Illegal characters (\`@\`, \`$\`), unterminated string literal (\`"abc\`), malformed numeric literal exceeding length.
• **Typo Trap (\`fi (a == b)\`):** Notice Lexer returns identifier \`fi\` cleanly — it cannot know you mistyped \`if\`! The **Syntax Analyzer** discovers the unexpected \`(\` after identifier \`fi\`!
• **Flex Lookahead (\`/\` operator):** E.g. Fortran \`DO 5 I = 1.25\` vs \`DO 5 I = 1, 25\` requires arbitrary lookahead or backtracking.`,
        definitions: [
          'Panic-Mode Recovery: Deleting successive characters from remaining input until a well-formed token emerges.'
        ],
        diagram_svg: '',
        example_problem: 'Why does `int a = 5; 123abc;` throw an error in Lexical Analysis vs Syntax Analysis?',
        example_steps: 'Because `123` is valid INTEGER, followed by `abc` valid IDENTIFIER (unless language forbids digit-prefix identifier); in C, an identifier cannot start with a digit, and `123abc` is rejected as an invalid numeric constant / stray identifier tuple!',
        common_mistakes: 'Thinking a misspelled keyword like `whle` causes a Lexical Error — it matches the Identifier pattern cleanly and fails later in Parsing!',
        gate_relevance: 'Misspelled keywords hitting Parser rather than Lexer is a classic 1-mark concept trap.'
      },
      {
        title: 'Lesson 4: Combined Lexical-Syntax Ambiguities (`a+++++b`, C Declarations)',
        simple_explanation: 'Maximal munch can turn a valid mathematical expression like `a+++++b` into a Syntax Error cleanly because the Lexer greedily splits it as `a ++ ++ + b`!',
        theory: `### Classic Lexical vs Syntax Greedy Clashes
• \`a+++b\` $\\to$ Lexes as \`a\` \`++\` \`+\` \`b\` $\\implies$ **Valid Syntax** (\`(a++) + b\`).
• \`a+++++b\` $\\to$ Greedily lexes as \`a\` | \`++\` | \`++\` | \`+\` | \`b\` $\\implies$ \`(a++)++\` requires an L-value for second \`++\`, causing a **Semantic/Compile Error** (even though \`a++ + ++b\` with spaces is valid!).
• **C++ Template \`vector<vector<int>>\` history:** Older lexers greedily read \`>>\` as Bitwise Right-Shift token instead of two closing \`>\` tokens!`,
        definitions: [
          'Greedy Lexer Rule: Lexers NEVER consult the Parser when choosing between `++` and `+ +` (unless context-sensitive hacks exist).'
        ],
        diagram_svg: '',
        example_problem: 'Contrast `a+++++b` vs `a++ + ++b` under greedy ANSI C lexing.',
        example_steps: 'Without spaces: `a`, `++`, `++`, `+`, `b` ⇒ tries to apply post-increment `++` to the R-value result of `(a++)`, which FAILS compilation!\nWith spaces: `a`, `++`, `+`, `++`, `b` ⇒ `(a++) + (++b)` compiles cleanly!',
        common_mistakes: 'Backtracking lexed tokens mentally so `+++++` becomes `++ + ++` — maximal munch ALWAYS commits to longest token greedily!',
        gate_relevance: 'Lexical maximal munch causing compile/syntax failures is directly tested in Compiler Design MCQs.'
      }
    ]
  },

  'Syntax Analysis (LL and LR Parsing)': {
    intro_meaning: 'Covers Top-Down Parsers (Recursive Descent, LL(1) after removing left recursion & left factoring), FIRST and FOLLOW sets, and Bottom-Up Shift-Reduce Parsers (LR(0), SLR(1), LALR(1), CLR(1)/LR(1)) along with their strict power hierarchy and SR/RR conflicts.',
    intro_importance: 'PARSING IS THE SINGLE HIGHEST-WEIGHT TOPIC IN GATE COMPILER DESIGN (3–6 marks practically EVERY year!): computing FIRST/FOLLOW, removing Left Recursion, LL(1) table conflicts, and distinguishing LR(0)/SLR(1)/LALR(1)/CLR(1)!',
    intro_prereqs: 'CFGs, parse trees, ambiguity, and DFAs.',
    intro_basics: '**Top-Down (LL)** predicts rules starting from `S` (Leftmost derivation: needs NO Left Recursion and needs Common Prefixes factored out). **Bottom-Up (LR)** shifts tokens onto a stack and reduces handles back to `S` (Reverse Rightmost derivation — handles Left Recursion cleanly!).',
    lessons: [
      {
        title: 'Lesson 1: Left Recursion Removal, Left Factoring & FIRST / FOLLOW',
        simple_explanation: 'Top-down LL parsers hang forever on left recursion (A → Aα). Replace A → Aα | β with equivalent right recursion A → βA′, A′ → αA′ | ε! Then compute FIRST and FOLLOW cleanly.',
        theory: `### Left Recursion Elimination
• **Immediate:** $A \\to A\\alpha_1 \\mid \\dots \\mid \\beta_1 \\mid \\dots \\implies A \\to \\beta_1 A' \\mid \\dots,\\quad A' \\to \\alpha_1 A' \\mid \\dots \\mid \\varepsilon$.
• **Indirect ($A \\Rightarrow^+ A\\alpha$):** Order non-terminals $A_1 \\dots A_n$, substitute earlier rules into $A_i \\to A_j \\gamma$ ($j < i$), then eliminate immediate left recursion!

### Exact Rules for $\\text{FIRST}(\\alpha)$ & $\\text{FOLLOW}(A)$
• **$\\text{FIRST}(X)$:**
  - Terminal $a$: $\\{a\\}$. If $X \\to \\varepsilon$, add $\\varepsilon$.
  - For $X \\to Y_1 Y_2 \\dots Y_k$: add $\\text{FIRST}(Y_1) - \\{\\varepsilon\\}$; if $Y_1 \\Rightarrow^* \\varepsilon$, continue adding $\\text{FIRST}(Y_2) - \\{\\varepsilon\\}$, etc.; add $\\varepsilon$ ONLY if **ALL** $Y_1 \\dots Y_k$ derive $\\varepsilon$!
• **$\\text{FOLLOW}(A)$:** (Never contains $\\varepsilon$! ALWAYS put **\`$\`** in $\\text{FOLLOW}(S)$!)
  1. For $B \\to \\alpha A \\beta$: add $\\text{FIRST}(\\beta) - \\{\\varepsilon\\}$ to $\\text{FOLLOW}(A)$.
  2. For $B \\to \\alpha A$ OR $B \\to \\alpha A \\beta$ where $\\varepsilon \\in \\text{FIRST}(\\beta)$: add **$\\text{FOLLOW}(B)$** to $\\text{FOLLOW}(A)$!`,
        definitions: [
          'Left Factoring: Converting A → αβ₁ | αβ₂ into A → αA′, A′ → β₁ | β₂ so LL(1) can defer choosing until after prefix α.'
        ],
        diagram_svg: '',
        example_problem: 'Compute FIRST and FOLLOW for:\nS → A a A b | B b B a\nA → ε\nB → ε',
        example_steps: '• FIRST(A) = {ε}, FIRST(B) = {ε}.\n• FIRST(S) = FIRST(AaAb) ∪ FIRST(BbBa) = {a} ∪ {b} = {a, b}.\n• FOLLOW(S) = {$}.\n• Notice in S → A a A b: first A is followed by `a`, second A is followed by `b` ⇒ FOLLOW(A) = {a, b}!\n• Similarly FOLLOW(B) = {b, a} = {a, b}!',
        common_mistakes: 'Putting `ε` inside `FOLLOW(A)` (NEVER valid!), or forgetting `$` in `FOLLOW(S)`, or forgetting to cascade FOLLOW when $\\beta$ is nullable!',
        gate_relevance: 'Computing exact FIRST/FOLLOW sets and checking if a grammar is LL(1) (`S → AaAb | BbBa` above IS LL(1) because FIRSTs are {a} and {b}, yet surprisingly NOT SLR(1)!) is tested nearly every year!'
      },
      {
        title: 'Lesson 2: LL(1) Predictive Parsing Table & Conditions',
        simple_explanation: 'A grammar is LL(1) iff every table entry M[A, a] has AT MOST ONE production — meaning alternative productions for A must predict disjoint lookaheads!',
        theory: `### Exact Necessary & Sufficient LL(1) Conditions (For Every $A \\to \\alpha \\mid \\beta$)
1. $\\text{FIRST}(\\alpha) \\cap \\text{FIRST}(\\beta) = \\emptyset$
2. At most ONE of $\\alpha, \\beta$ can derive $\\varepsilon$!
3. If $\\beta \\Rightarrow^* \\varepsilon$, then **$\\text{FIRST}(\\alpha) \\cap \\text{FOLLOW}(A) = \\emptyset$**!

### Instant LL(1) Disqualifiers (ZERO Table Building Needed!)
• Any **Ambiguous Grammar** (like dangling-else $S \\to iEtS \\mid iEtSeS \\mid a$) is **NEVER LL(1) AND NEVER LR(k)** for ANY $k$!
• Any **Left-Recursive** grammar is **NEVER LL(1)**!
• Unfactored common prefixes ($A \\to aB \\mid aC$) are **NEVER LL(1)**!`,
        definitions: [
          'LL(k): Left-to-right scan, Leftmost derivation, k lookahead tokens.'
        ],
        diagram_svg: '',
        example_problem: 'Is the non-left-recursive, factored grammar S → aSa | bSb | ε an LL(1) grammar?',
        example_steps: 'Check three LL(1) rules for S:\n• FIRST(aSa) = {a}, FIRST(bSb) = {b}, FIRST(ε) = {ε} (disjoint!).\n• Only 1 nullable branch (ε).\n• Compute FOLLOW(S): In S → a S a, `S` can be followed by `a`, and in S → b S b, by `b` ⇒ FOLLOW(S) = {a, b, $}.\nNow compare FIRST(aSa) ∩ FOLLOW(S) = {a} ≠ ∅ ⇒ **CLASH in M[S, a] and M[S, b] ⇒ NOT LL(1)** (palindromes without a center marker cannot be parsed by LL(1)).',
        common_mistakes: 'Calling a grammar LL(1) just because left recursion and common prefixes were removed — nullable productions ALSO clash whenever FIRST intersects FOLLOW!',
        gate_relevance: 'Testing `FIRST(α) ∩ FOLLOW(A) ≠ ∅` conflicts (like `S → aSa | bSb | ε`) is a classic 2-mark GATE trap.'
      },
      {
        title: 'Lesson 3: Bottom-Up LR Parsing — LR(0), SLR(1), LALR(1), CLR(1)',
        simple_explanation: 'All LR parsers trace DFA states of "dotted items" `[A → α · β]`. They differ ONLY in WHICH terminal columns receive `Reduce` actions — making CLR(1) smartest with exact lookaheads and LR(0) most naive!',
        theory: `### Exact LR Parser Power & State Hierarchy
$$\\mathbf{LR(0) \\subset SLR(1) \\subset LALR(1) \\subset CLR(1) \\text{ [}= LR(1)\\text{]} \\subset DCFL}$$
*(Note: **EVERY LL(1) grammar is ALWAYS CLR(1)**, though NOT always SLR(1) or LR(0) — e.g., $S\\to AaAb\\mid BbBa, A\\to\\varepsilon, B\\to\\varepsilon$ is LL(1) yet NOT SLR(1)! Every LR(k) grammar generates a DCFL!)*

### Conflict Rules in State $I$
| Parser | Item Form | When Does Reduce $[A \\to \\alpha\\cdot]$ Go In Table? | State Count |
|---|---|---|---|
| **LR(0)** | $[A \\to \\alpha\\cdot]$ | Placed across **ALL terminals + \`$\`**! (Any Shift + Reduce or 2 Reduces in same state $\\implies$ Conflict!) | $N$ |
| **SLR(1)** | $[A \\to \\alpha\\cdot]$ | Placed ONLY under terminals in **$\\text{FOLLOW}(A)$**! | $N$ (same DFA as LR(0)!) |
| **CLR(1)** | $[A \\to \\alpha\\cdot,\\; a]$ | Placed ONLY under exact lookahead **$a$**! | Much larger ($> N$) |
| **LALR(1)** | Merged LR(1) cores | Exact lookaheads, merges CLR states sharing identical LR(0) cores! | **$N$** (same size as SLR(1)!) |

### Critical Merging Fact (LALR vs CLR — Classic GATE Question!)
• Merging CLR(1) states into LALR(1) **CAN NEVER introduce a new Shift-Reduce (SR) conflict** (shifts depend purely on core LR(0) items!) — merging can **ONLY introduce a Reduce-Reduce (RR) conflict**!!`,
        definitions: [
          'Viable Prefix: Any stack prefix of a right sentential form not extending past its right-end handle.',
          'Handle: Substring α matching RHS of A → α whose reduction steps back cleanly toward S in Reverse Rightmost Derivation.'
        ],
        diagram_svg: '',
        example_problem: 'A state in LR(0) automaton contains: `[S → A · a]` and `[A → b ·]`. Check if this state conflicts in LR(0) vs SLR(1) (assume FOLLOW(A) = {b, $}).',
        example_steps: '• **In LR(0):** Reduce `A → b` is placed in EVERY terminal column including `a`, clashing with `Shift a` ⇒ **SR Conflict (NOT LR(0))!**\n• **In SLR(1):** Shift is on `a`; Reduce `A → b` is ONLY placed in `FOLLOW(A) = {b, $}`! Since `a ∉ {b, $}` ⇒ **NO Conflict (IS SLR(1))!**',
        common_mistakes: 'Claiming merging CLR(1) → LALR(1) can create a new Shift-Reduce conflict — **FALSE!** Lookahead union can ONLY create an **RR conflict**, never an SR conflict!',
        gate_relevance: '`LALR merging creates ONLY RR conflicts`, `LR(0) ⊂ SLR(1) ⊂ LALR(1) ⊂ CLR(1)`, and `LL(1) vs SLR(1)` counterexamples are asked nearly EVERY GATE year!'
      },
      {
        title: 'Lesson 4: Operator Precedence & Shift-Reduce Trace Steps',
        simple_explanation: 'Even ambiguous grammars like E → E + E | E * E can be parsed deterministically with tiny LR tables by explicitly injecting Operator Precedence & Associativity rules!',
        theory: `### Resolving SR Conflicts via Precedence & Associativity
• Suppose Stack sees \`E + E ·\` and next token is \`*\`: since \`*\` has **higher precedence** than \`+\`, **SHIFT \`*\`**!
• Suppose Stack sees \`E + E ·\` and next token is \`+\`: since \`+\` is **left-associative**, **REDUCE \`E → E + E\`**!
• Wait — what if next token is **\`^\`** (right-associative) on \`E ^ E ·\`? **SHIFT \`^\`** (so right side groups first)!`,
        definitions: [
          'Operator Grammar: CFG with NO ε-productions and NO two adjacent non-terminals (AB) on any RHS.'
        ],
        diagram_svg: '',
        example_problem: 'Count stack shifts & reductions for LR parsing string `id + id * id` using ambiguous `E → E+E | E*E | id` with `*` > `+` (left-assoc).',
        example_steps: '1. Shift id → Reduce E→id\n2. Shift `+`, Shift id → Reduce E→id\n3. On lookahead `*`: **SHIFT `*`** (since `*` > `+`!)\n4. Shift id → Reduce E→id\n5. Reduce `E → E * E`, then Reduce `E → E + E`, Accept!\n(Count: 5 Shifts, 5 Reductions = 10 moves total!)',
        common_mistakes: 'Reducing `E + E` eagerly before peeking that `*` comes next!',
        gate_relevance: 'Resolving SR conflicts in expression grammars and counting CLR/SLR DFA states appear often.'
      }
    ]
  },

  'Syntax-Directed Translation': {
    intro_meaning: 'Attaches Semantic Attributes and Semantic Rules to CFG productions so Parsing simultaneously computes types, values, ASTs, or 3-address code!',
    intro_importance: 'Distinguishing Synthesized vs Inherited attributes, **S-attributed** (Bottom-Up LR) vs **L-attributed** (Top-Down + Left-to-right), Topological Dependency evaluation order, and tracing non-trivial SDT print side effects earn 1–3 marks!',
    intro_prereqs: 'Parse trees and Top-Down / Bottom-Up derivations.',
    intro_basics: '**Synthesized** flows UP from children to parent; **Inherited** flows DOWN from parent or LEFT from older siblings — NEVER from a **RIGHT sibling** in L-attributed SDTs!',
    lessons: [
      {
        title: 'Lesson 1: Synthesized vs Inherited Attributes & Dependency Graphs',
        simple_explanation: 'Every grammar node’s attribute is computed from a Dependency Graph over the parse tree: Synthesized reads children/self, Inherited reads parent or siblings.',
        theory: `### Attribute Classifications ($A \\to X_1 X_2 \\dots X_k$)
1. **Synthesized Attribute ($A.\\text{val}$):** Computed strictly from attributes of $A$’s **children** ($X_1 \\dots X_k$) and $A$ itself. (All leaf token attributes like \`id.lexval\` are synthesized by Lexer!)
2. **Inherited Attribute ($X_j.\\text{inh}$):** Computed from attributes of the **parent ($A$)** and/or **siblings ($X_i$)** and $X_j$ itself.
• **Dependency Graph Cycle:** An attribute grammar is **well-defined** iff NO parse tree contains a directed cycle in its Dependency Graph! Evaluating attributes follows ANY **Topological Sort** of the Dependency Graph.`,
        definitions: [
          'Parse Tree Annotations: Decorating every parse tree node with its final evaluated attribute values.'
        ],
        diagram_svg: '',
        example_problem: 'In `D → T L` (`T` gives type `float`, `L → id, L₁` distributes type down to variables `id₁, id₂`), classify `T.type` vs `L.in`!',
        example_steps: '• `T.type` comes bottom-up from children (`T → float`) ⇒ **Synthesized**.\n• `L.in = T.type` reads from its **left sibling `T`**, and passes `L₁.in = L.in` **top-down** from parent `L` ⇒ **Inherited**!',
        common_mistakes: 'Assuming Inherited attributes ONLY come from parents — reading from a sibling ($X_1$ into $X_2$) is ALSO Inherited!',
        gate_relevance: 'Classifying grammar rules cleanly as Synthesized vs Inherited.'
      },
      {
        title: 'Lesson 2: S-Attributed vs L-Attributed SDTs (Exam Goldmine!)',
        simple_explanation: 'S-Attributed allows ONLY synthesized attributes (super easy: evaluate during any Bottom-Up LR shift-reduce parse!). L-Attributed allows inherited attributes ONLY from parent OR STRICTLY LEFT siblings!',
        theory: `### S-Attributed vs L-Attributed Master Comparison
| Feature | **S-Attributed SDT** | **L-Attributed SDT** |
|---|---|---|
| **Allowed Attributes** | **Synthesized ONLY!** | Synthesized **OR Inherited from parent / strictly LEFT siblings ONLY!** |
| **Forbidden Dependency** | Any inherited attribute | $X_i.\\text{inh}$ depending on a **RIGHT sibling $X_j$ ($j > i$)**! |
| **Inclusion** | **Every S-attributed SDT is ALWAYS L-attributed!** | Superset of S-attributed |
| **Evaluation Order** | Post-order DFS (= Bottom-Up LR stack!) | Pre/In-order **1 left-to-right DFS pass**! |
| **Natural Parser Fit** | Bottom-up (**LR**) | Top-down (**LL**) |`,
        definitions: [
          'Translation Scheme (SDT): Embedded semantic actions `{ code }` placed explicitly at specific positions inside a production’s RHS.'
        ],
        diagram_svg: '',
        example_problem: 'Given rule `A → B C D`, which rules make it VIOLATE L-attributedness?\n(1) B.i = A.i + 1\n(2) C.i = B.s\n(3) B.i = C.s\n(4) A.s = D.s + C.s',
        example_steps: 'Check left-to-right rule for A → B C D:\n• (1) B reads Parent A → Valid L-attributed!\n• (2) C reads Left sibling B → Valid L-attributed!\n• (3) B reads RIGHT sibling C.s → **VIOLATES L-Attributed SDT!**\n• (4) Parent A.s is synthesized from children C, D → Valid (even S-attributed)!',
        common_mistakes: 'Confusing `A.s = D.s` (parent synthesizing from rightmost child — valid!) with `C.i = D.s` (left child inheriting from RIGHT sibling — violates L-attributed!).',
        gate_relevance: 'Checking whether a list of attribute equations is S-attributed, L-attributed, or Neither appears almost annually!'
      },
      {
        title: 'Lesson 3: Tracing Embedded Print Actions & AST Output (Top-Down vs Bottom-Up)',
        simple_explanation: 'In an SDT like `E → E₁ + T { print("+"); }`, you trace the EXACT parse tree top-down left-to-right (Preorder/Inorder/Postorder visiting `{ action }` nodes as virtual leaves!).',
        theory: `### Foolproof GATE SDT Output Tracing Method
1. **Unambiguously construct the complete Parse Tree** for the input expression!
2. Insert every embedded \`{ action }\` block as a **leaf child** in its exact RHS position!
   - If \`E → T { print("+"); } R\`: place \`{ print("+") }\` **between** child \`T\` and child \`R\`!
3. Perform a **Depth-First Left-to-Right traversal** of that augmented tree; execute each \`{ action }\` the moment DFS reaches it!
   *(Also note: Bottom-Up LR parser executes actions **ONLY when reducing** a production if all actions sit at the right end, OR uses marker non-terminals \`M → ε { action }\` for mid-rule actions!)*`,
        definitions: [
          'Postfix SDT: An SDT where EVERY semantic action sits at the very END (rightmost) of a production — evaluates seamlessly during bottom-up LR reductions!'
        ],
        diagram_svg: '',
        example_problem: 'Grammar: `S → a S b { print("1"); } | ε { print("2"); }`. Wait — input `aabb`: what prints?',
        example_steps: 'Draw Parse Tree top-down:\nRoot S₁ → `a`, S₂, `b`, {print("1")}.\nChild S₂ → `a`, S₃, `b`, {print("1")}.\nChild S₃ → `ε`, {print("2")}.\nRun DFS left-to-right: hits S₃’s `{print("2")}`, unwinds to S₂’s `{print("1")}`, unwinds to S₁’s `{print("1")}` ⇒ Prints `"211"`!',
        common_mistakes: 'Executing embedded actions in input scan order before finishing child non-terminals underneath!',
        gate_relevance: 'Tracing exact printed output (`"211"`, infix-to-postfix SDTs, binary-to-decimal value computation `L → L₁ B`) is practically guaranteed in GATE CD!'
      },
      {
        title: 'Lesson 4: Backpatching & Eliminating Left-Recursion in SDTs',
        simple_explanation: 'Backpatching generates jump instructions with blank target labels (`goto _`), stores those instruction indices on truelist/falselist attributes, and fills exact targets once known.',
        theory: `### Boolean Short-Circuit Code & Backpatching
• \`B → B₁ || M B₂\`:
  - \`backpatch(B₁.falselist, M.quad)\` (if $B_1$ is False, jump to evaluate $B_2$!)
  - \`B.truelist = merge(B₁.truelist, B₂.truelist)\`
  - \`B.falselist = B₂.falselist\`
• **Marker Non-Terminal \`M → ε\`:** Captures \`M.quad = nextinstr\` dynamically at mid-rule inside bottom-up LR parsing!`,
        definitions: [
          'makelist(i) / merge(p1, p2) / backpatch(list, target): The three standard backpatching helper routines.'
        ],
        diagram_svg: '',
        example_problem: 'Why do optimizing compilers convert an SDT into Postfix form or AST first rather than evaluating arbitrary L-attributed jumps inline during LR parsing?',
        example_steps: 'LR parsers only reduce at the right end of a handle, so arbitrary mid-rule inherited actions need ε-marker transformations (whereas Postfix SDTs + Backpatching handle 1-pass TAC cleanly without needing right-context!).',
        common_mistakes: 'Using fixed AST values on \`S → L R\` without passing synthesized attributes through marker non-terminals when translating in LR.',
        gate_relevance: 'Marker non-terminals `M → ε` (`M.quad = nextinstr`) and short-circuit boolean backpatching tests appear in GATE CD.'
      }
    ]
  },

  'Intermediate Code, Runtime and Optimisation': {
    intro_meaning: 'Covers Three-Address Code (TAC: Quadruples, Triples, Indirect Triples), Static Single Assignment (SSA), Directed Acyclic Graphs (DAGs), Basic Blocks & Flow Graphs, Dominators/Loops, Local & Global Peephole/DAG Optimisations, and Iterative Data-Flow Equations (Live Variables, Reaching Definitions, Available Expressions).',
    intro_importance: 'TAC variable / SSA variable counting, finding **Basic Blocks & Leaders**, **DAG node counting**, and **Live Variable / Reaching Definition** equations earn 2–4 marks consistently in GATE Compiler Design!',
    intro_prereqs: 'Graphs, bit-vectors/sets, and call stacks.',
    intro_basics: 'A **Basic Block** is straight-line code you can ONLY enter at the top (**Leader**) and leave at the bottom! Converting code to **SSA** gives every variable assignment a fresh subscript (`x₁, x₂`) and merges branching versions via **`ϕ` functions**!',
    lessons: [
      {
        title: 'Lesson 1: Three-Address Code (TAC), Quadruples, Triples & SSA',
        simple_explanation: 'Three-Address Code allows at most 1 operator per line (`t1 = a * b`). Static Single Assignment (SSA) guarantees EVERY variable is assigned EXACTLY ONCE statically!',
        theory: `### TAC Representations Comparison
1. **Quadruples \`(op, arg1, arg2, result)\`:** Explicit temp names (\`t1, t2\`). Easiest for code optimization/moving instructions because reordering lines doesn’t break indices!
2. **Triples \`(op, arg1, arg2)\`:** References prior **statement index** \`(0), (1)\` instead of naming temps (\`t1\`). Moving an instruction breaks pointer indices!
3. **Indirect Triples:** Stores array of pointers to Triples $\\implies$ preserves reordering ease without creating temp variable names!

### Static Single Assignment (SSA) Form
• Every assignment creates a new version ($x_1, x_2, x_3$); control-flow joins insert $x_3 = \\phi(x_1, x_2)$!
• **GATE Counting Rule:** Every single assignment instruction in raw straight-line TAC introduces 1 distinct variable name in SSA (plus 1 per $\\phi$-merge at join blocks)!`,
        definitions: [
          'Minimum Temps for Expression: Compute Sethi-Ullman / Ershov numbers (Left vs Right register demand) to minimize reused temporaries vs SSA variables (each TAC op creates new SSA var)!'
        ],
        diagram_svg: '',
        example_problem: 'Write minimal TAC (counting distinct temps IF temps MAY BE REUSED vs in SSA form) for `x = (a + b) * (c + d) - (a + b) / e`.',
        example_steps: 'Naive / SSA form (every target fresh):\nt₁ = a + b\nt₂ = c + d\nt₃ = t₁ * t₂\nt₄ = t₁ / e   (DAG reuses t₁ for second `a + b`!)\nx₁ = t₃ − t₄ ⇒ **5 SSA assignments (if CSE applied; 6 without CSE!)**\nWith Temp Reuse + DAG: `t₁ = a+b; t₂ = c+d; t₂ = t₁*t₂; t₁ = t₁/e; x = t₂−t₁` ⇒ **ONLY 2 temporaries (`t₁, t₂`)!**',
        common_mistakes: 'Confusing **minimum reusable registers/temps** (Ershov numbering: `2`) with **total unique TAC statements/SSA names** (`5`)!',
        gate_relevance: 'Reused temp count vs unique SSA variable count in a basic block (`a = b + c; d = a - e...`) is a very common 2-mark GATE CD NAT!'
      },
      {
        title: 'Lesson 2: Basic Blocks, Leaders, Flow Graphs & DAG Optimization',
        simple_explanation: 'Find Leaders first using 3 exact rules; everything up to the next Leader is ONE Basic Block. Inside a Basic Block, a DAG automatically discovers Common Subexpressions and Dead Code!',
        theory: `### 3 Exact Rules to Identify LEADERS in TAC
1. The **first** three-address instruction in the program is a Leader.
2. Any instruction that is the **target of a conditional or unconditional jump (\`goto L\`)** is a Leader.
3. Any instruction **immediately following a conditional or unconditional jump** is a Leader!
*(A Basic Block runs from one Leader up to right BEFORE the next Leader!)*

### DAG Node Construction Inside a Basic Block
• Initial values (\`a₀, b₀\`) = Leaf nodes.
• Interior node = operator \`+\`, \`*\` with shared common expressions reused (ONLY 1 node for duplicate \`a + b\` if operands weren’t modified in between!).
• Variable names attach as labels to the node representing their latest value (when overwritten, move label to new node — leaves & unlabeled unreachable non-live nodes are **Dead Code**!).`,
        definitions: [
          'Control Flow Graph (CFG): Directed graph where nodes are Basic Blocks and edges represent possible jumps / fall-through paths.',
          'Loop Optimization Techniques: Code Motion (hoist loop invariants out!), Strength Reduction (replace `4 * i` with `+ 4` induction add!), Loop Unrolling, Dead Code Elimination.'
        ],
        diagram_svg: '',
        example_problem: 'Count Leaders & Basic Blocks in:\n1) i = 1\n2) if i > 10 goto 6\n3) sum = sum + i\n4) i = i + 1\n5) goto 2\n6) print sum',
        example_steps: 'Identify Leaders:\n• Line 1 (Rule 1: first statement)\n• Line 2 (Rule 2: target of `goto 2` at line 5!)\n• Line 3 (Rule 3: follows jump at line 2)\n• Line 6 (Rule 2: target of `goto 6` at line 2 AND Rule 3: follows `goto 2` at line 5!)\nTotal Leaders = 4 ⇒ Basic Blocks: B1=[1], B2=[2], B3=[3..5], B4=[6] (**4 Basic Blocks**)!',
        common_mistakes: 'Forgetting Rule 3 (the line AFTER a jump — even a conditional \`if\` — ALWAYS starts a new Leader!), or forgetting to split Line 1 vs Line 2 when Line 5 jumps back to Line 2!',
        gate_relevance: 'Counting Leaders/Basic Blocks in 10-line TAC and counting minimum DAG nodes are classic GATE NATs!'
      },
      {
        title: 'Lesson 3: Global Data-Flow Analysis (Live Variables, Reaching Defs, Available Exprs)',
        simple_explanation: 'Data-flow equations push bit-vectors across the CFG edges until fixed point: Live Variables goes BACKWARD with Union (∪) because a register is live if needed on AT LEAST ONE future path!',
        theory: `### Master Data-Flow Analysis Comparison Matrix (HIGH-YIELD GATE!)
| Analysis | **Direction** | **Meet Operator ($\\wedge$)** | Transfer Equation | Primary Use |
|---|---|---|---|---|
| **Reaching Definitions** | **Forward** | **Union ($\\cup$)** | $OUT = gen \\cup (IN - kill)$ | Constant folding, Use-Def chains |
| **Live Variables** | **Backward** | **Union ($\\cup$)** | $IN = use \\cup (OUT - def)$ | **Register Allocation (Graph Coloring) & Dead Code!** |
| **Available Expressions** | **Forward** | **Intersection ($\\cap$)** | $OUT = e\\_gen \\cup (IN - e\\_kill)$ | **Global Common Subexpression Elimination (CSE)!** |
| **Very Busy Expressions** | **Backward** | **Intersection ($\\cap$)** | $IN = use \\cup (OUT - kill)$ | Code hoisting (shrinking code size) |

• **Key Intuition:**
  - *Any-path (MAY)* problems use **Union ($\\cup$)** and initialize empty $\\emptyset$.
  - *All-path (MUST)* problems use **Intersection ($\\cap$)** and initialize Universal $U$ (except Entry)!`,
        definitions: [
          'Dominator (d dom n): Every path from Entry to node n MUST pass through d (back edge u → v where v dom u uniquely detects natural loops!).',
          'Register Allocation via Graph Coloring: Build Interference Graph (edge between u, v iff both are simultaneously LIVE at some point) ⇒ chromatic number χ = minimum physical registers!'
        ],
        diagram_svg: '',
        example_problem: 'Why does Live Variables use Union (∪) backward while Available Expressions uses Intersection (∩) forward?',
        example_steps: '• **Live Variable:** Variable x is live after block B if **ANY** outgoing successor needs x later (may-use) ⇒ **Backward + Union ($\\cup$)**!\n• **Available Expression:** Replacing `a + b` with cached temp `t` at entry of block B is safe ONLY if **EVERY** incoming path already computed `a + b` cleanly without modifying `a` or `b` ⇒ **Forward + Intersection ($\\cap$)**!',
        common_mistakes: 'Computing Liveness forward or using Intersection instead of Union — check carefully whether safety requires ALL paths (∩) or ANY path (∪)!',
        gate_relevance: 'Matching direction + meet operator (Backward+∪ vs Forward+∩), computing LIVE_OUT at fixed CFG nodes, and Interference Graph chromatic register counts appear almost yearly!'
      },
      {
        title: 'Lesson 4: Runtime Environments — Activation Trees & Memory Layout',
        simple_explanation: 'A compiled program divides RAM into 4 segments: Code, Static/Global Data, Heap (grows up via malloc), and Stack (grows down with Activation Records per call).',
        theory: `### Runtime Stack Activation Record & Non-Local Access
Inside each Stack Frame (Activation Record):
1. Return Value & Actual Parameters
2. **Control Link (Dynamic Link):** Points to **caller’s** activation record on runtime stack!
3. **Access Link (Static Link):** Points to **lexically enclosing** function’s activation record (needed in nested-function languages like Pascal under Static Scoping!).
4. Saved Machine Status, Local Variables, Temporaries.
• **Variable-Length Arrays (VLA):** Stored outside fixed scalar offsets using dope vectors or dynamic frame sizes referenced via Frame Pointer \`FP\`.`,
        definitions: [
          'Dangling Reference on Stack vs Heap: Static Allocation forbids recursion; Stack Allocation handles recursion yet forbids variables outliving caller return.'
        ],
        diagram_svg: '',
        example_problem: 'In a block-structured language with nested procedures (`Main` defines `A`, `A` defines `B`; `Main` calls `A`, `A` calls `A`, inner `A` calls `B`), where do B’s Static Link vs Dynamic Link point?',
        example_steps: '• Dynamic (Control) Link points to **caller**: the 2nd (innermost active) frame of `A`!\n• Static (Access) Link points to latest active instance of **lexical parent**: here `A` defines `B`, so it also points to latest active `A` (note: if `B` called `A` recursively, `A`’s Static Link jumps straight back to `Main`, skipping `B` completely!).',
        common_mistakes: 'Equating Static Link (lexical parent) with Dynamic Link (runtime caller) during recursive cross-calls!',
        gate_relevance: 'Runtime Control Link vs Access Link questions appear occasionally in GATE CD.'
      }
    ]
  },

  // ================= OPERATING SYSTEMS (6 TOPICS) =================
  'Processes, Threads and System Calls': {
    intro_meaning: 'Covers OS process abstraction, Process Control Block (PCB), 5/7-state process lifecycle (ready/running/waiting/suspended), CPU mode switching (`user ↔ kernel`), `fork()`/`exec()`/`wait()` system calls, Inter-Process Communication (pipes, shared memory), and User-Level vs Kernel-Level threads.',
    intro_importance: '**`fork()` child process counting** (with loops, `&&` / `||` short-circuiting, AND buffered `printf("\\n")` flushing!), Process state transitions, and User vs Kernel thread blocking tradeoffs earn 2–4 marks nearly every year!',
    intro_prereqs: 'C control flow and CPU interrupts.',
    intro_basics: 'A **Process** owns its own private virtual address space, file table, and PCB (heavy context switch); **Threads** inside the same process **SHARE** Code, Global Data, Heap, and Open Files, while keeping ONLY private **PC, Registers, and Stack**!',
    lessons: [
      {
        title: 'Lesson 1: Process States (5-State & 7-State) & Context Switch',
        simple_explanation: 'Medium-term scheduler swaps suspended processes out to disk; Short-term scheduler picks a READY process in RAM for CPU; Long-term scheduler controls Degree of Multiprogramming.',
        theory: `### Process State Transitions (7-State Model)
• **Possible Transitions (MEMORIZE INVALID ONES!):**
  - \`Ready → Running\` (Dispatch) | \`Running → Ready\` (Quantum expired / Preemption)
  - \`Running → Blocked/Waiting\` (I/O request or \`wait()\`; \`Running → Ready-Suspended\` happens on swap preemption, while \`Blocked → Blocked-Suspended\` moves a waiting process to disk!)
  - \`Blocked → Ready\` (I/O completes — **NEVER jumps straight to Running!** Always queues in Ready first!)
• **Three Schedulers:**
  - **Long-Term (Job):** Disk $\\to$ Ready queue (controls **Degree of Multiprogramming**).
  - **Medium-Term:** Swapping Ready/Blocked $\\leftrightarrow$ Suspend-disk (frees RAM!).
  - **Short-Term (CPU):** Ready $\\to$ Running (**runs most frequently**, milliseconds!).`,
        definitions: [
          'PCB (Process Control Block): Kernel struct holding PID, state, PC, CPU registers, memory page tables, open files.',
          'Context Switch: Pure overhead! Saves old PCB, loads new PCB, flushes/updates TLB/ASID.'
        ],
        diagram_svg: '',
        example_problem: 'Can a process transition directly from `Waiting/Blocked` to `Running`? Or from `Ready` to `Waiting/Blocked`?',
        example_steps: 'BOTH ARE IMPOSSIBLE in standard OS models!\n1. `Blocked` MUST wait in `Ready` queue first for CPU dispatcher (Blocked → Ready → Running).\n2. A `Ready` process does NOT hold CPU, so it cannot issue an I/O syscall to move to `Blocked` (except Suspend)!',
        common_mistakes: 'Drawing a transition arrow straight from `Blocked/Waiting` back to `Running` skipping `Ready`.',
        gate_relevance: 'Valid vs Invalid Process State transition diagrams appear regularly in 1-mark OS MCQs.'
      },
      {
        title: 'Lesson 2: `fork()`, `exec()`, `wait()` & Process Tree Counting',
        simple_explanation: 'fork() clones the calling process: returns 0 to the child and returns Child PID (> 0) to the parent! Calling fork() n times unconditionally creates 2^n − 1 children (2^n total processes)!',
        theory: `### Crucial \`fork()\` & Logical Short-Circuit Rules
• **Unconditional \`n\` consecutive forks:** $\\mathbf{2^n}$ total processes (**$2^n - 1$** new children)!
• **Conditional \`fork() && fork()\` / \`fork() || fork()\` (Classic GATE Question!):**
  - Parent receives \`PID > 0\` (**TRUTHY**!), Child receives \`0\` (**FALSY**!)!
  - In **\`fork() && fork()\`**: Child gets \`0\` $\\implies$ short-circuits and SKIPS 2nd fork! Parent gets \`> 0\` $\\implies$ runs 2nd fork (**3 total processes**, 2 children!).
  - In **\`fork() || fork()\`**: Parent gets \`> 0\` $\\implies$ short-circuits and SKIPS 2nd fork! Child gets \`0\` $\\implies$ runs 2nd fork (**3 total processes**, 2 children!).
• **\`exec()\`: Replaces process code/data in-place (same PID!) — does NOT create a new process and NEVER returns on success!**
• **Zombie vs Orphan:** **Zombie** = finished child whose parent hasn’t called \`wait()\` yet (entry stays in process table); **Orphan** = running child whose parent exited (adopted by \`init/PID 1\`).`,
        definitions: [
          'Copy-on-Write (CoW): Modern fork() shares parent RAM frames read-only until either parent or child writes, avoiding expensive full page copies before exec().'
        ],
        diagram_svg: '',
        example_problem: 'How many total processes run (and how many times does "Hi" print) in:\n```c\nint main() {\n  if (fork() && fork())\n    fork();\n  if (fork() || fork())\n    fork();\n  printf("Hi\\n");\n}\n```',
        example_steps: 'Trace in two sequential blocks (each surviving process enters Block 2 independently):\n• Block 1 (`if(f && f) f`): Start with 1 process P. First `f`: P(T) stays, C₁(F) exits Block 1. Second `f`: P(T) enters `if`, C₂(F) exits Block 1. Inside `if`, P runs third `f` creating C₃ ⇒ **4 processes** exit Block 1.\n• Block 2 (`if(f || f) f`): Analyze 1 incoming process X. First `f`: X(T) short-circuits the `||`, skips second `f`, enters `if` and runs third `f` (X + C_a = 2 processes). Meanwhile child Y(F) from first `f` evaluates second `f`, producing child Z(0, skips `if` = 1 process) while Y receives `>0`, enters `if`, and runs third `f` (Y + C_b = 2 processes). Total per incoming process = 2 + 1 + 2 = **5 processes**.\n• Multiply across sequential blocks: 4 × 5 = **20 total processes** ("Hi" prints **20 times**)!',
        common_mistakes: 'Adding outputs across chained blocks instead of MULTIPLYING (`Block1_count × Block2_count`), or forgetting parent gets `> 0` (Truthy) and child gets `0` (Falsy)!',
        gate_relevance: '`fork()` mixed with `&&`, `||`, `if`, and loops appears practically every alternate GATE year!'
      },
      {
        title: 'Lesson 3: User-Level Threads (ULT) vs Kernel-Level Threads (KLT)',
        simple_explanation: 'Threads within a process share memory and open files (making communication fast) while keeping private stacks and registers. Remember: a blocking system call in ANY User-Level thread blocks the ENTIRE process!',
        theory: `### Shared vs Private Thread Resources & ULT vs KLT
• **Shared across sibling threads:** Code segment, Global/Static Data, Heap, Open File Descriptors, UID/Signals!
• **Private per thread:** Stack, Register set, **Program Counter (PC)**, Thread ID!

| Feature | **User-Level Threads (Many-to-One)** | **Kernel-Level Threads (One-to-One)** |
|---|---|---|
| **Kernel Awareness** | Kernel sees ONLY 1 process! | Kernel schedules every thread independently |
| **Switching Speed** | Ultra fast (pure user-space, NO mode switch!) | Slower (requires kernel mode trap) |
| **Blocking System Call** | **Blocks ALL sibling threads in process!** | **ONLY calling thread blocks; siblings keep running!** |
| **Multi-Core Parallelism** | **NO** (only 1 thread on CPU at a time!) | **YES** (true simultaneous multi-core execution!) |`,
        definitions: [
          'System Call Trap: Software interrupt (`syscall` / `int 0x80`) switching CPU Privilege Bit from User Mode (1) to Kernel Mode (0) safely!'
        ],
        diagram_svg: '',
        example_problem: 'A process has 4 threads running on a quad-core CPU. Thread 1 issues a synchronous disk `read()`. Compare behavior under User-Level vs Kernel-Level threads.',
        example_steps: '• **ULT:** Kernel only sees 1 process, so `read()` puts the entire process in Blocked state — all 3 other threads freeze too!\n• **KLT:** Kernel blocks ONLY Thread 1 and keeps Threads 2, 3, 4 running concurrently across the other cores!',
        common_mistakes: 'Thinking threads share Stacks (if they shared one stack, interleaved function calls would corrupt return addresses!).',
        gate_relevance: 'Thread shared-vs-private tables and ULT blocking / multi-core limitation MCQs.'
      },
      {
        title: 'Lesson 4: System Calls & IPC (Pipes, Signals, Shared Memory)',
        simple_explanation: 'User apps cannot touch hardware or page tables directly — they ask the Kernel via System Calls. IPC lets processes cooperate safely via Pipes (kernel buffer) or Shared Memory (fastest!).',
        theory: `### IPC Mechanisms Summary
• **Shared Memory:** Kernel maps the SAME physical frames into two processes’ virtual spaces $\\implies$ **Fastest IPC** (NO kernel copy needed after setup! Needs explicit Semaphore/Mutex synchronization!).
• **Pipes (\`pipe(fd)\`):** Unidirectional FIFO byte stream (\`fd[0]\` read, \`fd[1]\` write) typically connecting parent-child across \`fork()\`; Named Pipes (FIFOs) work between unrelated processes.
• **Message Passing (\`send/recv\`):** Kernel-mediated copies — safe & works over networks, slower due to two kernel copies.`,
        definitions: [
          'User Mode vs Kernel Mode: Privileged instructions (HALT, CLI/STI disable interrupts, CR3 page-table load, direct I/O) are strictly forbidden in User Mode!'
        ],
        diagram_svg: '',
        example_problem: 'Why is Shared Memory faster than Message Passing / Pipes for transferring 1 GB between two local processes?',
        example_steps: 'Pipes copy data twice (Sender RAM → Kernel pipe buffer → Receiver RAM) via syscalls; Shared Memory maps the same RAM pages once so transfers happen at direct memory speed with zero kernel intervention!',
        common_mistakes: 'Assuming disabling interrupts is allowed in User Mode (if allowed, any buggy/malicious app could freeze the entire OS forever!).',
        gate_relevance: 'Privileged vs Non-privileged instructions (`read clock` vs `set clock` / `disable interrupts`) and pipe descriptor direction appear often.'
      }
    ]
  },

  'CPU Scheduling': {
    intro_meaning: 'Determines which Ready process gets the CPU next using Non-Preemptive (FCFS, SJF, Non-Preemptive Priority) or Preemptive (SRTF, Preemptive Priority, Round Robin, Multilevel Feedback Queue) algorithms.',
    intro_importance: 'Computing **Average Turnaround Time (TAT)** and **Average Waiting Time (WT)** via Gantt charts (especially **SRTF** with arrival times and **Round Robin with Context-Switch overhead**) earns 2–4 marks practically EVERY year!',
    intro_prereqs: 'Queue/Heap basics and Timeline (Gantt) charts.',
    intro_basics: 'Always memorize **TWO equations** first: $\\text{TAT} = \\text{Completion} - \\text{Arrival}$, and $\\text{WT} = \\text{TAT} - \\text{Burst}$. Draw the Gantt chart left-to-right carefully!',
    lessons: [
      {
        title: 'Lesson 1: Core Metrics & FCFS vs SJF / SRTF',
        simple_explanation: 'SJF/SRTF provably achieves the absolute MINIMUM Average Waiting Time among all scheduling policies, though predicting exact future CPU burst length is impossible without Exponential Averaging!',
        theory: `### Master Scheduling Equations
• **Completion Time ($CT$):** Wall-clock time when job finishes.
• **Turnaround Time ($TAT$):** $CT - AT$ (total time spent inside system).
• **Waiting Time ($WT$):** $TAT - BT$ (time spent waiting in Ready Queue; note: **exclude CPU Burst AND any I/O time**, though in pure CPU problems $WT = TAT - BT$).
• **Response Time ($RT$):** $\\text{First\\_CPU\\_Start} - AT$.

### Algorithm Highlights
• **FCFS:** Non-preemptive, zero starvation, suffers **Convoy Effect** (one slow CPU-bound job blocks dozens of fast I/O-bound jobs!).
• **SJF (Non-Preemptive) & SRTF (Preemptive SJF):** Optimal **minimum Avg Waiting Time**! Both can cause **Starvation** for long processes!
• **SJF Burst Prediction (Exponential Averaging):**
  $$\\tau_{n+1} = \\alpha \\cdot t_n + (1 - \\alpha) \\cdot \\tau_n \\qquad (0 \\le \\alpha \\le 1)$$`,
        definitions: [
          'Throughput: Completed processes per unit time.',
          'Starvation Fix (Aging): Gradually boost priority of long-waiting processes over time.'
        ],
        diagram_svg: '',
        example_problem: 'Processes (P1: AT=0, BT=8), (P2: AT=1, BT=4), (P3: AT=2, BT=9), (P4: AT=3, BT=5). Find Avg WT under SRTF.',
        example_steps: 'Gantt Trace (SRTF preempts on shorter remaining time):\n• 0–1: P1 runs 1 (rem 7). At t=1, P2(4) < P1(7) ⇒ preempt!\n• 1–5: P2 runs cleanly to finish! (AT=2 P3(9)>3, AT=3 P4(5)>2).\n• t=5: Ready={P1(7), P3(9), P4(5)} ⇒ P4(5) runs 5–10!\n• t=10: P1(7) runs 10–17!\n• t=17: P3(9) runs 17–26!\nCT: P2=5, P4=10, P1=17, P3=26.\nWT = CT − AT − BT: P1=17−0−8=9, P2=5−1−4=0, P3=26−2−9=15, P4=10−3−5=2.\nAvg WT = (9+0+15+2)/4 = 26/4 = 6.5 ms!',
        common_mistakes: 'Subtracting burst time properly is fine, YET forgetting to subtract **Arrival Time $AT$** when computing $TAT = CT - AT$!',
        gate_relevance: 'SRTF and Preemptive Priority Gantt traces with non-zero arrival times are practically guaranteed annually!'
      },
      {
        title: 'Lesson 2: Round Robin (RR), Quantum Effects & Context Switch Overhead',
        simple_explanation: 'Round Robin cycles Ready queue FIFO with time quantum q (fair response time, zero starvation!). Watch ready-queue insertion ties carefully when a running job preempts at the EXACT arrival tick of a new job!',
        theory: `### Round Robin Rules & Edge Cases (Standard GATE Convention!)
• **Large $q \\to \\infty$:** Degrades into **FCFS**!
• **Tiny $q \\to 0$:** Context switches dominate throughput!
• **Tie-Breaker at Exact Quantum End Time $t$:** When Process $A$’s time quantum expires at the exact tick $t$ that new Process $B$ arrives, standard textbook/GATE convention **enqueues newly arriving $B$ BEFORE pushing preempted $A$** to the tail of the Ready Queue (check problem note if stated otherwise!).
• **Context Switch Overhead $s$:** Each **switch between two DIFFERENT processes** (check whether initial dispatch at $t=0$ or final finish counts!) adds $+s$ idle overhead, reducing CPU Efficiency:
  $$\\text{Efficiency} \\approx \\frac{q}{q + s}$$`,
        definitions: [
          'Processor Sharing: Theoretical limit q → 0 of Round Robin where N jobs get 1/N CPU speed simultaneously.'
        ],
        diagram_svg: '',
        example_problem: 'Processes P1(AT=0, BT=5), P2(AT=1, BT=3) use Round Robin with q = 2 and context switch overhead s = 0 (at switch boundaries). Find Avg TAT.',
        example_steps: 'Queue Trace:\n• t=0: Queue=[P1]. Run P1 (0..2, rem 3). Meanwhile P2 arrived at t=1! Ready queue gets P2, then preempted P1 → [P2, P1].\n• t=2..4: Run P2 (rem 1). Queue=[P1, P2].\n• t=4..6: Run P1 (rem 1). Queue=[P2, P1].\n• t=6..7: Run P2 → DONE (CT_P2 = 7!).\n• t=7..8: Run P1 → DONE (CT_P1 = 8!).\nTAT: P1=8−0=8, P2=7−1=6 ⇒ Avg TAT = 7.0!',
        common_mistakes: 'Re-queueing preempted $P_1$ at $t=2$ BEFORE checking that $P_2$ had already arrived at $t=1$!',
        gate_relevance: 'Round Robin queue ordering at tie-times and CPU utilization with context switch time $s$ are top GATE OS NATs.'
      },
      {
        title: 'Lesson 3: Priority, HRRN, Multilevel Queues & Real-Time EDF',
        simple_explanation: 'HRRN prevents starvation naturally without arbitrary priority counters by boosting Waiting Time / Burst Time ratios dynamically!',
        theory: `### Special Scheduling Policies
1. **Highest Response Ratio Next (HRRN):** Non-preemptive; picks highest:
   $$\\text{Response Ratio} = \\frac{W + S}{S} = 1 + \\frac{W}{S}$$
   where $W$ = wait time so far, $S$ = expected service burst. (**Favors short jobs yet Aging guarantees NO starvation!**)
2. **Multilevel Queue vs Multilevel Feedback Queue (MLFQ):** Multilevel Queue uses **fixed** partition queues (risks starvation unless time-sliced like 80/20); **MLFQ moves processes dynamically between queues** based on actual CPU burst behavior!
3. **Real-Time (EDF & Rate Monotonic):** Earliest Deadline First (EDF) is optimal up to **$\\sum \\frac{C_i}{P_i} \\le 100\\%$** utilization; Rate Monotonic (static shortest period) guarantees schedulability for $n$ tasks if $\\sum \\frac{C_i}{P_i} \\le n(2^{1/n} - 1)$ ($\approx 69.3\\%$ as $n\\to\\infty$)!`,
        definitions: [
          'Priority Inversion: Low-priority task holds mutex needed by high-priority task while medium-priority task preempts low-priority! Solved by **Priority Inheritance**.'
        ],
        diagram_svg: '',
        example_problem: 'Under HRRN at t = 10, Job A (AT=0, BT=8) and Job B (AT=6, BT=3) wait in Ready Queue. Which runs next?',
        example_steps: 'Wait(A) = 10 − 0 = 10 ⇒ RR(A) = (10 + 8)/8 = 2.25.\nWait(B) = 10 − 6 = 4 ⇒ RR(B) = (4 + 3)/3 = 2.333!\nSince 2.333 > 2.25, Job B runs next!',
        common_mistakes: 'Confusing **Priority Inversion** (medium-priority preempting lock-holding low-priority) with Deadlock.',
        gate_relevance: 'Priority Inversion fix (Priority Inheritance), HRRN formula $(W+S)/S$, and LJF/SRTF/MLFQ comparisons.'
      },
      {
        title: 'Lesson 4: Multi-Core Scheduling & Convoy / Starvation Properties',
        simple_explanation: 'Symmetric Multiprocessing (SMP) balances Ready queues across cores via Work Stealing, balanced against Cache/Processor Affinity.',
        theory: `### Quick Starvation & Convoy Property Matrix
| Policy | Preemptive? | **Starvation Possible?** | **Convoy Effect?** |
|---|---|---|---|
| **FCFS** | No | No | **Yes** |
| **SJF** | No | **Yes** (long jobs) | No |
| **SRTF** | Yes | **Yes** (long jobs) | No |
| **Priority** | Either | **Yes** (fix: Aging!) | No |
| **Round Robin** | Yes | **NO** | No |
| **HRRN** | No | **NO** (self-aging!) | No |`,
        definitions: [
          'Processor Affinity: Keeping a thread on the SAME CPU core so its warm L1/L2 cache stays valid!'
        ],
        diagram_svg: '',
        example_problem: 'Which scheduling algorithms are guaranteed NEVER to starve any runnable process?',
        example_steps: 'FCFS, Round Robin, and HRRN (plus Priority WITH Aging) guarantee zero starvation; SJF, SRTF, and fixed Priority CAN starve long/low-priority processes!',
        common_mistakes: 'Saying Round Robin causes starvation if quantum is small — small quantum wastes context-switch overhead yet STILL gives every job CPU turns.',
        gate_relevance: 'True/False MSQs comparing FCFS, SJF, SRTF, Priority, RR, and HRRN properties.'
      }
    ]
  },

  'Process Synchronisation': {
    intro_meaning: 'Solves race conditions when concurrent threads/processes access shared data: Critical Section requirements (Mutual Exclusion, Progress, Bounded Waiting), Software locks (Peterson’s Solution), Hardware Atomics (Test-and-Set, Compare-and-Swap), Semaphores, and Classical Sync Problems.',
    intro_importance: 'SYNCHRONIZATION IS HUGE IN GATE OS (3–5 marks nearly EVERY year!): checking Peterson’s / broken 2-process locks against ME/Progress/Bounded Waiting, **Counting Semaphore value NATs (`S = 10 - P + V`)**, and Readers-Writers / Producer-Consumer semaphore ordering!',
    intro_prereqs: 'Processes, threads, and interleaving race conditions.',
    intro_basics: 'Two concurrent \`count++\` statements execute 3 machine steps each (`LOAD, ADD, STORE`) — interleaving overwrites one update (**Race Condition**)! Any valid **Critical Section** protocol MUST guarantee Mutual Exclusion, Progress, and Bounded Waiting.',
    lessons: [
      {
        title: 'Lesson 1: Critical Section Problem & 3 Must-Have Conditions',
        simple_explanation: 'A valid critical-section protocol must forbid two processes inside simultaneously (Mutual Exclusion), never freeze when the CS is empty (Progress), and prevent permanent starvation (Bounded Waiting).',
        theory: `### Three Mandatory Criteria for Critical Section Solutions
1. **Mutual Exclusion (Safety):** At most ONE process executes inside its Critical Section at any moment.
2. **Progress (No Deadlock / No Uninvolved Blocking):** If NO process is inside the CS and some want to enter, ONLY processes participating in entry section decide who enters next, in finite time! (Notice STRICT ALTERNATION \`while(turn != i);\` VIOLATES Progress when Process 0 never wants to enter again and leaves \`turn = 0\`, blocking Process 1 forever!!)
3. **Bounded Waiting (No Starvation):** Once a process requests entry, there is a finite upper bound on how many times others can enter ahead of it!

### Peterson’s 2-Process Software Solution (ME ✔, Progress ✔, BW ✔!)
\`\`\`c
flag[i] = true;
turn = j;                 // Politely yield turn to OTHER process j!
while (flag[j] && turn == j);  // Wait only if j ALSO wants in AND it's j's turn!
  // --- Critical Section ---
flag[i] = false;
\`\`\`
*(Trap: Reversing the two lines \`turn = j; flag[i] = true;\` BREAKS Mutual Exclusion! Note modern Out-of-Order CPUs need a memory barrier between them too!)*`,
        definitions: [
          'Race Condition: Outcome depends on non-deterministic timing/interleaving of concurrent threads accessing shared state.'
        ],
        diagram_svg: '',
        example_problem: 'Process P0 and P1 share `int turn = 0;`: P_i executes `while(turn != i); CS; turn = 1 - i;`. Which of the 3 CS conditions hold or fail?',
        example_steps: '1. **Mutual Exclusion:** HOLDS! (`turn` equals 0 or 1, never both simultaneously!)\n2. **Bounded Waiting:** HOLDS! (Strictly alternates ≤ 1 wait turn!)\n3. **Progress:** **FAILS!** Suppose `turn == 0` and P0 finishes forever (stays in remainder section) while P1 wants to enter CS repeatedly — P1 stays stuck forever even though CS is completely FREE!',
        common_mistakes: 'Thinking Strict Alternation satisfies Progress or that reversing `turn=j; flag[i]=true` in Peterson’s solution still preserves Mutual Exclusion!',
        gate_relevance: 'Evaluating arbitrary 4-line C lock snippets (`flag[i]=1; while(flag[j]);`, Strict Alternation, Peterson’s flipped lines) for ME, Progress & BW is a GUARANTEED GATE classic!'
      },
      {
        title: 'Lesson 2: Hardware Synchronization (`TestAndSet`, `Swap`, `CAS`)',
        simple_explanation: 'Modern CPUs execute Read-Modify-Write hardware instructions atomically in a single uninterruptible memory bus cycle, solving Mutual Exclusion cleanly — though naive `while(TestAndSet(&lock))` alone lacks Bounded Waiting!',
        theory: `### Hardware Atomic Primitives & Bounded Waiting
• **\`TestAndSet(bool *target)\`:** Atomically returns old \`*target\` AND sets \`*target = true\`.
  - Simple Spinlock (\`while(TestAndSet(&lock)); CS; lock = false;\`): Satisfies **Mutual Exclusion ✔** and **Progress ✔**, yet **FAILS Bounded Waiting ✘** (unlucky process could always lose the race after \`lock = false\`!).
  - Bounded-Waiting \`TestAndSet\` adds a \`waiting[n]\` circular array passing \`lock\` cleanly to \`j = (i+1)%n\` (**satisfies all 3**!).
• **Compare-and-Swap \`CAS(val, expected, new)\`:** Basis of **Lock-Free** data structures!
• **Spinlocks (Busy Waiting):** Waste CPU cycles spinning on single-core CPUs, yet BEAT sleeping semaphores on **multi-core CPUs when CS holds for shorter than 2 context switches**!`,
        definitions: [
          'Busy Waiting (Spinlock): Continuously looping in CPU checking a condition instead of sleeping/yielding.'
        ],
        diagram_svg: '',
        example_problem: 'Why should Interrupt Disabling (`CLI/STI`) NEVER be used as a general synchronization primitive across multiple CPU cores?',
        example_steps: 'Disabling interrupts ONLY stops preemption on the LOCAL CPU core! Another thread running simultaneously on Core 2 still executes freely and breaks Mutual Exclusion unless a Spinlock + Interrupt-Disable are combined!',
        common_mistakes: 'Claiming basic `while(TestAndSet(&lock));` guarantees Bounded Waiting / Zero Starvation — it does NOT!',
        gate_relevance: 'Knowing simple `TestAndSet` / `Swap` satisfies ME + Progress yet FAILS Bounded Waiting.'
      },
      {
        title: 'Lesson 3: Binary & Counting Semaphores (`wait/P` & `signal/V`)',
        simple_explanation: 'Wait (`P`) decrements S and blocks if S < 0; Signal (`V`) increments S and wakes 1 waiting process if S ≤ 0. Magnitude of a negative semaphore count equals the EXACT number of blocked processes!',
        theory: `### Exact Counting Semaphore Equations (Annual GATE NAT!)
Let initial semaphore value $= S_0$:
$$S_{\\text{final}} = S_0 - (\\text{total } P \\text{ ops}) + (\\text{total } V \\text{ ops})$$
• **If $S \\ge 0$:** Indicates remaining free resource permits (0 blocked processes!).
• **If $S < 0$ (blocking implementation):** **$|S|$ processes are currently BLOCKED** inside this semaphore’s queue!

### Binary Semaphore vs Mutex Ownership
• **Mutex** has **Ownership**: ONLY the thread that locked it may unlock it (supports Priority Inheritance!).
• **Semaphore** is a **Signaling** mechanism: ANY thread can call \`signal(S)\` (even if another thread called \`wait(S)\`!) — enabling Producer-Consumer cross-thread signaling!`,
        definitions: [
          'Wait P(S): S--; if (S < 0) block(); (Executed atomically!).',
          'Signal V(S): S++; if (S <= 0) wakeup_one(); (Executed atomically!).'
        ],
        diagram_svg: '',
        example_problem: 'A counting semaphore S is initialized to 7. Then 20 `P` (wait) operations and 15 `V` (signal) operations occur (or 15 P and 8 V...). Wait — check `S_init = 7, 20 P, 15 V` vs `S_init = 10, 12 P, 4 V, 5 P`!',
        example_steps: 'Case 1 (S₀=7, 20 P, 15 V): S = 7 − 20 + 15 = **+2** (2 permits available, 0 blocked!). *(Watch order: if ALL 20 Ps happen before ANY V, up to 13 block temporarily before V wakes them!)*\nCase 2 (S₀=10, 12 P, 4 V, 5 P): S = 10 − 12 + 4 − 5 = **−3** ⇒ Currently **3 processes are BLOCKED**!',
        common_mistakes: 'Thinking semaphore order doesn’t matter when maximum concurrent inside CS or intermediate deadlocks are asked! (`S = S₀ − #P + #V` gives final algebraic value ALWAYS; concurrency bounds depend on order!)',
        gate_relevance: '`S = S₀ − P + V` counting NATs and finding maximum concurrent threads entering a critical section (`S=1` vs `S=3`) appear almost annually!'
      },
      {
        title: 'Lesson 4: Classic Sync Problems & Deadlock Order Traps',
        simple_explanation: 'In Producer-Consumer, acquiring `mutex` BEFORE checking `wait(empty)` causes guaranteed Deadlock when the buffer fills up! ALWAYS acquire resource counting semaphores BEFORE `mutex`!',
        theory: `### Classic Sync Templates & Deadly Order Bugs
1. **Bounded Buffer (Producer-Consumer, capacity $N$):**
   \`empty = N\`, \`full = 0\`, \`mutex = 1\`.
   - Producer: **\`P(empty); P(mutex);\`** \`[add]\` **\`V(mutex); V(full);\`**
   - *SWAP TRAP:* Doing \`P(mutex); P(empty);\` deadlocks forever if Producer enters when buffer is full ($empty=0$) — holds \`mutex\` while sleeping on \`empty\`, blocking Consumer from ever freeing a slot!
2. **Readers-Writers (First: Readers Preference):** Tracks \`readcount\` protected by \`mutex\`; ONLY first reader (\`readcount==1\`) calls \`P(wrt)\` and last reader (\`readcount==0\`) calls \`V(wrt)\` (can starve Writers!).
3. **Dining Philosophers:** Holding left fork while waiting for right fork creates Circular Wait **Deadlock**! Break by: odd-even fork order, allow max $N-1$ at table, or pick both atomically!`,
        definitions: [
          'Monitor: High-level OOP construct where at most 1 thread executes inside at a time automatically, using Condition Variables (wait / signal).'
        ],
        diagram_svg: '',
        example_problem: 'Processes P1..P4 share Binary Semaphores `mutex=1, s1=1, s2=0`. P1 calls `P(s1); P(s2); ...`, P2 calls `P(s2); P(s1); ...`. Spot the Deadlock!',
        example_steps: 'With `s1=1, s2=0`: even before P1 reaches `P(s2)`, suppose P2 runs `V(s2)` and acquires `s2` while waiting on `s1`. Now P1 holds `s1` waiting on `s2`, and P2 holds `s2` waiting on `s1` ⇒ Circular Wait Deadlock due to opposite lock acquisition order `P(s1)→P(s2)` vs `P(s2)→P(s1)`.',
        common_mistakes: 'Swapping `wait(empty)` and `wait(mutex)` in Producer-Consumer — always put `wait(mutex)` INSIDE `wait(empty/full)`!',
        gate_relevance: 'Spotting swapped semaphore order deadlocks in Producer-Consumer / Bridge Crossing / Readers-Writers code appears frequently.'
      }
    ]
  },

  'Deadlocks': {
    intro_meaning: 'A Deadlock is a permanent circular waiting standstill where a set of processes each holds at least one non-preemptible resource and waits forever for resources held by others in that set.',
    intro_importance: 'Minimum deadlock-free resources (`R ≥ ∑(Maxᵢ − 1) + 1`!), Coffman necessary conditions, RAG cycle vs deadlock distinction, and **Banker’s Safety Sequence** earn 2–4 marks nearly EVERY GATE year!',
    intro_prereqs: 'Processes and semaphore blocking.',
    intro_basics: 'Deadlock happens ONLY if ALL FOUR Coffman conditions hold at once. Imagine giving every process **$(\\text{Max}_i - 1)$** resources so everyone is 1 short of finishing: add just **+1 resource**, and at least one process MUST finish and unlock everything!',
    lessons: [
      {
        title: 'Lesson 1: Four Coffman Conditions & Deadlock vs Starvation vs Livelock',
        simple_explanation: 'All four conditions — Mutual Exclusion, Hold & Wait, No Preemption, Circular Wait — must hold simultaneously for Deadlock. Breaking EVEN ONE makes deadlock mathematically impossible!',
        theory: `### Deadlock Handling Strategies
1. **Deadlock Prevention** (Break at least 1 Coffman condition statically):
   - Break *Mutual Exclusion*: Spooling (only possible for shareable/virtualizable resources — NOT mutexes/printers cleanly!).
   - Break *Hold & Wait*: Request ALL needed resources atomically up front (low utilization, risks starvation).
   - Break *No Preemption*: Force release held resources if next request fails (used for CPU registers / memory pages!).
   - Break *Circular Wait* (**Best practical fix!**): Impose strict **global total ordering** $R_1 < R_2 < \\dots < R_m$ and force locks acquired in strictly increasing order!
2. **Deadlock vs Starvation vs Livelock:**
   - **Deadlock:** Processes blocked/sleeping forever (\`Waiting\` state, zero CPU!).
   - **Starvation:** Runnable process keeps getting bypassed indefinitely (system progresses without it!).
   - **Livelock:** Processes actively run & keep changing state reacting to each other (still zero forward progress!).`,
        definitions: [
          'Necessary & Sufficient Trap: The 4 Coffman conditions are BOTH Necessary (all 4 must hold for deadlock) and Sufficient for Single-Instance? Careful: Circular wait is BOTH necessary & sufficient ONLY for Single-Instance RAGs!'
        ],
        diagram_svg: '',
        example_problem: 'Three threads need locks in orders: T1(L1, L2), T2(L2, L3), T3(L3, L1). How do you prevent deadlock permanently with ZERO runtime overhead?',
        example_steps: 'Enforce strict lock ordering L1 < L2 < L3!\nForce T3 to acquire **L1 FIRST, then L3** (`T3(L1, L3)`). Now Circular Wait becomes impossible!',
        common_mistakes: 'Thinking Deadlock Prevention eliminates Starvation (atomic all-at-once requests can starve heavy jobs forever!).',
        gate_relevance: 'Global lock-ordering breaking Circular Wait and Coffman distinctions.'
      },
      {
        title: 'Lesson 2: Resource Allocation Graphs (Single vs Multi-Instance!)',
        simple_explanation: 'In a Resource Allocation Graph (RAG), a Cycle GUARANTEES Deadlock ONLY when every resource type has 1 instance. With multiple instances, a cycle is Necessary, NOT Sufficient!',
        theory: `### RAG Cycle Theorem (Huge GATE Favorite!)
• **No Cycle in RAG:** **NO DEADLOCK** (Guaranteed Safe for BOTH single & multi-instance!).
• **Cycle in Single-Instance RAG:** **DEADLOCK GUARANTEED!** (Cycle $\\iff$ Deadlock!)
• **Cycle in Multi-Instance RAG:** **MAY or MAY NOT be deadlocked!** (Check if an outside/unblocked process holding an instance of a cycle resource can finish and release it to break the cycle!)
• **Claim Edges ($P_i \\dashrightarrow R_j$):** Dotted future-need edges convert RAG into single-instance Avoidance in $O(n^2)$!`,
        definitions: [
          'Request Edge (P → R): Process P is blocked waiting for resource R.',
          'Assignment Edge (R → P): One unit of resource R is currently held by process P.'
        ],
        diagram_svg: '<svg viewBox="0 0 360 110" width="100%" style="max-width:380px"><rect x="20" y="35" width="70" height="36" rx="8" fill="none" stroke="currentColor" stroke-width="2"/><text x="55" y="58" text-anchor="middle" fill="currentColor" font-size="13">P1</text><rect x="270" y="35" width="70" height="36" rx="8" fill="none" stroke="currentColor" stroke-width="2"/><text x="305" y="58" text-anchor="middle" fill="currentColor" font-size="13">P2</text><circle cx="180" cy="24" r="16" fill="none" stroke="currentColor" stroke-width="2"/><text x="180" y="28" text-anchor="middle" fill="currentColor" font-size="12">R1</text><circle cx="180" cy="86" r="16" fill="none" stroke="currentColor" stroke-width="2"/><text x="180" y="90" text-anchor="middle" fill="currentColor" font-size="12">R2</text><line x1="90" y1="45" x2="164" y2="26" stroke="currentColor" stroke-width="1.6"/><line x1="196" y1="26" x2="270" y2="45" stroke="currentColor" stroke-width="1.6"/><line x1="270" y1="62" x2="196" y2="84" stroke="currentColor" stroke-width="1.6"/><line x1="164" y1="84" x2="90" y2="62" stroke="currentColor" stroke-width="1.6"/></svg>',
        example_problem: 'R1 and R2 each have 2 instances. P1 holds R1, waits for R2. P2 holds R2, waits for R1. P3 holds R1 (1 unit) and has NO waiting edges! P4 holds R2 (1 unit) and has NO waiting edges! Is this a deadlock despite the P1–R2–P2–R1 cycle?',
        example_steps: 'NO Deadlock!\nBecause P3 and P4 are NOT waiting for anything, they finish cleanly and release their units of R1 and R2, unblocking both P1 and P2 even though `P1 → R2 → P2 → R1 → P1` forms a cycle!',
        common_mistakes: 'Declaring "Cycle in Multi-Instance RAG = Deadlock" without checking external unblocked processes!',
        gate_relevance: 'Exact multi-instance RAG cycle questions appear frequently in GATE OS.'
      },
      {
        title: 'Lesson 3: Minimum Deadlock-Free Resources NATs (Universal Formula)',
        simple_explanation: 'To find the minimum total units needed to guarantee NO deadlock for processes with individual Max needs M₁, ..., Mₙ, fill every process up to (Mᵢ − 1) so no one finishes, then add +1!',
        theory: `### Exact Pigeonhole Deadlock-Free Bound
Suppose $n$ processes have maximum single-resource demands $M_1, M_2, \\dots, M_n \\ge 1$:
• **Max Resources That CAN Still Deadlock (Worst-Case Starved Hold):**
  $$R_{\\text{max\\_deadlock}} = \\sum_{i=1}^n (M_i - 1) = \\left(\\sum M_i\\right) - n$$
• **Minimum Resources Guaranteeing ZERO Deadlock:**
  $$R_{\\min\\text{\\_safe}} = 1 + \\sum_{i=1}^n (M_i - 1)$$
  *(For identical demand $M$ across $n$ processes: $R_{\\min} = n(M - 1) + 1$! And max processes safely supported by $R$ total resources: solve $n \\le \\lfloor (R - 1) / (M - 1) \\rfloor$!)*`,
        definitions: [
          'Wait-For Graph: Collapses single-instance RAG by deleting resource nodes (direct P_i → P_j wait edges; cycle = deadlock!).'
        ],
        diagram_svg: '',
        example_problem: 'A system has 12 identical tape drives and processes each need at most 4 tape drives to complete. What is the MAXIMUM number of processes that guarantees deadlock NEVER occurs? Also what if 3 processes have heterogeneous needs (Max: 3, 5, 7)?',
        example_steps: '1. Homogeneous: Need n(M − 1) + 1 ≤ R ⇒ n(4 − 1) + 1 ≤ 12 ⇒ 3n ≤ 11 ⇒ **Max n = 3 processes!** (Check n=4: 4×3 = 12 drives leaves everyone stuck holding 3, needing 1!)\n2. Heterogeneous (3, 5, 7): Max deadlock hold = (3−1) + (5−1) + (7−1) = 2 + 4 + 6 = 12 ⇒ Min deadlock-free = 12 + 1 = **13 units**!',
        common_mistakes: 'Multiplying n × M directly instead of n(M − 1) + 1 (or forgetting heterogeneous needs simply sum (Mᵢ − 1) + 1!).',
        gate_relevance: 'Literally one of the highest-yield 1-mark NAT formulas in ALL of Operating Systems!'
      },
      {
        title: 'Lesson 4: Banker’s Algorithm — Safety & Resource-Request Protocol',
        simple_explanation: 'Banker’s checks whether granting a request leaves at least ONE Safe Execution Sequence where every process can receive its Need, finish, and refund its Allocation back to Available!',
        theory: `### Banker’s Data Structures & Complexity ($n$ processes, $m$ resource types)
• **$\\text{Need}[i][j] = \\text{Max}[i][j] - \\text{Allocation}[i][j]$**
• **Safety Algorithm ($O(m \\cdot n^2)$):**
  1. Set \`Work = Available\`, \`Finish[i] = false\`.
  2. Repeatedly pick any \`i\` with \`!Finish[i]\` AND \`Need[i] <= Work\`.
  3. Set \`Work += Allocation[i]\`, \`Finish[i] = true\`.
  4. **Safe** iff ALL \`Finish[i] == true\`!
• **Safe vs Unsafe State:**
  - **Safe $\\implies$ ZERO Deadlock** guaranteed!
  - **Unsafe $\\implies$ Does NOT guarantee immediate Deadlock** — deadlock only happens if processes actually request their full remaining \`Max\` synchronously!

### Resource-Request Check ($\text{Request}_i$)
1. Verify $\\text{Request}_i \\le \\text{Need}_i$; 2. Verify $\\text{Request}_i \\le \\text{Available}$; 3. Pretend grant, run Safety Check — if Unsafe, roll back and make $P_i$ wait!`,
        definitions: [
          'Unsafe State Misconception: All Deadlocked states are Unsafe, yet Unsafe states merely carry risk of future deadlock if unlucky requests arrive!'
        ],
        diagram_svg: '',
        example_problem: 'With 1 resource type (`Available = 2`): P1(Max 5, Alloc 2), P2(Max 4, Alloc 2), P3(Max 6, Alloc 3). Is state Safe? What if P1 requests +1 unit?',
        example_steps: 'Compute Need = [P1: 3, P2: 2, P3: 3].\n• Initial Work = 2: Can satisfy P2 (Need 2 ≤ 2)! Run P2 ⇒ Work = 2 + 2 = 4.\n• Now Work = 4 ≥ P1(3) and P3(3) ⇒ Run P1, then P3! **SAFE (`<P2, P1, P3>`)**!\n• If P1 requests +1 immediately: Available drops to 1, P1 Alloc=3, P1 Need=2. Look at Work=1 vs Needs [P1:2, P2:2, P3:3] ⇒ NOBODY can satisfy Work=1! **Request MUST BE DENIED (UNSAFE)!**',
        common_mistakes: 'Adding `Max[i]` instead of `Allocation[i]` to `Work` when a process finishes in Banker’s Algorithm, OR using `O(mn)` instead of **`O(mn²)`** as Safety time complexity!',
        gate_relevance: 'Banker’s `O(mn²)` complexity, Safety Sequence verification, and minimum `Available` needed for Safe state appear frequently!'
      }
    ]
  },

  'Memory Management and Virtual Memory': {
    intro_meaning: 'Covers Contiguous Allocation (First/Best/Worst Fit, Internal vs External Fragmentation), Non-Contiguous Paging, Address Splitting (`Page# | Offset`), Multi-Level & Inverted Page Tables, TLB Effective Access Time (EAT), Demand Paging, Page Replacement Algorithms (FIFO, Optimal, LRU), Belady’s Anomaly, Thrashing, and Working Set.',
    intro_importance: 'VIRTUAL MEMORY IS A TOP-3 HIGHEST-SCORING TOPIC IN ALL OF GATE CS (3–6 marks practically EVERY YEAR!): Page Table Size, 2-level / 3-level PT calculations, TLB EAT, Page Fault EAT, and FIFO/Optimal/LRU page fault traces!',
    intro_prereqs: 'Binary prefixes ($1\\text{K}=2^{10}, 1\\text{M}=2^{20}, 1\\text{G}=2^{30}, 1\\text{T}=2^{40}$) and byte vs word addressing.',
    intro_basics: 'Virtual Memory maps Virtual Page Numbers (**VPN**) to Physical Frame Numbers (**PFN**) using a Page Table. Keep the **Page Offset IDENTICAL** across virtual and physical addresses — ONLY the top page bits translate!',
    lessons: [
      {
        title: 'Lesson 1: Contiguous Allocation & Fragmentation (Paging vs Segmentation)',
        simple_explanation: 'Variable-sized partitions create tiny unusable holes between allocated blocks (External Fragmentation); Fixed-size paging eliminates External Fragmentation completely, trading tiny leftover space inside the LAST page (Internal Fragmentation)!',
        theory: `### Allocation Policies & Fragmentation Matrix
• **First Fit:** Allocates 1st big-enough hole (fast, usually beats Worst Fit!).
• **Best Fit:** Picks **smallest** sufficient hole (creates tiny leftover fragments!).
• **Worst Fit:** Picks **largest** hole (tries to keep medium usable leftovers).

| Mechanism | Internal Fragmentation? | External Fragmentation? | Protection / Sharing |
|---|---|---|---|
| **Fixed Partitioning** | **Yes** | No | Per-partition limit |
| **Variable Partitioning** | No | **Yes** (Fix: **Compaction**!) | Base + Limit regs |
| **Paging** | **Yes** (last page: avg $\\frac{1}{2}$ page!) | **ZERO!** | Per-page R/W/X bits |
| **Segmentation** | **ZERO!** | **Yes** (variable segments!) | Logical code/data units! |

• **Optimal Page Size Formula (Min Page Table + Internal Frag):** $p = \\sqrt{2 \\cdot s \\cdot e}$ where $s =$ avg process size, $e =$ PTE size!`,
        definitions: [
          'Internal Fragmentation: Wasted unused bytes INSIDE an allocated frame/partition.',
          'External Fragmentation: Total free RAM exceeds request, yet sits scattered in non-contiguous holes.'
        ],
        diagram_svg: '<svg viewBox="0 0 360 70" width="100%" style="max-width:380px"><rect x="15" y="18" width="210" height="36" fill="none" stroke="currentColor" stroke-width="2"/><rect x="225" y="18" width="120" height="36" fill="none" stroke="currentColor" stroke-width="2"/><text x="120" y="40" text-anchor="middle" fill="currentColor" font-size="13">Page Number (V − P bits)</text><text x="285" y="40" text-anchor="middle" fill="currentColor" font-size="13">Offset (P bits)</text></svg>',
        example_problem: 'Free holes in order: 100 KB, 500 KB, 200 KB, 300 KB, 600 KB. Processes arrive needing 212 KB, 417 KB, 112 KB, 426 KB. Which fails under Best Fit vs First Fit?',
        example_steps: '• **First Fit:** 212→500(288 left), 417→600(183 left), 112→288, **426 FAILS**!\n• **Best Fit:** 212→300(88 left), 417→500(83 left), 112→200(88 left), 426→600(174 left) ⇒ **ALL 4 SUCCEED!**',
        common_mistakes: 'Saying Paging causes External Fragmentation or Segmentation causes Internal Fragmentation — exact opposite!',
        gate_relevance: 'Optimal page size $p = \\sqrt{2se}$, First/Best/Worst Fit traces, and Paging vs Segmentation fragmentation MCQs.'
      },
      {
        title: 'Lesson 2: Paging, Multi-Level & Inverted Page Tables Sizing',
        simple_explanation: 'A single-level page table for a 32-bit/64-bit process consumes Megabytes per process even if the process uses 10 KB! Multi-level paging stores only active outer entries inside frames of size P; Inverted page tables keep ONE global table of size = Physical Frames!',
        theory: `### Essential Page Table Math (Virtual $V$ bits, Physical $M$ bits, Page $P = 2^p$ Bytes)
• **Offset bits:** $p = \\log_2(\\text{Page Size})$.
• **Virtual Page Number (VPN) bits:** $v = V - p \\implies$ $2^v$ entries per single-level PT!
• **Physical Frame Number (PFN) bits:** $f = M - p$.
• **Minimum PTE Size:** $f$ PFN bits + metadata bits (Valid, Dirty, Reference, Protection), rounded up to whole bytes!
• **Single-Level PT Size (per process):** $(\\text{Entries}) \\times (\\text{PTE Bytes}) = 2^{V - p} \\times e$.

### Multi-Level & Inverted Page Tables (Key Formulas!)
• **2-Level Paging (Inner PT must fit in 1 Frame!):**
  - Entries per single page $= \\lfloor P / e \\rfloor \\implies$ Inner index bits $p_2 = \\log_2(P / e)$.
  - Outer index bits $p_1 = v - p_2 = (V - p) - p_2$!
  - Outer PT Size $= 2^{p_1} \\times e$ (if still larger than 1 page, add a 3rd level!).
• **Inverted Page Table:** **ONE shared system table** of length **Number of Physical Frames ($2^{M-p}$)** (independent of how many processes or virtual space size $V$ exist! Note each entry stores PID + VPN!).`,
        definitions: [
          'Page Table Base Register (PTBR): Hardware register pointing to current process’s top-level Page Table in RAM (saved/switched during Context Switch!).'
        ],
        diagram_svg: '',
        example_problem: 'A 36-bit virtual address system has 32-bit physical address, 4 KB pages, and 4-byte PTEs. Find (a) max entries per page-table page, (b) number of levels needed so top-level table fits inside 1 page (4 KB)!',
        example_steps: 'Step 1: Page size = 4 KB = 2¹² B ⇒ Offset = 12 bits; VPN = 36 − 12 = 24 bits.\nStep 2: Entries per 4 KB page = 4096 B / 4 B = 1024 = 2¹⁰ ⇒ Each page-table level resolves **10 bits**!\nStep 3: Levels needed to cover 24 VPN bits: Level 1 (4 bits, fits easily inside 1 page!) → Level 2 (10 bits) → Level 3 (10 bits) ⇒ **3-level page table** (10+10+4 = 24)!',
        common_mistakes: 'Splitting VPN bits using Physical Address length instead of Virtual Address length — Virtual Page Number bits determine Page Table levels (`V − p`), whereas Physical Frame bits determine PTE entry width (`M − p`)!',
        gate_relevance: 'Determining number of page-table levels and outer/inner page table RAM bytes is practically an annual GATE NAT!'
      },
      {
        title: 'Lesson 3: TLB Effective Access Time (EAT) & Page-Fault Service Time',
        simple_explanation: 'Remember carefully whether TLB lookup happens in series or in parallel, and notice Page Faults cost MILLISECONDS (10⁶× slower than RAM nanoseconds!) so even 0.01% faults crush speed unless tiny!',
        theory: `### Exact EAT Formulas
1. **TLB EAT (Hit rate $h$, TLB time $t$, RAM time $m$, $k$-level PT):**
   • *Hit:* $(t + m)$ — TLB hit skips all $k$ page-table lookups!
   • *Miss:* $(t + k\\cdot m + m) = t + (k + 1)m$ — must probe $k$ PT levels in RAM + 1 data access!
   $$\\text{EAT}_{\\text{TLB}} = h(t + m) + (1 - h)(t + (k + 1)m) = t + m + (1 - h)\\,k\\,m$$
   *(Note: If a problem specifies parallel TLB & Cache/Page-Table lookup, use concurrent timing; standard GATE assumes TLB is checked first for $t$ ns.)*
2. **Page Fault EAT (Page fault rate $p \\ll 1$, Memory access $m$, Fault service $S$):**
   $$\\text{EAT}_{\\text{PF}} = (1 - p)\\cdot m + p \\cdot S$$
   (Where $S = S_{\\text{clean}}$ if victim clean, or $(1-d)S_{\\text{clean}} + d S_{\\text{dirty}}$ if $d$ fraction modified!)`,
        definitions: [
          'ASID (Address Space ID): Tag inside TLB entries allowing multi-process TLB entries to coexist across context switches without flushing the entire TLB!'
        ],
        diagram_svg: '',
        example_problem: 'A 2-level paging system has RAM access 100 ns, TLB access 20 ns, TLB hit ratio 90%. Find EAT.',
        example_steps: 'On Hit (0.90): 20 (TLB) + 100 (Data) = 120 ns.\nOn Miss (0.10): 20 (TLB) + 2×100 (Level 1 + Level 2 PT in RAM!) + 100 (Data) = 320 ns.\nEAT = 0.90(120) + 0.10(320) = 108 + 32 = **140 ns**!',
        common_mistakes: 'Multiplying $(1-h)$ by only $1 \\cdot m$ instead of $k \\cdot m$ for a $k$-level page table on TLB miss, OR forgetting to add $t_{\\text{TLB}}$ into both Hit and Miss branches!',
        gate_relevance: '2-level TLB EAT and max permissible Page-Fault rate $p$ NATs appear every 1–2 years in GATE!'
      },
      {
        title: 'Lesson 4: Page Replacement (FIFO, Optimal, LRU, Clock), Belady & Thrashing',
        simple_explanation: 'FIFO evicts oldest arrival (vulnerable to Belady’s anomaly!); LRU evicts least recently used (stack algorithm, never Belady!); Optimal peeks into the future (lowest faults benchmark!).',
        theory: `### Page Replacement Algorithms & Stack Property
• **Belady’s Anomaly:** Adding MORE physical frames causes **MORE page faults**!
  - Occurs in **FIFO** (famous trace: \`1, 2, 3, 4, 1, 2, 5, 1, 2, 3, 4, 5\` gives **9 faults** with 3 frames vs **10 faults** with 4 frames!!).
  - **NEVER occurs** in **Stack Algorithms** (**Optimal, LRU, LFU with stack** — any policy whose frame set with $m$ frames is ALWAYS a subset of its set with $m+1$ frames!).
• **Second-Chance / Clock Algorithm:** Hardware Reference (\`R\`) bit approximates LRU cleanly using a circular FIFO pointer!
• **Thrashing & Working Set ($\\Delta$):** Occurs when $\\sum WSS_i > \\text{Total RAM Frames}$ — processes spend more time swapping than computing, plunging **CPU utilization downward!** (*Fix:* Working-set suspension or Page-Fault Frequency control — NEVER add more processes!)`,
        definitions: [
          'Stack Algorithm: Contents in k frames ⊆ contents in k+1 frames at every step t ⇒ Belady’s Anomaly mathematically impossible!',
          'Dirty / Modified Bit: Avoids slow disk write-back on eviction unless modified in RAM.'
        ],
        diagram_svg: '',
        example_problem: 'Count page faults for `7, 0, 1, 2, 0, 3, 0, 4, 2, 3` with 3 frames (initially empty) under FIFO vs LRU vs Optimal.',
        example_steps: 'Trace systematically (3 frames):\n• **FIFO:** 7(F), 0(F), 1(F) [7,0,1] | 2→evict 7 [0,1,2](F) | 0(H) | 3→evict 0 [1,2,3](F) | 0→evict 1 [2,3,0](F) | 4→evict 2 [3,0,4](F) | 2→evict 3 [0,4,2](F) | 3→evict 0 [4,2,3](F) ⇒ **9 faults**!\n• **Optimal** (evict farthest future): `2` evicts `7` [0,1,2] | `0`(H) | `3` evicts `1` [0,2,3] | `0`(H) | `4` evicts `0` (not needed? 0 not used after!) [4,2,3] | `2`(H) | `3`(H) ⇒ **6 faults**!\n• **LRU** (evict oldest touched): 7,0,1(3F) | 2→ev7[0,1,2](4) | 0(H) | 3→ev1[2,0,3](5) | 0(H) | 4→ev2[0,3,4](6) | 2→ev3[0,4,2](7) | 3→ev0[4,2,3](8) ⇒ **8 faults**!',
        common_mistakes: 'Counting initial cold loads as hits instead of faults, OR forgetting that LRU refreshes timestamp on HITs whereas FIFO keeps original insertion timestamp!',
        gate_relevance: 'Exact page-fault counts for FIFO/LRU/Optimal and identifying Belady-immune Stack algorithms are annual GATE questions!'
      }
    ]
  },

  'File Systems and Disk Scheduling': {
    intro_meaning: 'Covers File Allocation Strategies (Contiguous, Linked, FAT, Indexed, Multi-level Unix Inode), Free Space Management (Bitmap vs Linked List), and Disk Arm Scheduling Algorithms (FCFS, SSTF, SCAN, C-SCAN, LOOK, C-LOOK).',
    intro_importance: '**Unix Inode Maximum File Size NATs** (Direct + Single + Double + Triple Indirect blocks!) and **Total Disk Head Cylinders Moved NATs** (watch initial direction and whether SCAN hits end cylinder vs LOOK stops at last request!) earn 2–4 marks reliably!',
    intro_prereqs: 'Pointers/blocks and basic disk cylinders.',
    intro_basics: 'Think of a **Unix Inode** as an asymmetric multi-level tree: the first ~10–12 pointers point directly to tiny files (0 extra disk hops!), while huge files spill into 1-level, 2-level, and 3-level pointer index blocks!',
    lessons: [
      {
        title: 'Lesson 1: Contiguous, Linked, FAT & Indexed File Allocation',
        simple_explanation: 'Contiguous gives blazing sequential/random speed yet suffers external fragmentation & inflexible growth; Linked avoids fragmentation yet needs O(n) hops for random seeks; Indexed gives O(1) random access cleanly!',
        theory: `### File Allocation Methods Comparison
| Strategy | Sequential Speed | Random Direct Access | External Fragmentation? | Growth Flexibility |
|---|---|---|---|---|
| **Contiguous** | Fastest (1 seek!) | **$O(1)$** (Start + $i$) | **Yes!** | Hard to grow file! |
| **Linked** | Good | **Bad $O(n)$!** (Follow disk chain) | **Zero!** | Easy |
| **FAT** (RAM-cached table) | Fast | Fast $O(\\text{block})$ in RAM! | Zero | Easy (RAM space) |
| **Indexed / Inode** | Good | **$O(1)$** (1–3 hops!) | Zero (internal in last block) | Excellent |`,
        definitions: [
          'Free Space Bitmap: 1 bit per disk block (DiskSize / BlockSize bits) — ultra compact and finds contiguous free runs fast!'
        ],
        diagram_svg: '',
        example_problem: 'A 1 TB disk uses 4 KB blocks. How large is the Free-Space Bitmap?',
        example_steps: 'Number of blocks = 1 TB / 4 KB = 2⁴⁰ / 2¹² = 2²⁸ blocks.\nAt 1 bit per block = 2²⁸ bits = 2²⁵ Bytes = **32 MB**!',
        common_mistakes: 'Treating FAT pointer traversal as disk I/Os (FAT stays cached in RAM so chain lookups don’t spin the disk until reading actual data blocks!).',
        gate_relevance: 'Free-space bitmap sizing and comparing sequential vs random block reads across Contiguous/Linked/Indexed.'
      },
      {
        title: 'Lesson 2: Unix Inode Calculations (Guaranteed GATE NAT!)',
        simple_explanation: 'Count pointers per index block as P = ⌊Block Size / Pointer Size⌋. Then Direct gives D blocks, Single Indirect gives P blocks, Double gives P² blocks, and Triple gives P³ blocks!',
        theory: `### Exact Unix Inode Formula ($B$ = Block Size, $a$ = Disk Block Address/Pointer Size)
• **Pointers per Index Block:** $P = \\lfloor B / a \\rfloor$.
• **Maximum Addressable Data Blocks:**
  $$N_{\\max} = D + P + P^2 + P^3$$
  (where $D$ = direct pointers, $1$ single, $1$ double, $1$ triple indirect!)
• **Maximum File Size (Bytes):** $N_{\\max} \\times B$ (**always cap at OS pointer/file-offset limit if smaller, e.g. 32-bit offset!**).
• **Counting Disk Block Accesses for Byte Offset $X$:** Find logical block $k = \\lfloor X / B \\rfloor$, see whether $k$ lands in Direct (1 data read), Single (1 index + 1 data = 2), Double (2 index + 1 data = 3), or Triple (3 index + 1 data = 4) assuming inode itself is already in memory!`,
        definitions: [
          'Hard Link vs Symbolic (Soft) Link: Hard links share the exact same Inode number (cannot span filesystems or link directories); Soft links store a pathname pointing to target (can break dangling if target deleted!).'
        ],
        diagram_svg: '',
        example_problem: 'A Unix filesystem has 4 KB blocks and 4-byte disk pointers. An inode has 12 direct pointers, 1 single, 1 double, and 1 triple indirect pointer. Compute max file size cleanly (approx GB/TB)!',
        example_steps: 'Step 1: Pointers per index block P = 4 KB / 4 B = 1024 = 2¹⁰.\nStep 2: Direct = 12 blocks = 48 KB.\nSingle = 2¹⁰ blocks = 4 MB.\nDouble = (2¹⁰)² = 2²⁰ blocks = 4 GB.\nTriple = (2¹⁰)³ = 2³⁰ blocks × 4 KB = **4 TB**!\nExact Max = (12 + 2¹⁰ + 2²⁰ + 2³⁰) × 4 KB ≈ **4.004 TB**!',
        common_mistakes: 'Mixing up Block Size ($4\\text{ KB}$) with Pointer Size ($4\\text{ B}$), or reading Byte Offset vs Block Index off-by-1 (`Block 0` through `Block D − 1` are Direct!).',
        gate_relevance: 'Unix Inode capacity & disk-reads-for-byte-offset calculations are tested practically EVERY 1–2 years in GATE OS!'
      },
      {
        title: 'Lesson 3: Disk Scheduling Algorithms (FCFS, SSTF, SCAN, C-SCAN, LOOK)',
        simple_explanation: 'Disk scheduling minimizes seek-arm distance! SSTF always picks nearest track (can starve distant edge tracks!); Elevator SCAN sweeps all the way to cylinder 0 or Max-1 before reversing; LOOK reverses right at the last actual request!',
        theory: `### Six Disk Scheduling Policies (Cylinders $0 \\dots M-1$, Head starts at $H$)
• **FCFS:** Serves strictly in arrival order (fair, high seek).
• **SSTF (Shortest Seek Time First):** Greedy nearest track (starvation risk for extremes!).
• **SCAN (Elevator):** Sweeps in current direction **ALL the way to the boundary ($0$ or $M-1$)** even if no request sits there, then sweeps back serving remaining requests!
• **C-SCAN (Circular SCAN):** Sweeps to boundary $M-1$, **returns straight to $0$ without servicing requests** (in GATE NATs, **include $|(M-1) - 0|$** in total head movement unless explicitly excluded), and sweeps upward again! (Uniform waiting!)
• **LOOK & C-LOOK:** Identical to SCAN / C-SCAN EXCEPT they stop and reverse right at the **furthest pending request** instead of touching $0$ or $M-1$!`,
        definitions: [
          'Seek Distance Shortcut: Notice in SCAN moving up toward M−1 from H with requests having min m: total movement is simply (M − 1 − H) + (M − 1 − m)!'
        ],
        diagram_svg: '',
        example_problem: 'Disk has 200 cylinders (0..199), head starts at 53 moving TOWARD 199 (upward). Pending queue: `98, 183, 37, 122, 14, 124, 65, 67`. Compare total head movement for SCAN vs LOOK vs C-SCAN.',
        example_steps: 'Min req = 14, Max req = 183, Max cyl = 199.\n• **SCAN** (goes 53 → 199 → 14): `(199 − 53) + (199 − 14)` = `146 + 185 = 331` tracks!\n• **LOOK** (stops at max req 183: 53 → 183 → 14): `(183 − 53) + (183 − 14)` = `130 + 169 = 299` tracks!\n• **C-SCAN** (53 → 199 → 0 → 37): `(199 − 53) + (199 − 0) + (37 − 0)` = `146 + 199 + 37 = 382` tracks!',
        common_mistakes: 'Confusing **SCAN** (MUST touch boundary 0 or 199!) with **LOOK** (stops at extreme request 14 or 183!), or missing the moving-toward direction given in the prompt!',
        gate_relevance: 'Disk arm cylinder movement NATs (`FCFS`, `SSTF`, `SCAN`, `C-SCAN`, `LOOK`) appear practically every year in GATE OS!'
      },
      {
        title: 'Lesson 4: RAID Levels, Journaling & Consistency',
        simple_explanation: 'RAID stripes data across multiple disks for speed and/or adds mirroring/parity for fault tolerance; File system Journaling prevents metadata corruption on power loss.',
        theory: `### RAID Levels Quick Summary
• **RAID 0:** Striping ONLY (Max speed, **ZERO redundancy** — 1 disk dies = ALL data lost!).
• **RAID 1:** Mirroring (100% redundancy, 50% capacity efficiency).
• **RAID 5:** Block-level **Distributed Parity** across all $N$ disks (Capacity $= (N - 1)/N$; survives **1 disk failure** without write bottleneck on single parity disk!).
• **RAID 6:** Dual distributed parity (survives **2 simultaneous disk failures**!).`,
        definitions: [
          'fsck vs Journaling: Without a write-ahead metadata Journal, crash recovery must scan the entire disk with fsck; Journaling replays committed transactions in seconds.'
        ],
        diagram_svg: '',
        example_problem: 'Four 1 TB disks form RAID 0, RAID 1 (nested 0+1/mirror), or RAID 5. State usable capacity and fault tolerance.',
        example_steps: '• RAID 0: 4 TB usable, 0 disk failures tolerated.\n• RAID 1 (or 10): 2 TB usable, ≥1 failure tolerated.\n• RAID 5: (4 − 1) × 1 TB = 3 TB usable, 1 disk failure tolerated.',
        common_mistakes: 'Assigning dedicated single-disk parity to RAID 5 (that is **RAID 4**; RAID 5 rotates parity evenly across all disks!).',
        gate_relevance: 'Usable storage & fault tolerance of RAID 0/1/5 and filesystem consistency basics.'
      }
    ]
  }
};

const CD_OS_EXTRA_FORMULAS = [
  // CD (including f=0 Lexical Analysis!)
  {
    subject: 'Compiler Design', topic: 'Lexical Analysis', category: 'Scanning & Token Rules', entry_type: 'Conceptual Rule',
    title: 'Longest Match (Maximal Munch) & Priority Tie-Breaker',
    expression: 'Lex Rule: Match Longest Valid Prefix First · On Equal Length Tie, First Listed Pattern Wins',
    variables: [],
    explanation: 'The lexer always scans the longest valid regex match without parser feedback; keywords are placed before generic identifiers so exact-length matches select keywords. Comments yield 0 tokens; string literals yield 1 token.',
    when_to_use: 'Counting exact C tokens (`a+++b` vs `a+++++b`) and spotting phase of errors.',
    conditions: 'ANSI C greedy left-to-right scanning after preprocessing.',
    derivation: 'Simulated maximal-match DFA resets to last seen accepting state upon error transition.',
    worked_example: '`a+++b` splits greedily into `a`, `++`, `+`, `b` (4 tokens); `/* comment */` emits 0 tokens.',
    common_mistakes: 'Counting operators/words inside `"..."` string literals as separate tokens.'
  },
  {
    subject: 'Compiler Design', topic: 'Syntax Analysis (LL and LR Parsing)', category: 'LL(1) & LR Hierarchy', entry_type: 'Conceptual Rule',
    title: 'LL(1) Disjoint Conditions & LALR Merging Rule',
    expression: 'LL(1) ⟺ FIRST(α)∩FIRST(β)=∅ ∧ (β⇒*ε ⟹ FIRST(α)∩FOLLOW(A)=∅)   ·   CLR → LALR: Only RR Conflicts!',
    variables: [{ sym: 'α, β', desc: 'Alternate RHS bodies of A → α | β' }],
    explanation: 'Ambiguous and left-recursive grammars are never LL(1). Merging CLR(1) states with matching LR(0) cores to build LALR(1) preserves table size = SLR(1) and can NEVER introduce a new Shift-Reduce conflict — only Reduce-Reduce conflicts.',
    when_to_use: 'Testing LL(1) feasibility quickly and classifying LR(0)/SLR/LALR/CLR grammars.',
    conditions: 'Context-Free Grammar rules.',
    derivation: 'Shifts depend purely on core dots [A → α·aβ], independent of lookahead sets.',
    worked_example: 'Grammars with S → AaAb | BbBa, A→ε, B→ε are LL(1) yet NOT SLR(1)!',
    common_mistakes: 'Assuming merging CLR(1) into LALR(1) can create Shift-Reduce conflicts.'
  },
  {
    subject: 'Compiler Design', topic: 'Intermediate Code, Runtime and Optimisation', category: 'Basic Blocks & Flow', entry_type: 'Conceptual Rule',
    title: '3 Leader Rules & 4 Classic Data-Flow Analyses',
    expression: 'Leaders: First Inst | Jump Target | Inst Right After Jump   ·   Live = Backward(∪)   ·   Avail = Forward(∩)',
    variables: [],
    explanation: 'Every basic block begins at a Leader and ends right before the next Leader. Liveness propagates backward via Union (register needed on ANY path); Available Expressions propagates forward via Intersection (already computed on ALL paths).',
    when_to_use: 'Counting Basic Blocks in TAC and verifying data-flow meet operators/directions.',
    conditions: 'Standard Control Flow Graph (CFG) intermediate code.',
    derivation: 'Any-path safety properties take Union (∪); all-path validity properties take Intersection (∩).',
    worked_example: 'An unconditional `goto L` ends its Basic Block AND makes both `L` and the line immediately after `goto L` Leaders!',
    common_mistakes: 'Forgetting Rule 3 (statement immediately following a conditional/unconditional branch is ALWAYS a Leader).'
  },
  // OS extra formulas
  {
    subject: 'Operating Systems', topic: 'CPU Scheduling', category: 'HRRN, RR & Real-Time', entry_type: 'Formula',
    title: 'HRRN Ratio, RR Switch Efficiency & EDF / RMS Bounds',
    expression: 'RR_HRRN = (W + S) / S   ·   η_RR = q / (q + c_s)   ·   EDF Util ≤ 1   ·   RMS Util ≤ n(2^{1/n} − 1)',
    variables: [{ sym: 'W', desc: 'Waiting time so far' }, { sym: 'S', desc: 'Expected burst' }, { sym: 'q', desc: 'Time quantum' }, { sym: 'c_s', desc: 'Context switch overhead' }],
    explanation: 'Highest Response Ratio Next prevents starvation naturally while favoring short jobs. Round Robin efficiency equals useful quantum fraction over total slice+switch cycle.',
    when_to_use: 'Computing HRRN priority, Round Robin efficiency with context switches, and real-time schedulability.',
    conditions: 'Non-preemptive HRRN; negligible preemption delay inside quantum q.',
    derivation: 'CPU does useful work for q out of q + c_s total cycle time.',
    worked_example: 'For q = 20 ms and context switch c_s = 5 ms, max CPU efficiency = 20 / 25 = 80%.',
    common_mistakes: 'Subtracting arrival time twice or omitting context switch between distinct jobs in RR Gantt charts.'
  },
  {
    subject: 'Operating Systems', topic: 'Process Synchronisation', category: 'CS Conditions & Peterson', entry_type: 'Conceptual Rule',
    title: 'Peterson’s Lock, Strict Alternation & Producer-Consumer Order Trap',
    expression: 'Peterson: flag[i]=T; turn=j; while(flag[j] && turn==j)   ·   Producer: wait(empty) BEFORE wait(mutex)!',
    variables: [],
    explanation: 'Peterson satisfies Mutual Exclusion, Progress, and Bounded Waiting; Strict Alternation fails Progress; simple Hardware TestAndSet fails Bounded Waiting; calling wait(mutex) before wait(empty) deadlocks when buffer fills.',
    when_to_use: 'Auditing concurrency code for Mutual Exclusion, Progress, Bounded Waiting, and Deadlocks.',
    conditions: 'Sequential consistency / two concurrent threads for Peterson.',
    derivation: 'Simultaneous entry requires turn==0 and turn==1 concurrently, impossible.',
    worked_example: 'If Producer enters `wait(mutex)` first on a full buffer (`empty=0`), Consumer sleeps forever on `wait(mutex)` → Deadlock!',
    common_mistakes: 'Swapping `wait(empty)` and `wait(mutex)`, or thinking `while(TestAndSet(&lock))` guarantees Bounded Waiting.'
  },
  {
    subject: 'Operating Systems', topic: 'Memory Management and Virtual Memory', category: 'Multi-Level Paging & Optimal Page Size', entry_type: 'Formula',
    title: 'Multi-Level Paging Index Split & Optimal Page Size',
    expression: 'Entries/Page = ⌊P / e⌋   ·   TLB_EAT (k-level) = h(t + m) + (1−h)(t + (k+1)m)   ·   Opt Page p* = √(2 s e)',
    variables: [{ sym: 'P', desc: 'Page size (bytes)' }, { sym: 'e', desc: 'PTE size (bytes)' }, { sym: 'k', desc: 'Page table levels' }, { sym: 's', desc: 'Avg process size' }],
    explanation: 'Multi-level paging fits each table chunk into 1 frame holding P/e entries; TLB misses traverse k page-table memory reads plus 1 data access.',
    when_to_use: 'Determining page-table level depth, total outer+inner PT memory, and multi-level TLB EAT.',
    conditions: 'Single inner table must fit inside 1 page/frame.',
    derivation: 'Minimizing (s/p)·e + p/2 via dp/d(...) = 0 gives optimal page size √(2se).',
    worked_example: '36-bit VA, 4 KB page (12b offset, 24b VPN), 4B PTE (1024=2¹⁰ entries/page) ⇒ 24/10 ⇒ 3 levels (4+10+10)!',
    common_mistakes: 'Using physical RAM bits instead of virtual address bits to calculate number of page table levels.'
  }
];

module.exports = { CD_OS_LESSONS, CD_OS_EXTRA_FORMULAS };
