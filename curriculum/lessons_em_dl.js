// Complete GATE CS Curriculum: Engineering Mathematics (10 topics) & Digital Logic (4 topics)
// Every topic includes 4 structured beginner-to-GATE lessons + missing GATE formulas/rules.

const EM_DL_LESSONS = {
  'Propositional and First-Order Logic': {
    intro_meaning: 'Propositional logic studies declarative statements (True/False) combined by Boolean connectives, while First-Order Predicate Logic adds variables, predicates, and quantifiers (∀, ∃) to reason over structured domains.',
    intro_importance: 'Discrete Logic contributes 2–4 guaranteed marks in GATE CS almost every year — typically testing nested quantifier negations, validity of arguments, tautology identification, and SAT/3-SAT logical reductions.',
    intro_prereqs: 'Basic sets and mathematical statements (knowing what makes a sentence clearly True or False).',
    intro_basics: 'Think of propositions as Boolean variables (p, q) like switches in code, and quantifiers as loops over a domain D: ∀x P(x) behaves like an AND across every x ∈ D, while ∃x P(x) behaves like an OR.',
    lessons: [
      {
        title: 'Lesson 1: Propositions, Connectives & Truth Tables (Basics)',
        simple_explanation: 'A proposition has a definite truth value (True or False). Compound statements are built using NOT (¬), AND (∧), OR (∨), Implication (→), Biconditional (↔), and XOR (⊕).',
        theory: `### Truth Table & Precedence of Logical Connectives
**Operator Precedence (highest to lowest):** $\\neg \\;>\\; \\land \\;>\\; \\lor \\;>\\; \\to \\;>\\; \\leftrightarrow$

| $p$ | $q$ | $\\neg p$ | $p \\land q$ | $p \\lor q$ | $p \\to q$ | $p \\leftrightarrow q$ | $p \\oplus q$ |
|---|---|---|---|---|---|---|---|
| T | T | F | T | T | T | T | F |
| T | F | F | F | T | F | F | T |
| F | T | T | F | T | T | F | T |
| F | F | T | F | F | T | T | F |

### Critical Terminology
• **Vacuously True ($F \\to q$):** An implication $p \\to q$ is **always True** whenever hypothesis $p$ is False!
• **Tautology:** Always True under every assignment (e.g., $p \\lor \\neg p$).
• **Contradiction (Unsatisfiable):** Always False under every assignment (e.g., $p \\land \\neg p$).
• **Contingency:** Neither a tautology nor a contradiction (True for some assignments, False for others).`,
        definitions: [
          'Converse of (p → q): q → p (NOT logically equivalent to p → q).',
          'Inverse of (p → q): ¬p → ¬q (equivalent to converse, NOT original).',
          'Contrapositive of (p → q): ¬q → ¬p (ALWAYS logically equivalent to p → q).'
        ],
        diagram_svg: '',
        example_problem: 'Express "If it rains (r) or the server crashes (s), we stay indoors (i)" in propositional logic, and write its contrapositive.',
        example_steps: 'Step 1: Statement = (r ∨ s) → i.\nStep 2: Contrapositive = ¬i → ¬(r ∨ s).\nStep 3: Apply De Morgan’s law: ¬i → (¬r ∧ ¬s) ("If we do not stay indoors, it did not rain AND the server did not crash").',
        common_mistakes: '1. Assuming "p → q" is False when p is False (only T → F evaluates to False).\n2. Treating "p only if q" as q → p; **"p only if q" ALWAYS means p → q**, while **"p if q" means q → p**!',
        gate_relevance: 'English-to-logic translation ("only if", "unless", "sufficient vs necessary") appears frequently in 1-mark GATE Discrete Math.'
      },
      {
        title: 'Lesson 2: Logical Equivalences, Laws & Normal Forms (DNF/CNF)',
        simple_explanation: 'Just as algebraic expressions simplify with distributive and associative laws, Boolean propositions simplify using standard equivalence identities and can always be rewritten into CNF or DNF.',
        theory: `### Core Propositional Equivalence Laws
• **Implication Elimination:** $p \\to q \\equiv \\neg p \\lor q$
• **Biconditional:** $p \\leftrightarrow q \\equiv (p \\to q) \\land (q \\to p) \\equiv (p \\land q) \\lor (\\neg p \\land \\neg q)$
• **De Morgan’s Laws:** $\\neg(p \\land q) \\equiv \\neg p \\lor \\neg q$; $\\quad \\neg(p \\lor q) \\equiv \\neg p \\land \\neg q$
• **Distributive Laws:** $p \\lor (q \\land r) \\equiv (p \\lor q) \\land (p \\lor r)$; $\\quad p \\land (q \\lor r) \\equiv (p \\land q) \\lor (p \\land r)$
• **Absorption Laws:** $p \\lor (p \\land q) \\equiv p$; $\\quad p \\land (p \\lor q) \\equiv p$
• **Exportation Law:** $((p \\land q) \\to r) \\equiv (p \\to (q \\to r))$

### Conjunctive (CNF) vs Disjunctive Normal Form (DNF)
• **DNF (Sum of Products):** Disjunction ($\\lor$) of conjunctions ($\\land$) of literals. Checking satisfiability of DNF is easy ($O(n)$ — just check if any term lacks a $x \\land \\neg x$ contradiction), whereas checking **validity** is hard.
• **CNF (Product of Sums):** Conjunction ($\\land$) of disjunctions ($\\lor$) of literals (clauses). Checking **validity** of CNF is easy (every clause must contain some $x \\lor \\neg x$), whereas checking satisfiability (SAT) is NP-Complete!`,
        definitions: [
          'Literal: A propositional variable p or its negation ¬p.',
          'Functional Completeness: A set of connectives that can express every Boolean function (e.g., {NAND}, {NOR}, {¬, ∧}, {¬, ∨}, {¬, →}).'
        ],
        diagram_svg: '',
        example_problem: 'Simplify ¬(p → (q ∧ r)) into DNF.',
        example_steps: 'Step 1: Replace implication: ¬(¬p ∨ (q ∧ r)).\nStep 2: Apply De Morgan’s law: ¬(¬p) ∧ ¬(q ∧ r) ≡ p ∧ (¬q ∨ ¬r).\nStep 3: Distribute ∧ over ∨: (p ∧ ¬q) ∨ (p ∧ ¬r) — cleanly in DNF.',
        common_mistakes: 'Forgetting that → is RIGHT-associative in convention unless parenthesized, and p → (q → r) ≡ (p ∧ q) → r, which is NOT equivalent to (p → q) → r!',
        gate_relevance: 'GATE asks validity vs satisfiability complexity for CNF/DNF and checks functional completeness of custom operators like p ⊭ q or {→, F}.'
      },
      {
        title: 'Lesson 3: First-Order Logic, Quantifiers & Order Matters',
        simple_explanation: 'Predicate logic introduces variables x, predicates P(x), Universal quantifier ∀x ("for every x"), and Existential quantifier ∃x ("for at least one x").',
        theory: `### Key Rules for Predicates & Quantifiers
1. **Restricted Quantifier Pattern (Crucial GATE Rule!):**
   • **"All cats are mammals"** $\\implies \\forall x\\,(\\text{Cat}(x) \\to \\text{Mammal}(x))$ — ALWAYS use **implication ($\\to$)** with $\\forall$!
   • **"Some students like maths"** $\\implies \\exists x\\,(\\text{Student}(x) \\land \\text{Likes}(x, \\text{Math}))$ — ALWAYS use **conjunction ($\\land$)** with $\\exists$!
2. **Negation of Quantifiers:** $\\neg \\forall x\\,P(x) \\equiv \\exists x\\,\\neg P(x)$, and $\\neg \\exists x\\,P(x) \\equiv \\forall x\\,\\neg P(x)$.
3. **Order of Different Quantifiers:**
   • Same type commutes: $\\forall x\\forall y\\,P(x,y) \\equiv \\forall y\\forall x\\,P(x,y)$ and $\\exists x\\exists y\\,P(x,y) \\equiv \\exists y\\exists x\\,P(x,y)$.
   • Different types do **NOT** commute! In general: $\\exists y\\forall x\\,P(x,y) \\implies \\forall x\\exists y\\,P(x,y)$, **never the reverse!** ("There exists one global key opening every lock" implies "every lock has some key", not vice versa.)`,
        definitions: [
          'Bound vs Free Variable: A variable inside the scope of ∀ or ∃ is bound; otherwise free. A formula with zero free variables is a closed sentence.',
          'Quantifier Distribution: ∀ distributes over ∧ (∀x(P∧Q) ≡ ∀xP ∧ ∀xQ); ∃ distributes over ∨ (∃x(P∨Q) ≡ ∃xP ∨ ∃xQ).'
        ],
        diagram_svg: '',
        example_problem: 'Negate: ∀x ∈ ℝ, ∃y ∈ ℝ such that (x + y = 0 ∧ x · y ≤ 1).',
        example_steps: 'Step 1: Push ¬ past ∀x → ∃x ¬[∃y (x+y=0 ∧ xy≤1)].\nStep 2: Push ¬ past ∃y → ∀y ¬(x+y=0 ∧ xy≤1).\nStep 3: Apply De Morgan → ∃x ∈ ℝ, ∀y ∈ ℝ, (x + y ≠ 0 ∨ x · y > 1).',
        common_mistakes: '1. Translating "All A are B" as ∀x (A(x) ∧ B(x)) (this falsely claims everything in the universe is A!).\n2. Translating "Some A are B" as ∃x (A(x) → B(x)) (any non-A makes the implication vacuously True!).\n3. Assuming ∀x (P(x) ∨ Q(x)) ≡ ∀x P(x) ∨ ∀x Q(x) — FALSE! (Consider integers being even OR odd.)',
        gate_relevance: 'Translating English assertions and nested quantifiers is the single most frequent Predicate Logic question in GATE.'
      },
      {
        title: 'Lesson 4: Rules of Inference, Arguments & GATE PYQ Strategies',
        simple_explanation: 'An argument with premises P₁, P₂, ..., Pₖ and conclusion C is valid iff (P₁ ∧ P₂ ∧ ... ∧ Pₖ) → C is a tautology (true in every interpretation).',
        theory: `### Standard Valid Rules vs Logical Fallacies
| Valid Rules of Inference | Known Fallacies (INVALID!) |
|---|---|
| **Modus Ponens:** $(p \\land (p \\to q)) \\implies q$ | **Affirming the Consequent:** $((p \\to q) \\land q) \\not\\implies p$ |
| **Modus Tollens:** $(\\neg q \\land (p \\to q)) \\implies \\neg p$ | **Denying the Antecedent:** $((p \\to q) \\land \\neg p) \\not\\implies \\neg q$ |
| **Hypothetical Syllogism:** $((p \\to q) \\land (q \\to r)) \\implies (p \\to r)$ | |
| **Disjunctive Syllogism:** $((p \\lor q) \\land \\neg p) \\implies q$ | |
| **Resolution:** $((p \\lor q) \\land (\\neg p \\lor r)) \\implies (q \\lor r)$ | |

### Fast GATE Method for Testing Validity / Satisfiability
1. **Counterexample Method (Fastest for Validity):** Try to make the conclusion **False** while making every premise **True**. If ANY truth assignment achieves all premises = True and conclusion = False, the argument is **INVALID**.
2. **Quantifier Domain Trick:** To disprove a First-Order Logic claim, test a **tiny finite domain** $D = \\{1, 2\\}$! Almost all invalid GATE FOL equivalences break cleanly on a 2-element domain.`,
        definitions: [
          'Sound Argument: Valid logical form AND all premises are actually true in the model.',
          'Resolution Refutation: Convert ¬C ∧ Premises into CNF clauses and derive empty clause ⊥.'
        ],
        diagram_svg: '',
        example_problem: 'Check whether {p → q, r → s, p ∨ r} logically entails (q ∨ s) [Constructive Dilemma].',
        example_steps: 'Try to falsify conclusion q ∨ s ⇒ requires q = F AND s = F.\nSubstitute q = F into p → q = T ⇒ forces p = F.\nSubstitute s = F into r → s = T ⇒ forces r = F.\nNow check premise (p ∨ r): F ∨ F = F (contradicts premise p ∨ r = T).\nNo falsifying assignment exists ⇒ Constructive Dilemma is VALID!',
        common_mistakes: 'Testing every truth-table row (2ⁿ rows) manually instead of trying to falsify the implication backwards from Conclusion = False.',
        gate_relevance: 'Saves huge exam time on 2-mark validity and inference questions.'
      }
    ]
  },

  'Sets, Relations, Functions and Lattices': {
    intro_meaning: 'Covers set identities, binary relation properties, equivalence partitions, partial orders (POSETs), Hasse diagrams, lattices, injective/surjective/bijective functions, and algebraic structures (groups & monoids).',
    intro_importance: 'Relations counting, equivalence classes, Hasse diagram GLB/LUB checks, distributive/complemented lattices, and Lagrange’s theorem appear reliably for 3–5 marks in GATE Discrete Mathematics.',
    intro_prereqs: 'Basic set notation (∈, ⊆, ∪, ∩) and Cartesian product A × B.',
    intro_basics: 'A relation on A is just a directed graph on n vertices: diagonal self-loops control Reflexivity, undirected pairs control Symmetry, and DAG structure governs Partial Orders.',
    lessons: [
      {
        title: 'Lesson 1: Sets, Power Sets & Binary Relation Properties',
        simple_explanation: 'A binary relation R on a set A is a subset of A × A. Its algebraic properties translate directly into simple graph rules on self-loops and edges.',
        theory: `### Graph & Matrix Characterisation of Relations on $|A| = n$
| Property | Condition ($\\forall a,b,c \\in A$) | Matrix $M_R$ / Graph Meaning | Exact Count on $n$ elements |
|---|---|---|---|
| **Reflexive** | $(a,a) \\in R$ for ALL $a$ | All diagonal entries $= 1$ | $2^{n^2 - n}$ |
| **Irreflexive** | $(a,a) \\notin R$ for ALL $a$ | All diagonal entries $= 0$ | $2^{n^2 - n}$ |
| **Symmetric** | $(a,b) \\in R \\implies (b,a) \\in R$ | $M_R = M_R^T$ | $2^{n(n+1)/2}$ |
| **Antisymmetric** | $(a,b)\\in R \\land (b,a)\\in R \\implies a=b$ | Never both $M_{ij}=1$ and $M_{ji}=1$ ($i\\neq j$) | $2^n \\cdot 3^{n(n-1)/2}$ |
| **Asymmetric** | Antisymmetric AND Irreflexive | Zero diagonal + no symmetric pair | $3^{n(n-1)/2}$ |
| **Transitive** | $(a,b)\\in R \\land (b,c)\\in R \\implies (a,c)\\in R$ | Boolean $M_R^2 \\le M_R$ | No closed polynomial (Bell/posets) |

### Cardinality of Power Set & Symmetric Difference
• $|\\mathcal{P}(A)| = 2^{|A|}$, including $\\emptyset$ and $A$ itself.
• Symmetric Difference: $A \\triangle B = (A - B) \\cup (B - A) = (A \\cup B) - (A \\cap B)$ (associative and commutative!).`,
        definitions: [
          'Equivalence Relation: Reflexive + Symmetric + Transitive; partitions A into disjoint equivalence classes.',
          'Bell Number Bₙ: Total equivalence relations (= total partitions) on an n-element set (B₁=1, B₂=2, B₃=5, B₄=15, B₅=52).'
        ],
        diagram_svg: '',
        example_problem: 'Can a relation R on A = {1, 2, 3} be BOTH symmetric and antisymmetric at the same time? How many such relations exist?',
        example_steps: 'Step 1: Symmetry says if (a,b) ∈ R then (b,a) ∈ R.\nStep 2: Antisymmetry says if both (a,b) and (b,a) ∈ R then a = b.\nStep 3: Therefore NO off-diagonal pair (a ≠ b) can exist! Only diagonal pairs (1,1), (2,2), (3,3) may be chosen.\nStep 4: Total relations = 2ⁿ = 2³ = 8 (each subset of the diagonal).',
        common_mistakes: 'Thinking "antisymmetric" is the logical opposite of "symmetric" — diagonal-only relations (like equality =) are BOTH!',
        gate_relevance: 'Relation counts and symmetric-vs-antisymmetric edge cases are classic 1-mark & 2-mark GATE traps.'
      },
      {
        title: 'Lesson 2: Partial Orders, Hasse Diagrams & Lattices',
        simple_explanation: 'A Partial Order (POSET) is Reflexive, Antisymmetric, and Transitive (like ≤ or divisibility |). Drawing it upward without self-loops or transitive shortcuts gives its Hasse diagram.',
        theory: `### Special Elements in a POSET $(P, \\preceq)$
• **Minimal / Maximal Elements:** Minimal has no element strictly below it; Maximal has no element strictly above it (a POSET can have **many** minimal/maximal elements!).
• **Least (Minimum) / Greatest (Maximum):** Unique element below ALL elements / above ALL elements (if it exists, there is at most one!).
• **Upper Bound & LUB (Join $a \\lor b$):** Smallest element $\\ge$ both $a$ and $b$.
• **Lower Bound & GLB (Meet $a \\land b$):** Largest element $\\le$ both $a$ and $b$.

### Lattice Hierarchy (Important for GATE)
1. **Lattice $(L, \\preceq)$:** Every pair $(a, b)$ has BOTH a unique LUB ($a \\lor b$) and a unique GLB ($a \\land b$). (Every finite lattice is automatically bounded with Least 0 and Greatest 1.)
2. **Distributive Lattice:** $\\lor$ distributes over $\\land$ and vice versa. **GATE Theorem:** A lattice is distributive iff it does NOT contain a sublattice isomorphic to **diamond $M_3$** or **pentagon $N_5$**!
3. **Complemented Lattice:** Bounded lattice where every element $a$ has at least one complement $a'$ with $a \\lor a' = 1$ and $a \\land a' = 0$.
4. **Boolean Algebra:** Bounded + Distributive + Complemented lattice (always has $2^k$ elements!).`,
        definitions: [
          'Total Order (Chain): POSET where every pair a, b is comparable (either a ⪯ b or b ⪯ a).',
          'Antichain: Subset of a POSET where no two distinct elements are comparable.'
        ],
        diagram_svg: '',
        example_problem: 'Consider divisors of 12 under divisibility: D₁₂ = {1, 2, 3, 4, 6, 12}. Is it a lattice? Is it Boolean?',
        example_steps: 'Step 1: Here Meet (GLB) = gcd(a,b) and Join (LUB) = lcm(a,b), both always inside D₁₂ ⇒ YES, it is a lattice (and distributive).\nStep 2: Check complement of 2: need x ∈ D₁₂ with gcd(2, x) = 1 and lcm(2, x) = 12 ⇒ gcd(2,x)=1 forces x ∈ {1, 3}, neither has lcm(2,x)=12!\nStep 3: Even simpler shortcut: |D₁₂| = 6 ≠ 2^k, so D₁₂ CANNOT be a Boolean algebra (and Dₙ is Boolean iff n is square-free)!',
        common_mistakes: 'Confusing Maximal element with Greatest element, or assuming every finite lattice is distributive.',
        gate_relevance: 'GATE asks Hasse diagram counting, identifying M₃ / N₅ non-distributive sublattices, and checking Dₙ Boolean algebras.'
      },
      {
        title: 'Lesson 3: Functions — Injective, Surjective, Bijective & Composition',
        simple_explanation: 'A function f: A → B assigns EVERY element in A to EXACTLY ONE element in B. Injective = different inputs → different outputs; Surjective = every output is hit; Bijective = both.',
        theory: `### Function Counting Formulas ($|A| = m, |B| = n$)
| Type | Condition | Exact Count | Existence Condition |
|---|---|---|---|
| **Total Functions** | Each $a \\in A$ picks any $b \\in B$ | $n^m$ | Always ($\ge 1$ if $n\\ge 1$) |
| **Injective (One-to-One)** | No two inputs share output | $P(n, m) = \\frac{n!}{(n-m)!}$ | Requires $m \\le n$ |
| **Surjective (Onto)** | Every $b \\in B$ has preimage | $\\sum_{k=0}^{n} (-1)^k \\binom{n}{k}(n-k)^m$ | Requires $m \\ge n$ |
| **Bijective** | Injective + Surjective | $n!$ | Requires $m = n$ |

### Composition $g \\circ f$ ($g(f(x))$) Theorems
• If $f$ and $g$ are injective $\\implies g \\circ f$ is injective.
• If $g \\circ f$ is **injective**, then the **inner** function $f$ MUST be injective ($g$ need not be).
• If $g \\circ f$ is **surjective**, then the **outer** function $g$ MUST be surjective ($f$ need not be).`,
        definitions: [
          'Invertible Function: f has a two-sided inverse f⁻¹ iff f is bijective.',
          'Stirling Number of Second Kind S(m, n): Ways to partition m distinct items into n non-empty identical sets; Onto(m → n) = n! · S(m, n).'
        ],
        diagram_svg: '',
        example_problem: 'How many onto functions exist from A = {1, 2, 3, 4} to B = {a, b, c}?',
        example_steps: 'Here m = 4, n = 3.\nFormula = 3⁴ − C(3,1)·2⁴ + C(3,2)·1⁴ − 0\n= 81 − 3(16) + 3(1) = 81 − 48 + 3 = 36.\n(Combinatorial check: partition 4 items into sizes {2,1,1} gives C(4,2)=6 partitions × 3! ways = 36!)',
        common_mistakes: 'Writing 2⁴ for total functions from 4 elements to 3 elements instead of 3⁴ (codomain size raised to domain size!).',
        gate_relevance: 'Onto counts and composition injectivity/surjectivity deductions appear regularly in GATE.'
      },
      {
        title: 'Lesson 4: Algebraic Structures — Semigroups, Monoids & Finite Groups',
        simple_explanation: 'Algebraic structures classify sets equipped with a binary operation $*$ based on Closure, Associativity, Identity element $e$, and Inverses $a^{-1}$.',
        theory: `### Hierarchy of Algebraic Structures $(S, *)$
1. **Closure:** $\\forall a, b \\in S,\\; a * b \\in S$ (Groupoid / Magma).
2. **+ Associativity:** $(a * b) * c = a * (b * c) \\implies$ **Semigroup**.
3. **+ Identity ($e$):** $a * e = e * a = a \\implies$ **Monoid**.
4. **+ Inverses ($a^{-1}$):** $\\forall a \\in S,\\; \\exists a^{-1} \\in S: a * a^{-1} = e \\implies$ **Group**.
5. **+ Commutativity:** $a * b = b * a \\implies$ **Abelian Group**.

### Must-Know Group Theorems for GATE
• **Identity & Inverse Uniqueness:** Every group has a unique identity $e$ and each $a$ has a unique inverse $a^{-1}$; cancellation laws hold.
• **Lagrange’s Theorem:** If $H \\le G$ is a subgroup of finite group $G$, then $|H|$ divides $|G|$; similarly $\\text{ord}(a)$ divides $|G|$ and $a^{|G|} = e$.
• **Cyclic Group Facts:** Every group of **prime order $p$** is cyclic and Abelian (and has no proper non-trivial subgroups!). Number of generators of $\\mathbb{Z}_n = \\phi(n)$ (Euler’s totient).
• **Small Groups Classification:** Groups of order 1, 2, 3, 4, 5 are ALL Abelian! The smallest non-Abelian group is $S_3$ (order **6**).`,
        definitions: [
          'Order of element a: Smallest positive integer k such that a^k = e.',
          'Subgroup Test: Non-empty finite subset H ⊆ G is a subgroup iff H is closed under the group operation.'
        ],
        diagram_svg: '',
        example_problem: 'How many generators does the cyclic group (ℤ₁₂, +₁₂) have, and what are all possible subgroup sizes?',
        example_steps: 'Step 1: Generators of ℤₙ are elements k with gcd(k, 12) = 1.\nStep 2: φ(12) = 12(1 − 1/2)(1 − 1/3) = 4 generators: {1, 5, 7, 11}.\nStep 3: Since ℤ₁₂ is cyclic, for EVERY divisor d of 12, there is a unique subgroup of order d ⇒ divisors of 12 are {1, 2, 3, 4, 6, 12} (6 subgroups).',
        common_mistakes: 'Thinking a group of order 4 (like Klein-4 group V₄) must be cyclic — V₄ is Abelian but NOT cyclic (every non-identity element has order 2).',
        gate_relevance: 'GATE asks finite group order, generator count φ(n), subgroup identification, and Abelian/cyclic classification.'
      }
    ]
  },

  'Counting, Recurrences and Generating Functions': {
    intro_meaning: 'Covers fundamental counting principles, Pigeonhole Principle, Inclusion-Exclusion, linear homogeneous/non-homogeneous recurrence relations, and Ordinary/Exponential Generating Functions.',
    intro_importance: 'Combinatorics and recurrences appear every single year across Discrete Math and Algorithms for 3–5 marks.',
    intro_prereqs: 'Factorials $n!$, binomial coefficients $\\binom{n}{r}$, geometric series sums.',
    intro_basics: 'Solve counting problems cleanly by mapping to "balls into boxes" (distinguishable vs identical, empty allowed vs non-empty) and linear recurrences via characteristic roots.',
    lessons: [
      {
        title: 'Lesson 1: Permutations, Combinations & Distribution Models',
        simple_explanation: 'Order matters in Permutations P(n,r); order does not matter in Combinations C(n,r). Most word problems reduce to Stars & Bars or Stirling partitions.',
        theory: `### Core Binomial & Multinomial Identities
• **Pascal’s Identity:** $\\binom{n}{r} + \\binom{n}{r-1} = \\binom{n+1}{r}$
• **Sum of Row:** $\\sum_{r=0}^n \\binom{n}{r} = 2^n$; alternating sum $= 0$ (even-indexed sum $=$ odd-indexed sum $= 2^{n-1}$).
• **Vandermonde’s Identity:** $\\sum_{k=0}^r \\binom{m}{k}\\binom{n}{r-k} = \\binom{m+n}{r}$.
• **Multinomial Coefficient:** Arrangements of $n$ objects with groups of identical counts $n_1, \\dots, n_k$ is $\\frac{n!}{n_1! n_2! \\cdots n_k!}$.

### Balls-into-Boxes Summary Table (Classic GATE Grid!)
| $m$ Balls | $n$ Boxes | Empty Boxes Allowed? | Exact Formula |
|---|---|---|---|
| Distinct | Distinct | Yes | $n^m$ |
| Distinct | Distinct | No (Onto) | $n!\\,S(m,n) = \\sum_{k=0}^n (-1)^k \\binom{n}{k}(n-k)^m$ |
| Identical | Distinct | Yes ($x_i \\ge 0$) | $\\binom{m + n - 1}{n - 1}$ (Stars & Bars) |
| Identical | Distinct | No ($x_i \\ge 1$) | $\\binom{m - 1}{n - 1}$ |
| Distinct | Identical | Yes / No | $\\sum_{k=1}^n S(m,k)$ / $S(m,n)$ |`,
        definitions: [
          'Circular Permutations: (n−1)! distinct arrangements around a circle (or (n−1)!/2 if clockwise/anticlockwise match like a necklace).',
          'Catalan Number Cₙ: (1/(n+1))·C(2n, n) — counts valid n-pair parentheses, binary trees with n nodes, stack-sortable permutations.'
        ],
        diagram_svg: '',
        example_problem: 'Find the number of non-negative integer solutions to x₁ + x₂ + x₃ + x₄ ≤ 10.',
        example_steps: 'Step 1: Introduce a slack variable x₅ ≥ 0 so x₁ + x₂ + x₃ + x₄ + x₅ = 10.\nStep 2: Apply Stars & Bars with m = 10 identical units, n = 5 variables.\nStep 3: Count = C(10 + 5 − 1, 5 − 1) = C(14, 4) = (14×13×12×11)/(24) = 1001.',
        common_mistakes: 'Using C(n+r−1, r) when lower bounds are ≥ 1 instead of subtracting minimum quotas first (e.g., for xᵢ ≥ 2, substitute yᵢ = xᵢ − 2).',
        gate_relevance: 'Inequality sums via slack variables and Catalan numbers are tested repeatedly in GATE CS.'
      },
      {
        title: 'Lesson 2: Pigeonhole Principle, Inclusion-Exclusion & Derangements',
        simple_explanation: 'Pigeonhole guarantees worst-case collisions; Inclusion-Exclusion eliminates double counting across overlapping sets.',
        theory: `### Key Counting Principles
1. **Generalized Pigeonhole Principle:** If $N$ objects are distributed across $k$ containers, at least one container holds at least $\\lceil N / k \\rceil$ objects. To guarantee at least $m$ objects in one box, we need $N = (m - 1)k + 1$ objects!
2. **Inclusion-Exclusion Principle (IEP):**
   $$|A_1 \\cup \\dots \\cup A_n| = \\sum |A_i| - \\sum |A_i \\cap A_j| + \\sum |A_i \\cap A_j \\cap A_k| - \\dots + (-1)^{n-1}|\\bigcap A_i|$$
3. **Derangements $D_n$:** Permutations of $\\{1,\\dots,n\\}$ with **zero fixed points** ($\\pi(i) \\neq i$):
   $$D_n = n!\\sum_{k=0}^n \\frac{(-1)^k}{k!} = \\left\\lfloor \\frac{n!}{e} + \\frac{1}{2} \\right\\rfloor$$
   Small values to memorize: $D_0=1,\\; D_1=0,\\; D_2=1,\\; D_3=2,\\; D_4=9,\\; D_5=44$.`,
        definitions: [
          'Euler Totient φ(n): Integers in {1..n} coprime to n = n · ∏(1 − 1/pᵢ) over distinct prime factors pᵢ of n.'
        ],
        diagram_svg: '',
        example_problem: 'How many integers between 1 and 300 (inclusive) are divisible by NONE of 2, 3, or 5?',
        example_steps: 'Step 1: Total = 300. Let A, B, C be multiples of 2, 3, 5.\n|A| = 150, |B| = 100, |C| = 60.\n|A∩B| = ⌊300/6⌋ = 50, |B∩C| = ⌊300/15⌋ = 20, |A∩C| = ⌊300/10⌋ = 30.\n|A∩B∩C| = ⌊300/30⌋ = 10.\nStep 2: |A∪B∪C| = (150+100+60) − (50+20+30) + 10 = 310 − 100 + 10 = 220.\nStep 3: Divisible by none = 300 − 220 = 80.',
        common_mistakes: 'Forgetting to add back the triple intersection |A∩B∩C| in Inclusion-Exclusion.',
        gate_relevance: 'Exact integer NAT questions on divisibility count, derangements, and worst-case Pigeonhole bounds.'
      },
      {
        title: 'Lesson 3: Solving Linear Recurrence Relations',
        simple_explanation: 'A linear recurrence relation expresses aₙ as a linear combination of previous terms. Solving its characteristic polynomial finds a direct closed-form formula for aₙ.',
        theory: `### Solving $c_0 a_n + c_1 a_{n-1} + \\dots + c_k a_{n-k} = f(n)$
1. **Homogeneous Part ($f(n)=0$):** Form characteristic equation $c_0 r^k + c_1 r^{k-1} + \\dots + c_k = 0$:
   • **Distinct real roots $r_1, r_2$:** $a_n^{(h)} = A r_1^n + B r_2^n$.
   • **Repeated root $r$ of multiplicity $m$:** $(A_0 + A_1 n + \\dots + A_{m-1} n^{m-1}) r^n$.
2. **Particular Solution $a_n^{(p)}$ (Non-homogeneous $f(n)$):**
   • If $f(n) = d \\cdot s^n$ and $s$ is NOT a characteristic root $\\implies$ try $C s^n$.
   • If $s$ IS a characteristic root of multiplicity $m$ $\\implies$ multiply trial by $n^m$: try $C n^m s^n$!
   • If $f(n)$ is a polynomial of degree $d$ $\\implies$ try degree-$d$ polynomial (times $n^m$ if $1$ is a root of multiplicity $m$).
   • Finally solve $a_n = a_n^{(h)} + a_n^{(p)}$ using initial conditions ($a_0, a_1$).`,
        definitions: [
          'Characteristic Equation: Algebraic polynomial obtained by substituting aₙ = rⁿ into the homogeneous recurrence.'
        ],
        diagram_svg: '',
        example_problem: 'Solve aₙ − 4aₙ₋₁ + 4aₙ₋₂ = 0 with a₀ = 1, a₁ = 6.',
        example_steps: 'Step 1: Characteristic equation: r² − 4r + 4 = (r − 2)² = 0 ⇒ repeated root r = 2 (mult 2).\nStep 2: General form: aₙ = (A + Bn)2ⁿ.\nStep 3: a₀ = 1 ⇒ A = 1.\nStep 4: a₁ = (1 + B)2 = 6 ⇒ 1 + B = 3 ⇒ B = 2.\nStep 5: Closed form: aₙ = (1 + 2n)2ⁿ.',
        common_mistakes: 'Computing constants A, B from a₀, a₁ BEFORE adding the particular solution aₙ^(p)! Always plug initial conditions into the TOTAL solution aₙ^(h) + aₙ^(p).',
        gate_relevance: 'Repeated-root recurrences and Fibonacci-like shifts appear directly in Discrete Math & Algorithms.'
      },
      {
        title: 'Lesson 4: Generating Functions (OGF & EGF) for Combinatorics',
        simple_explanation: 'An Ordinary Generating Function turns a sequence (a₀, a₁, a₂, ...) into a power series ∑ aₙ xⁿ so polynomial multiplication solves selection & partition counts automatically.',
        theory: `### Master Table of Generating Functions
| Closed Form | Power Series Expansion | Coefficient of $x^n$ ($[x^n]$) |
|---|---|---|
| $\\frac{1}{1 - x}$ | $1 + x + x^2 + \\dots$ | $1$ |
| $\\frac{1}{1 - ax}$ | $\\sum_{n\\ge 0} a^n x^n$ | $a^n$ |
| $(1 + x)^m$ | $\\sum_{k=0}^m \\binom{m}{k} x^k$ | $\\binom{m}{n}$ |
| $\\frac{1}{(1 - x)^k}$ | $\\sum_{n\\ge 0} \\binom{n + k - 1}{n} x^n$ | $\\binom{n + k - 1}{k - 1}$ |
| $\\frac{1 - x^{r+1}}{1 - x}$ | $1 + x + \\dots + x^r$ | $1$ for $0 \\le n \\le r$, else $0$ |
| $e^x$ (EGF) | $\\sum_{n\\ge 0} \\frac{x^n}{n!}$ | $1/n!$ (EGF handles **labeled/ordered** permutations!) |

### Solving Partition Counts via OGF
• Factor constraints per variable $x_i$: e.g., $x_i \\in [a, b] \\implies (x^a + x^{a+1} + \\dots + x^b) = x^a \\frac{1 - x^{b-a+1}}{1 - x}$.
• Multiply all variable factors, pull out $x^{\\sum a_i}$, and extract the target coefficient using $\\frac{1}{(1-x)^k}$!`,
        definitions: [
          'OGF G(x): ∑ aₙ xⁿ used for unordered combinations / integer solutions.',
          'EGF E(x): ∑ aₙ xⁿ / n! used for ordered strings / labeled permutations.'
        ],
        diagram_svg: '',
        example_problem: 'Find the coefficient of x¹⁰ in (x² + x³ + x⁴ + ...)³ (equivalent to x₁+x₂+x₃ = 10 with xᵢ ≥ 2).',
        example_steps: 'Step 1: Factor out x² from each term: [x²(1 + x + x² + ...)]³ = x⁶ / (1 − x)³.\nStep 2: Coefficient of x¹⁰ in x⁶/(1−x)³ = Coefficient of x⁴ in (1−x)⁻³.\nStep 3: Using formula with n=4, k=3: C(4 + 3 − 1, 3 − 1) = C(6, 2) = 15.',
        common_mistakes: 'Using (1−x)⁻ᵏ coefficient C(n+k, k) instead of C(n+k−1, k−1)! Check n=0: coefficient must be 1 = C(k−1, k−1).',
        gate_relevance: 'GATE asks "[x^n] coefficient" problems directly and generating-function encodings of recurrences.'
      }
    ]
  },

  'Graph Theory, Matching and Colouring': {
    intro_meaning: 'Studies structural graph invariants: degree sums, Eulerian vs Hamiltonian circuits, trees & Prüfer sequences, planar Euler’s formula, bipartite matchings, vertex covers, and chromatic numbers.',
    intro_importance: 'Graph theory is heavily tested across BOTH Engineering Math and Algorithms (3–5 marks almost every year).',
    intro_prereqs: 'Basic undirected/directed graph definitions ($G=(V,E)$).',
    intro_basics: 'Always anchor yourself with the Handshaking Lemma ($\\sum \\deg(v) = 2|E|$) and the Three Golden Inequalities: $K_5$ / $K_{3,3}$ planarity, Euler’s $v - e + f = 2$, and $\\alpha(G) + \\beta(G) = |V|$.',
    lessons: [
      {
        title: 'Lesson 1: Connectivity, Degrees, Eulerian & Hamiltonian Graphs',
        simple_explanation: 'Handshaking counts edges via vertex degrees; Euler paths traverse every EDGE once (easy degree check), while Hamiltonian cycles visit every VERTEX once (NP-complete in general!).',
        theory: `### Fundamental Degree & Connectivity Facts
• **Handshaking Lemma:** $\\sum_{v \\in V} \\deg(v) = 2|E| \\implies$ Number of **odd-degree vertices is ALWAYS even**!
• **Tree ($|V|=n$):** Connected + Acyclic $\\iff$ Connected with $n-1$ edges $\\iff$ Acyclic with $n-1$ edges $\\iff$ Unique simple path between every pair of vertices. **Cayley’s Theorem:** $n^{n-2}$ labeled trees on $n$ vertices.
• **Connectedness vs Edges:** Maximum edges in a disconnected simple graph on $n$ vertices = $\\binom{n-1}{2}$ ($K_{n-1}$ + 1 isolated vertex). Any simple graph with $|E| > \\binom{n-1}{2}$ MUST be connected!

### Eulerian vs Hamiltonian Quick Test
| Property | Necessary & Sufficient Condition (Connected Undirected $G$) | Complexity |
|---|---|---|
| **Eulerian Circuit** (uses every **edge** once, starts=ends) | Every vertex has **EVEN degree** | Polynomial $O(|V|+|E|)$ |
| **Eulerian Trail** (open path using every edge once) | Exactly **0 or 2 vertices** have odd degree | Polynomial $O(|V|+|E|)$ |
| **Hamiltonian Cycle** (uses every **vertex** once) | Sufficient (Dirac): $\\deg(v) \\ge n/2$ ($n\\ge 3$) | **NP-Complete** |`,
        definitions: [
          'Vertex Connectivity κ(G) ≤ Edge Connectivity λ(G) ≤ Minimum Degree δ(G).',
          'Forest with n vertices and k connected components has exactly n − k edges.'
        ],
        diagram_svg: '',
        example_problem: 'A simple graph has 15 vertices and 4 connected components. What is the maximum number of edges it can have?',
        example_steps: 'Step 1: Maximum edges occur when 3 components are single isolated vertices (size 1 each, 0 edges) and 1 component is a complete graph K_{15-3} = K₁₂.\nStep 2: Edges = C(12, 2) = 12 × 11 / 2 = 66.\nStep 3: Minimum edges (forest) = n − k = 15 − 4 = 11.',
        common_mistakes: 'Distributing vertices equally across components when maximizing edges — putting all spare vertices into ONE giant clique K_{n-k+1} always maximizes edges!',
        gate_relevance: 'Disconnected-graph max/min edges and Eulerian degree tests are regular 1-mark & 2-mark GATE questions.'
      },
      {
        title: 'Lesson 2: Planar Graphs & Euler’s Formula',
        simple_explanation: 'A graph is planar if it can be drawn in a plane with ZERO edge crossings. Kuratowski’s theorem characterizes planarity cleanly via K₅ and K₃,₃.',
        theory: `### Planar Graph Identities (Connected Planar $G$ with $v \\ge 3$ vertices, $e$ edges, $f$ faces)
1. **Euler’s Planar Formula:** $v - e + f = 2$ (if $k$ connected components: $v - e + f = k + 1$).
2. **Edge Upper Bound (Simple Planar):** $e \\le 3v - 6$.
3. **Triangle-Free Simple Planar (e.g. Bipartite!):** Every face has length $\\ge 4 \\implies e \\le 2v - 4$.
4. **Degree Bound:** Every simple planar graph has at least one vertex with $\\deg(v) \\le 5$ (and if triangle-free, $\\deg(v) \\le 3$).
5. **Kuratowski’s Theorem:** $G$ is planar iff it contains NO subgraph homeomorphic (subdivision) of **$K_5$** ($v=5, e=10 > 3(5)-6=9$) or **$K_{3,3}$** ($v=6, e=9 > 2(6)-4=8$).`,
        definitions: [
          'Face (Region): Maximal connected plane region bounded by edges, ALWAYS counting the infinite outer face!',
          'Self-Loop / Parallel Edges: Euler formula v − e + f = 2 still holds, though simple-graph e ≤ 3v − 6 does NOT.'
        ],
        diagram_svg: '',
        example_problem: 'A connected simple planar graph has 10 vertices and 20 edges, where every face is bounded by either 3 edges or 4 edges. If there are f₃ triangles and f₄ quadrilaterals, find f₃ and f₄.',
        example_steps: 'Step 1: Total faces f = e − v + 2 = 20 − 10 + 2 = 12 ⇒ f₃ + f₄ = 12.\nStep 2: Handshaking on faces: each edge borders 2 faces ⇒ 3f₃ + 4f₄ = 2e = 40.\nStep 3: Solve: 3(12 − f₄) + 4f₄ = 40 ⇒ 36 + f₄ = 40 ⇒ f₄ = 4 and f₃ = 8.',
        common_mistakes: 'Applying e ≤ 3v − 6 to multigraphs or forgetting to count the unbounded outer face in f.',
        gate_relevance: 'Planarity tests and face-degree counting NAT questions appear repeatedly in GATE.'
      },
      {
        title: 'Lesson 3: Bipartite Graphs, Matchings, Vertex Cover & Independent Set',
        simple_explanation: 'Bipartite graphs split vertices into two sets with no intra-set edges. Matching pairs disjoint edges; Vertex Cover hits every edge; Independent Set picks non-adjacent vertices.',
        theory: `### Key Equating & Bipartite Theorems
1. **Odd-Cycle Bipartite Characterization:** A graph is **bipartite iff it has NO odd-length cycle** (equivalently $\\chi(G) \\le 2$).
2. **Gallai’s Identity (ANY Graph without isolated vertices):**
   $$\\text{Max Independent Set } \\alpha(G) + \\text{Min Vertex Cover } \\beta(G) = |V|$$
   $$\\text{Max Matching } \\alpha'(G) + \\text{Min Edge Cover } \\beta'(G) = |V| \\text{ (if no isolated vertices)}$$
3. **König’s Theorem (ONLY in Bipartite Graphs!):** Size of **Maximum Matching = Size of Minimum Vertex Cover** ($\\nu(G) = \\tau(G)$). (False in general non-bipartite graphs, e.g., $K_3$ has max matching 1, min vertex cover 2!)
4. **Hall’s Marriage Theorem ($G = (L \\cup R, E)$):** A matching covering every vertex of $L$ exists iff for every subset $S \\subseteq L$, $|N(S)| \\ge |S|$.`,
        definitions: [
          'Matching M: Set of edges with NO shared endpoints (Perfect matching covers all |V| vertices ⇒ |M| = |V|/2).',
          'Complement Property: S is a Vertex Cover of G iff (V − S) is an Independent Set of G!'
        ],
        diagram_svg: '',
        example_problem: 'In a cycle graph C₇ (7 vertices), find (a) maximum matching size α′, (b) minimum vertex cover β, and (c) maximum independent set α.',
        example_steps: 'Step 1: Max matching on cycle Cₙ = ⌊n/2⌋ ⇒ α′(C₇) = ⌊7/2⌋ = 3 edges.\nStep 2: Can we cover 7 edges with 3 vertices? Each vertex covers at most 2 edges in C₇ ⇒ 3 vertices cover ≤ 6 < 7 edges! Adding 1 more covers all 7 ⇒ β(C₇) = ⌈7/2⌉ = 4. (Notice König fails because C₇ is an odd cycle, non-bipartite!)\nStep 3: By Gallai’s identity: α(C₇) = |V| − β(C₇) = 7 − 4 = 3.',
        common_mistakes: 'Applying König’s theorem (Max Matching = Min Vertex Cover) to a non-bipartite graph like K₃ or C₅.',
        gate_relevance: 'Exact GATE syllabus addition ("matching" & "vertex cover") — Gallai’s identity α + β = |V| solves half the problems instantly!'
      },
      {
        title: 'Lesson 4: Graph Colouring & Chromatic Number / Polynomial',
        simple_explanation: 'Proper vertex colouring assigns colours so no adjacent vertices share a colour. Chromatic number χ(G) is the minimum colours needed.',
        theory: `### Must-Know Chromatic Numbers $\\chi(G)$
• Null graph $E_n$: $\\chi = 1$.
• Non-empty Bipartite graph / Tree ($n \\ge 2$) / Even cycle $C_{2k}$: $\\chi = 2$.
• Odd cycle $C_{2k+1}$ ($k \\ge 1$): $\\chi = 3$.
• Complete graph $K_n$: $\\chi(K_n) = n$.
• Planar graph (4-Colour Theorem): $\\chi(G) \\le 4$ for EVERY planar graph!
• **General Upper Bounds:** $\\chi(G) \\le \\Delta(G) + 1$ (and by **Brooks’ Theorem**, $\\chi(G) \\le \\Delta(G)$ unless $G$ is a complete graph or an odd cycle!).
• **Lower Bound:** $\\chi(G) \\ge \\omega(G)$ (size of largest clique) and $\\chi(G) \\ge |V| / \\alpha(G)$.

### Chromatic Polynomial $P_G(k)$ (Ways to properly $k$-colour $G$)
• **Tree on $n$ vertices:** $P_T(k) = k(k - 1)^{n-1}$
• **Complete graph $K_n$:** $k(k-1)(k-2)\\cdots(k-n+1)$
• **Cycle $C_n$:** $(k - 1)^n + (-1)^n(k - 1)$`,
        definitions: [
          'Chromatic Number χ(G): Minimum number of colours for a proper vertex colouring.',
          'Clique Number ω(G): Number of vertices in the largest complete subgraph.'
        ],
        diagram_svg: '',
        example_problem: 'A graph G has 6 vertices, maximum degree Δ = 3, contains no K₄, and is NOT bipartite. What is χ(G)?',
        example_steps: 'Step 1: Not bipartite ⇒ χ(G) ≥ 3.\nStep 2: By Brooks’ Theorem: since Δ = 3 and G contains no K₄ (not K_{Δ+1}) and is not an odd cycle (only Δ=2 odd cycles exceed Δ), χ(G) ≤ Δ(G) = 3!\nStep 3: 3 ≤ χ(G) ≤ 3 ⇒ χ(G) = 3.',
        common_mistakes: 'Assuming χ(G) = ω(G) (there exist triangle-free graphs with arbitrarily high chromatic number, e.g., Grötzsch graph has ω=2, χ=4).',
        gate_relevance: 'Brooks’ theorem, 4-colour planar bound, and tree/cycle chromatic numbers appear often in Discrete Math.'
      }
    ]
  },

  'Matrices and Determinants': {
    intro_meaning: 'Studies matrix algebra, determinants, inverses, rank, nullity, homogeneous & non-homogeneous linear systems Ax = b, and LU factorization.',
    intro_importance: 'Linear Algebra is the highest-weight sub-area within Engineering Mathematics (~3–5 marks every year in GATE CS).',
    intro_prereqs: 'Basic 2×2 and 3×3 arithmetic and Gaussian row elimination.',
    intro_basics: 'Think of a matrix $A_{m\\times n}$ as a linear map taking vectors in $\\mathbb{R}^n$ to $\\mathbb{R}^m$; **Rank** measures how many dimensions survive without squashing to zero.',
    lessons: [
      {
        title: 'Lesson 1: Matrix Types, Determinants & Cofactor Inverse',
        simple_explanation: 'A square matrix determinant measures volume scaling (0 iff singular/non-invertible). Special symmetric, orthogonal, and idempotent matrices carry instant algebraic shortcuts.',
        theory: `### Key Special Matrices & Determinant Properties ($n \\times n$)
• **Multiplicative:** $\\det(AB) = \\det(A)\\det(B)$; $\\; \\det(A^T) = \\det(A)$; $\\; \\det(A^{-1}) = 1/\\det(A)$.
• **Scalar Scaling (CRITICAL!):** $\\det(kA) = k^n \\det(A)$ (NOT $k \\det(A)$!).
• **Adjoint Relation:** $A \\cdot \\text{adj}(A) = \\det(A) I_n$; $\\; \\det(\\text{adj}(A)) = (\\det A)^{n-1}$; $\\; \\det(\\text{adj}(\\text{adj}(A))) = (\\det A)^{(n-1)^2}$.
• **Special Square Matrices:**
  - **Symmetric / Skew-Symmetric:** $A^T = A$ / $A^T = -A$ (odd-order skew-symmetric ALWAYS has $\\det(A) = 0$!).
  - **Orthogonal:** $A^T A = I \\implies A^{-1} = A^T$ and $\\det(A) = \\pm 1$.
  - **Idempotent / Involutory / Nilpotent:** $A^2 = A$ / $A^2 = I$ / $A^k = 0$ (nilpotent has $\\det = 0$, trace $= 0$).`,
        definitions: [
          'Singular Matrix: det(A) = 0 (non-invertible, rank < n).',
          'Trace tr(A): Sum of main diagonal entries; satisfies tr(A + B) = tr(A) + tr(B) and tr(AB) = tr(BA).'
        ],
        diagram_svg: '',
        example_problem: 'If A is a 3×3 matrix with det(A) = 4, find det(2A⁻¹) and det(adj(A)).',
        example_steps: 'Step 1: det(2A⁻¹) = 2³ · det(A⁻¹) = 8 × (1/4) = 2.\nStep 2: det(adj(A)) = (det A)^(3−1) = 4² = 16.',
        common_mistakes: 'Writing det(2A) = 2 det(A) instead of 2ⁿ det(A) for an n×n matrix.',
        gate_relevance: 'Scaling determinants and skew-symmetric zero-determinant tricks appear frequently as 1-mark NATs.'
      },
      {
        title: 'Lesson 2: Rank, Nullity & Outer-Product Rank-1 Trick',
        simple_explanation: 'Rank(A) is the number of non-zero rows in row-echelon form (= linearly independent rows = linearly independent columns).',
        theory: `### Fundamental Rank Theorems ($A_{m\\times n}$)
1. **Bounds:** $\\text{rank}(A) \\le \\min(m, n)$; $\\; \\text{rank}(AB) \\le \\min(\\text{rank}(A), \\text{rank}(B))$; $\\; \\text{rank}(A+B) \\le \\text{rank}(A) + \\text{rank}(B)$.
2. **Transpose Product:** $\\text{rank}(A^T A) = \\text{rank}(A A^T) = \\text{rank}(A)$ (for any real matrix!).
3. **Rank-Nullity Theorem:** For $A_{m\\times n}$ ($n$ columns):
   $$\\text{rank}(A) + \\text{nullity}(A) = n$$
   where $\\text{nullity}(A) = \\dim(\\ker A) =$ number of free parameters in $Ax = 0$.
4. **Sylvester’s Inequality:** $\\text{rank}(AB) \\ge \\text{rank}(A) + \\text{rank}(B) - n$ (for $A_{m\\times n}, B_{n\\times p}$).
5. **Rank-1 Outer Product ($u v^T$):** Any matrix formed by $u_{m\\times 1} v_{1\\times n}^T$ (with $u, v \\neq 0$) has **Rank = 1**, Trace = $v^T u$, and ONLY 1 non-zero eigenvalue = $v^T u$!`,
        definitions: [
          'Linear Independence: c₁v₁ + ... + cₖvₖ = 0 only when all cᵢ = 0.',
          'Basis & Dimension: Minimal spanning set (= maximal linearly independent set) of a vector space.'
        ],
        diagram_svg: '',
        example_problem: 'A is a 4×6 matrix of rank 3. Find nullity(A) and the dimension of the solution space of Ax = 0.',
        example_steps: 'Step 1: Here m = 4 rows, n = 6 columns, rank = 3.\nStep 2: By Rank-Nullity: nullity(A) = n − rank(A) = 6 − 3 = 3.\nStep 3: Nullity IS the dimension of the nullspace (solution space of Ax = 0) ⇒ 3.',
        common_mistakes: 'Using m − rank(A) instead of n − rank(A)! Nullity ALWAYS subtracts rank from the number of COLUMNS n.',
        gate_relevance: 'Outer-product rank-1 matrices and Rank-Nullity are perennial 1-mark & 2-mark GATE questions.'
      },
      {
        title: 'Lesson 3: Systems of Linear Equations $Ax = b$ (Rouché–Capelli)',
        simple_explanation: 'Compare rank(A) with rank([A|b]) after Gaussian elimination to know instantly whether a linear system has no solution, a unique solution, or infinitely many solutions.',
        theory: `### Consistency Classification ($m$ equations, $n$ unknowns)
Let $r = \\text{rank}(A)$ and $r_a = \\text{rank}([A \\mid b])$:
1. **$r < r_a$:** **Inconsistent (No solution)** — echelon form produces $[0\\; 0\\; \\dots \\; 0 \\mid \\text{non-zero}]$.
2. **$r = r_a = n$:** **Unique solution** (for square $A$: $\\det(A) \\neq 0$).
3. **$r = r_a < n$:** **Infinitely many solutions** with **$(n - r)$ free variables**!

### Homogeneous System $Ax = 0$ ($b = 0$)
• ALWAYS consistent ($x = 0$ trivial solution always works).
• Non-trivial ($x \\neq 0$) solution exists **iff $\\text{rank}(A) < n$** (for square $A_{n\\times n}$: **iff $\\det(A) = 0$**).`,
        definitions: [
          'Consistent System: Has at least one solution.',
          'Pivot Variable vs Free Variable: Columns with pivots solve uniquely once non-pivot (free) variables are parameterized.'
        ],
        diagram_svg: '',
        example_problem: 'For what value(s) of k does x + y + z = 2, 2x + 3y + 2z = 5, 2x + 3y + (k² − 1)z = k + 1 have infinitely many solutions?',
        example_steps: 'Step 1: Subtract Row 2 from Row 3 in [A|b]: [0, 0, (k²−3) | k−4].\nStep 2: For infinitely many solutions, rank(A) = rank([A|b]) < 3.\nStep 3: Note Rows 1 & 2 give rank ≥ 2, so Row 3 MUST become ALL zeros: k² − 3 = 0 AND k − 4 = 0 ⇒ impossible simultaneously! So NO value of k gives ∞ solutions; at k = √3 or −√3 it is inconsistent (no solution), and for k² ≠ 3 it has a unique solution.',
        common_mistakes: 'Setting det(A) = 0 and immediately declaring "infinite solutions" without checking whether the augmented column ALSO becomes consistent (it could be No Solution!).',
        gate_relevance: 'Finding parameter k for unique / infinite / no solutions is tested nearly every GATE year.'
      },
      {
        title: 'Lesson 4: LU Decomposition & Gaussian Elimination Complexity',
        simple_explanation: 'LU decomposition factors a square matrix into a Lower triangular matrix L and an Upper triangular matrix U so solving Ax = b for multiple b vectors takes only O(n²) per vector.',
        theory: `### LU Factorization ($A = L U$)
• **Doolittle’s Method:** $L$ has **$1$s on the main diagonal**, $U$ is upper triangular ($O(\\tfrac{2}{3}n^3)$ factorization).
• **Crout’s Method:** $U$ has $1$s on the main diagonal.
• **Forward & Backward Substitution:** Solve $Ly = b$ ($O(n^2)$ forward), then $Ux = y$ ($O(n^2)$ backward).
• **Existence Condition:** $A$ admits an $LU$ factorization (without row pivoting) iff **ALL leading principal minors** of $A$ are non-zero ($\\Delta_1 \\neq 0, \\Delta_2 \\neq 0, \\dots, \\Delta_{n-1} \\neq 0$). With row permutation ($PA = LU$), EVERY invertible matrix factors cleanly!
• **Determinant via LU:** $\\det(A) = \\det(L)\\det(U) = 1 \\cdot \\prod_{i=1}^n U_{ii}$ (or $\\pm \\prod U_{ii}$ with $P$).`,
        definitions: [
          'Leading Principal Minor Δₖ: Determinant of top-left k×k submatrix of A.',
          'Pivoting: Swapping rows to ensure non-zero diagonal pivots and numerical stability.'
        ],
        diagram_svg: '',
        example_problem: 'Does A = [[0, 1], [1, 1]] have an LU decomposition WITHOUT pivoting?',
        example_steps: 'Step 1: Check first leading principal minor Δ₁ = a₁₁ = 0.\nStep 2: Try L=[[1,0],[l₂₁,1]], U=[[u₁₁,u₁₂],[0,u₂₂]]: LU = [[u₁₁, u₁₂], [l₂₁u₁₁, l₂₁u₁₂ + u₂₂]].\nStep 3: Matching top-left forces u₁₁ = 0, then l₂₁u₁₁ = 0 ≠ 1 (contradiction!).\nStep 4: Thus NO LU factorization exists without pivoting; swapping rows gives PA = [[1,1],[0,1]], which has L=I, U=[[1,1],[0,1]].',
        common_mistakes: 'Assuming every invertible matrix admits A = LU without a permutation matrix P (zero on top-left breaks it!).',
        gate_relevance: 'Explicitly listed in official GATE CS Linear Algebra syllabus ("LU decomposition").'
      }
    ]
  },

  'Eigenvalues and Eigenvectors': {
    intro_meaning: 'Eigenvalues λ and eigenvectors v satisfy Av = λv — directions preserved (only scaled) by a linear transformation. Covers characteristic equations, multiplicities, diagonalization, and Cayley-Hamilton.',
    intro_importance: 'Eigenvalues/eigenvectors appear in almost every GATE CS exam — especially Trace/Det shortcuts, Aᵏ powers, Cayley-Hamilton reductions, and real symmetric matrix properties.',
    intro_prereqs: 'Determinants, matrix multiplication, and Rank-Nullity.',
    intro_basics: 'While a matrix rotates and stretches most vectors, eigenvectors only get stretched or flipped ($Av = \\lambda v$). Their sum equals the Trace, and their product equals the Determinant!',
    lessons: [
      {
        title: 'Lesson 1: Characteristic Equation, Trace & Determinant Shortcuts',
        simple_explanation: 'λ is an eigenvalue of A iff det(A − λI) = 0; every non-zero vector x solving (A − λI)x = 0 is a corresponding eigenvector.',
        theory: `### Golden Eigenvalue Rules (Memorize These!)
Let $A$ be $n \\times n$ with eigenvalues $\\lambda_1, \\lambda_2, \\dots, \\lambda_n$ (counted with multiplicity):
1. **Sum Rule:** $\\sum \\lambda_i = \\text{tr}(A)$ (sum of diagonal entries).
2. **Product Rule:** $\\prod \\lambda_i = \\det(A)$ ($\\implies 0$ is an eigenvalue iff $A$ is singular!).
3. **2×2 Characteristic Polynomial Shortcut:** $\\lambda^2 - \\text{tr}(A)\\lambda + \\det(A) = 0$.
4. **3×3 Characteristic Polynomial:** $\\lambda^3 - \\text{tr}(A)\\lambda^2 + (C_{11}+C_{22}+C_{33})\\lambda - \\det(A) = 0$.
5. **Transformations on $A$ (same eigenvector $v$!):**
   • Eigenvalues of $kA \\implies k\\lambda_i$; $\\quad A + kI \\implies \\lambda_i + k$;
   • $A^m \\implies \\lambda_i^m$; $\\quad A^{-1} \\implies 1/\\lambda_i$; $\\quad p(A) \\implies p(\\lambda_i)$;
   • $\\text{adj}(A) \\implies \\det(A)/\\lambda_i$; $\\quad A^T$ has the **exact same eigenvalues** as $A$ (same $\\det(A^T-\\lambda I)$).`,
        definitions: [
          'Eigenvalue Spectrum: Multiset of all n roots of det(A − λI) = 0.',
          'Eigenspace of λ: Nullspace ker(A − λI) union {0}; dimension = Geometric Multiplicity.'
        ],
        diagram_svg: '',
        example_problem: 'A 3×3 matrix M has eigenvalues 2, −1, and 3. Find trace(M³) and det(M² + I).',
        example_steps: 'Step 1: Eigenvalues of M³ are 2³=8, (−1)³=−1, 3³=27.\nTrace(M³) = 8 + (−1) + 27 = 34.\nStep 2: Eigenvalues of M² + I are 2²+1=5, (−1)²+1=2, 3²+1=10.\ndet(M² + I) = 5 × 2 × 10 = 100.',
        common_mistakes: 'Finding eigenvalues of A² − 2A by applying det(A)² − 2 det(A) instead of transforming each eigenvalue λᵢ² − 2λᵢ first and multiplying!',
        gate_relevance: '80% of GATE eigenvalue questions collapse in 20 seconds using Trace + Determinant + λᵢ → p(λᵢ) shortcuts.'
      },
      {
        title: 'Lesson 2: Special Matrices & Eigenvector Theorems',
        simple_explanation: 'Symmetry, triangular structure, equal row sums, and rank-1 structure immediately reveal eigenvalues without solving a cubic polynomial!',
        theory: `### Instant Recognition Shortcuts for GATE
• **Triangular / Diagonal Matrix:** Eigenvalues ARE the diagonal entries!
• **All Rows Sum to $c$:** $c$ is ALWAYS an eigenvalue (with eigenvector $[1, 1, \\dots, 1]^T$). Similarly if all columns sum to $c$.
• **Real Symmetric Matrix ($A = A^T$):**
  1. ALL eigenvalues are **real**.
  2. Eigenvectors for distinct eigenvalues are **orthogonal** ($v_1^T v_2 = 0$).
  3. Always **orthogonally diagonalizable**!
• **Skew-Symmetric ($A^T = -A$):** Eigenvalues are purely imaginary or $0$.
• **Orthogonal ($A^T A = I$):** $|\\lambda| = 1$ (e.g. $\\pm 1$ or unit complex $e^{\\pm i\\theta}$).
• **Idempotent ($A^2 = A$):** $\\lambda \\in \\{0, 1\\}$ AND **trace = rank**!
• **Nilpotent ($A^k = 0$):** ALL eigenvalues $= 0$.
• **Rank-1 Matrix ($u v^T$):** Eigenvalues are $(v^T u)$ once, and $0$ repeated $(n-1)$ times!`,
        definitions: [
          'Orthogonal Vectors: Two vectors u, v satisfying u·v = uᵀv = 0.'
        ],
        diagram_svg: '',
        example_problem: 'Find all 4 eigenvalues of the 4×4 matrix J where EVERY entry equals 3.',
        example_steps: 'Step 1: J = 3 · [1,1,1,1]ᵀ [1,1,1,1] ⇒ Rank = 1!\nStep 2: Since rank is 1, nullity is 4 − 1 = 3 ⇒ λ = 0 appears 3 times.\nStep 3: Trace(J) = 3+3+3+3 = 12 ⇒ remaining eigenvalue = 12.\nEigenvalues = {12, 0, 0, 0}.',
        common_mistakes: 'Expanding a 4×4 determinant det(J − λI) algebraically instead of using Rank = 1 + Trace = 12!',
        gate_relevance: 'Constant-row-sum and all-ones/rank-1 matrices are massive GATE favorites.'
      },
      {
        title: 'Lesson 3: Algebraic vs Geometric Multiplicity & Diagonalization',
        simple_explanation: 'A matrix is diagonalizable iff it has n linearly independent eigenvectors — which happens iff every eigenvalue’s Geometric Multiplicity matches its Algebraic Multiplicity.',
        theory: `### Multiplicities & Diagonalization Test ($A_{n\\times n}$)
• **Algebraic Multiplicity $AM(\\lambda)$:** Power $(t - \\lambda)^k$ dividing the characteristic polynomial $\\det(A - tI)$.
• **Geometric Multiplicity $GM(\\lambda)$:** Dimension of eigenspace $\\ker(A - \\lambda I) = n - \\text{rank}(A - \\lambda I)$.
• **Fundamental Inequality:** $1 \\le GM(\\lambda) \\le AM(\\lambda)$ ALWAYS!
• **Diagonalizability ($A = P D P^{-1}$):**
  - If all $n$ eigenvalues are **distinct**, $A$ is **ALWAYS diagonalizable** ($GM = AM = 1$ for every $\\lambda$).
  - Otherwise, $A$ is diagonalizable **iff $GM(\\lambda) = AM(\\lambda)$ for every repeated eigenvalue $\\lambda$**!
• **Eigenvalues of $AB$ vs $BA$:** $AB$ and $BA$ ALWAYS share the exact same non-zero eigenvalues (for square $A, B$, same full characteristic polynomial!).`,
        definitions: [
          'Similar Matrices: B = P⁻¹AP; similar matrices have identical rank, determinant, trace, and eigenvalues.'
        ],
        diagram_svg: '',
        example_problem: 'Is A = [[2, 1], [0, 2]] diagonalizable over ℝ?',
        example_steps: 'Step 1: Upper triangular ⇒ eigenvalues are λ = 2, 2 (AM(2) = 2).\nStep 2: Compute A − 2I = [[0, 1], [0, 0]] ⇒ rank = 1.\nStep 3: GM(2) = n − rank(A − 2I) = 2 − 1 = 1 ≠ AM(2) = 2 ⇒ NOT diagonalizable!',
        common_mistakes: 'Saying a matrix is non-diagonalizable merely because it has a repeated eigenvalue — Identity matrix $I$ has repeated eigenvalue 1 ($AM=n, GM=n$) and IS diagonal!',
        gate_relevance: 'AM vs GM checks and $AB$ vs $BA$ same-eigenvalue facts appear in 2-mark questions.'
      },
      {
        title: 'Lesson 4: Cayley-Hamilton Theorem & Matrix Polynomials',
        simple_explanation: 'Cayley-Hamilton guarantees every square matrix satisfies its own characteristic equation $p(A) = 0$, letting you reduce high powers like $A^5$ or $A^{-1}$ into linear combinations of $I, A, A^2$.',
        theory: `### Applying Cayley-Hamilton ($p(\\lambda) = \\det(A - \\lambda I) = 0 \\implies p(A) = 0$)
1. **Inverting a Matrix ($2\\times 2$):** Characteristic eq $\\lambda^2 - T\\lambda + D = 0 \\implies A^2 - T\\,A + D\\,I = 0 \\implies A^{-1} = \\frac{1}{D}(T\\,I - A)$ (when $D = \\det A \\neq 0$).
2. **Reducing Higher Powers $A^k$:** Divide polynomial $x^k$ by characteristic polynomial $p(x)$: $x^k = q(x)p(x) + r(x)$, so $A^k = r(A)$ since $p(A) = 0$!
3. **Minimal Polynomial $m(\\lambda)$:** Lowest-degree monic polynomial annihilating $A$; divides characteristic polynomial and shares the exact same distinct roots; $A$ is diagonalizable iff $m(\\lambda)$ splits into distinct linear factors.`,
        definitions: [
          'Annihilating Polynomial: Any polynomial q(x) with q(A) = 0 matrix.'
        ],
        diagram_svg: '',
        example_problem: 'Using Cayley-Hamilton, express A⁻¹ and A³ in terms of A and I for A = [[3, 2], [1, 4]].',
        example_steps: 'Step 1: tr(A) = 7, det(A) = 12 − 2 = 10.\nCharacteristic eq: λ² − 7λ + 10 = 0 ⇒ A² − 7A + 10I = 0.\nStep 2 (Inverse): 10I = 7A − A² ⇒ divide by 10A: A⁻¹ = (1/10)(7I − A) = (1/10)[[4, −2], [−1, 3]].\nStep 3 (A³): A² = 7A − 10I ⇒ A³ = 7A² − 10A = 7(7A − 10I) − 10A = 39A − 70I.',
        common_mistakes: 'Writing constant term 10 as scalar 10 instead of 10·I matrix when applying Cayley-Hamilton.',
        gate_relevance: 'High-power matrix reductions ($A^4 - 5A^3 + ...$) are standard GATE Linear Algebra 2-mark NATs.'
      }
    ]
  },

  'Limits, Continuity and Differentiability': {
    intro_meaning: 'Covers limits of sequences & functions, L’Hôpital’s rule, continuity, differentiability, Rolle’s/Lagrange/Cauchy Mean Value Theorems, Taylor expansions, and local/global maxima & minima.',
    intro_importance: 'Single-variable Calculus contributes 2–3 reliable marks every GATE CS exam — mostly limits, non-differentiability points (like |x|), and closed-interval global extrema.',
    intro_prereqs: 'Basic algebra, trigonometric values, $e^x, \\ln x$ derivatives.',
    intro_basics: 'Continuity means "no jump or hole in the graph"; Differentiability means "smooth with no sharp corner" (Left-hand derivative = Right-hand derivative).',
    lessons: [
      {
        title: 'Lesson 1: Limits, Indeterminate Forms & Taylor Expansions',
        simple_explanation: 'When direct substitution gives an indeterminate form like 0/0 or ∞/∞, simplify algebraically, apply standard limits, or use L’Hôpital / Taylor series.',
        theory: `### Seven Indeterminate Forms vs Determined Forms
• **Indeterminate:** $\\frac{0}{0},\\; \\frac{\\infty}{\\infty},\\; 0\\cdot\\infty,\\; \\infty - \\infty,\\; 1^\\infty,\\; 0^0,\\; \\infty^0$.
• **NOT Indeterminate:** $0^\\infty = 0$, $\\infty + \\infty = \\infty$, $\\infty^\\infty = \\infty$, $(0^+)^0$ vs finite.

### Essential Standard Limits & Expansions ($x \\to 0$)
• $\\lim_{x\\to 0}\\frac{\\sin x}{x} = 1$, $\\; \\lim_{x\\to 0}\\frac{\\tan x}{x} = 1$, $\\; \\lim_{x\\to 0}\\frac{e^x - 1}{x} = 1$, $\\; \\lim_{x\\to 0}\\frac{\\ln(1+x)}{x} = 1$.
• **$1^\\infty$ Shortcut:** If $f(x)\\to 1$ and $g(x)\\to \\infty$, then $\\lim f(x)^{g(x)} = \\exp\\!\\left(\\lim g(x)(f(x) - 1)\\right)$.
• **Quick Maclaurin Series ($x \\to 0$):**
  $\\sin x = x - \\frac{x^3}{6} + \\dots$, $\\; \\cos x = 1 - \\frac{x^2}{2} + \\frac{x^4}{24} - \\dots$, $\\; e^x = 1 + x + \\frac{x^2}{2} + \\dots$, $\\; \\ln(1+x) = x - \\frac{x^2}{2} + \\dots$`,
        definitions: [
          'L’Hôpital’s Rule: Only valid for 0/0 or ∞/∞ when g′(x) ≠ 0 near limit; keep differentiating top & bottom separately until resolved.'
        ],
        diagram_svg: '',
        example_problem: 'Evaluate lim_{n→∞} ((n + 3) / (n − 1))^(2n).',
        example_steps: 'Step 1: As n→∞, base → 1 and exponent → ∞ ⇒ 1^∞ form.\nStep 2: Apply shortcut: exp(lim_{n→∞} 2n · ((n+3)/(n−1) − 1)).\nStep 3: (n+3)/(n−1) − 1 = 4/(n−1) ⇒ 2n · 4/(n−1) = 8n/(n−1) → 8.\nStep 4: Limit = e⁸.',
        common_mistakes: '1. Differentiating f(x)/g(x) with the QUOTIENT rule during L’Hôpital’s rule instead of f′(x)/g′(x)!\n2. Applying L’Hôpital when the limit is NOT 0/0 or ∞/∞.',
        gate_relevance: '1^∞ limits and Maclaurin series limits are regular 1-mark & 2-mark GATE questions.'
      },
      {
        title: 'Lesson 2: Continuity & Differentiability (Corners & Piecewise)',
        simple_explanation: 'Continuous means LHL = RHL = f(a). Differentiable means LHD = RHD (and Differentiable ALWAYS implies Continuous, though Continuous does NOT imply Differentiable!).',
        theory: `### Key Rules & Counterexamples
• **Hierarchy:** Differentiable $\\implies$ Continuous (contrapositive: Discontinuous $\\implies$ Non-differentiable!).
• **Sharp-Corner Rule:** $|g(x)|$ is ALWAYS continuous where $g$ is continuous, and **potentially non-differentiable ONLY at roots where $g(a) = 0$**:
  - If $g(a) = 0$ and $g'(a) \\neq 0$ (simple root) $\\implies |g(x)|$ is **NOT differentiable** at $a$!
  - If $g(a) = 0$ and $g'(a) = 0$ (repeated root, like $x^2$ or $(x-1)|x-1|$) $\\implies$ **Differentiable** at $a$!
• **Sum/Product Caveat:** If $f$ is non-differentiable at $a$, $f(x)g(x)$ CAN still be differentiable at $a$ if $g(a) = 0$ cancels the corner (e.g., $x|x|$ is differentiable at $0$!).`,
        definitions: [
          'LHL = lim_{h→0⁺} f(a − h); RHL = lim_{h→0⁺} f(a + h).',
          'Derivative at a: f′(a) = lim_{h→0} (f(a+h) − f(a))/h.'
        ],
        diagram_svg: '',
        example_problem: 'At how many points is f(x) = |x| + |x − 2| + (x − 2)|x − 2| continuous vs NOT differentiable on ℝ?',
        example_steps: 'Step 1: Every piece is continuous ⇒ continuous everywhere (0 discontinuities).\nStep 2: Suspect points where arguments of |·| vanish: x = 0 and x = 2.\nStep 3: At x = 0: |x| has sharp corner (LHD=−1, RHD=+1) while other terms are smooth ⇒ NOT differentiable at x = 0.\nStep 4: At x = 2: |x−2| has jump in slope from −1 to +1 (+2 jump), whereas (x−2)|x−2| = ±(x−2)² has derivative 0 from both sides! Total jump remains ≠ 0 ⇒ NOT differentiable at x = 2 either.\nAnswer: Continuous everywhere; not differentiable at 2 points (x = 0, 2).',
        common_mistakes: 'Saying |g(x)| is automatically non-differentiable at every zero of g without checking if zero has multiplicity ≥ 2.',
        gate_relevance: 'GATE regularly tests exact count of non-differentiable points on |polynomial| functions.'
      },
      {
        title: 'Lesson 3: Rolle’s Theorem & Mean Value Theorems (LMVT / CMVT)',
        simple_explanation: 'MVT says any smooth trip’s average speed equals its instantaneous speed at least once inside the trip; Rolle’s theorem is the flat-endpoints special case f(a) = f(b).',
        theory: `### Conditions & Guarantees on $[a, b]$
All three require: **(1) Continuous on closed $[a, b]$** AND **(2) Differentiable on open $(a, b)$**:
1. **Rolle’s Theorem:** If additionally $f(a) = f(b)$, then $\\exists c \\in (a, b)$ with $f'(c) = 0$.
   • *Root Counting Corollary:* Between any two roots of $f$, there lies at least one root of $f'$.
2. **Lagrange’s MVT (LMVT):** $\\exists c \\in (a, b)$ such that
   $$f'(c) = \\frac{f(b) - f(a)}{b - a}$$
3. **Cauchy’s MVT (CMVT):** For two functions with $g'(x) \\neq 0$ on $(a, b)$, $\\exists c \\in (a,b)$ such that
   $$\\frac{f'(c)}{g'(c)} = \\frac{f(b) - f(a)}{g(b) - g(a)}$$`,
        definitions: [
          'Intermediate Value Theorem (IVT): Continuous f on [a,b] takes every value between f(a) and f(b).'
        ],
        diagram_svg: '',
        example_problem: 'Apply LMVT to f(x) = x² on [1, 3] and find c.',
        example_steps: 'Step 1: f is polynomial ⇒ continuous on [1,3] & differentiable on (1,3).\nStep 2: (f(3) − f(1))/(3 − 1) = (9 − 1)/2 = 4.\nStep 3: f′(c) = 2c = 4 ⇒ c = 2 ∈ (1, 3).',
        common_mistakes: 'Applying Rolle’s Theorem to f(x) = |x| on [−1, 1] because f(−1) = f(1) = 1 — FAILS differentiability at x = 0 ∈ (−1, 1)!',
        gate_relevance: 'Finding c in LMVT and verifying theorem hypotheses (like corners blocking Rolle/MVT) are classic 1-mark questions.'
      },
      {
        title: 'Lesson 4: Maxima, Minima & Closed-Interval Optimization',
        simple_explanation: 'Find critical points where f′(x) = 0 or f′(x) DNE, classify local peaks/valleys via the Second Derivative Test, and ALWAYS check endpoints on a closed interval!',
        theory: `### Finding Extrema Step-by-Step
1. **Critical Points:** All $x$ in domain where **$f'(x) = 0$ OR $f'(x)$ does not exist**.
2. **Second Derivative Test ($f'(c) = 0$):**
   • $f''(c) > 0 \\implies$ **Local Minimum** (concave up ⌣).
   • $f''(c) < 0 \\implies$ **Local Maximum** (concave down ⌢).
   • $f''(c) = 0 \\implies$ **Inconclusive!** Check sign change of $f'(x)$ around $c$ (or first non-zero higher derivative: odd order = inflection point like $x^3$, even order = local extremum like $x^4$).
3. **Global Max/Min on Closed Interval $[a, b]$:**
   Evaluate $f(x)$ at: **(i) all interior critical points** AND **(ii) BOTH endpoints $x = a$ and $x = b$**! Largest value is global max; smallest is global min.`,
        definitions: [
          'Inflection Point: Point where concavity changes (f″ changes sign).'
        ],
        diagram_svg: '',
        example_problem: 'Find the global minimum and maximum of f(x) = x³ − 3x + 1 on [0, 2].',
        example_steps: 'Step 1: f′(x) = 3x² − 3 = 0 ⇒ x = ±1. Only x = 1 lies in [0, 2].\nStep 2: Evaluate f at critical point AND endpoints:\nf(0) = 1\nf(1) = 1 − 3 + 1 = −1\nf(2) = 8 − 6 + 1 = 3\nStep 3: Global Min = −1 (at x=1); Global Max = 3 (at x=2).',
        common_mistakes: 'Ignoring endpoints [a, b] or missing critical points where f′(x) fails to exist (like x=0 in x^(2/3)).',
        gate_relevance: 'Closed-interval optimization NATs are straightforward guaranteed marks in Calculus.'
      }
    ]
  },

  'Integration and Definite Integrals': {
    intro_meaning: 'Covers indefinite antiderivatives, substitution/parts/partial fractions, symmetry properties of definite integrals, and differentiation under the integral sign (Newton-Leibniz rule).',
    intro_importance: 'Definite integral properties (symmetry, odd/even, King’s rule, and Leibniz rule) solve 1–2 mark Calculus questions in seconds without lengthy integration.',
    intro_prereqs: 'Basic derivatives and antiderivative table.',
    intro_basics: 'An indefinite integral finds the antiderivative family $F(x) + C$; a definite integral $\\int_a^b f(x)\\,dx$ computes signed area and can be reflected using symmetry.',
    lessons: [
      {
        title: 'Lesson 1: Core Indefinite Techniques & Standard Forms',
        simple_explanation: 'Master the fundamental antiderivatives, substitution (u = g(x)), integration by parts (LIATE priority), and partial fractions.',
        theory: `### Essential Antiderivatives
• $\\int x^n\\,dx = \\frac{x^{n+1}}{n+1}$ ($n\\neq -1$); $\\quad \\int \\frac{1}{x}\\,dx = \\ln|x|$
• $\\int e^{ax}\\,dx = \\frac{e^{ax}}{a}$; $\\quad \\int a^x\\,dx = \\frac{a^x}{\\ln a}$
• $\\int \\frac{dx}{x^2 + a^2} = \\frac{1}{a}\\tan^{-1}\\!\\left(\\frac{x}{a}\\right)$; $\\quad \\int \\frac{dx}{\\sqrt{a^2 - x^2}} = \\sin^{-1}\\!\\left(\\frac{x}{a}\\right)$
• **Integration by Parts:** $\\int u\\,dv = u v - \\int v\\,du$ (choose $u$ using **ILATE**: Inverse trig, Log, Algebraic, Trig, Exponential).
• **Bernoulli/Euler Shortcut:** $\\int e^x [f(x) + f'(x)]\\,dx = e^x f(x) + C$!`,
        definitions: [
          'Fundamental Theorem of Calculus Part I: If F′ = f on [a,b], then ∫_a^b f(x)dx = F(b) − F(a).'
        ],
        diagram_svg: '',
        example_problem: 'Evaluate ∫ e^x (1/x − 1/x²) dx.',
        example_steps: 'Step 1: Let f(x) = 1/x ⇒ f′(x) = −1/x².\nStep 2: Matches ∫ e^x[f(x) + f′(x)]dx = e^x f(x) + C = e^x / x + C.',
        common_mistakes: 'Forgetting |x| in ln|x| when x < 0, or forgetting integration limits update when substituting u = g(x).',
        gate_relevance: 'Forms the basis for definite integral evaluations and probability PDF expectation/CDF integrals.'
      },
      {
        title: 'Lesson 2: Definite Integral Symmetry & King’s Rule',
        simple_explanation: 'Symmetry rules evaluate symmetric integrals [-a, a] and tricky trigonometric fractions instantly without computing an antiderivative.',
        theory: `### High-Speed GATE Definite Integral Properties
1. **Even / Odd on Symmetric $[-a, a]$:**
   • If $f(-x) = -f(x)$ (**Odd**): $\\int_{-a}^a f(x)\\,dx = 0$!
   • If $f(-x) = f(x)$ (**Even**): $\\int_{-a}^a f(x)\\,dx = 2\\int_0^a f(x)\\,dx$.
2. **King’s Reflection Property:**
   $$\\int_a^b f(x)\\,dx = \\int_a^b f(a + b - x)\\,dx \\qquad \\text{and} \\qquad \\int_0^a f(x)\\,dx = \\int_0^a f(a - x)\\,dx$$
3. **Queen’s Property:** $\\int_0^{2a} f(x)\\,dx = 2\\int_0^a f(x)\\,dx$ if $f(2a-x)=f(x)$, and **$0$** if $f(2a-x)=-f(x)$.
4. **Periodic Integrals ($f(x+T)=f(x)$):** $\\int_0^{nT} f(x)\\,dx = n \\int_0^T f(x)\\,dx$.`,
        definitions: [
          'Even Function: Symmetric across y-axis (x², cos x, |x|).',
          'Odd Function: Origin symmetric (x³, sin x, tan x).'
        ],
        diagram_svg: '',
        example_problem: 'Evaluate I = ∫₀^{π/2} (sin^n x) / (sin^n x + cos^n x) dx for any n > 0.',
        example_steps: 'Step 1: Apply King’s rule (x → π/2 − x): sin(π/2 − x) = cos x, cos(π/2 − x) = sin x.\nStep 2: I = ∫₀^{π/2} (cos^n x)/(cos^n x + sin^n x) dx.\nStep 3: Add original and reflected integrals: 2I = ∫₀^{π/2} 1 dx = π/2 ⇒ I = π/4!',
        common_mistakes: 'Applying odd-function 0 rule when the interval is NOT symmetric (e.g., [0, a] instead of [−a, a]), or missing a singularity inside [−a, a] like 1/x.',
        gate_relevance: 'King’s rule and odd-function cancellations appear almost annually in GATE Calculus.'
      },
      {
        title: 'Lesson 3: Newton-Leibniz Rule (Differentiating Integrals)',
        simple_explanation: 'When limits of an integral depend on x, differentiate directly using Newton-Leibniz without evaluating the integral!',
        theory: `### Exact Newton-Leibniz Formula
If $F(x) = \\int_{g(x)}^{h(x)} f(t)\\,dt$, then:
$$\\frac{d}{dx} F(x) = f(h(x)) \\cdot h'(x) - f(g(x)) \\cdot g'(x)$$
(And if integrand itself depends on $x$, add $\\int_{g(x)}^{h(x)} \\frac{\\partial f(x,t)}{\\partial x}\\,dt$.)

### Pairing Newton-Leibniz with L’Hôpital’s Rule
Whenever a GATE limit has $\\lim_{x \\to a} \\frac{\\int_{c}^{h(x)} f(t)\\,dt}{d(x)}$ yielding $\\frac{0}{0}$:
differentiate the numerator using Newton-Leibniz directly!`,
        definitions: [
          'Dummy Integration Variable: t is integrated out; final function depends strictly on x via the limits.'
        ],
        diagram_svg: '',
        example_problem: 'Find lim_{x→0} (1 / x³) ∫₀^x t² cos(t) dt.',
        example_steps: 'Step 1: Direct plug-in gives 0/0 (integral from 0 to 0 is 0).\nStep 2: Apply L’Hôpital + Newton-Leibniz:\nNumerator derivative = x² cos(x) · (1) − 0 = x² cos(x).\nDenominator derivative = 3x².\nStep 3: Ratio = (x² cos x)/(3x²) = cos(x)/3 → 1/3 as x → 0.',
        common_mistakes: 'Forgetting to multiply by the chain-rule factor h′(x) when the upper limit is x² or 2x instead of x!',
        gate_relevance: '0/0 limits over definite integrals with variable upper limits are classic 1–2 mark GATE problems.'
      },
      {
        title: 'Lesson 4: Improper Integrals, Gamma Function & Reduction Facts',
        simple_explanation: 'Improper integrals handle infinite limits or vertical asymptotes via limits; Gaussian & Gamma shortcuts compute probability normalization integrals fast.',
        theory: `### Key Convergence & Probability Integrals
• **$p$-Test on $[1, \\infty)$:** $\\int_1^\\infty \\frac{dx}{x^p}$ converges iff **$p > 1$** (value $= \\frac{1}{p-1}$).
• **$p$-Test on $(0, 1]$:** $\\int_0^1 \\frac{dx}{x^p}$ converges iff **$p < 1$**.
• **Gamma Function $\\Gamma(n)$:** $\\Gamma(n) = \\int_0^\\infty x^{n-1} e^{-x}\\,dx$:
  - $\\Gamma(n+1) = n\\Gamma(n)$, for integer $\\Gamma(n+1) = n!$.
  - $\\Gamma(1/2) = \\sqrt{\\pi}$.
• **Gaussian Integral (Used in Normal Distribution!):** $\\int_{-\\infty}^{\\infty} e^{-x^2}\\,dx = \\sqrt{\\pi}$, and $\\int_{-\\infty}^{\\infty} e^{-a x^2}\\,dx = \\sqrt{\\frac{\\pi}{a}}$.`,
        definitions: [
          'Improper Integral Converges: Limit of finite sub-interval integral exists as a finite real number.'
        ],
        diagram_svg: '',
        example_problem: 'Evaluate ∫₀^∞ x³ e^{−2x} dx using Gamma substitution.',
        example_steps: 'Step 1: Substitute u = 2x ⇒ x = u/2, dx = du/2.\nStep 2: ∫₀^∞ (u/2)³ e^{−u} (du/2) = (1/2⁴) ∫₀^∞ u^{4−1} e^{−u} du.\nStep 3: Equals Γ(4) / 16 = 3! / 16 = 6 / 16 = 3/8.',
        common_mistakes: 'Assuming 1/x converges on [1, ∞) because 1/x → 0 (∫1/x dx = ln x → ∞ diverges!).',
        gate_relevance: 'Essential for continuous Probability Density Functions (Normal/Exponential) and limit-integral checks.'
      }
    ]
  },

  'Probability and Conditional Probability': {
    intro_meaning: 'Covers axioms of probability, addition/multiplication laws, independence vs mutual exclusivity, conditional probability P(A|B), Total Probability Theorem, and Bayes’ Theorem.',
    intro_importance: 'Probability is consistently tested for 2–4 marks across Engineering Mathematics and General Aptitude.',
    intro_prereqs: 'Basic counting (C(n,r)) and set operations (union, intersection, complement).',
    intro_basics: 'Think of $P(A \\mid B)$ as **shrinking the sample space from $S$ down to $B$**: out of all outcomes where $B$ happened, what fraction also have $A$?',
    lessons: [
      {
        title: 'Lesson 1: Axioms, Addition Rules & Complementary Counting',
        simple_explanation: 'Probability lies in [0, 1], total sample space = 1, and "at least one" events are almost always easier via 1 − P(none).',
        theory: `### Core Set Probability Laws
• $0 \\le P(A) \\le 1$, $\\; P(S) = 1$, $\\; P(A^c) = 1 - P(A)$.
• **Addition Law:** $P(A \\cup B) = P(A) + P(B) - P(A \\cap B)$.
• **Exactly One of $A, B$:** $P(A) + P(B) - 2P(A \\cap B)$.
• **3 Events:** $P(A \\cup B \\cup C) = \\sum P(A) - \\sum P(A\\cap B) + P(A\\cap B\\cap C)$.
• **Neither $A$ nor $B$:** $P(A^c \\cap B^c) = 1 - P(A \\cup B)$.`,
        definitions: [
          'Mutually Exclusive (Disjoint): A ∩ B = ∅ ⇒ P(A ∩ B) = 0.',
          'Exhaustive Events: A₁ ∪ A₂ ∪ ... ∪ Aₙ = S.'
        ],
        diagram_svg: '',
        example_problem: 'A fair die is rolled 3 times. Find the probability of getting at least one 6.',
        example_steps: 'Step 1: Complement event = NO 6 in any of the 3 rolls.\nStep 2: P(no 6 in one roll) = 5/6.\nStep 3: P(at least one 6) = 1 − (5/6)³ = 1 − 125/216 = 91/216.',
        common_mistakes: 'Adding P(6) + P(6) + P(6) = 3/6 = 1/2 (double counts outcomes with two or three 6s!).',
        gate_relevance: 'Forms the fast base step for multi-roll dice/coin/network-packet retry problems.'
      },
      {
        title: 'Lesson 2: Independence vs Mutually Exclusive (Top GATE Trap!)',
        simple_explanation: 'Independence means learning B occurred does NOT change the probability of A. Mutually exclusive means B occurring FORCES A NOT to occur.',
        theory: `### Crucial Comparison: Independence vs Disjointness
| Property | Mutually Exclusive | Independent |
|---|---|---|
| **Equation** | $A \\cap B = \\emptyset \\implies P(A \\cap B) = 0$ | $P(A \\cap B) = P(A)\\,P(B)$ |
| **Union Rule** | $P(A \\cup B) = P(A) + P(B)$ | $P(A \\cup B) = 1 - P(A^c)P(B^c)$ |
| **If $P(A)>0, P(B)>0$** | **NEVER independent!** | **NEVER mutually exclusive!** |

### Pairwise vs Mutual Independence (For 3 Events $A, B, C$)
• **Pairwise Independent:** $P(A\\cap B)=P(A)P(B)$, $P(B\\cap C)=P(B)P(C)$, $P(A\\cap C)=P(A)P(C)$.
• **Mutually Independent:** Pairwise AND $P(A\\cap B\\cap C) = P(A)P(B)P(C)$!
  *GATE Classic:* Two fair coin tosses: $A=$ 1st head, $B=$ 2nd head, $C=$ same face. Each has $P=1/2$, pairwise $P(\\cap)=1/4$, yet $P(A\\cap B\\cap C) = 1/4 \\neq 1/8$ (pairwise ONLY, NOT mutually independent!).`,
        definitions: [
          'Complement Independence: If A and B are independent, then (A, Bᶜ), (Aᶜ, B), and (Aᶜ, Bᶜ) are ALL independent too.'
        ],
        diagram_svg: '',
        example_problem: 'If A and B are independent with P(A) = 0.4 and P(A ∪ B) = 0.7, find P(B).',
        example_steps: 'Step 1: P(A ∪ B) = P(A) + P(B) − P(A)P(B).\nStep 2: 0.7 = 0.4 + P(B)(1 − 0.4) = 0.4 + 0.6 P(B).\nStep 3: 0.6 P(B) = 0.3 ⇒ P(B) = 0.5.',
        common_mistakes: 'Mixing up Mutually Exclusive with Independent — two non-empty disjoint events are maximally DEPENDENT (if one occurs, the other has probability 0!).',
        gate_relevance: 'Pairwise-vs-mutual independence and P(A∪B) for independent events are repeatedly tested.'
      },
      {
        title: 'Lesson 3: Conditional Probability, Chain Rule & Total Probability',
        simple_explanation: 'Conditional probability updates odds using new evidence B; Total Probability computes P(E) by summing across a partition of scenarios B₁, ..., Bₙ.',
        theory: `### Key Laws
1. **Conditional Probability ($P(B) > 0$):** $P(A \\mid B) = \\frac{P(A \\cap B)}{P(B)}$.
2. **Chain Rule:** $P(A_1 \\cap A_2 \\cap \\dots \\cap A_n) = P(A_1)\\,P(A_2\\mid A_1)\\,P(A_3\\mid A_1\\cap A_2)\\cdots$.
3. **Law of Total Probability:** If $B_1, \\dots, B_k$ partition the sample space $S$:
   $$P(E) = \\sum_{i=1}^k P(B_i)\\,P(E \\mid B_i)$$`,
        definitions: [
          'Partition of S: Mutually exclusive events B₁,...,Bₖ whose union covers S.'
        ],
        diagram_svg: '',
        example_problem: 'Box 1 has 2 Red, 3 Blue balls; Box 2 has 4 Red, 1 Blue. A box is chosen uniformly at random and a ball is drawn. Find P(Red).',
        example_steps: 'Step 1: P(Box 1) = 1/2, P(Red | Box 1) = 2/5.\nStep 2: P(Box 2) = 1/2, P(Red | Box 2) = 4/5.\nStep 3: Total Probability: P(Red) = (1/2)(2/5) + (1/2)(4/5) = 1/5 + 2/5 = 3/5 = 0.6.',
        common_mistakes: 'Averaging probabilities P(Red|Box 1) and P(Red|Box 2) equally when Box selection probabilities are NOT equal.',
        gate_relevance: 'Direct foundation for Bayes’ theorem, reliability trees, and conditional expectations.'
      },
      {
        title: 'Lesson 4: Bayes’ Theorem & Medical/Fault Diagnosis Traps',
        simple_explanation: 'Bayes’ theorem flips conditional probability backwards: given the symptom/result E occurred, what is the probability that cause Bᵢ produced it?',
        theory: `### Bayes’ Formula
$$P(B_i \\mid E) = \\frac{P(B_i)\\,P(E \\mid B_i)}{\\sum_{j=1}^k P(B_j)\\,P(E \\mid B_j)}$$
• **Prior:** $P(B_i)$ before observing evidence $E$.
• **Likelihood:** $P(E \\mid B_i)$ how likely cause $B_i$ produces evidence $E$.
• **Posterior:** $P(B_i \\mid E)$ updated belief after seeing $E$.`,
        definitions: [
          'False Positive: P(Test + | Healthy).',
          'False Negative: P(Test − | Diseased).'
        ],
        diagram_svg: '',
        example_problem: 'Continuing the 2-Box example (Box 1: 2R/3B, Box 2: 4R/1B): Given the drawn ball IS Red, find P(it came from Box 2).',
        example_steps: 'Step 1: Numerator (Box 2 & Red) = P(Box 2)·P(R|B2) = (1/2)(4/5) = 2/5.\nStep 2: Denominator = Total P(Red) = 3/5.\nStep 3: P(Box 2 | Red) = (2/5) / (3/5) = 2/3 ≈ 0.667.',
        common_mistakes: 'Confusing Sensitivity P(Test+ | Disease) with Posterior P(Disease | Test+) — especially dangerous when disease prevalence (prior) is rare like 1%!',
        gate_relevance: '2-mark Bayes’ theorem word problems appear very frequently in GATE.'
      }
    ]
  },

  'Random Variables and Distributions': {
    intro_meaning: 'Models numeric random outcomes via PMF/PDF/CDF, Expectation, Variance, Covariance, and standard distributions: Uniform, Binomial, Poisson, Exponential, and Normal.',
    intro_importance: 'Random variables and standard distributions (Poisson, Exponential memoryless property, Uniform/Normal mean & variance, E[X²] = Var + E[X]²) appear nearly every year in GATE.',
    intro_prereqs: 'Integration, infinite geometric series, and basic probability rules.',
    intro_basics: 'A discrete variable assigns probabilities at point masses (PMF summing to 1); a continuous variable spreads probability density (PDF integrating to 1, where $P(X = c) = 0$ at any single point!).',
    lessons: [
      {
        title: 'Lesson 1: PMF, PDF, CDF, Expectation & Variance Rules',
        simple_explanation: 'Expectation E[X] is the probability-weighted average; Variance measures squared spread around the mean.',
        theory: `### Discrete vs Continuous Variables
• **Discrete PMF $p(x) = P(X=x)$:** $\\sum p(x_i) = 1$; $\\; E[X] = \\sum x_i p(x_i)$.
• **Continuous PDF $f(x) \\ge 0$:** $\\int_{-\\infty}^\\infty f(x)\\,dx = 1$; $\\; E[X] = \\int_{-\\infty}^\\infty x f(x)\\,dx$. Point probabilities $P(X = c) = 0$!
• **CDF $F(x) = P(X \\le x)$:** Non-decreasing, $F(-\\infty)=0$, $F(+\\infty)=1$; PDF $f(x) = F'(x)$; $P(a < X \\le b) = F(b) - F(a)$.

### Golden Expectation & Variance Identities (Hold Even If Dependent!)
• **Linearity of Expectation:** $E[aX + bY + c] = aE[X] + bE[Y] + c$ — **ALWAYS TRUE (even when X and Y are dependent!)**
• **Variance:** $\\text{Var}(X) = E[X^2] - (E[X])^2$; $\\; \\text{SD} \\; \\sigma = \\sqrt{\\text{Var}(X)}$.
• **Variance Scaling:** $\\text{Var}(aX + b) = a^2 \\text{Var}(X)$ (shifting by $b$ leaves spread unchanged!).
• **Sum of Variables:** $\\text{Var}(X \\pm Y) = \\text{Var}(X) + \\text{Var}(Y) \\pm 2\\,\\text{Cov}(X, Y)$, where $\\text{Cov}(X,Y) = E[XY] - E[X]E[Y]$ ($=0$ if independent).`,
        definitions: [
          'Independent RVs: Joint PDF/PMF factors into marginals f(x,y) = f_X(x)·f_Y(y), and E[XY] = E[X]E[Y].'
        ],
        diagram_svg: '',
        example_problem: 'If E[X] = 3 and Var(X) = 4, find E[(2X + 1)²].',
        example_steps: 'Step 1: First get E[X²] = Var(X) + (E[X])² = 4 + 3² = 13.\nStep 2: Expand (2X + 1)² = 4X² + 4X + 1.\nStep 3: Apply Linearity: E = 4E[X²] + 4E[X] + 1 = 4(13) + 4(3) + 1 = 52 + 12 + 1 = 65.',
        common_mistakes: 'Writing E[X²] = (E[X])² or Var(2X − 3) = 2 Var(X) − 3 instead of 4 Var(X)!',
        gate_relevance: 'Linearity of expectation solves expected randomized-algorithm counts (e.g., Quicksort comparisons) effortlessly!'
      },
      {
        title: 'Lesson 2: Discrete Distributions — Bernoulli, Binomial, Geometric & Poisson',
        simple_explanation: 'Binomial counts successes in n fixed trials; Geometric counts trials until the FIRST success; Poisson counts rare events arriving in a continuous interval.',
        theory: `### Discrete Distribution Summary Table
| Distribution | Parameters | PMF $P(X = k)$ | Mean $E[X]$ | Variance $\\text{Var}(X)$ |
|---|---|---|---|---|
| **Bernoulli** | $p \\in [0,1]$ | $p^k (1-p)^{1-k}$ ($k \\in \\{0,1\\}$) | $p$ | $p(1-p)$ |
| **Binomial $B(n,p)$** | $n$ trials, prob $p$ | $\\binom{n}{k} p^k (1-p)^{n-k}$ | $np$ | $np(1-p)$ |
| **Geometric** | prob $p$ | $(1-p)^{k-1} p$ ($k=1,2,\\dots$) | $1/p$ | $(1-p)/p^2$ |
| **Poisson($\\lambda$)** | rate $\\lambda > 0$ | $\\frac{e^{-\\lambda} \\lambda^k}{k!}$ ($k=0,1,\\dots$) | $\\lambda$ | $\\lambda$ |

• **Poisson Sum Property:** If $X\\sim\\text{Poi}(\\lambda_1)$ and $Y\\sim\\text{Poi}(\\lambda_2)$ independently, $X+Y \\sim \\text{Poi}(\\lambda_1 + \\lambda_2)$!`,
        definitions: [
          'Poisson Approximation: B(n, p) → Poisson(λ = np) when n is large and p is small.'
        ],
        diagram_svg: '',
        example_problem: 'A randomized algorithm succeeds with probability p = 0.25 on each independent run. What is the expected number of runs until it succeeds once?',
        example_steps: 'Step 1: Runs until 1st success follows Geometric(p = 0.25).\nStep 2: Expected runs E[X] = 1/p = 1/0.25 = 4.',
        common_mistakes: 'Confusing Binomial variance np(1−p) with Poisson variance λ (Poisson has Mean = Variance = λ!).',
        gate_relevance: 'Geometric waiting times in randomized algorithms/networks and Poisson arrival problems appear routinely.'
      },
      {
        title: 'Lesson 3: Continuous Distributions — Uniform & Exponential',
        simple_explanation: 'Uniform models complete ignorance over [a, b] (flat PDF); Exponential models continuous waiting time between Poisson arrivals and is MEMORYLESS.',
        theory: `### Uniform & Exponential Tables
1. **Continuous Uniform $U(a, b)$:**
   • PDF: $f(x) = \\frac{1}{b-a}$ on $[a,b]$; $\\; \\text{CDF } F(x) = \\frac{x-a}{b-a}$.
   • Mean $= \\frac{a+b}{2}$; $\\; \\text{Variance} = \\frac{(b-a)^2}{12}$.
2. **Exponential $\\text{Exp}(\\lambda)$ ($x \\ge 0$):**
   • PDF: $f(x) = \\lambda e^{-\\lambda x}$; $\\; \\text{CDF } F(x) = 1 - e^{-\\lambda x}$; $\\; P(X > t) = e^{-\\lambda t}$.
   • Mean $= \\frac{1}{\\lambda}$; $\\; \\text{Variance} = \\frac{1}{\\lambda^2}$.
   • **Memoryless Property (ONLY continuous distribution with this!):**
     $$P(X > s + t \\mid X > s) = P(X > t) = e^{-\\lambda t}$$`,
        definitions: [
          'Memoryless Property: Remaining wait time does not depend on how long you have already waited.'
        ],
        diagram_svg: '',
        example_problem: 'Lifetime T of an SSD follows Exponential distribution with mean 4 years. Given it already ran 2 years without failing, find P(it survives at least 3 more years).',
        example_steps: 'Step 1: Mean = 1/λ = 4 ⇒ λ = 1/4.\nStep 2: By Memoryless property: P(T > 2+3 | T > 2) = P(T > 3) = e^{−3/4} ≈ 0.472.',
        common_mistakes: 'Forgetting Variance of U(a,b) divides by **12** (not 6!), or missing the squared denominator in Exp(λ) variance 1/λ².',
        gate_relevance: 'Uniform variance (b−a)²/12 and Exponential memoryless P(X > s+t | X > s) are huge GATE favorites.'
      },
      {
        title: 'Lesson 4: Normal Distribution, Z-Scores & Mean/Median/Mode',
        simple_explanation: 'Normal (Gaussian) distribution is the symmetric bell curve N(μ, σ²). Converting any X to Z = (X − μ)/σ maps it to Standard Normal N(0, 1).',
        theory: `### Normal $N(\\mu, \\sigma^2)$ Properties
• **PDF:** $f(x) = \\frac{1}{\\sigma\\sqrt{2\\pi}} \\exp\\!\\left(-\\frac{(x-\\mu)^2}{2\\sigma^2}\\right)$, symmetric about $x = \\mu$.
• **Mean = Median = Mode = $\\mu$**!
• **Standardization:** $Z = \\frac{X - \\mu}{\\sigma} \\sim N(0, 1)$, so $P(X \\le \\mu) = 0.5$.
• **Empirical 68–95–99.7 Rule:**
  - $P(|X - \\mu| \\le 1\\sigma) \\approx 68.27\\%$
  - $P(|X - \\mu| \\le 2\\sigma) \\approx 95.45\\%$
  - $P(|X - \\mu| \\le 3\\sigma) \\approx 99.73\\%$
• **Sum of Independent Normals:** $X_1 + X_2 \\sim N(\\mu_1 + \\mu_2,\\; \\sigma_1^2 + \\sigma_2^2)$ (note: **variances** add, NOT standard deviations!).
• **Skewed Data Relationship:** $\\text{Mean} - \\text{Mode} \\approx 3(\\text{Mean} - \\text{Median})$.`,
        definitions: [
          'Markov Inequality: For X ≥ 0, P(X ≥ a) ≤ E[X]/a.',
          'Chebyshev Inequality: P(|X − μ| ≥ kσ) ≤ 1/k² for ANY distribution with finite variance.'
        ],
        diagram_svg: '',
        example_problem: 'If X ~ N(10, 4) and Y ~ N(5, 9) independently (notation N(μ, σ²)), find the distribution of 2X − Y.',
        example_steps: 'Step 1: Mean = 2E[X] − E[Y] = 2(10) − 5 = 15.\nStep 2: Variance = 2² Var(X) + (−1)² Var(Y) = 4(4) + 1(9) = 16 + 9 = 25 (notice (−1)² is +1, variances NEVER subtract for independent variables!).\nStep 3: 2X − Y ~ N(15, 25), SD = 5.',
        common_mistakes: 'Subtracting variances in Var(X − Y) for independent RVs — Var(X − Y) = Var(X) + Var(Y)!',
        gate_relevance: 'Normal variance addition and 68–95–99.7 symmetry checks appear in both EM and GA.'
      }
    ]
  },

  // ================= DIGITAL LOGIC (4 TOPICS) =================
  'Number Systems and Complements': {
    intro_meaning: 'Covers positional bases (Binary, Octal, Hex, arbitrary base r), 1’s and 2’s complement signed arithmetic, fixed-point numbers, and IEEE-754 floating-point encoding.',
    intro_importance: 'Every GATE CS paper asks 1–2 direct NAT/MCQ questions on base deduction, 2’s complement overflow/ranges, or IEEE-754 decoding.',
    intro_prereqs: 'Powers of 2 ($2^0$ to $2^{16}$) and base-10 positional value.',
    intro_basics: 'In base $r$, digit weights scale by $r^k$. To represent negative numbers cleanly in hardware without a separate sign unit, computers use **2’s complement** where the MSB carries negative weight $-2^{n-1}$.',
    lessons: [
      {
        title: 'Lesson 1: Base Conversions & Unknown Base Polynomials',
        simple_explanation: 'Any base-r number equals ∑ dᵢ · rⁱ. Unknown-base problems simply expand both sides into ordinary polynomial equations in r!',
        theory: `### Conversion Shortcuts
• **Binary ↔ Octal / Hex:** Group bits from the radix point outward in groups of **3 bits** (Octal) or **4 bits** (Hex).
• **Decimal Fraction → Base $r$:** Multiply the fractional part repeatedly by $r$; read integer parts **top-to-bottom**.
• **Any digit $d$ in base $r$ MUST satisfy $0 \\le d \\le r - 1$!** (Instant sanity filter on roots of base polynomials!)`,
        definitions: [
          'Radix (Base r): Number of unique digit symbols (0 through r−1).',
          'BCD (8421): Encodes each decimal digit separately in 4 bits (1010–1111 invalid).'
        ],
        diagram_svg: '',
        example_problem: 'If (123)₅ = (x8)ᵧ in two number systems, find the smallest valid y and x (or solve (123)ₙ = (51)₁₀ for n).',
        example_steps: 'Solve (123)ₙ = (51)₁₀:\nStep 1: Expand polynomial: 1·n² + 2·n + 3 = 51 ⇒ n² + 2n − 48 = 0.\nStep 2: Factor: (n + 8)(n − 6) = 0 ⇒ n = 6 (since base n > largest digit 3 and positive).\nVerify: 1(36) + 2(6) + 3 = 51 ✓.',
        common_mistakes: 'Reading fractional multiplication integer bits bottom-to-top instead of top-to-bottom, or accepting base r ≤ a digit present in the numeral.',
        gate_relevance: 'Finding unknown bases in equations like $\\sqrt{41} = 5$ in base $b$ is a beloved GATE 1-mark question.'
      },
      {
        title: 'Lesson 2: Signed Representations, 2’s Complement & Overflow',
        simple_explanation: '2’s complement gives ONE unique zero and allows a single hardware adder circuit to perform both addition and subtraction seamlessly.',
        theory: `### $n$-Bit Signed Integer Ranges Comparison
| Representation | Range ($n$ bits) | Representations of $0$ | Negation Method |
|---|---|---|---|
| **Sign-Magnitude** | $[-(2^{n-1}-1),\\; +(2^{n-1}-1)]$ | Two ($+0, -0$) | Flip MSB |
| **1’s Complement** | $[-(2^{n-1}-1),\\; +(2^{n-1}-1)]$ | Two ($+0, -0$) | Flip all bits |
| **2’s Complement** | $[-2^{n-1},\\; +(2^{n-1}-1)]$ | **Unique (One 0)** | Invert bits + 1 |

• **2’s Complement Weight Formula:** Value $= -b_{n-1} 2^{n-1} + \\sum_{i=0}^{n-2} b_i 2^i$.
• **Sign Extension ($n \\to m$ bits):** Repeat the MSB! (In 2’s complement, preserving value requires duplicating the sign bit leftwards, NOT padding 0s for negatives!)
• **Overflow Detection (2’s Complement Addition):**
  - Overflow happens **iff** $C_{in}(\\text{MSB}) \\oplus C_{out}(\\text{MSB}) = 1$ (equivalently: adding two **same-sign** numbers produces the **opposite sign**!). Adding opposite signs **NEVER** overflows!`,
        definitions: [
          'Minimum n-bit 2s complement value (−2^(n−1)) has NO positive counterpart in n bits (negating it overflows!).'
        ],
        diagram_svg: '',
        example_problem: 'Convert −22₁₀ to 6-bit 2’s complement, and check if (−22) + (−12) overflows in 6 bits.',
        example_steps: 'Step 1: +22 in 6 bits = 010110. Invert → 101001, add 1 → 101010 (−32+8+2 = −22).\nStep 2: 6-bit signed range is [−32, +31].\nStep 3: (−22) + (−12) = −34 < −32 ⇒ OVERFLOW occurs! (Carry-in vs carry-out to MSB will differ.)',
        common_mistakes: 'Thinking a carry-out $C_{out} = 1$ in 2’s complement addition means overflow! For example, $(-1) + (-1)$ gives $C_{out}=1$ yet result $-2$ is completely valid because $C_{in}=1 = C_{out}$ ($1 \\oplus 1 = 0$).',
        gate_relevance: 'Overflow $C_{in} \\oplus C_{out}$ and 2’s complement MSB negative weight appear repeatedly.'
      },
      {
        title: 'Lesson 3: Fixed-Point & IEEE-754 Single/Double Precision',
        simple_explanation: 'IEEE-754 stores scientific binary numbers $(−1)^S \\times 1.\\text{Mantissa} \\times 2^{E - \\text{Bias}}$ cleanly with 3 fields: Sign, Biased Exponent, and Fractional Mantissa.',
        theory: `### IEEE-754 Standard Bit Formats
| Format | Sign $S$ | Exponent $E$ | Bias | Fraction $M$ | Normalized Value |
|---|---|---|---|---|---|
| **Single (32-bit)** | 1 bit | **8 bits** | **127** | **23 bits** | $(-1)^S (1.M)_2 \\times 2^{E - 127}$ |
| **Double (64-bit)** | 1 bit | **11 bits** | **1023** | **52 bits** | $(-1)^S (1.M)_2 \\times 2^{E - 1023}$ |

### Special Reserved Exponent Cases ($E$)
• $E = 0, M = 0 \\implies \\pm 0$.
• $E = 0, M \\neq 0 \\implies$ **Denormalized (Subnormal)**: $(-1)^S \\times 0.M \\times 2^{1 - \\text{Bias}}$ (no implicit leading 1!).
• $E = \\text{all 1s } (255), M = 0 \\implies \\pm\\infty$.
• $E = \\text{all 1s } (255), M \\neq 0 \\implies \\text{NaN}$ (Not a Number).`,
        definitions: [
          'Implicit Hidden Bit: Normalized IEEE-754 drops the leading "1." from storage to gain 1 free bit of precision (24-bit significand in 23 bits).'
        ],
        diagram_svg: '',
        example_problem: 'Decode the 32-bit IEEE-754 hexadecimal word 0xC1980000.',
        example_steps: 'Step 1: Expand hex to binary: C=1100, 1=0001, 9=1001, 8=1000, rest 0s.\nStep 2: S = 1 (negative).\nStep 3: Next 8 bits E = 10000011₂ = 128 + 3 = 131 ⇒ True exponent e = 131 − 127 = +4.\nStep 4: Mantissa M = .0011000...₂ ⇒ Value = −(1.0011)₂ × 2⁴ = −(10011)₂ = −19.0.',
        common_mistakes: 'Forgetting the hidden "1." before the stored fraction M, or subtracting 128 instead of Bias 127 in 32-bit Single Precision!',
        gate_relevance: 'Hex-to-float IEEE-754 decoding is one of the highest-frequency 2-mark Digital Logic NAT questions.'
      },
      {
        title: 'Lesson 4: Precision, Loss of Significance & Number System Edge Cases',
        simple_explanation: 'Floating-point arithmetic is NOT associative because intermediate rounding discards low-order mantissa bits!',
        theory: `### Key Numerical Facts Tested in GATE
• **Smallest Positive Normalized Single Precision:** $1.0 \\times 2^{1 - 127} = 2^{-126}$ ($E = 1, M = 0$).
• **Smallest Positive Denormalized Single Precision:** $2^{-23} \\times 2^{-126} = 2^{-149}$ ($E = 0, M = 0\\dots 01$).
• **Floating-Point Non-Associativity:** $(a + b) + c \\neq a + (b + c)$ when $|a| \\gg |b|, |c|$ (large value swallows small $b, c$ unless small terms sum first!).
• **Hexadecimal Complement Shortcut:** $16^k - X$ simply subtracts each hex digit from $F$ (15) and adds 1 at LSB.`,
        definitions: [
          'Machine Epsilon ε: Gap between 1.0 and next representable float = 2^(−23) for IEEE-754 single precision.'
        ],
        diagram_svg: '',
        example_problem: 'How many distinct finite positive NORMALIZED numbers exist in IEEE-754 single precision?',
        example_steps: 'Step 1: Positive ⇒ S = 0 fixed (1 choice).\nStep 2: Normalized E ranges from 1 to 254 ⇒ 254 exponent values.\nStep 3: M has 23 free bits ⇒ 2²³ choices each.\nTotal = 254 × 2²³.',
        common_mistakes: 'Counting E = 0 or E = 255 among normalized exponents (they are reserved for 0/subnormal and ∞/NaN!).',
        gate_relevance: 'Precision gap and IEEE-754 representable count questions appear in 2-mark MSQs/NATs.'
      }
    ]
  },

  'Boolean Algebra and K-Maps': {
    intro_meaning: 'Covers Boolean axioms, De Morgan duality, canonical SOP/POS forms, minterm/maxterm counting, Karnaugh Map minimization (prime & essential prime implicants), Quine-McCluskey tabular method, and NAND/NOR universal realizations.',
    intro_importance: 'Guaranteed 2–4 marks every GATE year — K-map minimization, counting Prime Implicants / Essential PIs, functional completeness, and min-NAND/NOR gate counts.',
    intro_prereqs: 'Binary truth tables and basic AND/OR/NOT gates.',
    intro_basics: 'Think of minterms as individual 1-cells on a map; K-maps glue adjacent power-of-2 rectangles (1, 2, 4, 8, 16) together so variables that take both 0 and 1 inside the rectangle vanish!',
    lessons: [
      {
        title: 'Lesson 1: Boolean Axioms, Duality, Consensus & Universal Gates',
        simple_explanation: 'Boolean algebra differs from ordinary algebra: OR distributes over AND, A + A = A, and every theorem has a dual obtained by swapping (+ ↔ ·) and (0 ↔ 1).',
        theory: `### Essential Boolean Identities
• **De Morgan’s:** $\\overline{A + B} = \\bar{A}\\bar{B}$; $\\; \\overline{AB} = \\bar{A} + \\bar{B}$.
• **Distributive:** $A + BC = (A + B)(A + C)$.
• **Absorption:** $A + AB = A$; $\\; A(A+B) = A$; $\\; A + \\bar{A}B = A + B$.
• **Consensus Theorem (High-Yield!):** $AB + \\bar{A}C + BC = AB + \\bar{A}C$ (and dual: $(A+B)(\\bar{A}+C)(B+C) = (A+B)(\\bar{A}+C)$).
• **XOR Properties:** $A \\oplus A = 0$, $\\; A \\oplus 0 = A$, $\\; A \\oplus 1 = \\bar{A}$, $\\; A \\oplus B = \\bar{A}B + A\\bar{B}$. Note XOR is associative & commutative!

### Functional Completeness (Post’s Conditions / Practical Check)
A gate set is functionally complete iff it can construct **NOT** AND (**AND** or **OR**):
• Complete sets: \`{NAND}\`, \`{NOR}\`, \`{AND, NOT}\`, \`{OR, NOT}\`, \`{2:1 MUX}\`, \`{EXOR, AND}\` with constant \`1\` (since EXOR + AND cannot synthesize NOT without constant \`1\`). Also \`{A + B̄}\` (implication $A \\to B$ + constant \`0\`) is functionally complete.`,
        definitions: [
          'Self-Dual Function: f(x₁,...,xₙ) = dual(f) = ¬f(¬x₁,...,¬xₙ). Number of n-var self-dual functions = 2^(2^(n−1)).',
          'Boolean Functions Count: With n variables, 2^(2^n) total functions exist.'
        ],
        diagram_svg: '',
        example_problem: 'Minimize F = AB + A′C + BC + AB′D using Consensus and Absorption.',
        example_steps: 'Step 1: By Consensus theorem, BC is redundant given AB + A′C ⇒ F = AB + A′C + AB′D.\nStep 2: Group A terms: A(B + B′D) + A′C = A(B + D) + A′C (since B + B′D = B + D).\nStep 3: F = AB + AD + A′C.',
        common_mistakes: 'Writing Principle of Duality as Complement! Dual swaps (+ ↔ ·, 0 ↔ 1) WITHOUT complementing variables.',
        gate_relevance: 'Self-dual function counts, consensus redundancy, and functional completeness checks appear almost every year.'
      },
      {
        title: 'Lesson 2: Canonical SOP / POS Forms & Gate Counting',
        simple_explanation: 'Any Boolean function writes uniquely as a sum of minterms (rows where F = 1) or a product of maxterms (rows where F = 0).',
        theory: `### Minterms ($m_i$) vs Maxterms ($M_i$)
• $m_i$ equals $1$ at row $i$ ONLY (AND of variables, $0\\to\\bar{x}$); $M_i = \\overline{m_i}$ equals $0$ at row $i$ ONLY (OR of variables, $1\\to\\bar{x}$).
• **Complement Switch:** If $F = \\sum m(0, 2, 5)$, then $F = \\prod M(\\text{missing indices}) = \\prod M(1,3,4,6,7)$, and $\\bar{F} = \\sum m(1,3,4,6,7)$!
• **Universal 2-Level Conversion:**
  - **SOP → NAND-NAND** (2-level AND-OR converts directly to NAND-NAND!).
  - **POS → NOR-NOR** (2-level OR-AND converts directly to NOR-NOR!).
• **XOR / XNOR Chain Parity:** $x_1 \\oplus x_2 \\oplus \\dots \\oplus x_n = 1$ iff odd number of inputs are 1 (for XNOR: swap vs complement for even/odd $n$: for **odd $n$**, $\\text{XNOR} = \\text{XOR}$; for **even $n$**, $\\text{XNOR} = \\overline{\\text{XOR}}$!).`,
        definitions: [
          'SOP (Sum of Products): OR of AND product terms.',
          'POS (Product of Sums): AND of OR sum terms.'
        ],
        diagram_svg: '',
        example_problem: 'How many minimum 2-input NAND gates are needed to realize F = A ⊕ B and F = A + B?',
        example_steps: 'Step 1: OR (A + B) via NAND: ¬(Ā · B̄) needs 3 NANDs (2 inverters + 1 NAND).\nStep 2: XOR (A ⊕ B) via 2-input NAND: standard 4-gate ladder (g₁ = NAND(A,B), g₂ = NAND(A,g₁), g₃ = NAND(B,g₁), out = NAND(g₂,g₃)) ⇒ **4 NAND gates** (XNOR takes **5 NAND gates**)!',
        common_mistakes: 'Counting 5 NANDs for XOR and 4 for XNOR — XOR takes **4 NANDs** (or 5 NORs), XNOR takes **5 NANDs** (or 4 NORs)!',
        gate_relevance: 'Minimum 2-input NAND/NOR counts for XOR, XNOR, and Half/Full Adder are classic GATE questions.'
      },
      {
        title: 'Lesson 3: Karnaugh Maps (K-Maps) & Prime Implicants',
        simple_explanation: 'K-maps arrange truth tables in Gray code order (only 1 bit flips between neighbors, including wrap-around edges!) so maximal power-of-2 groupings yield minimal literals.',
        theory: `### Implicant Definitions (Exam Exactness!)
1. **Implicant:** Any single minterm or valid group of $2^k$ minterms covered by $F$.
2. **Prime Implicant (PI):** A maximal group of $2^k$ 1s (and Don’t Cares) that CANNOT be expanded into any larger valid power-of-2 group.
3. **Essential Prime Implicant (EPI):** A PI that covers **at least one required 1-minterm** (NOT a Don’t Care!) not covered by any other PI. Every minimal SOP MUST include all EPIs!
4. **Don’t Cares ($d$):** May be grouped with $1$s to make PIs larger, **never form a group consisting purely of Don’t Cares**, and never trigger Essentiality by themselves.`,
        definitions: [
          'Gray Code Sequence (2-bit): 00, 01, 11, 10 (adjacent edges wrap top↔bottom and left↔right).'
        ],
        diagram_svg: '<svg viewBox="0 0 360 130" width="100%" style="max-width:380px"><rect x="70" y="25" width="220" height="90" fill="none" stroke="currentColor" stroke-width="1.8"/><line x1="125" y1="25" x2="125" y2="115" stroke="currentColor"/><line x1="180" y1="25" x2="180" y2="115" stroke="currentColor"/><line x1="235" y1="25" x2="235" y2="115" stroke="currentColor"/><line x1="70" y1="70" x2="290" y2="70" stroke="currentColor"/><text x="97" y="18" text-anchor="middle" fill="currentColor" font-size="11">00</text><text x="152" y="18" text-anchor="middle" fill="currentColor" font-size="11">01</text><text x="207" y="18" text-anchor="middle" fill="currentColor" font-size="11">11</text><text x="262" y="18" text-anchor="middle" fill="currentColor" font-size="11">10</text><text x="48" y="52" fill="currentColor" font-size="11">A=0</text><text x="48" y="96" fill="currentColor" font-size="11">A=1</text><text x="97" y="52" text-anchor="middle" fill="currentColor" font-size="12">m0</text><text x="152" y="52" text-anchor="middle" fill="currentColor" font-size="12">m1</text><text x="207" y="52" text-anchor="middle" fill="currentColor" font-size="12">m3</text><text x="262" y="52" text-anchor="middle" fill="currentColor" font-size="12">m2</text><text x="97" y="96" text-anchor="middle" fill="currentColor" font-size="12">m4</text><text x="152" y="96" text-anchor="middle" fill="currentColor" font-size="12">m5</text><text x="207" y="96" text-anchor="middle" fill="currentColor" font-size="12">m7</text><text x="262" y="96" text-anchor="middle" fill="currentColor" font-size="12">m6</text></svg>',
        example_problem: 'For 4-var F(A,B,C,D) = ∑m(0,1,2,4,5,6,8,9,12,13,14), count Prime Implicants vs Essential PIs.',
        example_steps: 'Draw 4×4 K-map:\n• Column C=0 (0,1,4,5,12,13,8,9) is ALL 1s ⇒ giant octet C′ (Essential because m1, m5, m9, m13 appear only here).\n• Remaining 1s are m2(0010), m6(0110), m14(1110).\n  - D′ & A′ quad: {0,2,4,6} = A′D′ (uniquely covers m2 outside C′!) and {4,6,12,14} = BD′ (uniquely covers m14!).\n• Thus A′D′ (covers m2 uniquely) and BD′ (covers m14 uniquely) are BOTH Essential PIs!\n• Total PIs = 3 (C′, A′D′, BD′), All 3 are Essential ⇒ F = C′ + A′D′ + BD′.',
        common_mistakes: 'Counting a group of 4 as a Prime Implicant when it sits inside a valid octet of 8, or declaring a Don’t-Care-only covered PI as essential.',
        gate_relevance: 'Finding exact PI count, EPI count, and number of minimal SOP expressions (cyclic K-maps) appears almost every year.'
      },
      {
        title: 'Lesson 4: Quine-McCluskey Tabular Method & Static Hazards',
        simple_explanation: 'Quine-McCluskey systematically automates minimization beyond 4 variables by matching minterms that differ by exactly 1 bit, then using a Prime Implicant chart.',
        theory: `### Quine-McCluskey (Tabular) Method Steps
1. Group minterms (plus don’t cares) by their **popcount** (number of 1-bits).
2. Compare adjacent weight groups; pairs differing at **1 bit position** combine by placing a dash \`-\`. Mark combined terms as checked.
3. Repeat combining terms with identical \`-\` positions until no more pairs merge. All **unchecked** terms are the **Prime Implicants**!
4. Build PI Chart over **true minterms only** (exclude don’t cares): any column with a single \`X\` gives an **Essential PI**. Use Petrick’s method for cyclic leftovers.

### Gate Delays & Static-1 Hazard Elimination
• **Static-1 Hazard:** Output momentarily drops 1→0→1 when a single input flips between two adjacent PIs (e.g. $AB + \\bar{A}C$ when $B=C=1$ and $A:1\\to 0$). Fix by adding the **redundant Consensus term** $BC$!`,
        definitions: [
          'Hamming Weight (Popcount): Count of 1s in binary representation.',
          'Static-1 Hazard: Momentary 0-glitch during a transition where output should stay 1.'
        ],
        diagram_svg: '',
        example_problem: 'Does F = AB + A′C have a static-1 hazard? If yes, which term eliminates it?',
        example_steps: 'Step 1: Set B=1, C=1. As A flips 1 → 0, AB turns off before A′C turns on (if NOT gate has delay) ⇒ momentary 0 glitch (Static-1 Hazard)!\nStep 2: Add consensus PI term BC ⇒ F = AB + A′C + BC stays locked at 1 when B=C=1 regardless of A’s transition.',
        common_mistakes: 'Including Don’t Cares as columns in the Prime Implicant Chart when selecting the minimal cover.',
        gate_relevance: 'Tabular method is explicitly in the syllabus; hazard prevention via consensus PI explains why redundant PIs are sometimes kept.'
      }
    ]
  },

  'Combinational Circuits': {
    intro_meaning: 'Covers combinational building blocks whose outputs depend purely on current inputs: Adders/Subtractors, Carry-Lookahead Adders (CLA), Comparators, Multiplexers (MUX), Demultiplexers, Decoders, and Encoders.',
    intro_importance: 'MUX-based Boolean function implementation, minimum 2:1 MUXs for a larger MUX or function, and CLA gate/delay analysis yield 2–3 marks regularly in GATE.',
    intro_prereqs: 'Boolean algebra, K-maps, and basic gate propagation delays.',
    intro_basics: 'A $2^n:1$ **MUX** is a universal function builder (like a truth-table lookup switch controlled by $n$ select lines); an $n:2^n$ **Decoder** generates all $2^n$ minterms simultaneously!',
    lessons: [
      {
        title: 'Lesson 1: Adders, Subtractors & Carry-Lookahead Adder (CLA)',
        simple_explanation: 'Ripple-carry adders wait linearly O(n) for carries to propagate bit by bit; Carry-Lookahead computes all carries simultaneously in O(1) gate levels using Generate & Propagate signals!',
        theory: `### Arithmetic Circuits Formula Sheet
• **Half Adder:** $\\text{Sum} = A \\oplus B$, $\\; \\text{Carry} = AB$ (2 inputs, 2 outputs).
• **Full Adder:** $\\text{Sum} = A \\oplus B \\oplus C_{in}$, $\\; C_{out} = AB + C_{in}(A \\oplus B) = AB + BC_{in} + AC_{in}$.
  - Takes **2 Half Adders + 1 OR gate** (equivalently **9 NAND gates**!).
• **Ripple-Carry Adder ($n$-bit):** Worst-case delay $= O(n)$ (specifically $n \\cdot \\tau_{FA}$).
• **Carry-Lookahead Adder (CLA):** Define per stage $i$:
  - **Generate:** $G_i = A_i B_i$ (creates carry even if $C_i=0$)
  - **Propagate:** $P_i = A_i \\oplus B_i$ (or $A_i + B_i$; passes $C_i$ forward)
  - **Carry Equation:** $C_{i+1} = G_i + P_i C_i$
  - Unrolling: $C_4 = G_3 + P_3 G_2 + P_3 P_2 G_1 + P_3 P_2 P_1 G_0 + P_3 P_2 P_1 P_0 C_0$.
  - **$n$-bit CLA Gate Count:** Computing $C_1 \\dots C_n$ needs $\\frac{n(n+1)}{2}$ AND gates + $n$ OR gates (with max fan-in $n+1$)! Delay = **constant 2 gate levels** for carries (regardless of $n$, ignoring fan-in limits)!`,
        definitions: [
          '2s Complement Adder/Subtractor: Shared adder feeds B ⊕ M and C₀ = M (M=0 adds, M=1 subtracts A − B).'
        ],
        diagram_svg: '',
        example_problem: 'If each 2-input basic gate has delay 1 ns (XOR = 2 ns), compare 4-bit Ripple Carry vs 4-bit CLA carry C₄ delay.',
        example_steps: 'Ripple-Carry C₄: Each stage computes C_{i+1} = AB + C_i(A⊕B) ⇒ C₁ ready after max(1+1, 2+1+1)=4 ns, or each subsequent C_i waits +2 ns (AND+OR) ⇒ C₄ at 2 + 3(2) = 8 ns.\nCLA: Wait for G_i (1 ns) & P_i (2 ns), then one AND level (+1 ns) + one OR level (+1 ns) ⇒ ALL carries C₁..C₄ ready simultaneously at 2 + 1 + 1 = 4 ns!',
        common_mistakes: 'Counting fan-in-1 CLA OR/AND gates linearly instead of remembering $G_i + P_i G_{i-1} + \\dots$ expands into Sum-of-Products of 2 gate levels.',
        gate_relevance: 'CLA gate counts $\\frac{n(n+1)}{2} + n$ and ripple-vs-CLA delay comparisons are frequent 2-mark GATE questions.'
      },
      {
        title: 'Lesson 2: Multiplexers (MUX) — Universal Function Synthesis',
        simple_explanation: 'A 2^n:1 MUX picks 1 of 2^n data inputs using n select lines; by tying unused select lines or the remaining variable (0, 1, D, D̄) to data pins, a smaller MUX implements ANY logic function!',
        theory: `### Key Multiplexer Facts
• **$2^n:1$ MUX Output:** $Y = \\sum_{i=0}^{2^n - 1} m_i(S_{n-1}\\dots S_0) \\cdot I_i$.
• **Shannon Expansion Rule:** An $n$-variable function needs at most a **$2^{n-1}:1$ MUX** (+ at most 1 inverter for $\\bar{x}$) by placing $n-1$ variables on Select lines and $\{0, 1, x, \\bar{x}\}$ on Data lines!
• **Building Big MUX from Small ($2^k:1$) MUXs:**
  - $2^m:1$ MUX built from $2:1$ MUXs requires **$2^m - 1$** units (binary tree!).
  - From $4:1$ MUXs (for $16:1$): $\\lceil 16/4\\rceil + \\lceil 4/4\\rceil = 4 + 1 = 5$ units (keep dividing by $4$, **ignore remainder only carefully**: if remainder $> 0$, add extra MUX or $2:1$!).`,
        definitions: [
          'Enable Pin (E): Active-high/low gating pin allowing MUX/Decoder cascading.'
        ],
        diagram_svg: '',
        example_problem: 'Implement 3-var F(A, B, C) = ∑m(1, 3, 5, 6) using a 4:1 MUX with A, B on select lines (S₁=A, S₀=B) and C on inputs.',
        example_steps: 'Group minterms by (A, B):\n• A=0, B=0 (I₀): m0=0, m1=1 ⇒ I₀ = C.\n• A=0, B=1 (I₁): m2=0, m3=1 ⇒ I₁ = C.\n• A=1, B=0 (I₂): m4=0, m5=1 ⇒ I₂ = C.\n• A=1, B=1 (I₃): m6=1, m7=0 ⇒ I₃ = C̄.\nConnect I₀=I₁=I₂=C, I₃=C̄!',
        common_mistakes: 'Reversing MSB/LSB on Select pins (S₁ is MSB A, S₀ is LSB B; swapping gives scrambled minterms!).',
        gate_relevance: 'Determining what Boolean function a given MUX circuit implements is one of the highest-frequency DL questions in GATE.'
      },
      {
        title: 'Lesson 3: Decoders, Encoders, Priority Encoders & Magnitude Comparators',
        simple_explanation: 'A decoder expands n coded lines into 2^n one-hot minterm lines; an encoder compresses 2^n lines back into n bits; comparators check A>B, A=B, A<B.',
        theory: `### Key Combinational Modules
1. **$n:2^n$ Active-High Decoder:** Output $D_i = m_i$. Combined with ONE OR gate (or NAND gate for Active-Low!), realizes ANY Boolean function cleanly (just OR the required minterms!).
   • Note: **Enable pin $E$** acts as an extra MSB when building bigger decoders (e.g., two $2:4$ decoders with $E$ + $\\bar{E}$ make one $3:8$ decoder! To build $4:16$ from $2:4$ decoders with Enable: $4$ output decoders + $1$ selector decoder = **$5$ decoders**).
2. **Priority Encoder:** When multiple inputs are 1 simultaneously, outputs the binary index of the **highest-priority** active input + a **Valid ($V$)** bit ($V = I_0 + I_1 + \\dots + I_{n-1}$).
3. **2-Bit Magnitude Comparator ($A=A_1 A_0, B=B_1 B_0$):**
   • $A = B \\iff (A_1 \\odot B_1)(A_0 \\odot B_0)$ (using XNORs).
   • $A > B \\iff A_1\\bar{B}_1 + (A_1 \\odot B_1) A_0\\bar{B}_0$.`,
        definitions: [
          'ROM vs Decoder: A 2^n × k ROM IS literally an n:2^n decoder followed by k programmable OR arrays!'
        ],
        diagram_svg: '',
        example_problem: 'How many 3:8 decoders WITH enable input are needed to build a 6:64 decoder?',
        example_steps: 'Step 1: Final stage needs 64 outputs / 8 outputs per chip = 8 decoders.\nStep 2: Selecting among those 8 enable pins takes 1 more 3:8 decoder.\nTotal = 8 + 1 = 9 decoders.',
        common_mistakes: 'Counting decoder tree counts incorrectly when Enable pins are missing vs present (with Enable, no extra external AND/decoder logic is needed up to $k$ children!).',
        gate_relevance: 'Cascaded decoder counts and decoder+gate Boolean tracing appear frequently.'
      },
      {
        title: 'Lesson 4: Combinational Circuit Tracing & Timing Analysis',
        simple_explanation: 'Solve multi-level MUX/Decoder/Adder diagrams systematically by tracing algebraic outputs stage by stage from inputs to final output.',
        theory: `### Fast Tracing Method for GATE Diagrams
1. Label intermediate wires $W_1, W_2, \\dots$ cleanly on paper.
2. Expand MUX output immediately as $Y = \\bar{S} I_0 + S I_1$ (for $2:1$) and simplify using Boolean identities ($x + \\bar{x}y = x + y$).
3. Watch **Active-Low Bubbles ($\\circ$)** on Decoder/MUX outputs and Enable pins! Active-Low decoder outputs $\\bar{m}_i$, so feeding them into a **NAND gate** yields $\\overline{\\prod \\bar{m}_i} = \\sum m_i$ (SOP!), whereas feeding into an **AND gate** yields $\\prod M_i$ complement = $\\overline{\\sum m_i}$!`,
        definitions: [
          'Propagation Delay t_pd: Longest worst-case path delay from any input flip to stable output.'
        ],
        diagram_svg: '',
        example_problem: 'A 3:8 decoder with ACTIVE-LOW outputs feeds pins D₁, D₂, D₄, D₇ into a 4-input NAND gate. Find F.',
        example_steps: 'Step 1: Active-low output i equals m̄ᵢ.\nStep 2: NAND computes ¬(m̄₁ · m̄₂ · m̄₄ · m̄₇).\nStep 3: Apply De Morgan’s law: m₁ + m₂ + m₄ + m₇ = ∑m(1, 2, 4, 7) = A ⊕ B ⊕ C (the Full Adder Sum function)!',
        common_mistakes: 'Assuming Active-Low decoder outputs + NAND gate produces the COMPLEMENT ∑m̄ instead of ∑m (the bubble + NAND inversion cancels out!).',
        gate_relevance: 'Active-low decoder + NAND/AND puzzles are classic 1-mark GATE traps.'
      }
    ]
  },

  'Sequential Circuits, Flip-Flops and Counters': {
    intro_meaning: 'Covers level-triggered latches vs edge-triggered SR, JK, D, T flip-flops, excitation tables, asynchronous/synchronous counters, shift registers (SISO/PIPO/Ring/Johnson), and FSM design (Mealy/Moore).',
    intro_importance: 'Sequential circuits (finding Mod-N count from next-state equations, frequency division, race-around condition, max clock frequency) are tested for 2–4 marks nearly EVERY year!',
    intro_prereqs: 'K-maps, binary counting, and basic gates.',
    intro_basics: 'Combinational circuits forget history; Sequential circuits add **Flip-Flops (1-bit memory)** synchronized by a **Clock**, where $Q_{next}$ depends on current $Q$ and current inputs.',
    lessons: [
      {
        title: 'Lesson 1: Latches vs Flip-Flops & Characteristic Equations',
        simple_explanation: 'Latches are level-sensitive (transparent whenever Enable=1); Flip-Flops are edge-triggered (change ONLY at rising ↑ or falling ↓ clock edge).',
        theory: `### Complete Flip-Flop Reference Table
| Flip-Flop | Inputs | Characteristic Equation $Q_{n+1}$ | Key Behavior / Trap |
|---|---|---|---|
| **SR** | $S, R$ | $Q_{n+1} = S + \\bar{R}Q_n$ ($SR = 0$) | **$S=R=1$ is INVALID / Forbidden!** |
| **JK** | $J, K$ | $Q_{n+1} = J\\bar{Q}_n + \\bar{K}Q_n$ | $J=K=1 \\implies$ **Toggle** ($\\bar{Q}_n$) |
| **D** | $D$ | $Q_{n+1} = D$ | Delay / Transparent data storage |
| **T** | $T$ | $Q_{n+1} = T \\oplus Q_n$ | $T=1 \\implies$ Toggle; $T=0 \\implies$ Hold |

### Race-Around Condition (JK Latch / Level-Triggered)
When $J = K = 1$ in a level-triggered JK flip-flop and clock pulse width $t_{pw} > t_{pd(FF)}$, the output toggles continuously multiple times during a single HIGH clock!
**Fixes:** (1) Edge-triggering ($t_{pw} \\to 0$ effective) or (2) **Master-Slave JK** configuration (changes only on clock edge).`,
        definitions: [
          'Preset (PRE) & Clear (CLR): Asynchronous overrides setting Q=1 or Q=0 immediately regardless of clock!',
          'Conversion Formula Tip: Set Target FF Characteristic Eq = Source FF Characteristic Eq to derive conversion logic!'
        ],
        diagram_svg: '',
        example_problem: 'Convert a D flip-flop into a JK flip-flop cleanly.',
        example_steps: 'Step 1: D FF satisfies Q_{n+1} = D.\nStep 2: JK FF requires Q_{n+1} = J·Q̄_n + K̄·Q_n.\nStep 3: Simply wire D = J·Q̄ + K̄·Q using two ANDs, one OR, and one inverter!',
        common_mistakes: 'Confusing Q_n with Q_{n+1} in characteristic equations or thinking D FF can suffer from Race-Around.',
        gate_relevance: 'Flip-flop conversions and characteristic equation evaluation appear routinely.'
      },
      {
        title: 'Lesson 2: Excitation Tables & State Reduction (Mealy vs Moore)',
        simple_explanation: 'Excitation tables reverse the question: "Given I want Q_n to become Q_{n+1}, what input MUST I apply now?"',
        theory: `### Excitation Table Summary ($Q_n \\to Q_{n+1}$)
| $Q_n$ | $Q_{n+1}$ | $S\\;R$ | $J\\;K$ | $D$ | $T$ |
|---|---|---|---|---|---|
| 0 | 0 | $0\\;X$ | $0\\;X$ | 0 | 0 |
| 0 | 1 | $1\\;0$ | $1\\;X$ | 1 | 1 |
| 1 | 0 | $0\\;1$ | $X\\;1$ | 0 | 1 |
| 1 | 1 | $X\\;0$ | $X\\;0$ | 1 | 0 |

### Mealy vs Moore Finite State Machines
• **Moore Machine:** Output depends **ONLY on current state** $Q$ (requires at most one extra state compared to Mealy when the final transition produces output, giving cleaner glitch-free output!).
• **Mealy Machine:** Output depends on **current state AND current input** (changes immediately on input change; usually needs fewer or equal states!).`,
        definitions: [
          'Don’t Care (X): Either 0 or 1 produces the same desired state transition, shrinking K-map logic.'
        ],
        diagram_svg: '',
        example_problem: 'How many minimum flip-flops are needed to design a synchronous sequence detector with 10 distinct states?',
        example_steps: 'Step 1: n flip-flops encode up to 2^n states.\nStep 2: Need 2^n ≥ 10 ⇒ 2³ = 8 < 10, 2⁴ = 16 ≥ 10.\nMinimum flip-flops = ⌈log₂ 10⌉ = 4.',
        common_mistakes: 'Getting JK excitation (0→1 gives 1X, 1→0 gives X1) backwards during synchronous counter synthesis.',
        gate_relevance: 'Analyzing an existing FF circuit to find its state cycle (Mod-N count) is tested nearly every year!'
      },
      {
        title: 'Lesson 3: Asynchronous (Ripple) & Synchronous Counters',
        simple_explanation: 'Ripple counters cascade clocks one FF after another (simple hardware, cumulative propagation delay!); Synchronous counters share ONE global clock across all flip-flops (fast!).',
        theory: `### Ripple vs Synchronous Counter Formulas ($n$ Flip-Flops)
• **Modulus (MOD-N):** Number of unique states visited in the main loop before repeating. Divided output frequency $= f_{clk} / N$.
• **Ripple Counter ($n$-bit):**
  - Natural MOD $= 2^n$; custom MOD-$M$ ($M < 2^n$) resets asynchronously using a NAND gate driving $\\overline{CLR}$ on state $M$!
  - **Up vs Down Rule (IMPORTANT!):** Positive-edge triggered FF fed by $Q$ counts **DOWN**; fed by $\\bar{Q}$ counts **UP**! Negative-edge fed by $Q$ counts **UP**; fed by $\\bar{Q}$ counts **DOWN**!
  - **Max Clock Frequency:** $T_{clk} \\ge n \\cdot t_{pd(FF)}$ (worst-case ripple delay adds across ALL $n$ FFs!).
• **Synchronous Counter Max Frequency:** $T_{clk} \\ge t_{pd(FF)} + t_{comb} + t_{setup}$ (does NOT multiply by $n$!).`,
        definitions: [
          'Lockout Condition: Unused counter states cycling among themselves without ever returning to the main count sequence.'
        ],
        diagram_svg: '',
        example_problem: 'A 4-bit ripple counter uses FFs with t_pd = 15 ns each. What is the maximum clock frequency? What is its output frequency at MSB Q₃?',
        example_steps: 'Step 1: Worst-case propagation across 4 FFs = 4 × 15 ns = 60 ns.\nStep 2: f_max = 1 / (60 × 10⁻⁹ s) = 16.67 MHz.\nStep 3: 4-bit counter is MOD-16 ⇒ output frequency at Q₃ = f_clk / 16 (and at Q₀ is f_clk / 2).',
        common_mistakes: 'Using a single FF delay 15 ns instead of n × 15 ns for a Ripple counter’s clock period!',
        gate_relevance: 'Frequency division ratios, Up/Down clock polarity traps, and tracing arbitrary D/JK/T counter circuits.'
      },
      {
        title: 'Lesson 4: Shift Registers (Ring & Johnson) + Setup/Hold Timing',
        simple_explanation: 'Shift registers move bits down a FF chain each clock tick; looping Q_last back makes a Ring counter, while looping ¬Q_last back makes a twisted-ring Johnson counter!',
        theory: `### Shift Register Counter Comparison ($n$ Flip-Flops)
| Counter Type | Feedback | Total MOD States | Unused States | Decoding Output |
|---|---|---|---|---|
| **Ring Counter** | $D_0 = Q_{n-1}$ | **$n$** | $2^n - n$ | Glitch-free 1-hot (no gate needed!) |
| **Johnson (Twisted Ring)** | $D_0 = \\overline{Q_{n-1}}$ | **$2n$** | $2^n - 2n$ | Simple 2-input AND per state |

### Synchronous Timing Constraints (GATE Must-Know!)
1. **Setup Time Violation Check ($T_{clk}$ minimum):**
   $$T_{clk} \\ge t_{c\\text{-}q} + t_{comb(\\max)} + t_{setup} - t_{skew}$$
   (assuming positive skew $t_{skew} = t_{dest} - t_{src}$ delays arrival at capture FF).
2. **Hold Time Violation Check (Independent of $T_{clk}$!):**
   $$t_{c\\text{-}q(\\min)} + t_{comb(\\min)} \\ge t_{hold} + t_{skew}$$`,
        definitions: [
          'Setup Time (t_su): Minimum time data must stay stable BEFORE active clock edge.',
          'Hold Time (t_h): Minimum time data must stay stable AFTER active clock edge.'
        ],
        diagram_svg: '',
        example_problem: 'A 5-bit Johnson counter is initialized to 00000. How many states are in its cycle, and what is the output frequency at Q₄ for f_clk = 100 MHz?',
        example_steps: 'Step 1: Johnson counter with n = 5 flip-flops has MOD = 2n = 10 states.\nStep 2: Thus it acts as a Divide-by-10 counter.\nStep 3: Output frequency at any Qᵢ = 100 MHz / 10 = 10 MHz!',
        common_mistakes: 'Assuming a 5-bit Ring counter has 2⁵ = 32 states instead of n = 5 states (and 2n = 10 for Johnson).',
        gate_relevance: 'Timing analysis (f_max from t_cq + t_comb + t_setup) and Ring/Johnson MOD counts are tested frequently.'
      }
    ]
  }
};

const EM_DL_EXTRA_FORMULAS = [
  // EM missing / extra formulas
  {
    subject: 'Engineering Mathematics', topic: 'Propositional and First-Order Logic', category: 'Functional Completeness', entry_type: 'Conceptual Rule',
    title: 'Functionally Complete Sets & CNF/DNF Complexity',
    expression: 'Minimal Single Complete: $\\{\\text{NAND}\\},\\; \\{\\text{NOR}\\}$\nMinimal Pair Complete: $\\{\\neg, \\land\\},\\; \\{\\neg, \\lor\\},\\; \\{\\neg, \\to\\}$\nCNF Complexity: $\\text{SAT(CNF)} \\in \\text{NP-Complete},\\; \\text{Valid(CNF)} \\in \\text{P}$\nDNF Complexity: $\\text{SAT(DNF)} \\in \\text{P},\\; \\text{Valid(DNF)} \\in \\text{co-NP-Complete}$',
    variables: [{ sym: 'CNF/DNF', desc: 'Conjunctive / Disjunctive Normal Form' }],
    explanation: 'A complete operator set must build NOT and either AND or OR. Checking CNF validity is easy ($x \\lor \\neg x$ per clause), while checking CNF satisfiability is NP-Complete.',
    when_to_use: 'Completeness & SAT/Validity complexity.',
    conditions: 'Two-valued Boolean logic.',
    derivation: 'De Morgan duality.',
    worked_example: '$\\{\\to, F\\}$ is complete since $\\neg p \\equiv p \\to F$.',
    common_mistakes: 'Thinking $\\{\\land, \\lor\\}$ is complete.'
  },
  {
    subject: 'Engineering Mathematics', topic: 'Graph Theory, Matching and Colouring', category: 'Matching & Covers', entry_type: 'Formula',
    title: 'Gallai’s Identities & König’s Bipartite Theorem',
    expression: 'Vertex Identity: $\\alpha(G) + \\beta(G) = |V|$\nEdge Identity: $\\alpha\'(G) + \\beta\'(G) = |V|$ (no isolated vertices)\nKönig (Bipartite only): $\\alpha\'(G) = \\beta(G)$',
    variables: [{ sym: 'α(G)', desc: 'Max independent set' }, { sym: 'β(G)', desc: 'Min vertex cover' }, { sym: 'α′(G)', desc: 'Max matching' }, { sym: 'β′(G)', desc: 'Min edge cover' }],
    explanation: 'Any vertex cover complement is an independent set, so their sizes always sum to $|V|$. In bipartite graphs only, Max Matching equals Min Vertex Cover.',
    when_to_use: 'Relating matchings, covers, and independent sets.',
    conditions: 'König requires bipartite $G$.',
    derivation: 'Complement property of covers.',
    worked_example: 'On $C_5$: $\\alpha\'=2, \\beta=3, \\alpha=2$.',
    common_mistakes: 'Applying König to odd-cycle non-bipartite graphs.'
  },
  {
    subject: 'Engineering Mathematics', topic: 'Matrices and Determinants', category: 'LU Decomposition', entry_type: 'Conceptual Rule',
    title: 'LU Decomposition Existence & Outer Product Rank',
    expression: 'LU Without Pivoting: All leading minors $\\Delta_k \\neq 0$\nLU With Pivoting ($PA=LU$): Exists for ALL invertible $A$\nRank-1 Matrix ($u v^T$): $\\text{rank}(u v^T) = 1$\nTrace & Eigenvalue ($u v^T$): $\\text{tr}(u v^T) = v^T u$ (rest $0$)',
    variables: [{ sym: 'Δₖ', desc: 'Top-left k×k minor' }, { sym: 'u, v', desc: 'Non-zero vectors' }],
    explanation: 'Plain $A = LU$ fails if any top-left leading minor is 0 unless rows swap via $P$. Non-zero outer products $u v^T$ always have rank 1 and only one non-zero eigenvalue $v^T u$.',
    when_to_use: 'LU existence and rank-1 matrix eigenvalues.',
    conditions: 'Non-zero $u, v$.',
    derivation: 'Gaussian pivot denominators.',
    worked_example: '$[[0,1],[1,1]]$ has $\\Delta_1=0 \\implies$ needs row swap.',
    common_mistakes: 'Assuming $\\det(A) \\neq 0$ guarantees $A = LU$.'
  },
  {
    subject: 'Engineering Mathematics', topic: 'Eigenvalues and Eigenvectors', category: 'Diagonalisation & Cayley-Hamilton', entry_type: 'Conceptual Rule',
    title: 'Diagonalisability & Cayley-Hamilton Theorem',
    expression: 'Multiplicity Bound: $1 \\le \\text{GM}(\\lambda) \\le \\text{AM}(\\lambda)$\nGeometric Mult: $\\text{GM}(\\lambda) = n - \\text{rank}(A - \\lambda I)$\nDiagonalisable Iff: $\\text{GM}(\\lambda) = \\text{AM}(\\lambda)\\; \\forall\\lambda$\nCayley-Hamilton: $p(\\lambda)=\\det(A-\\lambda I)=0 \\implies p(A)=0$',
    variables: [{ sym: 'AM, GM', desc: 'Algebraic & Geometric multiplicity' }],
    explanation: 'A matrix is diagonalizable iff every eigenvalue’s eigenspace dimension matches its root multiplicity (distinct roots guarantee this). Every matrix satisfies its own characteristic polynomial.',
    when_to_use: 'Diagonalizability and reducing high powers $A^k$.',
    conditions: 'Square $n \\times n$ matrix.',
    derivation: 'Requires $n$ independent eigenvectors.',
    worked_example: '$[[2,1],[0,2]]$ has $AM(2)=2, GM(2)=1 \\implies$ not diagonalizable.',
    common_mistakes: 'Saying repeated eigenvalues never diagonalize.'
  },
  {
    subject: 'Engineering Mathematics', topic: 'Integration and Definite Integrals', category: 'Odd/Even & Improper', entry_type: 'Formula',
    title: 'Odd/Even Symmetry, Gaussian & p-Test Convergence',
    expression: 'Odd Function: $\\int_{-a}^{a} f_{\\text{odd}}(x)\\,dx = 0$\nEven Function: $\\int_{-a}^{a} f_{\\text{even}}(x)\\,dx = 2\\int_{0}^{a} f_{\\text{even}}(x)\\,dx$\nGaussian Integral: $\\int_{-\\infty}^{\\infty} e^{-a x^2}\\,dx = \\sqrt{\\frac{\\pi}{a}}$ ($a > 0$)\nImproper $p$-Test: $\\int_1^{\\infty} \\frac{dx}{x^p}$ converges iff $p > 1$',
    variables: [{ sym: 'a', desc: 'Positive constant' }, { sym: 'p', desc: 'Decay power' }],
    explanation: 'Continuous odd functions vanish on symmetric $[-a, a]$ bounds, while Gaussian integrals normalize Normal PDFs. On $[1, \\infty)$, $\\frac{1}{x^p}$ converges strictly for $p > 1$.',
    when_to_use: 'Fast symmetric integrals & convergence checks.',
    conditions: 'Continuous integrand without asymptotes.',
    derivation: 'Substitute $x \\to -x$.',
    worked_example: '$\\int_{-3}^{3} x^5\\cos x\\,dx = 0$.',
    common_mistakes: 'Integrating across vertical asymptote $1/x$ at 0.'
  },
  // Digital Logic extra formulas
  {
    subject: 'Digital Logic', topic: 'Number Systems and Complements', category: 'Overflow & Precision', entry_type: 'Conceptual Rule',
    title: '2’s Complement Overflow & IEEE-754 Special Exponents',
    expression: 'Overflow = C_in(MSB) ⊕ C_out(MSB)   ·   Min Normal (32b) = 2^{−126}   ·   Min Subnormal = 2^{−149}',
    variables: [{ sym: 'C_in, C_out', desc: 'Carry into and out of MSB' }],
    explanation: 'Signed 2’s complement addition overflows if and only if carry-in and carry-out of the MSB differ. IEEE-754 reserves E=0 (0/subnormals) and E=all-1s (∞/NaN).',
    when_to_use: 'Checking signed overflow and boundary values in IEEE-754 floating-point.',
    conditions: 'Fixed n-bit 2s complement adder; IEEE-754 binary32.',
    derivation: 'Sign flip when two like-signed operands produce opposite sign happens iff C_in ≠ C_out.',
    worked_example: 'Adding 0111 (+7) + 0001 (+1) in 4 bits: C_in=1, C_out=0 ⇒ 1⊕0 = 1 (overflow to −8).',
    common_mistakes: 'Equating C_out = 1 with signed overflow (that is unsigned overflow only!).'
  },
  {
    subject: 'Digital Logic', topic: 'Boolean Algebra and K-Maps', category: 'Universal Gates & K-Maps', entry_type: 'Conceptual Rule',
    title: '2-Input Universal Gate Counts & Minimal PI Rules',
    expression: 'NAND counts: NOT=1, AND=2, OR=3, XOR=4, XNOR=5   ·   NOR counts: NOT=1, OR=2, AND=3, XNOR=4, XOR=5',
    variables: [],
    explanation: 'Standard exact minimum counts of 2-input NAND or NOR gates to synthesize basic gates.',
    when_to_use: 'Minimum 2-input NAND/NOR gate count questions in GATE Digital Logic.',
    conditions: 'Inputs available in uncomplemented form only (both A and B, not A′).',
    derivation: 'Standard 4-gate ladder for A ⊕ B = NAND(NAND(A, NAND(A,B)), NAND(B, NAND(A,B))).',
    worked_example: 'Minimum 2-input NAND gates for Full Adder Sum (A ⊕ B ⊕ C) = 4 + 4 = 8 gates (and +1 more = 9 for Full Adder total!).',
    common_mistakes: 'Swapping 4 and 5 between XOR and XNOR for NAND vs NOR.'
  },
  {
    subject: 'Digital Logic', topic: 'Combinational Circuits', category: 'MUX & Decoder Cascading', entry_type: 'Formula',
    title: 'MUX Tree Count & Decoder Expansion Formula',
    expression: '2:1 MUXs for 2^m:1 MUX = 2^m − 1   ·   n-var fn max MUX size = 2^{n−1}:1',
    variables: [{ sym: 'm', desc: 'Select lines' }, { sym: 'n', desc: 'Boolean variables' }],
    explanation: 'A binary tree of (N − 1) 2:1 multiplexers builds an N:1 MUX; Shannon expansion lets any n-variable function use one 2^(n−1):1 MUX.',
    when_to_use: 'Cascading smaller MUXs/decoders or finding smallest MUX size to implement F.',
    conditions: 'External inverter allowed on the 1 remaining variable (or not needed if inverted input available).',
    derivation: 'Sum of geometric binary tree 2^(m−1) + ... + 1 = 2^m − 1.',
    worked_example: 'A 16:1 MUX needs 15 (2:1 MUXs) OR 5 (4:1 MUXs: 4 + 1 = 5).',
    common_mistakes: 'Thinking an n-variable function requires a 2^n:1 MUX instead of 2^(n−1):1.'
  },
  {
    subject: 'Digital Logic', topic: 'Sequential Circuits, Flip-Flops and Counters', category: 'Shift Counters & Timing', entry_type: 'Formula',
    title: 'Ring/Johnson MOD Counts & Max Synchronous Frequency',
    expression: 'MOD_Ring = n   ·   MOD_Johnson = 2n   ·   T_clk ≥ t_cq + t_comb + t_setup − t_skew',
    variables: [{ sym: 'n', desc: 'Number of flip-flops' }, { sym: 't_cq', desc: 'Clock-to-Q delay' }, { sym: 't_setup', desc: 'Setup time' }],
    explanation: 'An n-bit Ring counter cycles through n states; a Johnson counter cycles through 2n states; critical path delay caps maximum clock frequency f_max = 1/T_min.',
    when_to_use: 'Computing shift-counter output frequencies and max safe synchronous clock rate.',
    conditions: 'Single synchronous clock; hold check t_cq(min) + t_comb(min) ≥ t_hold + t_skew also holds.',
    derivation: 'Johnson shifts n bits followed by n inverted bits ⇒ 2n period.',
    worked_example: 'For t_cq=2ns, t_comb=8ns, t_setup=2ns, skew=0 ⇒ T_min = 12 ns ⇒ f_max = 83.33 MHz.',
    common_mistakes: 'Including hold time t_hold inside the T_clk minimum period equation (hold time does NOT depend on clock period!).'
  }
];

module.exports = { EM_DL_LESSONS, EM_DL_EXTRA_FORMULAS };
