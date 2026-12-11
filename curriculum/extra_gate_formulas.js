// Complete GATE CS Exam Formulas & Rules Expansion across all 11 Subjects
// Kept ultra-concise (3 short sentences total per card) covering every exam requirement.

const GATE_ALL_SUBJECTS_FORMULAS = [
  // ================= ENGINEERING MATHEMATICS =================
  {
    subject: 'Engineering Mathematics', topic: 'Limits, Continuity and Differentiability', category: 'Limits & Series', entry_type: 'Formula',
    title: '1^∞ Exponential Limit & Standard Taylor Series',
    expression: '$1^\\infty$ Limit Form: $\\lim [f(x)]^{g(x)} = \\exp\\!\\left(\\lim g(x)(f(x) - 1)\\right)$\nMaclaurin $\\sin x$: $x - \\frac{x^3}{6} + \\dots$\nMaclaurin $e^x$: $1 + x + \\frac{x^2}{2!} + \\dots$\nMaclaurin $\\ln(1+x)$: $x - \\frac{x^2}{2} + \\frac{x^3}{3} - \\dots$',
    variables: [{ sym: 'f→1, g→∞', desc: 'Indeterminate 1^∞ form' }],
    explanation: 'Rewrites $1^\\infty$ limits straight into $e^{\\lim g(f-1)}$. Use Maclaurin terms near $x = 0$ to cancel $0/0$ limits quickly without repeated derivatives.',
    when_to_use: '1^∞ limits and 0/0 limits near x=0.',
    conditions: 'f(x) → 1, g(x) → ±∞.',
    derivation: 'Logarithm expansion near 1.',
    worked_example: '$\\lim ((n+3)/(n-1))^{2n} = e^8$.',
    common_mistakes: 'Writing $1^\\infty = 1$.'
  },
  {
    subject: 'Engineering Mathematics', topic: 'Random Variables and Distributions', category: 'Linearity & Transformations', entry_type: 'Formula',
    title: 'Linearity of Expectation & Linear Variance Scaling',
    expression: 'Expectation Additivity: $E[aX + bY + c] = aE[X] + bE[Y] + c$\nVariance Formula: $\\text{Var}(X) = E[X^2] - (E[X])^2$\nShift & Scale Variance: $\\text{Var}(aX + b) = a^2\\,\\text{Var}(X)$',
    variables: [{ sym: 'a, b, c', desc: 'Real constants' }],
    explanation: 'Expectation adds linearly for ALL variables even when dependent. Adding constant $+b$ keeps Variance fixed, while scaling by $a$ multiplies Variance by $a^2$.',
    when_to_use: 'Random sums and linear variance transforms.',
    conditions: 'Finite mean and variance.',
    derivation: 'Variance removes mean shift.',
    worked_example: 'If $\\text{Var}(X)=4$, $\\text{Var}(-3X+5) = 36$.',
    common_mistakes: 'Subtracting variances in $\\text{Var}(X-Y)$.'
  },
  {
    subject: 'Engineering Mathematics', topic: 'Counting, Recurrences and Generating Functions', category: 'Discrete Sums', entry_type: 'Formula',
    title: 'Standard Combinatorial Identities & Recurrence Roots',
    expression: 'Pascal’s Identity: $\\binom{n}{r} + \\binom{n}{r-1} = \\binom{n+1}{r}$\nDistinct Roots ($r_1, r_2$): $a_n = A r_1^n + B r_2^n$\nRepeated Root $r$ (mult $m$): $a_n = (A_0 + A_1 n + \\dots + A_{m-1}n^{m-1})\\,r^n$',
    variables: [{ sym: 'r', desc: 'Characteristic root' }, { sym: 'm', desc: 'Multiplicity' }],
    explanation: 'Solve linear constant-coefficient recurrences via characteristic polynomial roots. Multiply repeated roots by $1, n, \\dots, n^{m-1}$ before solving constants from $a_0, a_1$.',
    when_to_use: 'Linear recurrence closed forms.',
    conditions: 'Solve constants using total solution.',
    derivation: 'Shift operator roots.',
    worked_example: '$a_n - 4a_{n-1} + 4a_{n-2} = 0 \\implies a_n = (A + Bn)2^n$.',
    common_mistakes: 'Solving constants before adding particular solution.'
  },

  // ================= DIGITAL LOGIC =================
  {
    subject: 'Digital Logic', topic: 'Combinational Circuits', category: 'CLA & Decoders', entry_type: 'Formula',
    title: 'Carry-Lookahead Adder (CLA) Equations & Gate Count',
    expression: 'G_i = A_i B_i   ·   P_i = A_i ⊕ B_i   ·   C_{i+1} = G_i + P_i C_i   ·   CLA Gates = n(n+1)/2 + n',
    variables: [{ sym: 'G_i', desc: 'Carry generate' }, { sym: 'P_i', desc: 'Carry propagate' }],
    explanation: 'Carry-Lookahead computes all bit carries simultaneously in 2 gate delays using expanded Sum-of-Products of Generate and Propagate signals. Eliminates O(n) ripple delay at the cost of n(n+1)/2 AND gates and n OR gates. Use P_i = A_i + B_i OR A_i ⊕ B_i.',
    when_to_use: 'Finding CLA carry equations, gate delays, and gate counts.',
    conditions: 'Unbounded fan-in up to n + 1 inputs.',
    derivation: 'Unroll C_{i+1} = G_i + P_i G_{i−1} + ... recursively.',
    worked_example: '4-bit CLA computes all 4 carries C₁..C₄ with 4(5)/2 = 10 AND + 4 OR gates.',
    common_mistakes: 'Counting fan-in-2 sequential levels instead of 2 parallel SOP carry levels.'
  },
  {
    subject: 'Digital Logic', topic: 'Sequential Circuits, Flip-Flops and Counters', category: 'Ripple & Sync Counters', entry_type: 'Formula',
    title: 'Ripple vs Synchronous Counter Max Clock & Frequency Division',
    expression: 'T_ripple ≥ n · t_pd(FF)   ·   T_sync ≥ t_pd(FF) + t_comb + t_setup   ·   f_out = f_clk / MOD',
    variables: [{ sym: 'n', desc: 'Number of flip-flops' }, { sym: 'MOD', desc: 'Counter cycle states' }],
    explanation: 'Asynchronous ripple counters sum individual flip-flop delays across all n stages, whereas synchronous counters share a single global clock. Any MOD-N counter divides its input clock frequency by N at the MSB stage. Watch negative vs positive edge polarity for Up vs Down counting.',
    when_to_use: 'Computing counter max safe clock speed and output frequencies.',
    conditions: 'Zero clock skew unless specified.',
    derivation: 'Worst-case carry ripples sequentially through n ripple FFs.',
    worked_example: '4-bit ripple counter with 10 ns FFs: T_min = 40 ns ⇒ f_max = 25 MHz.',
    common_mistakes: 'Using single-FF delay 10 ns instead of n × 10 ns for a ripple counter.'
  },
  {
    subject: 'Digital Logic', topic: 'Number Systems and Complements', category: 'Base Conversions', entry_type: 'Formula',
    title: 'Base Polynomial Expansion & Signed Extension',
    expression: '(d_{k−1}...d₀.d_{−1}...)_r = ∑ d_i r^i   (0 ≤ d_i ≤ r − 1)   ·   2s Comp Sign-Extend: Replicate MSB',
    variables: [{ sym: 'r', desc: 'Number system radix/base' }],
    explanation: 'Expanding base-r digits cleanly converts unknown-radix equations into polynomial equations solvable with constraint r > max(digit). To widen an n-bit 2’s complement integer, replicate the leftmost sign bit leftward rather than zero-padding. Check base bounds against the largest symbol present.',
    when_to_use: 'Solving unknown-radix NAT equations and widening signed binary words.',
    conditions: 'Radix r is an integer exceeding every digit symbol.',
    derivation: 'Positional weight of bit i is r^i.',
    worked_example: 'If (24)ᵣ = (20)₁₀ ⇒ 2r + 4 = 20 ⇒ r = 8 (> 4).',
    common_mistakes: 'Zero-extending negative 2’s complement numbers instead of sign-extending with 1s.'
  },

  // ================= COA =================
  {
    subject: 'Computer Organization and Architecture', topic: 'Instruction Formats and Addressing Modes', category: 'Byte Order & PC-Relative', entry_type: 'Formula',
    title: 'PC-Relative Target & Big vs Little-Endian Layout',
    expression: 'EA_{PC-rel} = PC_{next} + SignedOffset = (InstAddr + InstLen) + Offset',
    variables: [{ sym: 'PC_next', desc: 'Updated PC pointing to instruction after branch' }],
    explanation: 'During Fetch, PC automatically increments past the current instruction length before adding the signed offset. Little-Endian stores the least-significant byte at the lowest address while Big-Endian places MSB lowest. Always convert multi-byte hex words byte-by-byte without flipping nibbles.',
    when_to_use: 'Computing branch target addresses and byte-level pointer casts.',
    conditions: 'PC updates during Instruction Fetch before Execute.',
    derivation: 'PC advances by instruction byte size upon fetch completion.',
    worked_example: '3-byte branch at 1000 with offset −10: EA = (1000 + 3) − 10 = 993.',
    common_mistakes: 'Adding offset to 1000 instead of incremented PC 1003.'
  },
  {
    subject: 'Computer Organization and Architecture', topic: 'ALU, Data Path and Control Unit', category: 'Booth & Performance', entry_type: 'Formula',
    title: 'Booth’s Worst/Best Add-Sub Ops & Speedup Equations',
    expression: 'CPI_avg = ∑(freq_i × CPI_i)   ·   MIPS = f_clk / (CPI × 10⁶)   ·   Booth Worst Pattern: 0101... (n ops)',
    variables: [{ sym: 'freq_i', desc: 'Dynamic fraction of class i instructions' }],
    explanation: 'Booth’s signed multiplier skips consecutive 0s or 1s and performs Add/Sub only on 01/10 bit transitions. CPU runtime equals Instruction Count × CPI_avg / f_clk across mixed instruction classes. Always compare total execution times rather than raw MIPS across different ISAs.',
    when_to_use: 'Evaluating ISA optimizations, CPI trade-offs, and Booth ALU steps.',
    conditions: 'Non-pipelined or steady-state CPI workload mix.',
    derivation: 'Weighted average of clock cycles consumed per instruction.',
    worked_example: 'For multiplier Q = 00111100 (+60), q₀q₋₁ triggers only 2 ALU ops (+64M − 4M).',
    common_mistakes: 'Comparing MIPS across RISC vs CISC programs without identical Instruction Counts.'
  },
  {
    subject: 'Computer Organization and Architecture', topic: 'Cache and Memory Hierarchy', category: 'Tag Directory & AMAT', entry_type: 'Formula',
    title: 'Total Cache Tag Array Bits & Multi-Level Hierarchical AMAT',
    expression: 'TagRAM = Lines × (TagBits + Valid + Dirty)   ·   AMAT = T_L1 + m₁(T_L2 + m₂ · T_mem)',
    variables: [{ sym: 'Lines', desc: 'CacheSize / BlockSize' }, { sym: 'm₁, m₂', desc: 'Local miss rates' }],
    explanation: 'Multiply per-block metadata (Tag + Valid + Dirty) by TOTAL Cache Lines (Sets × Associativity), not Sets alone! In hierarchical multi-level caches, multiply local miss rate m₁ by L2 probe plus m₂ × RAM penalty. Remember Fully Associative has Index = 0 bits.',
    when_to_use: 'Computing SRAM overhead for Tag directories and multi-level cache AMAT.',
    conditions: 'Write-back uses 1 Dirty bit per line; Write-through uses 0 Dirty bits.',
    derivation: 'Every individual cache block slot stores its own tag comparator entry.',
    worked_example: '1024-line cache with 18b tag + 1b valid + 1b dirty = 1024 × 20b = 2.5 KB Tag RAM.',
    common_mistakes: 'Multiplying tag bits by Number of Sets instead of Total Cache Lines.'
  },

  // ================= PROGRAMMING & DATA STRUCTURES =================
  {
    subject: 'Programming and Data Structures', topic: 'Pointers, Arrays, Strings and Structures', category: 'Pointers & Strings', entry_type: 'Formula',
    title: 'Pointer Arithmetic Scaling & Array vs Pointer Sizes',
    expression: 'Addr(p + k) = Addr(p) + k·sizeof(*p)   ·   p₂ − p₁ = (ByteDiff) / sizeof(*p)   ·   sizeof("abc") = 4',
    variables: [{ sym: 'p', desc: 'Typed pointer T*' }, { sym: 'k', desc: 'Integer step' }],
    explanation: 'Adding k shifts a typed pointer by k elements (k × sizeof(T) bytes), whereas subtracting two pointers of the same array yields element count. Array name `a` decays to `&a[0]`, except inside `sizeof(a)` (full byte size) and `&a` (`&a + 1` jumps past whole array!). String arrays include `+1` byte for `\\0`.',
    when_to_use: 'Tracing pointer expressions, `&a + 1`, and string array sizes.',
    conditions: 'C pointer arithmetic rules.',
    derivation: 'Compiler scales pointer arithmetic automatically by target type width.',
    worked_example: 'For `int a[5]` (4B ints): `(&a + 1) − &a` is 20 bytes apart (= 1 array element).',
    common_mistakes: 'Thinking `p2 − p1` returns raw byte difference instead of element count.'
  },
  {
    subject: 'Programming and Data Structures', topic: 'Binary Heaps and Hashing', category: 'Open Addressing Probes', entry_type: 'Formula',
    title: 'Load Factor & Expected Hash Probes (Chaining vs Open Addressing)',
    expression: 'α = n / m   ·   Chaining Unsucc ≈ 1 + α   ·   OpenAddr Unsucc ≤ 1/(1−α)   ·   DoubleHash: gcd(h₂(k), m)=1',
    variables: [{ sym: 'n', desc: 'Stored keys' }, { sym: 'm', desc: 'Table slots' }, { sym: 'α', desc: 'Load factor' }],
    explanation: 'Under Simple Uniform Hashing, Separate Chaining runs in O(1 + α) even for α > 1, while Open Addressing requires α < 1 and bounds unsuccessful probes by 1/(1 − α). Double Hashing visits all m slots cleanly iff gcd(h₂(k), m) = 1. Mark deleted Open Addressing slots with a Tombstone rather than EMPTY.',
    when_to_use: 'Bounding hash lookup steps and designing valid Double Hashing.',
    conditions: 'α < 1 for Open Addressing; h₂(k) ≠ 0 always.',
    derivation: 'Expected geometric probe trials before hitting empty slot with probability (1 − α).',
    worked_example: 'At 75% full (α = 0.75), Open Addressing takes ≤ 1/(1 − 0.75) = 4 probes avg.',
    common_mistakes: 'Choosing h₂(k) = 0 on collision or clearing slots to EMPTY on deletion.'
  },
  {
    subject: 'Programming and Data Structures', topic: 'Graphs (Representation and Properties)', category: 'Matrix Walk Powers & Complement', entry_type: 'Formula',
    title: 'Adjacency Matrix Powers, Triangles & Self-Complementary Bounds',
    expression: '(A^k)_{ij} = Walks of length k (i → j)   ·   Triangles = tr(A³) / 6   ·   Self-Comp: n ≡ 0, 1 (mod 4)',
    variables: [{ sym: 'A', desc: '0/1 Adjacency Matrix' }, { sym: 'n', desc: 'Vertices |V|' }],
    explanation: 'Entry (i, j) of binary matrix power A^k counts exact walks (not simple paths!) of length k from i to j. Total undirected triangles equals 1/6 the trace of A³. Self-complementary simple graphs exist iff C(n, 2) is even, forcing n mod 4 ∈ {0, 1}.',
    when_to_use: 'Interpreting A², A³ diagonal entries and graph complement feasibility.',
    conditions: 'Simple undirected graph without self-loops.',
    derivation: 'Matrix multiplication sums paths through all k−1 intermediate vertices.',
    worked_example: 'Self-complementary graphs exist for n = 4 (P₄) and n = 5 (C₅), impossible for n = 6!',
    common_mistakes: 'Reading (A^k)_{ij} as simple paths instead of walks allowing repeated vertices.'
  },

  // ================= ALGORITHMS =================
  {
    subject: 'Algorithms', topic: 'Algorithm Foundations: Pseudocode, Flowcharts, Loops and Recursion', category: 'Loop Complexity Patterns', entry_type: 'Formula',
    title: 'Harmonic, Sqrt, Log-Log & Triangular Loop Runtimes',
    expression: '∑(n/i) = Θ(n log n)   ·   k(k+1)/2 ≤ n ⇒ Θ(√n)   ·   i = i² ⇒ Θ(log log n)   ·   n + n/2 + n/4 = Θ(n)',
    variables: [{ sym: 'n', desc: 'Loop bound parameter' }],
    explanation: 'Sieve-style inner steps j+=i yield Harmonic O(n log n), while squaring i = i*i shrinks iterations to Θ(log log n). Whenever an outer halving loop drives an inner linear loop (n + n/2 + n/4...), geometric decay gives tight Θ(n). Always inspect multiplicative vs additive inner updates independently.',
    when_to_use: 'Evaluating tight Θ runtime of non-trivial nested C loops.',
    conditions: 'Positive loop limits.',
    derivation: 'Euler integral approximation of ∑ 1/i ≈ ln n.',
    worked_example: '`for(i=n; i>0; i/=2) for(j=0; j<i; j++)` sums n + n/2 + ... = Θ(n)!',
    common_mistakes: 'Calling halving-outer + dependent-inner loop Θ(n log n) instead of Θ(n).'
  },
  {
    subject: 'Algorithms', topic: 'Graph Algorithms (BFS, DFS, MST, Shortest Paths)', category: 'All-Pairs & Bellman-Ford', entry_type: 'Formula',
    title: 'Bellman-Ford Relaxations & Floyd-Warshall APSP',
    expression: 'd^{(k)}_{ij} = min(d^{(k−1)}_{ij},\\; d^{(k−1)}_{ik} + d^{(k−1)}_{kj})   ·   Bellman-Ford: (V−1) passes, O(VE)',
    variables: [{ sym: 'V, E', desc: 'Vertices and edges' }, { sym: 'k', desc: 'Allowed intermediate vertices 1..k' }],
    explanation: 'Bellman-Ford relaxes all E edges V − 1 times (an extra V-th improvement detects a reachable negative cycle). Floyd-Warshall runs Θ(V³) Dynamic Programming using O(V²) space and detects negative cycles via D[i][i] < 0. DAG shortest paths run fastest in Θ(V + E) after Topological Sort.',
    when_to_use: 'Choosing shortest-path algorithms with negative edges or all-pairs queries.',
    conditions: 'No negative cycles for valid finite shortest paths.',
    derivation: 'Any simple shortest path contains at most V − 1 edges.',
    worked_example: 'Running Bellman-Ford k passes computes exact shortest paths of ≤ k edges.',
    common_mistakes: 'Running Dijkstra when negative edge weights exist (even without negative cycles, Dijkstra fails!).'
  },

  // ================= THEORY OF COMPUTATION =================
  {
    subject: 'Theory of Computation', topic: 'Context-Free Grammars and Pushdown Automata', category: 'CNF & Pumping', entry_type: 'Formula',
    title: 'CNF Step Length, CYK Time & CFL Pumping Conditions',
    expression: 'CNF Steps for |w|=n (n≥1) = 2n − 1   ·   CYK = O(n³|G|)   ·   CFL Pump: |vwx| ≤ p, |vx| ≥ 1',
    variables: [{ sym: 'n', desc: 'Derived string length' }, { sym: 'p', desc: 'CFL pumping length' }],
    explanation: 'Any CFG in Chomsky Normal Form takes strictly 2n − 1 derivation steps for non-empty string length n (n−1 binary splits + n terminal rules). CFL Pumping splits u v^i w x^i y with combined window |vwx| ≤ p. Remember unary CFLs over 1-letter alphabets are ALWAYS Regular (Parikh’s theorem)!',
    when_to_use: 'Derivation step NATs, CYK membership timing, and disproving CFLs.',
    conditions: 'Non-empty string n ≥ 1 in CNF.',
    derivation: 'Full binary tree with n leaves has n − 1 internal nodes + n leaf productions.',
    worked_example: 'Deriving `aabba` (length 5) in CNF takes 2(5) − 1 = 9 steps.',
    common_mistakes: 'Forgetting |vwx| ≤ p when choosing a string to pump out of {a^n b^n c^n}.'
  },
  {
    subject: 'Theory of Computation', topic: 'Turing Machines and Decidability', category: 'Chomsky & TMs', entry_type: 'Conceptual Rule',
    title: 'Chomsky Hierarchy, Multi-Tape Equivalence & Rice Boundary',
    expression: '2-Stack PDA ≡ k-Tape TM ≡ NTM ≡ 1-Tape TM   ·   CSL (LBA) closed under Complement!',
    variables: [],
    explanation: 'Multi-tape TMs and Non-Deterministic TMs compute the exact same RE class as standard 1-tape TMs, while a 2-Stack PDA is already Turing-complete. Context-Sensitive Languages (LBA) are closed under Complement (Immerman–Szelepcsényi). Rice’s theorem applies ONLY to non-trivial semantic language properties L(M), never finite step bounds.',
    when_to_use: 'Comparing TM variant power and classifying syntactic vs semantic TM properties.',
    conditions: 'Unbounded storage tapes/stacks.',
    derivation: '2 stacks simulate tape left & right of head cleanly.',
    worked_example: 'Adding a 3rd stack to a 2-stack PDA adds zero computability power.',
    common_mistakes: 'Claiming NTM solves undecidable problems like Halting.'
  },

  // ================= COMPILER DESIGN =================
  {
    subject: 'Compiler Design', topic: 'Syntax Analysis (LL and LR Parsing)', category: 'Left Recursion Removal', entry_type: 'Formula',
    title: 'Immediate Left-Recursion Elimination & LR Hierarchy',
    expression: 'A → Aα | β  ⟹  A → βA′, A′ → αA′ | ε   ·   LR(0) ⊂ SLR(1) ⊂ LALR(1) ⊂ CLR(1)',
    variables: [{ sym: 'α', desc: 'Left-recursive suffix' }, { sym: 'β', desc: 'Non-left-recursive starter' }],
    explanation: 'LL(1) parsers loop infinitely on left recursion unless transformed into equivalent right recursion as shown. Bottom-up LR parsers handle left recursion naturally and strictly grow power from LR(0) to CLR(1). Ambiguous grammars are neither LL(k) nor LR(k) for any k.',
    when_to_use: 'Converting CFGs for Recursive Descent / LL(1) and comparing parser strength.',
    conditions: 'β must not start with A (otherwise eliminate indirect recursion first).',
    derivation: 'A generates β followed by arbitrary repetitions α*.',
    worked_example: 'E → E + T | T transforms to E → T E′, E′ → + T E′ | ε.',
    common_mistakes: 'Converting A → A + B | B cleanly without realizing LR parsers handle it directly.'
  },
  {
    subject: 'Compiler Design', topic: 'Syntax-Directed Translation', category: 'Attribute Rules', entry_type: 'Conceptual Rule',
    title: 'S-Attributed vs L-Attributed Dependency Rules',
    expression: 'S-Attr: Synthesized Only (Bottom-Up Postorder)   ·   L-Attr: Parent/Left-Sibling Inherited Allowed',
    variables: [],
    explanation: 'S-Attributed SDTs use purely bottom-up synthesized attributes (fitting LR shift-reduce stacks naturally), while L-Attributed SDTs also permit top-down or strictly left-to-right sibling inheritance. Every S-Attributed SDT is automatically L-Attributed. Never depend on a RIGHT sibling’s attribute in an L-Attributed scheme!',
    when_to_use: 'Classifying attribute equations and tracing embedded SDT `{ print }` actions.',
    conditions: 'Dependency graph must remain acyclic.',
    derivation: 'Single left-to-right DFS pass reaches parent & left siblings before current node.',
    worked_example: 'In A → B C, rule B.i = C.s depends on RIGHT sibling C ⇒ violates L-Attributed!',
    common_mistakes: 'Forgetting A.s = C.s + B.s IS valid S-Attributed (parent reading children!).'
  },
  {
    subject: 'Compiler Design', topic: 'Intermediate Code, Runtime and Optimisation', category: 'Optimization & SSA', entry_type: 'Formula',
    title: 'SSA Form, Quadruples vs Triples & Chromatic Registers',
    expression: 'SSA: Single Static Assignment per var + ϕ-merges   ·   Min Physical Regs = χ(InterferenceGraph)',
    variables: [{ sym: 'χ', desc: 'Chromatic number of live variable interference graph' }],
    explanation: 'Quadruples store explicit temporary names allowing easy optimization reordering, whereas Triples use instruction indices directly. In SSA form, every assignment writes a fresh version x₁, x₂ and control-flow joins insert ϕ nodes. Graph coloring assigns physical registers equal to the chromatic number of the simultaneous-liveness interference graph.',
    when_to_use: 'Comparing TAC formats, counting SSA variables, and allocating registers.',
    conditions: 'Two variables interfere iff both are simultaneously live at some program point.',
    derivation: 'Adjacent interfered nodes cannot share a physical CPU register.',
    worked_example: 'If variables a, b, c are all live together, interference forms K₃ ⇒ 3 registers needed.',
    common_mistakes: 'Confusing Triple pointers (break on move) with Quadruples/Indirect Triples.'
  },

  // ================= OPERATING SYSTEMS =================
  {
    subject: 'Operating Systems', topic: 'Processes, Threads and System Calls', category: 'Threads & IPC', entry_type: 'Conceptual Rule',
    title: 'Thread Shared vs Private Resources & ULT vs KLT Blocking',
    expression: 'Shared: Code, Heap, Globals, OpenFiles   ·   Private: Stack, Registers, PC, ThreadID',
    variables: [],
    explanation: 'Sibling threads share address space and open descriptors yet keep private CPU stacks, registers, and Program Counters. A blocking syscall inside one User-Level Thread (ULT) stalls the ENTIRE process, whereas Kernel-Level Threads (KLT) block only the calling thread and scale across cores. Shared Memory gives the fastest IPC since it avoids double kernel copies.',
    when_to_use: 'Identifying thread state sharing and multi-core speedup limitations.',
    conditions: 'Many-to-One ULT vs One-to-One KLT mapping.',
    derivation: 'Independent execution streams require private stack frames and PCs.',
    worked_example: 'On a 4-core CPU, 4 ULTs run serially on 1 core (max speedup 1×!).',
    common_mistakes: 'Claiming threads share Stacks or global variables are thread-private.'
  },
  {
    subject: 'Operating Systems', topic: 'Deadlocks', category: 'Banker’s Complexity', entry_type: 'Formula',
    title: 'Banker’s Need Matrix & Safety Time Complexity',
    expression: 'Need[i][j] = Max[i][j] − Allocation[i][j]   ·   Safety Algorithm Time = O(m · n²)',
    variables: [{ sym: 'n', desc: 'Processes' }, { sym: 'm', desc: 'Resource types' }],
    explanation: 'Banker’s Safety Algorithm scans processes checking Need ≤ Work and refunds Allocation (not Max!) to Work upon completion, taking O(mn²) time. Safe guarantees no deadlock, whereas Unsafe merely risks deadlock if processes demand their remaining Needs together. Breaking Circular Wait via global lock ordering guarantees Deadlock Prevention.',
    when_to_use: 'Running Banker’s safety checks and bounding avoidance complexity.',
    conditions: 'Known maximum resource claims declared in advance.',
    derivation: 'Up to n outer passes each scanning up to n processes across m vectors.',
    worked_example: 'If P1 finishes in Safety check, Work updates by adding Allocation[P1], NOT Max[P1].',
    common_mistakes: 'Adding Max[i] into Work or stating Banker’s complexity as O(mn).'
  },
  {
    subject: 'Operating Systems', topic: 'File Systems and Disk Scheduling', category: 'RAID Capacities', entry_type: 'Formula',
    title: 'RAID 0, 1, 5, 6 Usable Capacity & Fault Tolerance',
    expression: 'RAID 0: N·C (0 fail) · RAID 1: N·C/2 (≥1 fail) · RAID 5: (N−1)C (1 fail) · RAID 6: (N−2)C (2 fails)',
    variables: [{ sym: 'N', desc: 'Total equal disks' }, { sym: 'C', desc: 'Capacity per disk' }],
    explanation: 'RAID 0 stripes without redundancy (zero fault tolerance), while RAID 1 mirrors pairs cleanly at 50% capacity. RAID 5 distributes single-disk XOR parity across all N disks to tolerate 1 disk failure without a single-disk parity bottleneck. RAID 6 stores double distributed parity to survive 2 simultaneous failures.',
    when_to_use: 'Calculating usable RAID array capacity and disk-failure tolerance.',
    conditions: 'N identical drives of capacity C each (N≥3 for RAID 5, N≥4 for RAID 6).',
    derivation: 'Parity overhead consumes 1 disk (RAID 5) or 2 disks (RAID 6) worth of capacity.',
    worked_example: 'Five 2 TB disks in RAID 5 provide (5 − 1) × 2 = 8 TB usable and survive 1 failure.',
    common_mistakes: 'Assigning single dedicated parity disk to RAID 5 (that describes RAID 4!).'
  },

  // ================= DATABASES =================
  {
    subject: 'Databases', topic: 'File Organisation, Indexing and B+ Trees', category: 'Dense/Sparse Indexes', entry_type: 'Formula',
    title: 'Blocking Factor, Primary/Clustering (Sparse) & Secondary (Dense)',
    expression: 'bfr = ⌊B / R⌋   ·   DataBlocks = ⌈Records / bfr⌉   ·   Sparse Entries = DataBlocks   ·   Dense = Records',
    variables: [{ sym: 'B', desc: 'Disk block size' }, { sym: 'R', desc: 'Record / index entry size' }],
    explanation: 'Unspanned storage fits ⌊B/R⌋ whole records per block without crossing boundaries. Ordered Primary/Clustering indexes are Sparse (1 anchor per block = DataBlocks entries), whereas unordered Secondary indexes MUST be Dense (1 entry per Record!). Multi-level index search takes ⌈log_{bfr_i}(FirstLevelBlocks)⌉ + 1 data reads.',
    when_to_use: 'Sizing index blocks and counting disk block reads on indexed files.',
    conditions: 'Unspanned fixed-length records/entries.',
    derivation: 'Remainder bytes < R cannot host split records.',
    worked_example: '100B recs in 512B block ⇒ bfr = ⌊512/100⌋ = 5 recs/block (12B wasted!).',
    common_mistakes: 'Using Total Records as entry count in a Sparse Primary Index.'
  },
  {
    subject: 'Databases', topic: 'Functional Dependencies and Normalisation', category: 'Normal Form Criteria', entry_type: 'Formula',
    title: 'Formal 2NF, 3NF & BCNF Non-Trivial FD Rules (X → A, A ∉ X)',
    expression: 'BCNF: X is Superkey   ·   3NF: X is Superkey OR A is Prime   ·   2NF: X ⊄ ProperSubset(CK) OR A Prime',
    variables: [{ sym: 'X', desc: 'Determinant LHS' }, { sym: 'A', desc: 'Single RHS attribute' }],
    explanation: 'Split every FD to single-attribute RHS A first, then test from strictest (BCNF) down to 2NF across all non-trivial FDs. A relation is in BCNF iff every determinant is a Superkey, while 3NF additionally allows prime attributes on the RHS. Always locate ALL candidate keys before classifying prime attributes!',
    when_to_use: 'Classifying a schema’s Highest Normal Form in GATE DBMS.',
    conditions: 'Single-attribute canonical RHS (A ∉ X).',
    derivation: 'Non-key determinants produce transitive/partial update anomalies.',
    worked_example: 'R(A,B,C) with A→B, B→C (Key A): B→C fails 3NF ⇒ Highest NF is 2NF.',
    common_mistakes: 'Stopping after finding 1 candidate key and misclassifying a prime attribute as non-prime.'
  },

  // ================= COMPUTER NETWORKS =================
  {
    subject: 'Computer Networks', topic: 'OSI, TCP/IP and Switching', category: 'Domains & Devices', entry_type: 'Conceptual Rule',
    title: 'Collision Domain vs Broadcast Domain Device Boundaries',
    expression: 'Hub: 1 CD, 1 BD   ·   Switch/Bridge: 1 CD per Port, 1 Shared BD   ·   Router: 1 CD & 1 BD per Port',
    variables: [{ sym: 'CD', desc: 'Collision Domain' }, { sym: 'BD', desc: 'Broadcast Domain' }],
    explanation: 'Layer-1 Hubs/Repeaters forward signals everywhere inside 1 shared Collision and Broadcast Domain. Layer-2 Switches/Bridges isolate collisions per port yet still flood broadcasts across all ports in 1 Broadcast Domain. Layer-3 Routers terminate BOTH Collision and Broadcast Domains per interface.',
    when_to_use: 'Counting collision and broadcast domains in LAN topologies.',
    conditions: 'Single VLAN per switch unless VLAN trunks specified.',
    derivation: 'Switches filter by L2 MAC while flooding FF:FF:FF:FF:FF:FF; routers stop L2 broadcasts.',
    worked_example: 'A 12-port switch connected to 1 router port forms 12 (Wait: active links) Collision Domains and 1 Broadcast Domain.',
    common_mistakes: 'Assuming a Layer-2 Switch separates Broadcast Domains.'
  },
  {
    subject: 'Computer Networks', topic: 'IP Addressing, Subnetting and Routing', category: 'Routing Protocols', entry_type: 'Conceptual Rule',
    title: 'Distance Vector (RIP) vs Link State (OSPF) & Longest Prefix Match',
    expression: 'DV (RIP): Bellman-Ford → Neighbors, Count-to-Infinity   ·   LS (OSPF): Dijkstra → Global Flood',
    variables: [],
    explanation: 'Distance Vector routers share distance tables only with immediate neighbors (suffering slow Count-to-Infinity on link failure even with Split Horizon in 3+ node loops). Link State routers flood LSA link costs globally and run Dijkstra independently for fast loop-free convergence. Always forward IP packets via Longest Prefix Match (largest matching /n mask)!',
    when_to_use: 'Comparing RIP/OSPF/BGP behavior and selecting router forwarding next-hops.',
    conditions: 'CIDR classless forwarding tables.',
    derivation: 'Smaller subnets (/26) carry more specific routing matches than supernets (/24).',
    worked_example: 'Destination matching 10.1.0.0/16 and 10.1.2.0/24 chooses /24 next-hop.',
    common_mistakes: 'Applying Classful boundaries or claiming Split Horizon fixes all Count-to-Infinity loops.'
  },

  // ================= GENERAL APTITUDE =================
  {
    subject: 'General Aptitude', topic: 'Time, Work, Speed and Data Interpretation', category: 'Clocks & Circular Tracks', entry_type: 'Formula',
    title: 'Clock Angle & Distinct Circular Track Meeting Points',
    expression: 'θ_clock = |30H − 5.5M|   ·   Opposite Track Meets = p + q   ·   Same Dir = |p − q|   (gcd(p,q)=1)',
    variables: [{ sym: 'H, M', desc: 'Hours and minutes' }, { sym: 'p : q', desc: 'Reduced coprime speed ratio' }],
    explanation: 'Compute exact angle between clock hands directly with |30H − 11M/2| without simulating degree rates manually. For two runners starting together on a circular loop with coprime speed ratio p:q, they meet at (p + q) distinct points moving oppositely and |p − q| points moving same-way. First starting-line reunion equals LCM of their full lap times.',
    when_to_use: 'Solving clock-hand angle and circular-track meeting questions in GATE GA.',
    conditions: 'Reduce speeds to lowest integer coprime ratio p:q before adding/subtracting.',
    derivation: 'Minute hand moves 6°/min while hour hand moves 0.5°/min (relative 5.5°/min).',
    worked_example: 'At 4:20, clock angle = |30(4) − 5.5(20)| = |120 − 110| = 10°.',
    common_mistakes: 'Counting (p + q) using unreduced speeds instead of coprime reduced ratio.'
  }
];

module.exports = { GATE_ALL_SUBJECTS_FORMULAS };
