// Verified GATE CS & Engineering Mathematics Formula Library
// Organized by: Subject -> Topic -> Category -> Individual Formula / Property / Rule

const { GA_FORMULAS } = require('./ga_formulas_data');
const { EM_DL_EXTRA_FORMULAS } = require('./lessons_em_dl');
const { COA_PDS_EXTRA_FORMULAS } = require('./lessons_coa_pds');
const { ALG_TOC_EXTRA_FORMULAS } = require('./lessons_alg_toc');
const { CD_OS_EXTRA_FORMULAS } = require('./lessons_cd_os');
const { DB_CN_EXTRA_FORMULAS } = require('./lessons_db_cn');
const { GA_EXTRA_FORMULAS } = require('./lessons_ga');
const { GATE_ALL_SUBJECTS_FORMULAS } = require('./extra_gate_formulas');

const COMPLETE_FORMULAS = [
  // ================= DISCRETE MATHEMATICS =================
  {
    subject: 'Engineering Mathematics', topic: 'Propositional and First-Order Logic', category: 'Logic Equivalences', entry_type: 'Conceptual Rule',
    title: 'Implication & Contrapositive Equivalence',
    expression: 'Implication: $p \\to q \\equiv \\neg p \\lor q$\nContrapositive: $p \\to q \\equiv \\neg q \\to \\neg p$\nNegation: $\\neg(p \\to q) \\equiv p \\land \\neg q$',
    variables: [{ sym: 'p', desc: 'Hypothesis' }, { sym: 'q', desc: 'Conclusion' }],
    explanation: 'An implication fails only when p is true and q is false. Its contrapositive is always equivalent, unlike the converse ($q \\to p$).',
    when_to_use: 'Simplifying logic statements.',
    conditions: 'Two-valued Boolean logic.',
    derivation: 'Truth table match.',
    worked_example: '$\\neg(p \\to q) \\equiv p \\land \\neg q$.',
    common_mistakes: 'Confusing contrapositive with converse.'
  },
  {
    subject: 'Engineering Mathematics', topic: 'Propositional and First-Order Logic', category: 'Quantifier Negation', entry_type: 'Conceptual Rule',
    title: 'De Morgan’s Laws for Quantifiers',
    expression: 'Universal: $\\neg \\forall x\\, P(x) \\equiv \\exists x\\, \\neg P(x)$\nExistential: $\\neg \\exists x\\, P(x) \\equiv \\forall x\\, \\neg P(x)$\nNested: $\\neg \\forall x\\, \\exists y\\, P(x,y) \\equiv \\exists x\\, \\forall y\\, \\neg P(x,y)$',
    variables: [{ sym: '∀x', desc: 'For all x' }, { sym: '∃x', desc: 'There exists x' }],
    explanation: 'Push negation inward by flipping each $\\forall \\leftrightarrow \\exists$ and negating the predicate.',
    when_to_use: 'Negating nested quantifiers.',
    conditions: 'Non-empty domain.',
    derivation: 'Quantifier duality.',
    worked_example: '$\\neg(\\forall x\\,\\exists y\\, L(x,y)) \\equiv \\exists x\\,\\forall y\\,\\neg L(x,y)$.',
    common_mistakes: 'Forgetting to flip inner quantifiers.'
  },
  {
    subject: 'Engineering Mathematics', topic: 'Sets, Relations, Functions and Lattices', category: 'Counting Relations & Functions', entry_type: 'Formula',
    title: 'Total Binary Relations on a Set',
    expression: 'Pairs in $A \\times A$: $|A \\times A| = n^2$\nTotal Relations: $|R| = 2^{n^2}$',
    variables: [{ sym: 'n', desc: 'Elements in set A' }],
    explanation: 'Each of the $n^2$ ordered pairs can either be included or excluded independently.',
    when_to_use: 'Counting relations on an n-element set.',
    conditions: 'Finite set $n \\ge 0$.',
    derivation: 'Subsets of $A \\times A$.',
    worked_example: 'For $n = 3$: $2^9 = 512$.',
    common_mistakes: 'Writing $2^n$ instead of $2^{n^2}$.'
  },
  {
    subject: 'Engineering Mathematics', topic: 'Sets, Relations, Functions and Lattices', category: 'Counting Relations & Functions', entry_type: 'Formula',
    title: 'Reflexive, Symmetric & Antisymmetric Relations',
    expression: 'Reflexive: $2^{n^2 - n}$\nSymmetric: $2^{n(n+1)/2}$\nAntisymmetric: $2^n \\cdot 3^{n(n-1)/2}$\nIrreflexive: $2^{n^2 - n}$',
    variables: [{ sym: 'n', desc: 'Set size |A|' }],
    explanation: 'There are $n$ diagonal pairs and $\\frac{n(n-1)}{2}$ off-diagonal unordered pairs. Symmetric gives 2 choices per off-diagonal pair, while antisymmetric gives 3.',
    when_to_use: 'Counting special binary relations on n elements.',
    conditions: 'Finite set $|A| = n$.',
    derivation: 'Independent choices on diagonal and pairs.',
    worked_example: 'For $n=3$, symmetric $= 2^6 = 64$.',
    common_mistakes: 'Forgetting diagonals are optional in antisymmetric relations.'
  },
  {
    subject: 'Engineering Mathematics', topic: 'Sets, Relations, Functions and Lattices', category: 'Counting Relations & Functions', entry_type: 'Formula',
    title: 'Onto (Surjective) Functions Count',
    expression: 'Total Functions ($A \\to B$): $n^m$\nInjective ($m \\le n$): $\\frac{n!}{(n-m)!}$\nSurjective ($m \\ge n$): $\\sum_{k=0}^{n} (-1)^k \\binom{n}{k} (n - k)^m$',
    variables: [{ sym: 'm', desc: 'Domain size |A|' }, { sym: 'n', desc: 'Codomain size |B|' }],
    explanation: 'Uses Inclusion-Exclusion to subtract mappings that miss one or more codomain elements. Zero onto functions exist whenever $m < n$.',
    when_to_use: 'Counting onto mappings and distinct-ball non-empty box partitions.',
    conditions: 'Requires $m \\ge n$.',
    derivation: 'Inclusion-Exclusion on missed elements.',
    worked_example: 'From 3 to 2 items: $2^3 - 2\\cdot 1^3 = 6$.',
    common_mistakes: 'Writing $n^m - n$ when $n \\ge 3$.'
  },
  {
    subject: 'Engineering Mathematics', topic: 'Sets, Relations, Functions and Lattices', category: 'Posets, Lattices & Groups', entry_type: 'Conceptual Rule',
    title: 'Lagrange’s Theorem & Group Order',
    expression: 'Subgroup Size: $|H| \\text{ divides } |G|$\nElement Order: $\\text{ord}(a) \\text{ divides } |G|$\nGenerators of $\\mathbb{Z}_n$: $\\phi(n)$',
    variables: [{ sym: 'G', desc: 'Finite group' }, { sym: 'H', desc: 'Subgroup' }],
    explanation: 'Every subgroup size and every element order cleanly divides the finite group order. Prime-order groups are always cyclic.',
    when_to_use: 'Testing possible subgroup sizes and cyclic generators.',
    conditions: 'Finite group $G$.',
    derivation: 'Cosets partition $G$ evenly.',
    worked_example: 'Group order 15 allows subgroups of order 1, 3, 5, 15 only.',
    common_mistakes: 'Assuming converse always holds.'
  },
  {
    subject: 'Engineering Mathematics', topic: 'Counting, Recurrences and Generating Functions', category: 'Combinatorics', entry_type: 'Formula',
    title: 'Combinations with Repetition (Stars & Bars)',
    expression: 'Non-neg ($x_i \\ge 0$): $\\binom{n + r - 1}{r} = \\frac{(n + r - 1)!}{r!\\,(n - 1)!}$\nPositive ($x_i \\ge 1$): $\\binom{r - 1}{n - 1}$',
    variables: [{ sym: 'n', desc: 'Distinct bins/variables' }, { sym: 'r', desc: 'Identical items sum' }],
    explanation: 'Counts ways to split $r$ identical units across $n$ variables ($x_1 + \\dots + x_n = r$). Use the bottom line when every variable must be at least 1.',
    when_to_use: 'Integer-sum equations and identical balls into distinct boxes.',
    conditions: 'Integers $r \\ge n$ for positive case.',
    derivation: 'Arrange $r$ stars and $n-1$ bars.',
    worked_example: '$x+y+z=5$ ($\\ge 0$): $\\binom{7}{5} = 21$.',
    common_mistakes: 'Swapping $n$ and $r$.'
  },
  {
    subject: 'Engineering Mathematics', topic: 'Counting, Recurrences and Generating Functions', category: 'Combinatorics', entry_type: 'Formula',
    title: 'Pigeonhole Principle & Derangements',
    expression: 'Min in One Bin: $\\lceil N / k \\rceil$\nForce $m$ in One Bin: $N = (m - 1)k + 1$\nDerangements ($D_n$): $n! \\sum_{k=0}^{n} \\frac{(-1)^k}{k!}$',
    variables: [{ sym: 'N', desc: 'Objects' }, { sym: 'k', desc: 'Containers' }],
    explanation: 'Pigeonhole guarantees the worst-case minimum items inside one container. Derangements count permutations leaving zero items in original positions ($D_3=2, D_4=9$).',
    when_to_use: 'Worst-case guarantees and zero-fixed-point permutations.',
    conditions: '$D_0=1, D_1=0, D_2=1$.',
    derivation: 'Inclusion-exclusion on fixed points.',
    worked_example: '3 in same birth month needs $2\\times 12 + 1 = 25$ people.',
    common_mistakes: 'Adding +1 when $N$ already divides evenly.'
  },
  {
    subject: 'Engineering Mathematics', topic: 'Counting, Recurrences and Generating Functions', category: 'Generating Functions', entry_type: 'Formula',
    title: 'Core Ordinary Generating Functions',
    expression: 'Geometric: $\\frac{1}{1 - x} = \\sum_{n=0}^{\\infty} x^n$\nNegative Power: $\\frac{1}{(1 - x)^k} = \\sum_{n=0}^{\\infty} \\binom{n + k - 1}{k - 1} x^n$\nFinite Geometric: $\\frac{1 - x^{r+1}}{1 - x} = 1 + x + \\dots + x^r$',
    variables: [{ sym: 'x', desc: 'Series variable' }, { sym: 'k', desc: 'Exponent' }],
    explanation: 'Turns sequence counting rules directly into polynomial coefficients. Read off the coefficient of $x^n$ using the negative-power rule.',
    when_to_use: 'Finding $[x^n]$ coefficients and bounded integer partitions.',
    conditions: 'Formal power series.',
    derivation: 'Repeated differentiation of $1/(1-x)$.',
    worked_example: 'Coefficient of $x^5$ in $(1-x)^{-3}$ is $\\binom{7}{2} = 21$.',
    common_mistakes: 'Off-by-one error in $\\binom{n+k-1}{k-1}$.'
  },
  {
    subject: 'Engineering Mathematics', topic: 'Graph Theory, Matching and Colouring', category: 'Graph Properties', entry_type: 'Formula',
    title: 'Handshaking Lemma & Tree Edges',
    expression: 'Undirected Degrees: $\\sum_{v \\in V} \\deg(v) = 2|E|$\nDirected Degrees: $\\sum \\text{indeg} = \\sum \\text{outdeg} = |E|$\nTree Edges: $|E_{\\text{tree}}| = |V| - 1$\nForest ($c$ parts): $|E_{\\text{forest}}| = |V| - c$',
    variables: [{ sym: 'V', desc: 'Vertices' }, { sym: 'E', desc: 'Edges' }],
    explanation: 'Every edge adds 2 to total vertex degrees, so odd-degree vertices always appear in pairs. Connected trees always need $|V| - 1$ edges.',
    when_to_use: 'Degree sums and tree/forest edge counts.',
    conditions: 'Simple graph or multigraph.',
    derivation: 'Each edge touches 2 endpoints.',
    worked_example: 'Forest with 15 vertices and 3 components has $15 - 3 = 12$ edges.',
    common_mistakes: 'Using $|V|-1$ on disconnected forests.'
  },
  {
    subject: 'Engineering Mathematics', topic: 'Graph Theory, Matching and Colouring', category: 'Planarity & Colouring', entry_type: 'Formula',
    title: 'Euler’s Planar Formula & Chromatic Bounds',
    expression: 'Euler Formula: $V - E + F = 2$\nSimple Planar: $E \\le 3V - 6$\nTriangle-Free Planar: $E \\le 2V - 4$\nChromatic Bound: $\\chi(G) \\le \\Delta(G) + 1$ ($\\le 4$ if planar)',
    variables: [{ sym: 'F', desc: 'Faces (incl. outer)' }, { sym: 'Δ', desc: 'Max degree' }],
    explanation: 'Relates vertices, edges, and regions on a flat plane with zero crossings. Use $3V - 6$ (or $2V - 4$ if bipartite) to disprove planarity quickly.',
    when_to_use: 'Planarity checks ($K_5, K_{3,3}$) and graph colouring.',
    conditions: 'Connected simple planar graph ($V \\ge 3$).',
    derivation: 'Every face uses $\\ge 3$ edges.',
    worked_example: '$K_5$ has $E=10 > 3(5)-6=9$, hence non-planar.',
    common_mistakes: 'Forgetting to count the outer infinite region in $F$.'
  },

  // ================= LINEAR ALGEBRA & CALCULUS & PROBABILITY =================
  {
    subject: 'Engineering Mathematics', topic: 'Matrices and Determinants', category: 'Determinants & Rank', entry_type: 'Formula',
    title: 'Rank-Nullity & Linear System Consistency',
    expression: 'Rank-Nullity: $\\text{rank}(A) + \\text{nullity}(A) = n$ (columns)\nNo Solution: $\\text{rank}(A) < \\text{rank}([A \\mid b])$\nUnique Solution: $\\text{rank}(A) = \\text{rank}([A \\mid b]) = n$\nInfinite Solutions: $\\text{rank}(A) = \\text{rank}([A \\mid b]) < n$',
    variables: [{ sym: 'A', desc: 'm × n matrix' }, { sym: 'n', desc: 'Unknowns (columns)' }],
    explanation: 'Pivots plus free variables always equal total columns $n$. Compare matrix rank against augmented rank to classify linear systems instantly.',
    when_to_use: 'Testing unique, infinite, or no solution in $Ax = b$.',
    conditions: 'Any $m \\times n$ system.',
    derivation: 'Gaussian echelon form pivots.',
    worked_example: 'Rank-4 $4\\times 6$ matrix has nullity $6 - 4 = 2$.',
    common_mistakes: 'Subtracting rank from rows $m$ instead of columns $n$.'
  },
  {
    subject: 'Engineering Mathematics', topic: 'Matrices and Determinants', category: 'Matrix Inverse & LU', entry_type: 'Formula',
    title: 'Determinant Scaling, Adjoint & Matrix Inverse',
    expression: 'Scalar Scale: $\\det(kA) = k^n \\det(A)$\nMatrix Inverse: $A^{-1} = \\frac{\\text{adj}(A)}{\\det(A)}$\nAdjoint Det: $\\det(\\text{adj}(A)) = (\\det A)^{n-1}$\nProduct Reverse: $(AB)^{-1} = B^{-1}A^{-1}$',
    variables: [{ sym: 'A, B', desc: 'n × n invertible matrices' }, { sym: 'k', desc: 'Scalar' }],
    explanation: 'Multiplying an $n \\times n$ matrix by $k$ scales its determinant by $k^n$. Product inversion reverses the order of matrices.',
    when_to_use: 'Determinant and adjoint GATE numericals.',
    conditions: 'Square $n \\times n$, $\\det(A) \\neq 0$ for inverse.',
    derivation: 'Each of $n$ rows pulls out a factor $k$.',
    worked_example: 'For $3\\times 3$ $A$ with $\\det(A)=5$: $\\det(2A) = 2^3 \\cdot 5 = 40$.',
    common_mistakes: 'Writing $\\det(kA) = k \\det(A)$ instead of $k^n \\det(A)$.'
  },
  {
    subject: 'Engineering Mathematics', topic: 'Eigenvalues and Eigenvectors', category: 'Eigenvalues & Trace', entry_type: 'Formula',
    title: 'Characteristic Equation, Trace & Determinant Shortcuts',
    expression: 'Definition: $\\det(A - \\lambda I) = 0$\nSum of Eigenvalues: $\\sum \\lambda_i = \\text{trace}(A)$\nProduct of Eigenvalues: $\\prod \\lambda_i = \\det(A)$\nTransformations: $p(A)$ has eigenvalues $p(\\lambda_i)$',
    variables: [{ sym: 'λᵢ', desc: 'Eigenvalues' }],
    explanation: 'Sum of eigenvalues equals the main diagonal trace, and product equals the determinant. Any matrix polynomial $p(A)$ simply transforms each eigenvalue to $p(\\lambda_i)$.',
    when_to_use: 'Finding missing eigenvalues and trace/det of $A^k$.',
    conditions: 'Count with algebraic multiplicity.',
    derivation: 'Vieta’s root rules on $\\det(\\lambda I - A)$.',
    worked_example: 'If trace $= 7$ and $\\lambda_1 = 3$ for $2\\times 2$ $A$, then $\\lambda_2 = 4$.',
    common_mistakes: 'Applying det² instead of multiplying transformed eigenvalues.'
  },
  {
    subject: 'Engineering Mathematics', topic: 'Limits, Continuity and Differentiability', category: 'Limits & Calculus Rules', entry_type: 'Formula',
    title: 'Standard Limits & L’Hôpital’s Rule',
    expression: 'Trig Limit: $\\lim_{x \\to 0} \\frac{\\sin x}{x} = 1$\nEuler Limit: $\\lim_{x \\to \\infty} \\left(1 + \\frac{a}{x}\\right)^x = e^a$\nLog/Exp Limit: $\\lim_{x \\to 0} \\frac{e^x - 1}{x} = 1, \\quad \\lim_{x \\to 0} \\frac{\\ln(1+x)}{x} = 1$\nL’Hôpital ($0/0$ or $\\infty/\\infty$): $\\lim \\frac{f(x)}{g(x)} = \\lim \\frac{f\'(x)}{g\'(x)}$',
    variables: [{ sym: 'f, g', desc: 'Differentiable functions' }],
    explanation: 'Use L’Hôpital’s rule by differentiating top and bottom separately only when the form is $0/0$ or $\\infty/\\infty$. Standard trig and exp limits resolve quickly near 0.',
    when_to_use: 'Evaluating indeterminate limits.',
    conditions: 'Verify $0/0$ or $\\infty/\\infty$ first.',
    derivation: 'Cauchy’s Mean Value Theorem.',
    worked_example: '$\\lim_{x\\to 0}(e^x - 1)/x = 1$.',
    common_mistakes: 'Applying quotient rule during L’Hôpital.'
  },
  {
    subject: 'Engineering Mathematics', topic: 'Limits, Continuity and Differentiability', category: 'Derivatives & MVT', entry_type: 'Formula',
    title: 'Chain Rule & Mean Value Theorems',
    expression: 'Chain Rule: $\\frac{d}{dx} f(g(x)) = f\'(g(x)) \\cdot g\'(x)$\nRolle’s Theorem ($f(a)=f(b)$): $\\exists c \\in (a,b),\\; f\'(c) = 0$\nLagrange MVT: $f\'(c) = \\frac{f(b) - f(a)}{b - a}$',
    variables: [{ sym: 'c', desc: 'Point in (a, b)' }],
    explanation: 'Guarantees at least one point $c$ inside $(a, b)$ whose tangent slope matches the average chord slope. Requires continuity on $[a,b]$ and smoothness on $(a,b)$.',
    when_to_use: 'Slope existence and maxima/minima checks.',
    conditions: 'Continuous $[a,b]$, differentiable $(a,b)$.',
    derivation: 'Apply Rolle’s theorem to tilted chord difference.',
    worked_example: 'At local minimum, $f\'(c)=0$ and $f\'\'(c) > 0$.',
    common_mistakes: 'Using MVT across sharp corners like $|x|$.'
  },
  {
    subject: 'Engineering Mathematics', topic: 'Integration and Definite Integrals', category: 'Definite Integrals', entry_type: 'Formula',
    title: 'King’s Property & Newton-Leibniz Rule',
    expression: 'King’s Reflection: $\\int_a^b f(x)\\,dx = \\int_a^b f(a + b - x)\\,dx$\nZero Base Case: $\\int_0^a f(x)\\,dx = \\int_0^a f(a - x)\\,dx$\nLeibniz Derivative: $\\frac{d}{dx} \\int_{u(x)}^{v(x)} f(t)\\,dt = f(v(x))\\,v\'(x) - f(u(x))\\,u\'(x)$',
    variables: [{ sym: 'u, v', desc: 'Variable limits' }],
    explanation: 'Reflect limits using King’s rule to add symmetric fractions cleanly. Use Leibniz rule to differentiate integrals directly without finding an antiderivative.',
    when_to_use: 'Symmetric definite integrals and $0/0$ limits of integrals.',
    conditions: 'Continuous integrand.',
    derivation: 'Chain rule on $F(v(x)) - F(u(x))$.',
    worked_example: '$\\frac{d}{dx}\\int_0^{x^2} \\sin t\\,dt = 2x\\sin(x^2)$.',
    common_mistakes: 'Forgetting chain factors $v\'(x)$ and $u\'(x)$.'
  },
  {
    subject: 'Engineering Mathematics', topic: 'Probability and Conditional Probability', category: 'Probability & Bayes', entry_type: 'Formula',
    title: 'Conditional Probability & Bayes’ Theorem',
    expression: 'Conditional: $P(A \\mid B) = \\frac{P(A \\cap B)}{P(B)}$\nIndependent Events: $P(A \\cap B) = P(A)\\cdot P(B)$\nBayes’ Theorem: $P(A_i \\mid B) = \\frac{P(B \\mid A_i)\\,P(A_i)}{\\sum_j P(B \\mid A_j)\\,P(A_j)}$',
    variables: [{ sym: 'Aᵢ', desc: 'Mutually exclusive causes' }, { sym: 'B', desc: 'Observed event' }],
    explanation: 'Divide intersection by $P(B)$ to shrink the sample space to $B$. Bayes’ theorem reverses conditional direction after observing evidence $B$.',
    when_to_use: 'Urn, fault-diagnosis, and posterior probability problems.',
    conditions: '$P(B) > 0$; hypotheses $\{A_i\}$ partition sample space.',
    derivation: 'Expand $P(A_i \\cap B)$ both ways.',
    worked_example: 'Independent $A, B$: $P(A \\mid B) = P(A)$.',
    common_mistakes: 'Confusing disjoint events with independent events.'
  },
  {
    subject: 'Engineering Mathematics', topic: 'Random Variables and Distributions', category: 'Expectation & Variance', entry_type: 'Formula',
    title: 'Expectation, Variance & Standard Deviation',
    expression: 'Linearity: $E[aX + b] = aE[X] + b$\nVariance Shortcut: $\\text{Var}(X) = E[X^2] - (E[X])^2$\nVariance Scaling: $\\text{Var}(aX + b) = a^2\\,\\text{Var}(X)$\nStandard Dev: $\\sigma = \\sqrt{\\text{Var}(X)}$',
    variables: [{ sym: 'X', desc: 'Random variable' }, { sym: 'a, b', desc: 'Constants' }],
    explanation: 'Adding constant $+b$ shifts the mean by $+b$ without changing Variance or SD. Scaling by $a$ multiplies Variance by $a^2$.',
    when_to_use: 'Finding mean, variance, and $E[X^2]$.',
    conditions: 'Finite second moment.',
    derivation: 'Expand $E[(X - \\mu)^2]$.',
    worked_example: 'If $\\text{Var}(X)=4$, $\\text{Var}(3X+5) = 9\\times 4 = 36$.',
    common_mistakes: 'Adding $b$ into variance.'
  },
  {
    subject: 'Engineering Mathematics', topic: 'Random Variables and Distributions', category: 'Standard Distributions', entry_type: 'Formula',
    title: 'Binomial, Poisson, Uniform, Exponential & Normal',
    expression: 'Binomial $B(n, p)$: $\\mu = np, \\quad \\sigma^2 = np(1 - p)$\nPoisson $\\text{Poi}(\\lambda)$: $\\mu = \\lambda, \\quad \\sigma^2 = \\lambda$\nUniform $U[a, b]$: $\\mu = \\frac{a+b}{2}, \\quad \\sigma^2 = \\frac{(b-a)^2}{12}$\nExponential $\\text{Exp}(\\lambda)$: $\\mu = \\frac{1}{\\lambda}, \\quad \\sigma^2 = \\frac{1}{\\lambda^2}$\nNormal $N(\\mu, \\sigma^2)$: $\\text{Mean} = \\text{Median} = \\text{Mode} = \\mu$',
    variables: [{ sym: 'n, p', desc: 'Trials & prob' }, { sym: 'λ', desc: 'Rate' }, { sym: 'a, b', desc: 'Interval' }],
    explanation: 'Quick step-by-step lookup of Mean ($\\mu$) and Variance ($\\sigma^2$) for all 5 core GATE probability distributions. Exponential and Geometric are memoryless.',
    when_to_use: 'Direct mean/variance and distribution matching.',
    conditions: 'Poisson sums add rates $\\lambda_1 + \\lambda_2$.',
    derivation: 'Moment generating integrals/sums.',
    worked_example: '100 fair flips: $\\mu = 50,\\; \\sigma^2 = 25,\\; \\sigma = 5$.',
    common_mistakes: 'Swapping $\\lambda$ and $1/\\lambda$ in Exponential.'
  },

  // ================= DIGITAL LOGIC =================
  {
    subject: 'Digital Logic', topic: 'Boolean Algebra and K-Maps', category: 'Boolean Algebra Identities', entry_type: 'Conceptual Rule',
    title: 'De Morgan’s Laws, Consensus & Absorption',
    expression: '(A + B)′ = A′B′   ·   (AB)′ = A′ + B′   ·   A + AB = A   ·   AB + A′C + BC = AB + A′C',
    variables: [{ sym: 'A, B, C', desc: 'Boolean variables ∈ {0, 1}' }],
    explanation: 'Fundamental Boolean simplification identities including the Consensus theorem.',
    when_to_use: 'Algebraic minimisation of switching functions and converting AND-OR to NAND/NOR.',
    conditions: 'Two-valued Boolean algebra.',
    derivation: 'BC = (A + A′)BC = ABC + A′BC, absorbed into AB and A′C.',
    worked_example: 'Simplify A + A′B = (A + A′)(A + B) = A + B.',
    common_mistakes: 'Forgetting to invert operators (+ ↔ ·) when applying De Morgan’s law.'
  },
  {
    subject: 'Digital Logic', topic: 'Boolean Algebra and K-Maps', category: 'Boolean Functions & K-Maps', entry_type: 'Formula',
    title: 'Boolean Functions & Self-Dual Count',
    expression: 'Total n-var Boolean functions = 2^(2^n)   ·   Self-dual functions = 2^(2^(n−1))',
    variables: [{ sym: 'n', desc: 'Number of Boolean input variables' }],
    explanation: 'An n-variable truth table has 2^n rows; each row independently chooses 0 or 1. Self-dual functions satisfy f(x̄) = f̄(x), pairing rows.',
    when_to_use: 'GATE counting questions on Boolean functions, self-dual, and neutral functions.',
    conditions: 'n ≥ 1.',
    derivation: '2^n rows pair into 2^(n−1) complementary pairs; choosing 1 value per pair fixes the other.',
    worked_example: 'For n = 3: total functions = 2⁸ = 256; self-dual = 2⁴ = 16.',
    common_mistakes: 'Writing 2^(n²) instead of 2^(2^n).'
  },
  {
    subject: 'Digital Logic', topic: 'Number Systems and Complements', category: 'Number Representation', entry_type: 'Formula',
    title: 'Signed Integer Ranges & IEEE-754 Single Precision',
    expression: '2s Comp (n-bit): [−2^(n−1), 2^(n−1)−1]   ·   IEEE-754 32-bit: (−1)^S × (1.M) × 2^(E − 127)',
    variables: [{ sym: 'S', desc: '1-bit sign' }, { sym: 'E', desc: '8-bit biased exponent (bias 127)' }, { sym: 'M', desc: '23-bit mantissa' }],
    explanation: 'Two’s complement gives unique zero and asymmetric negative bound; IEEE-754 single precision uses 1 sign + 8 exponent + 23 fraction bits.',
    when_to_use: 'Computing signed ranges, overflow detection, and decoding/encoding 32-bit floats.',
    conditions: 'Normalised IEEE-754 numbers have 1 ≤ E ≤ 254 (double precision: 11-bit exp, bias 1023, 52-bit mantissa).',
    derivation: 'Bias 127 = 2^(8−1) − 1 allows unsigned comparison of exponents.',
    worked_example: '8-bit 2s complement range: [−128, +127].',
    common_mistakes: 'Using bias 128 instead of 127 for 8-bit IEEE-754 exponent.'
  },
  {
    subject: 'Digital Logic', topic: 'Sequential Circuits, Flip-Flops and Counters', category: 'Sequential Circuits', entry_type: 'Formula',
    title: 'Flip-Flop Characteristic Equations & Mod-N Counter',
    expression: 'D: Q⁺=D · T: Q⁺=T⊕Q · JK: Q⁺=JQ′+K′Q · SR: Q⁺=S+R′Q (SR=0) · Min FFs = ⌈log₂ N⌉',
    variables: [{ sym: 'Q⁺', desc: 'Next state' }, { sym: 'N', desc: 'Modulus of counter' }],
    explanation: 'Characteristic equations determine next state from current state and inputs; ripple counter max frequency f_max = 1 / (n · t_pd).',
    when_to_use: 'Designing counters, finding max clock frequency, and deriving state tables.',
    conditions: 'S = R = 1 is forbidden in standard SR flip-flop.',
    derivation: 'n flip-flops yield 2^n states, requiring 2^n ≥ N.',
    worked_example: 'Mod-10 counter needs ⌈log₂ 10⌉ = 4 flip-flops (with 16 − 10 = 6 unused states).',
    common_mistakes: 'Using synchronous clock formula for ripple counter propagation delay (ripple adds n×t_pd).'
  },

  // ================= COA =================
  {
    subject: 'Computer Organization and Architecture', topic: 'ALU, Data Path and Control Unit', category: 'CPU Performance', entry_type: 'Formula',
    title: 'CPU Execution Time, CPI & Amdahl’s Law',
    expression: 'CPU Time = (IC × CPI) / Clock Rate   ·   Speedup = 1 / ((1 − f) + f / s)',
    variables: [{ sym: 'IC', desc: 'Instruction count' }, { sym: 'CPI', desc: 'Average cycles per instruction' }, { sym: 'f', desc: 'Enhanced fraction' }, { sym: 's', desc: 'Enhancement speedup' }],
    explanation: 'Core CPU performance equation and Amdahl’s Law bounding overall speedup when improving a fraction f of execution.',
    when_to_use: 'Comparing processors, weighted CPI calculations, and speedup problems.',
    conditions: 'f ∈ [0, 1]; s > 0.',
    derivation: 'Total cycles = ∑(ICᵢ × CPIᵢ); Speedup = T_old / T_new.',
    worked_example: 'If 40% of time is sped up 4×, Speedup = 1 / (0.6 + 0.4/4) = 1 / 0.7 ≈ 1.43.',
    common_mistakes: 'Multiplying by Clock Rate instead of dividing.'
  },
  {
    subject: 'Computer Organization and Architecture', topic: 'Instruction Pipelining and Hazards', category: 'Pipeline Timing', entry_type: 'Formula',
    title: 'Pipeline Cycle Time, Total Cycles & Speedup',
    expression: 't_pipe = max(tᵢ) + t_latch   ·   Cycles (n tasks, k stages) = k + (n − 1) + Stalls   ·   S = T_nonpipe / T_pipe',
    variables: [{ sym: 'k', desc: 'Pipeline stages' }, { sym: 'n', desc: 'Number of instructions' }, { sym: 't_latch', desc: 'Inter-stage register delay' }],
    explanation: 'Ideal pipeline throughput approaches 1 instruction per cycle as n → ∞, giving ideal speedup ≈ k when stages are balanced.',
    when_to_use: 'Computing pipeline execution time, CPI with stalls, and speedup over non-pipelined CPU.',
    conditions: 'Stage clock period is bottlenecked by the slowest stage plus latch overhead.',
    derivation: 'First instruction completes in k cycles; remaining n − 1 complete 1 per cycle absent stalls.',
    worked_example: '5-stage pipeline, 100 instructions, 20 stall cycles: total cycles = 5 + 99 + 20 = 124.',
    common_mistakes: 'Adding latch delay to non-pipelined execution time or forgetting the + (k − 1) fill cycles.'
  },
  {
    subject: 'Computer Organization and Architecture', topic: 'Cache and Memory Hierarchy', category: 'Cache & AMAT', entry_type: 'Formula',
    title: 'Cache Tag/Index/Offset Split & AMAT',
    expression: 'Offset = log₂(Block Size) · Index = log₂(Sets) · Tag = Addr − Index − Offset · AMAT = t_hit + MR × t_miss',
    variables: [{ sym: 'Sets', desc: 'Cache lines / Associativity k' }, { sym: 'MR', desc: 'Miss rate (1 − Hit rate)' }],
    explanation: 'Physical address bits split into Tag, Set Index, and Byte Offset; AMAT computes average memory latency.',
    when_to_use: 'Designing cache tag directory size and computing multi-level memory access latency.',
    conditions: 'Fully associative cache has 1 set (0 index bits); direct-mapped has k = 1.',
    derivation: 'AMAT = h·t_hit + (1−h)·(t_hit + t_miss) when cache and memory are accessed sequentially (or hit time included in miss penalty).',
    worked_example: '32-bit addr, 64 KB 4-way cache, 64 B block: Offset=6, Lines=1024, Sets=256 (Index=8), Tag=18 bits.',
    common_mistakes: 'Forgetting to multiply tag bits by number of lines + valid/dirty bits for total tag memory.'
  },

  // ================= PROGRAMMING & DATA STRUCTURES =================
  {
    subject: 'Programming and Data Structures', topic: 'Pointers, Arrays, Strings and Structures', category: 'Array Addressing', entry_type: 'Formula',
    title: '1D & 2D Array Address Calculation (Row/Col Major)',
    expression: 'Row-major A[i][j]: Base + ((i − L₁)·N₂ + (j − L₂)) × w   ·   Col-major: Base + ((j − L₂)·N₁ + (i − L₁)) × w',
    variables: [{ sym: 'N₁, N₂', desc: 'Rows and columns' }, { sym: 'L₁, L₂', desc: 'Lower index bounds' }, { sym: 'w', desc: 'Element byte size' }],
    explanation: 'Computes exact memory address of A[i][j] in contiguous row-major (C) or column-major (Fortran) layout.',
    when_to_use: 'GATE C & Data Structures array address calculation NATs.',
    conditions: 'Contiguous memory without row-pointer indirection.',
    derivation: 'Skip i − L₁ full rows of N₂ elements, then j − L₂ elements.',
    worked_example: 'int A[10][20] (0-indexed, w=4, Base=1000): &A[2][3] = 1000 + (2×20 + 3)×4 = 1172.',
    common_mistakes: 'Multiplying by number of rows instead of columns in row-major order.'
  },
  {
    subject: 'Programming and Data Structures', topic: 'Linked Lists, Stacks and Queues', category: 'Stack & Queue Properties', entry_type: 'Formula',
    title: 'Catalan Number (Stack Permutations) & Circular Queue',
    expression: 'Stack Permutations(n) = C(2n, n) / (n + 1)   ·   Circular Full: (rear + 1) % N == front',
    variables: [{ sym: 'n', desc: 'Number of distinct input items' }, { sym: 'N', desc: 'Array capacity of circular queue' }],
    explanation: 'The number of valid output permutations obtainable via a single stack (and number of unlabeled binary trees on n nodes) equals the n-th Catalan number.',
    when_to_use: 'Counting binary trees, balanced parentheses, and valid stack-sortable permutations.',
    conditions: 'Distinct elements pushed in fixed order 1..n.',
    derivation: 'Ballot problem reflection principle over 2n push/pop operations.',
    worked_example: 'For n = 4: C(8,4)/5 = 70/5 = 14 stack permutations.',
    common_mistakes: 'Writing 2^n instead of Catalan(n).'
  },
  {
    subject: 'Programming and Data Structures', topic: 'Trees, BST and AVL Trees', category: 'Tree & AVL Properties', entry_type: 'Formula',
    title: 'Binary Tree Leaf/Degree Relation & AVL Minimum Nodes',
    expression: 'n₀ = n₂ + 1   ·   Strict Tree: N = 2L − 1   ·   AVL Min Nodes: N(h) = N(h−1) + N(h−2) + 1',
    variables: [{ sym: 'n₀', desc: 'Leaf nodes' }, { sym: 'n₂', desc: 'Degree-2 nodes' }, { sym: 'h', desc: 'AVL height (single node h=0)' }],
    explanation: 'In any non-empty binary tree, leaves exceed degree-2 nodes by 1; AVL minimum nodes follow Fibonacci recurrence N(h) = F_{h+3} − 1.',
    when_to_use: 'Counting leaves, internal nodes, and worst-case height of an AVL tree.',
    conditions: 'Non-empty binary tree; AVL base N(0)=1, N(1)=2 (edge-height convention).',
    derivation: 'Sum of degrees/edges: |E| = N − 1 = n₁ + 2n₂ = n₀ + n₁ + n₂ − 1 ⇒ n₀ = n₂ + 1.',
    worked_example: 'An AVL tree of edge-height 4 has at least N(4) = N(3)+N(2)+1 = 7+4+1 = 12 nodes.',
    common_mistakes: 'Mixing up edge-height (root h=0) vs node-height (root h=1) conventions.'
  },
  {
    subject: 'Programming and Data Structures', topic: 'Binary Heaps and Hashing', category: 'Heaps & Hashing', entry_type: 'Formula',
    title: 'Complete Heap Height, Build-Heap & Hashing Probes',
    expression: 'Height = ⌊log₂ n⌋ · Build-Heap = Θ(n) · Chaining Unsuccessful Search = 1 + α (α = n/m)',
    variables: [{ sym: 'n', desc: 'Number of keys' }, { sym: 'm', desc: 'Hash table slots' }, { sym: 'α', desc: 'Load factor n/m' }],
    explanation: 'Bottom-up Build-Heap runs in linear time Θ(n); chaining expected search time depends on load factor α under simple uniform hashing.',
    when_to_use: 'Heap complexity, index formulas (parent ⌊(i−1)/2⌋, children 2i+1, 2i+2 for 0-based), and hashing analysis.',
    conditions: 'Simple uniform hashing assumption for O(1 + α).',
    derivation: '∑_{h=0}^{⌊log n⌋} ⌈n / 2^(h+1)⌉ · O(h) = O(n).',
    worked_example: 'With n = 1000 keys and m = 100 slots, α = 10.',
    common_mistakes: 'Assuming Build-Heap takes O(n log n) instead of O(n).'
  },

  // ================= ALGORITHMS =================
  {
    subject: 'Algorithms', topic: 'Algorithm Foundations: Pseudocode, Flowcharts, Loops and Recursion', category: 'Loop & Recursion Sums', entry_type: 'Formula',
    title: 'Arithmetic, Geometric & Logarithmic Loop Iteration Sums',
    expression: '∑_{i=1}^{n} i = n(n+1)/2   ·   for(j=1; j≤n; j*=k) ⇒ ⌊log_k n⌋ + 1 steps   ·   ∑_{i=0}^{m} 2ⁱ = 2^(m+1) − 1',
    variables: [{ sym: 'n', desc: 'Input loop bound' }, { sym: 'k > 1', desc: 'Multiplicative step factor' }],
    units: 'Operations / iterations (count)',
    explanation: 'Core summation identities used to convert pseudocode loops and recursion trees into exact iteration counts.',
    when_to_use: 'Counting exact print/increment operations in nested loops and recursive function calls.',
    when_not_to_use: 'Do not use n(n+1)/2 if inner loop variable doubles (j *= 2) instead of incrementing (+1).',
    conditions: 'n ≥ 1; multiplicative loop starts at j ≥ 1.',
    derivation: 'Gauss sum for arithmetic series; j = k^t ≤ n ⇒ t ≤ log_k n.',
    worked_example: 'for(i=1; i<=10; i++) for(j=1; j<=i; j++) runs 10×11/2 = 55 times.',
    common_mistakes: 'Off-by-one errors at boundary conditions (< n vs <= n).'
  },
  {
    subject: 'Algorithms', topic: 'Asymptotic Analysis and Recurrences', category: 'Asymptotic & Recurrences', entry_type: 'Formula',
    title: 'Master Theorem for Divide-and-Conquer',
    expression: 'T(n) = aT(n/b) + f(n) · Compare f(n) with n^(log_b a)',
    variables: [{ sym: 'a ≥ 1', desc: 'Subproblems' }, { sym: 'b > 1', desc: 'Subproblem shrink factor' }],
    explanation: 'Case 1: f(n) = O(n^(log_b a − ε)) ⇒ Θ(n^(log_b a)). Case 2: f(n) = Θ(n^(log_b a) log^k n) ⇒ Θ(n^(log_b a) log^(k+1) n). Case 3: f(n) = Ω(n^(log_b a + ε)) + regularity ⇒ Θ(f(n)).',
    when_to_use: 'Solving uniform divide-and-conquer recurrences.',
    conditions: 'Requires polynomial gap ε > 0 for Cases 1 and 3, and af(n/b) ≤ cf(n) for Case 3.',
    derivation: 'Summing work across recursion tree levels of height log_b n.',
    worked_example: 'T(n) = 4T(n/2) + n² log n: n^(log_2 4) = n², Case 2 (k=1) ⇒ Θ(n² log² n).',
    common_mistakes: 'Applying Case 3 when gap is only logarithmic (e.g. n log n vs n uses Case 2 with k=1, not Case 3).'
  },
  {
    subject: 'Algorithms', topic: 'Searching and Sorting Algorithms', category: 'Complexity Summary', entry_type: 'Algorithmic Property',
    title: 'Comparison Sorting Lower Bound & Core Complexities',
    expression: 'Comparison Sort Lower Bound: Ω(n log n)   ·   Merge: Θ(n log n)   ·   Quick Avg/Worst: Θ(n log n) / Θ(n²)',
    variables: [{ sym: 'n', desc: 'Input array length' }],
    explanation: 'Decision tree height for n! leaves is Ω(log₂(n!)) = Ω(n log n). Counting/Radix sort achieve O(n + k) without comparisons.',
    when_to_use: 'Comparing best/average/worst time, auxiliary space, and stability of sorting algorithms.',
    conditions: 'Comparison-based sorting model.',
    derivation: 'Stirling’s approximation: log₂(n!) = Θ(n log n).',
    worked_example: 'Insertion sort on nearly sorted array runs in Θ(n) time.',
    common_mistakes: 'Claiming Quicksort is O(n log n) worst-case (it is Θ(n²) unless median-of-medians pivot is used).'
  },
  {
    subject: 'Algorithms', topic: 'Graph Algorithms (BFS, DFS, MST, Shortest Paths)', category: 'Graph Complexities & MST', entry_type: 'Algorithmic Property',
    title: 'BFS/DFS, MST Cut Property & Shortest Paths',
    expression: 'BFS/DFS: O(V + E) · Kruskal: O(E log E) · Dijkstra (Binary Heap): O((V + E) log V) · Bellman-Ford: O(VE) · Floyd: O(V³)',
    variables: [{ sym: 'V', desc: 'Vertices' }, { sym: 'E', desc: 'Edges' }],
    explanation: 'Adj-list BFS/DFS runs in O(V+E); Dijkstra requires non-negative edge weights; Bellman-Ford detects negative cycles.',
    when_to_use: 'Choosing optimal graph algorithm and bounding runtime in sparse vs dense graphs.',
    conditions: 'Adjacency list representation (adjacency matrix makes BFS/DFS Θ(V²)).',
    derivation: 'Each vertex/edge visited O(1) times in BFS/DFS; E relaxations across V−1 passes in Bellman-Ford.',
    worked_example: 'Cut property: lightest edge crossing any cut (S, V−S) belongs to some MST (unique if edge weights distinct).',
    common_mistakes: 'Using Dijkstra on graphs with negative edge weights.'
  },

  // ================= THEORY OF COMPUTATION =================
  {
    subject: 'Theory of Computation', topic: 'Regular Expressions and Finite Automata (DFA/NFA)', category: 'Finite Automata & RE', entry_type: 'Conceptual Rule',
    title: 'Arden’s Theorem & NFA-to-DFA Bound',
    expression: 'R = Q + RP ⇒ R = QP* (if ε ∉ P)   ·   NFA(n states) ⇒ DFA(≤ 2ⁿ states)',
    variables: [{ sym: 'R, Q, P', desc: 'Regular expressions' }, { sym: 'n', desc: 'NFA state count' }],
    explanation: 'Arden’s theorem solves linear regular expression equations; subset construction powerset yields at most 2ⁿ DFA states.',
    when_to_use: 'Converting DFA to regular expression and bounding DFA state explosion.',
    conditions: 'P must not contain ε for unique solution QP*.',
    derivation: 'Repeated substitution R = Q + (Q + RP)P = Q + QP + RP².',
    worked_example: 'Language of strings over {0,1} where k-th symbol from right is 1 needs ≥ 2^k DFA states.',
    common_mistakes: 'Applying Arden’s theorem when P contains ε.'
  },
  {
    subject: 'Theory of Computation', topic: 'Context-Free Grammars and Pushdown Automata', category: 'CFL & Closure Properties', entry_type: 'Conceptual Rule',
    title: 'Chomsky Normal Form & Closure Matrix',
    expression: 'CNF derivation of length w (|w|=n ≥ 1) takes 2n − 1 steps   ·   CFL closed under: Union, Concat, Kleene*, Regular ∩',
    variables: [{ sym: 'n', desc: 'Non-empty string length' }],
    explanation: 'Every CNF parse tree for length n ≥ 1 has n − 1 binary non-terminal productions and n terminal productions = 2n − 1 steps. CFLs are NOT closed under intersection or complement.',
    when_to_use: 'Determining closure properties of Regular, DCFL, CFL, CSL, Recursive, and RE languages.',
    conditions: 'CFL ∩ Regular is ALWAYS CFL; DCFL is closed under complement, NOT union or intersection.',
    derivation: 'Full binary tree on n leaves has n − 1 internal nodes.',
    worked_example: '{aⁿbⁿcⁿ} = {aⁿbⁿc^k} ∩ {a^k bⁿcⁿ} proves CFL is not closed under intersection.',
    common_mistakes: 'Assuming DCFL is closed under union or CFL is closed under complement.'
  },
  {
    subject: 'Theory of Computation', topic: 'Turing Machines and Decidability', category: 'Decidability & Rice Theorem', entry_type: 'Conceptual Rule',
    title: 'Decidability & Rice’s Theorem',
    expression: 'L is Decidable iff L ∈ RE and L̄ ∈ RE   ·   Non-trivial semantic property of RE languages is Undecidable',
    variables: [{ sym: 'RE', desc: 'Recursively Enumerable languages' }],
    explanation: 'Post’s theorem links decidability to RE + co-RE; Rice’s theorem proves every non-trivial property of the language L(M) recognized by a TM M is undecidable.',
    when_to_use: 'Classifying TM decision problems (emptiness, finiteness, regularity of L(M), halting).',
    conditions: 'Rice’s theorem applies to semantic properties of L(M), NOT syntactic properties of M’s description (e.g., "M has 5 states" is decidable).',
    derivation: 'Dovetailing recognizers for L and L̄ halts on every input.',
    worked_example: 'Accepting whether a TM halts in ≤ 100 steps on blank tape is DECIDABLE (bounded simulation).',
    common_mistakes: 'Applying Rice’s theorem to syntactic questions about TM states or bounded step counts.'
  },

  // ================= COMPILER DESIGN =================
  {
    subject: 'Compiler Design', topic: 'Syntax Analysis (LL and LR Parsing)', category: 'Parsing Sets & Conflicts', entry_type: 'Conceptual Rule',
    title: 'FIRST, FOLLOW & LL(1) / LR Parser Hierarchy',
    expression: 'LL(1): FIRST(α) ∩ FIRST(β) = ∅ (and if α⇒*ε, FIRST(β) ∩ FOLLOW(A) = ∅)   ·   LR(0) ⊂ SLR(1) ⊂ LALR(1) ⊂ LR(1)',
    variables: [{ sym: 'A → α | β', desc: 'CFG productions' }],
    explanation: 'LL(1) requires disjoint lookahead sets and no left recursion; LR parsers increase lookahead precision from LR(0) up to canonical LR(1).',
    when_to_use: 'Testing LL(1), SLR(1), LALR(1), and CLR(1) membership and finding conflicts.',
    conditions: 'Every LL(1) and LR grammar is unambiguous.',
    derivation: 'SLR(1) reduces only on FOLLOW(A); LR(1) carries exact per-item lookaheads.',
    worked_example: 'Left-recursive grammar A → Aα | β is never LL(k) for any k.',
    common_mistakes: 'Assuming LALR(1) can create new shift-reduce conflicts when merging LR(1) cores (merging only creates reduce-reduce conflicts).'
  },
  {
    subject: 'Compiler Design', topic: 'Intermediate Code, Runtime and Optimisation', category: 'Data-Flow Analysis', entry_type: 'Formula',
    title: 'Live Variables & Available Expressions Equations',
    expression: 'Liveness (Backward): IN[B] = use[B] ∪ (OUT[B] − def[B])   ·   Avail Expr (Forward): OUT[B] = e_gen[B] ∪ (IN[B] − e_kill[B])',
    variables: [{ sym: 'B', desc: 'Basic block' }, { sym: 'IN, OUT', desc: 'Entry and exit data-flow sets' }],
    explanation: 'Liveness flows backward using union (may); Available Expressions flows forward using intersection (must) for common subexpression elimination.',
    when_to_use: 'Register allocation, dead code elimination, and data-flow fixed-point questions.',
    conditions: 'Computed over Control Flow Graph (CFG) basic blocks.',
    derivation: 'Meet operator: ∪ for any-path (may) problems; ∩ for all-path (must) problems.',
    worked_example: 'A variable is live at exit of B iff it is live at entry of at least one successor S of B: OUT[B] = ∪_{S∈succ(B)} IN[S].',
    common_mistakes: 'Mixing up forward vs backward direction or ∪ vs ∩ meet operator.'
  },

  // ================= OPERATING SYSTEMS =================
  {
    subject: 'Operating Systems', topic: 'CPU Scheduling', category: 'Scheduling Metrics', entry_type: 'Formula',
    title: 'Turnaround, Waiting, Response Time & Utilization',
    expression: 'TAT = CT − AT   ·   WT = TAT − BT   ·   CPU Util = 1 − pⁿ (n processes, I/O wait p)',
    variables: [{ sym: 'CT', desc: 'Completion time' }, { sym: 'AT', desc: 'Arrival time' }, { sym: 'BT', desc: 'Burst time' }, { sym: 'p', desc: 'I/O wait fraction' }],
    explanation: 'Core CPU scheduling metrics plus probabilistic multiprogramming CPU utilization model.',
    when_to_use: 'Gantt chart calculations for FCFS, SJF, SRTF, and Round Robin.',
    conditions: 'pⁿ assumes independent I/O wait probabilities across n processes.',
    derivation: 'CPU idle only when all n processes wait on I/O simultaneously (probability pⁿ).',
    worked_example: 'If AT=2, BT=5, CT=10: TAT = 10−2 = 8, WT = 8−5 = 3.',
    common_mistakes: 'Using CT − BT for waiting time when AT > 0.'
  },
  {
    subject: 'Operating Systems', topic: 'Deadlocks', category: 'Deadlock Bounds', entry_type: 'Formula',
    title: 'Minimum Resources for Deadlock-Free Allocation',
    expression: 'Max safe instances without deadlock: R ≥ ∑_{i=1}^{n} (Needᵢ − 1) + 1',
    variables: [{ sym: 'n', desc: 'Number of processes' }, { sym: 'Needᵢ', desc: 'Max resources required by process i' }],
    explanation: 'In the worst case, each process holds Needᵢ − 1 instances; 1 additional resource guarantees at least one process finishes and releases all held resources.',
    when_to_use: 'GATE NAT questions asking minimum identical resource units to guarantee deadlock freedom.',
    conditions: 'Single resource type with identical interchangeable units.',
    derivation: 'Pigeonhole principle on resource allocation.',
    worked_example: '3 processes each needing 4 tape drives: minimum drives = 3×(4−1) + 1 = 10.',
    common_mistakes: 'Writing ∑Needᵢ instead of ∑(Needᵢ − 1) + 1.'
  },
  {
    subject: 'Operating Systems', topic: 'Memory Management and Virtual Memory', category: 'Paging & TLB', entry_type: 'Formula',
    title: 'Page Table Size, TLB EAT & Page Fault EAT',
    expression: 'EAT_TLB = h(t_TLB + t_mem) + (1−h)(t_TLB + (L+1)t_mem)   ·   EAT_PF = (1−p)t_mem + p·t_pf',
    variables: [{ sym: 'h', desc: 'TLB hit ratio' }, { sym: 'L', desc: 'Page table levels' }, { sym: 'p', desc: 'Page fault rate' }],
    explanation: 'Calculates effective memory access time with multi-level page tables and page-fault service overhead.',
    when_to_use: 'Virtual memory latency and page table sizing numericals.',
    conditions: 'Sequential TLB lookup before memory access (for parallel lookup, miss omits extra t_TLB only if specified).',
    derivation: 'Weighted average of hit and miss latencies.',
    worked_example: '1-level paging, h=0.9, t_TLB=10ns, t_mem=100ns: EAT = 0.9(110) + 0.1(210) = 120 ns.',
    common_mistakes: 'Using 1 extra memory access instead of L extra accesses for an L-level page table.'
  },

  // ================= DATABASES =================
  {
    subject: 'Databases', topic: 'Functional Dependencies and Normalisation', category: 'Normalisation & Decomposition', entry_type: 'Conceptual Rule',
    title: '3NF, BCNF & Lossless Join Test',
    expression: 'R → (R₁, R₂) is lossless iff (R₁ ∩ R₂) → R₁ or (R₁ ∩ R₂) → R₂',
    variables: [{ sym: 'R₁, R₂', desc: 'Decomposed sub-relations' }],
    explanation: 'A binary decomposition is lossless iff their common attributes form a superkey of at least one decomposed relation.',
    when_to_use: 'Verifying lossless join and checking 2NF / 3NF / BCNF.',
    conditions: 'Valid for binary decomposition under given FD set F.',
    derivation: 'Chase algorithm / natural join uniqueness over shared key.',
    worked_example: 'BCNF guarantees lossless decomposition, whereas 3NF guarantees lossless AND dependency-preserving decomposition.',
    common_mistakes: 'Checking (R₁ ∩ R₂)⁺ contains R instead of either R₁ or R₂.'
  },
  {
    subject: 'Databases', topic: 'File Organisation, Indexing and B+ Trees', category: 'B+ Tree Order', entry_type: 'Formula',
    title: 'Order of B-Tree and B+ Tree Nodes',
    expression: 'B+ Internal: p·P_b + (p−1)·K ≤ B   ·   B+ Leaf: p_leaf·(K + P_r) + P_b ≤ B',
    variables: [{ sym: 'B', desc: 'Disk block size (bytes)' }, { sym: 'K', desc: 'Search key size' }, { sym: 'P_b', desc: 'Block pointer' }, { sym: 'P_r', desc: 'Record pointer' }],
    explanation: 'Maximum fanout p is determined by packing p block pointers and p − 1 keys into one disk block; B+ leaf nodes store record pointers and 1 sibling block pointer.',
    when_to_use: 'GATE DBMS NAT problems computing maximum order or minimum tree height.',
    conditions: 'Non-spanning fixed-size block records.',
    derivation: 'Sum of byte sizes ≤ block size B.',
    worked_example: 'B=512B, K=10B, P_b=6B: 6p + 10(p−1) ≤ 512 ⇒ 16p ≤ 522 ⇒ p = 32.',
    common_mistakes: 'Including record pointers P_r in B+ internal nodes (internal nodes in B+ trees store NO record pointers).'
  },

  // ================= COMPUTER NETWORKS =================
  {
    subject: 'Computer Networks', topic: 'OSI, TCP/IP and Switching', category: 'Delay & Bandwidth', entry_type: 'Formula',
    title: 'Transmission Delay, Propagation Delay & BDP',
    expression: 'T_t = L / R   ·   T_p = d / v   ·   BDP = R × RTT (or R × T_p)',
    variables: [{ sym: 'L', desc: 'Packet size (bits)' }, { sym: 'R', desc: 'Link bandwidth (bps)' }, { sym: 'd', desc: 'Distance (m)' }, { sym: 'v', desc: 'Propagation speed (m/s)' }],
    explanation: 'Transmission delay puts bits onto the wire; propagation delay travels across physical medium; BDP measures bits in flight.',
    when_to_use: 'Packet switching delay, pipelining, and sliding-window sizing.',
    conditions: 'Watch units carefully: 1 Mbps = 10⁶ bps (networking), 1 KB = 1024 B (unless decimal stated).',
    derivation: 'Time = Bits / Rate and Time = Distance / Speed.',
    worked_example: '1000-byte packet on 8 Mbps link: T_t = 8000 / (8×10⁶) = 1 ms.',
    common_mistakes: 'Using 2²⁰ instead of 10⁶ for Mbps link rates.'
  },
  {
    subject: 'Computer Networks', topic: 'Data Link Layer, Framing, Error Control and MAC', category: 'Sliding Window & MAC', entry_type: 'Formula',
    title: 'Stop-and-Wait, Sliding Window & CSMA/CD Minimum Frame',
    expression: 'η_SW = 1/(1+2a) · η_W = min(1, W/(1+2a)) · CSMA/CD: T_t ≥ 2·T_p · GBN Max W = 2^k − 1 · SR Max W = 2^(k−1)',
    variables: [{ sym: 'a', desc: 'T_p / T_t' }, { sym: 'W', desc: 'Sender window size' }, { sym: 'k', desc: 'Sequence number bits' }],
    explanation: 'Governs link utilization and maximum sender window without sequence wrap-around ambiguity; CSMA/CD requires transmission time ≥ RTT to detect collisions.',
    when_to_use: 'ARQ efficiency, optimal sequence bits, and Ethernet frame length numericals.',
    conditions: 'Zero processing/ACK transmission time unless stated; half-duplex shared channel for CSMA/CD.',
    derivation: '1 frame sent per T_t + 2T_p cycle in Stop-and-Wait.',
    worked_example: 'To get 100% efficiency when a = 4, W ≥ 1 + 2(4) = 9 frames (needs 4 seq bits for GBN).',
    common_mistakes: 'Using 2^k − 1 for Selective Repeat (SR max window is 2^(k−1)).'
  },
  {
    subject: 'Computer Networks', topic: 'IP Addressing, Subnetting and Routing', category: 'IP & Fragmentation', entry_type: 'Formula',
    title: 'CIDR Usable Hosts & IPv4 Fragmentation',
    expression: 'Usable Hosts(/n) = 2^(32−n) − 2   ·   Fragment Payload ≤ ⌊(MTU − Header)/8⌋ × 8   ·   Offset = BytePos / 8',
    variables: [{ sym: 'n', desc: 'CIDR prefix length' }, { sym: 'MTU', desc: 'Maximum Transmission Unit (bytes)' }],
    explanation: 'Every non-last IPv4 fragment payload must be a multiple of 8 bytes because Fragment Offset counts in 8-byte units.',
    when_to_use: 'Subnetting, CIDR aggregation, and IPv4 fragmentation tables.',
    conditions: 'Standard 20-byte IPv4 header unless IP options are present.',
    derivation: '13-bit Fragment Offset field addresses 65535-byte max datagram in 8-byte blocks.',
    worked_example: 'MTU = 1500, Header = 20 ⇒ max data = ⌊1480/8⌋ × 8 = 1480 bytes.',
    common_mistakes: 'Forgetting the multiple-of-8 alignment rule when MTU − Header is not divisible by 8.'
  },
  {
    subject: 'Computer Networks', topic: 'TCP, UDP and Congestion Control', category: 'TCP Congestion Control', entry_type: 'Formula',
    title: 'TCP Slow Start, AIMD & Wrap-Around Time',
    expression: 'Slow Start: cwnd doubles each RTT · AIMD: cwnd += 1 MSS/RTT · Timeout: ssthresh = cwnd/2, cwnd = 1 MSS · 3-DupACK: cwnd = ssthresh',
    variables: [{ sym: 'cwnd', desc: 'Congestion window (MSS)' }, { sym: 'ssthresh', desc: 'Slow-start threshold' }],
    explanation: 'Describes TCP Reno congestion window evolution across RTTs; 32-bit TCP sequence space wraps after 2³² bytes.',
    when_to_use: 'Tracing cwnd across RTT rounds and computing TCP sequence wrap-around time.',
    conditions: 'TCP Reno model (3 duplicate ACKs trigger fast recovery; timeout resets cwnd to 1 MSS).',
    derivation: 'Exponential increase adds 1 MSS per ACK during slow start.',
    worked_example: 'At 1 Gbps, 2³² bytes wrap around in 2³⁵ / 10⁹ ≈ 34.36 seconds.',
    common_mistakes: 'Resetting cwnd to 1 MSS on 3 duplicate ACKs (Reno halves cwnd on 3 dup ACKs; resets to 1 only on timeout).'
  },

  // ================= GENERAL APTITUDE =================
  {
    subject: 'General Aptitude', topic: 'Percentages, Ratios and Averages', category: 'Quantitative Shortcuts', entry_type: 'Formula',
    title: 'Successive Percentage & Average Speed',
    expression: 'Net % = a + b + (ab / 100)   ·   Avg Speed (equal distances) = 2xy / (x + y)',
    variables: [{ sym: 'a, b', desc: 'Signed percentage changes' }, { sym: 'x, y', desc: 'Speeds for equal-distance legs' }],
    units: '% and km/h (or consistent speed units)',
    explanation: 'Computes compounded percentage changes and harmonic-mean average speed.',
    when_to_use: 'Quick quantitative aptitude calculations.',
    when_not_to_use: 'Do not use 2xy/(x+y) when travel TIMES are equal; use arithmetic mean (x+y)/2 instead.',
    conditions: '2xy/(x+y) applies strictly when distances of both legs are equal.',
    derivation: 'Total Distance / Total Time = 2d / (d/x + d/y) = 2xy/(x+y).',
    worked_example: '40 km/h forward, 60 km/h return ⇒ 2(40)(60)/100 = 48 km/h.',
    common_mistakes: 'Taking arithmetic mean (x+y)/2 for equal distances.'
  },
  {
    subject: 'General Aptitude', topic: 'Time, Work, Speed and Data Interpretation', category: 'Work & Relative Speed', entry_type: 'Formula',
    title: 'Combined Work Rate & Relative Speed',
    expression: '1 / T_both = 1 / t₁ + 1 / t₂   ·   Relative Speed: |v₁ − v₂| (same dir),  v₁ + v₂ (opposite dir)',
    variables: [{ sym: 't₁, t₂', desc: 'Individual completion times' }, { sym: 'v₁, v₂', desc: 'Object speeds' }],
    units: 'Time (hours/days), Speed (m/s or km/h)',
    explanation: 'Individual work rates add linearly when workers collaborate independently.',
    when_to_use: 'Pipes, cisterns, work-sharing, and train crossing problems.',
    when_not_to_use: 'Do not add times directly (T_both ≠ t₁ + t₂).',
    conditions: 'Constant independent work rates.',
    derivation: 'Work done per unit time = 1/t₁ + 1/t₂.',
    worked_example: 'A finishes in 6 days, B in 3 days ⇒ 1/T = 1/6 + 1/3 = 1/2 ⇒ T = 2 days.',
    common_mistakes: 'Converting km/h to m/s wrongly (multiply by 5/18, not 18/5).'
  },

  // ================= ADDITIONAL VERIFIED SYLLABUS FORMULAS =================
  {
    subject: 'Engineering Mathematics', topic: 'Probability and Conditional Probability', category: 'Probability Laws', entry_type: 'Formula',
    title: 'Total Probability Theorem & Covariance',
    expression: 'Total Probability: $P(B) = \\sum_i P(B \\mid A_i)\\,P(A_i)$\nCovariance: $\\text{Cov}(X, Y) = E[XY] - E[X]E[Y]$\nSum Variance: $\\text{Var}(X \\pm Y) = \\text{Var}(X) + \\text{Var}(Y) \\pm 2\\,\\text{Cov}(X,Y)$',
    variables: [{ sym: 'Aᵢ', desc: 'Partition of sample space' }, { sym: 'X, Y', desc: 'Random variables' }],
    units: 'Dimensionless probability ∈ [0, 1]; Cov in units(X)·units(Y)',
    explanation: 'Breaks $P(B)$ down across mutually exclusive cases. Covariance equals 0 when variables are independent.',
    when_to_use: 'Marginal probability and dependent variances.',
    when_not_to_use: 'Cov = 0 does not guarantee independence.',
    conditions: '$\\{A_i\\}$ partition sample space.',
    derivation: '$B = \\bigcup (B \\cap A_i)$.',
    worked_example: 'Independent $X, Y \\implies \\text{Cov}(X, Y) = 0$.',
    common_mistakes: 'Assuming $\\text{Cov}=0$ always implies independence.'
  },
  {
    subject: 'Digital Logic', topic: 'Combinational Circuits', category: 'Adders & MUX/Decoders', entry_type: 'Formula',
    title: 'Full Adder, Carry-Lookahead & MUX Sizing',
    expression: 'Sum = A ⊕ B ⊕ C_in · C_out = AB + C_in(A ⊕ B) · CLA: Gᵢ = AᵢBᵢ, Pᵢ = Aᵢ ⊕ Bᵢ · 2ⁿ:1 MUX implements any (n+1)-var fn',
    variables: [{ sym: 'Gᵢ, Pᵢ', desc: 'Carry generate and propagate' }, { sym: 'n', desc: 'Select lines of MUX' }],
    units: 'Binary logic {0, 1}; propagation delay in ns',
    explanation: 'Full adder boolean equations, Carry-Lookahead parallel carry generation, and universal MUX synthesis capability.',
    when_to_use: 'Combinational delay, adder gate count, and MUX/decoder function realisation.',
    when_not_to_use: 'CLA delay formula assumes fan-in limits of gates are respected.',
    conditions: 'Any (n+1)-variable function needs a 2ⁿ:1 MUX plus at most one inverter.',
    derivation: 'C_{i+1} = Gᵢ + Pᵢ·Cᵢ expands recursively without ripple wait.',
    worked_example: 'A 4:1 MUX (2 select lines) can implement ANY 3-variable Boolean function.',
    common_mistakes: 'Saying a 2ⁿ:1 MUX only implements n-variable functions (it handles n+1 using 1 data input variable + inverter).'
  },
  {
    subject: 'Computer Organization and Architecture', topic: 'Instruction Formats and Addressing Modes', category: 'Instruction Encoding', entry_type: 'Formula',
    title: 'Expanding Opcode Instruction Count & Effective Address',
    expression: 'Remaining Opcode Slots = (2^k − Used_k) × 2^m   ·   PC-Relative EA = PC_next + Offset',
    variables: [{ sym: 'k', desc: 'Primary opcode bits' }, { sym: 'm', desc: 'Address field bits freed per shorter format' }],
    units: 'Instructions (count) / Address (bytes or words)',
    explanation: 'Expanding opcodes borrow unused opcode prefixes from 2-address instructions to encode 1-address or 0-address instructions.',
    when_to_use: 'GATE COA instruction encoding and branch target effective address problems.',
    when_not_to_use: 'PC-relative offset adds to UPDATED PC (address of next instruction), not current instruction address.',
    conditions: 'Fixed instruction word length with variable address-field count.',
    derivation: 'Each unused k-bit prefix expands into 2^m distinct sub-opcodes.',
    worked_example: '16-bit instruction, 4-bit reg (max 16 regs): 15 two-reg instructions leave (16−15)×16 = 16 one-reg slots.',
    common_mistakes: 'Adding branch offset to current PC instead of incremented PC.'
  },
  {
    subject: 'Computer Organization and Architecture', topic: 'I/O Interface, Interrupts and DMA', category: 'Disk & DMA Performance', entry_type: 'Formula',
    title: 'Disk Access Time & DMA CPU Stall Overhead',
    expression: 'T_disk = Seek Time + Avg Rotational Latency (0.5 / RPM_sec) + Transfer Time   ·   DMA Stall % = (WordTime_mem / WordBuildTime_IO) × 100',
    variables: [{ sym: 'RPM_sec', desc: 'Rotations per second' }],
    units: 'Time (ms or µs); Stall (%)',
    explanation: 'Average rotational latency equals half a revolution; DMA cycle stealing pauses CPU only during memory bus word writes.',
    when_to_use: 'Secondary storage latency and DMA vs Interrupt CPU overhead comparison.',
    when_not_to_use: 'Cycle-stealing formula differs from Burst-mode DMA where CPU is blocked for entire block transfer.',
    conditions: 'Uniform random sector access for 0.5 revolution average.',
    derivation: 'Average wait over [0, T_rot] is T_rot / 2.',
    worked_example: 'At 6000 RPM (100 RPS), 1 rotation = 10 ms ⇒ avg rotational latency = 5 ms.',
    common_mistakes: 'Using full rotation time instead of half rotation time for average rotational latency.'
  },
  {
    subject: 'Programming and Data Structures', topic: 'Graphs (Representation and Properties)', category: 'Graph Storage & Degrees', entry_type: 'Formula',
    title: 'Adjacency Matrix vs Adjacency List Space',
    expression: 'Matrix Space = Θ(V²) · List Space = Θ(V + E) · Undirected Degree Sum = 2E · Directed: ∑in = ∑out = E',
    variables: [{ sym: 'V', desc: 'Vertex count' }, { sym: 'E', desc: 'Edge count' }],
    units: 'Memory words/bits; count of edges',
    explanation: 'Adjacency matrix checks edge (u,v) in O(1) at Θ(V²) space cost; adjacency list stores sparse graphs compactly in Θ(V + E).',
    when_to_use: 'Analyzing space and edge-lookup complexity of graph algorithms.',
    when_not_to_use: 'Adjacency matrix is inefficient for sparse graphs (E ≪ V²).',
    conditions: 'Simple graph or multigraph.',
    derivation: 'V vertex heads + 2E list nodes (undirected) or E list nodes (directed).',
    worked_example: 'Graph with V=1000, E=2000: Matrix uses 10⁶ entries; List uses ~5000 entries.',
    common_mistakes: 'Assuming adjacency matrix space depends on E (it is always Θ(V²)).'
  },
  {
    subject: 'Algorithms', topic: 'Divide and Conquer & Greedy Algorithms', category: 'Greedy & Huffman', entry_type: 'Algorithmic Property',
    title: 'Huffman Coding Complexity & Expected Length',
    expression: 'Time (Min-Heap) = O(n log n)   ·   Avg Code Length L = ∑ᵢ pᵢ · lᵢ   ·   Internal Nodes = n − 1 (for n leaves)',
    variables: [{ sym: 'n', desc: 'Alphabet size' }, { sym: 'pᵢ', desc: 'Symbol probability' }, { sym: 'lᵢ', desc: 'Codeword bit length' }],
    units: 'Bits per symbol; Time operations',
    explanation: 'Huffman coding builds an optimal prefix-free binary tree by repeatedly merging the two lowest-frequency symbols.',
    when_to_use: 'Variable-length lossless prefix encoding and optimal merge patterns.',
    when_not_to_use: 'If symbols are already sorted by frequency, two-queue Huffman runs in O(n), not O(n log n).',
    conditions: 'Prefix-free variable-length binary code.',
    derivation: 'Greedy exchange argument on two lowest-frequency leaves at maximum depth.',
    worked_example: 'Frequencies {5, 9, 12, 13, 16, 45}: total weighted merge cost = 224.',
    common_mistakes: 'Forgetting total weighted external path length equals sum of all internal merge node weights.'
  },
  {
    subject: 'Algorithms', topic: 'Dynamic Programming', category: 'DP Recurrences & Complexities', entry_type: 'Formula',
    title: '0/1 Knapsack, LCS & Matrix Chain Multiplication',
    expression: '0/1 Knapsack: O(nW) · LCS: O(mn) · MCM: m[i,j] = min_{i≤k<j} (m[i,k] + m[k+1,j] + p_{i−1}p_k p_j) in O(n³)',
    variables: [{ sym: 'n, m', desc: 'Sequence/matrix counts' }, { sym: 'W', desc: 'Integer knapsack capacity' }],
    units: 'Operations / scalar multiplications',
    explanation: 'Core DP recurrences and table-filling complexities in GATE Algorithms.',
    when_to_use: 'Counting scalar multiplications in MCM, LCS lengths, and knapsack subproblem tables.',
    when_not_to_use: '0/1 Knapsack O(nW) is pseudo-polynomial (exponential in input bit length log W), unlike Fractional Knapsack greedy O(n log n).',
    conditions: 'Discrete integer weights for 0/1 Knapsack DP table.',
    derivation: 'Optimal substructure over split index k (MCM) or last item choice (Knapsack).',
    worked_example: 'Multiplying A(10×30) and B(30×5) costs 10×30×5 = 1500 scalar multiplications.',
    common_mistakes: 'Applying greedy value/weight ratio to 0/1 Knapsack (only optimal for Fractional Knapsack).'
  },
  {
    subject: 'Compiler Design', topic: 'Syntax-Directed Translation', category: 'Attribute Grammars', entry_type: 'Conceptual Rule',
    title: 'S-Attributed vs L-Attributed SDT Rules',
    expression: 'S-Attributed ⊂ L-Attributed · L-Attributed allows: Synthesized OR Inherited from parent / left-siblings only',
    variables: [{ sym: 'A → X₁X₂...Xₙ', desc: 'Grammar production' }],
    units: 'Conceptual classification',
    explanation: 'S-attributed definitions use ONLY synthesized attributes (evaluated bottom-up during LR parsing); L-attributed allow left-to-right inherited attributes (evaluated in one DFS / top-down pass).',
    when_to_use: 'Classifying SDTs and determining whether evaluation works in bottom-up LR or top-down LL parsing.',
    when_not_to_use: 'If an attribute of Xᵢ depends on right sibling Xⱼ (j > i), it is NEITHER S-attributed nor L-attributed.',
    conditions: 'Acyclic attribute dependency graph.',
    derivation: 'Left-to-right depth-first traversal visits parent and left siblings before Xᵢ.',
    worked_example: 'Postfix translation {print("+")} at production end is S-attributed.',
    common_mistakes: 'Allowing right-sibling dependency inside L-attributed SDT.'
  },
  {
    subject: 'Operating Systems', topic: 'Processes, Threads and System Calls', category: 'Process Creation', entry_type: 'Formula',
    title: 'Nested fork() Process Count',
    expression: 'Total Processes (n sequential fork() calls) = 2ⁿ   ·   Child Processes Created = 2ⁿ − 1',
    variables: [{ sym: 'n', desc: 'Number of unconditional sequential fork() calls' }],
    units: 'Processes (count)',
    explanation: 'Each unconditional fork() doubles the number of active processes in the process tree.',
    when_to_use: 'Counting total or child processes generated by sequential fork() statements.',
    when_not_to_use: 'Does NOT apply directly when fork() is inside short-circuit && / || boolean expressions—trace the exact process tree instead!',
    conditions: 'All fork() calls succeed and execute unconditionally.',
    derivation: '1 → 2 → 4 → ... → 2ⁿ processes across n steps.',
    worked_example: '3 consecutive fork(); calls create 2³ − 1 = 7 child processes (8 total).',
    common_mistakes: 'Counting the original parent process when the question asks for NEW child processes created.'
  },
  {
    subject: 'Operating Systems', topic: 'Process Synchronisation', category: 'Semaphore Invariants', entry_type: 'Formula',
    title: 'Counting Semaphore Value & Blocked Processes',
    expression: 'S_current = S_init + (#V / signal) − (#P / wait)   ·   Blocked Processes (when S < 0) = |S|',
    variables: [{ sym: 'S_init', desc: 'Initial semaphore value' }, { sym: '#V, #P', desc: 'Completed signal and wait calls' }],
    units: 'Integer semaphore count',
    explanation: 'Every P() decrements S by 1; every V() increments S by 1. Negative semaphore value magnitude equals queued blocked processes.',
    when_to_use: 'GATE OS NATs asking final semaphore count or number of blocked processes.',
    when_not_to_use: 'Binary semaphores only take values {0, 1} rather than negative counts.',
    conditions: 'Atomic P() and V() operations on a counting semaphore.',
    derivation: 'Conservation of semaphore permits.',
    worked_example: 'S_init = 10, followed by 6 P() and 4 V() ⇒ S = 10 + 4 − 6 = 8.',
    common_mistakes: 'Stopping S at 0 instead of going negative when counting blocked processes.'
  },
  {
    subject: 'Operating Systems', topic: 'File Systems and Disk Scheduling', category: 'Inodes & Disk Seek', entry_type: 'Formula',
    title: 'Unix Inode Max File Size & Disk Seek Movement',
    expression: 'Max Blocks = D + k + k² + k³   (k = BlockSize / PtrSize)   ·   Max File Size = Max Blocks × BlockSize',
    variables: [{ sym: 'D', desc: 'Direct block pointers' }, { sym: 'k', desc: 'Block pointers fitting in one index block' }],
    units: 'Bytes / KB / MB / GB',
    explanation: 'Computes maximum addressable file size in Unix inode with direct, single-indirect, double-indirect, and triple-indirect pointers.',
    when_to_use: 'GATE OS inode file-size NAT questions and SSTF/SCAN/C-SCAN seek calculations.',
    when_not_to_use: 'Bounded by disk address space if 32-bit block count overflows before triple-indirect limit.',
    conditions: 'Fixed block size and pointer size.',
    derivation: 'Each indirect level multiplies fanout by k = ⌊BlockSize / PtrSize⌋.',
    worked_example: 'Block=4KB, Ptr=4B ⇒ k=1024. 10 direct + 1 single + 1 double ⇒ (10 + 1024 + 1024²)×4KB ≈ 4 GB.',
    common_mistakes: 'Counting C-SCAN return jump in total seek movement unless the problem explicitly states return movement is counted.'
  },
  {
    subject: 'Databases', topic: 'Relational Algebra, Tuple Calculus and SQL', category: 'Join Cardinality', entry_type: 'Formula',
    title: 'Join Size Bounds & Relational Division',
    expression: '0 ≤ |R ⋈ S| ≤ |R|×|S|   ·   FK R→S (NOT NULL): |R ⋈ S| = |R|   ·   R(A,B) ÷ S(B) = π_A(R) − π_A((π_A(R)×S) − R)',
    variables: [{ sym: '|R|, |S|', desc: 'Tuple counts of relations R and S' }],
    units: 'Tuples (rows)',
    explanation: 'Bounds the output size of natural/equi-joins and defines relational division for universal ("for all") queries.',
    when_to_use: 'Estimating query result sizes and translating "for all" queries into relational algebra.',
    when_not_to_use: 'If FK allows NULLs, |R ⋈ S| can be less than |R| (tuples with NULL FK do not match).',
    conditions: 'Valid under set semantics (distinct tuples in relational algebra).',
    derivation: 'Every non-null foreign key in R matches exactly one primary key in S.',
    worked_example: 'R(100 rows) has non-null FK to S(20 rows) ⇒ |R ⋈ S| = 100.',
    common_mistakes: 'Assuming SQL retains set duplicates like RA (SQL is multiset/bag by default unless DISTINCT is used).'
  },
  {
    subject: 'Databases', topic: 'Transactions and Concurrency Control', category: 'Serializability & 2PL', entry_type: 'Conceptual Rule',
    title: 'Precedence Graph Test & Strict 2PL Properties',
    expression: 'Conflict Serializable ⇔ Precedence Graph is Acyclic (Topological Sort = Serial Order)   ·   Strict 2PL ⇒ Conflict Serializable + Cascadeless',
    variables: [{ sym: 'G(T, E)', desc: 'Directed graph of conflicting operations (RW, WR, WW)' }],
    units: 'Conceptual graph rule',
    explanation: 'Draw edge Tᵢ → Tⱼ whenever Tᵢ accesses a data item before a conflicting operation by Tⱼ; acyclicity characterizes conflict serializability.',
    when_to_use: 'Testing schedule serializability and checking 2PL/Strict-2PL guarantees.',
    when_not_to_use: 'A cyclic precedence graph does NOT rule out View Serializability (blind writes can be view-serializable yet not conflict-serializable).',
    conditions: 'Conflict pairs involve at least one Write on the same item by different transactions.',
    derivation: 'Swapping non-conflicting adjacent operations preserves result; cycles block topological ordering.',
    worked_example: 'Read-Read on same item by T₁ and T₂ creates NO conflict edge.',
    common_mistakes: 'Adding a conflict edge between two Read operations (R-R never conflicts).'
  },
  {
    subject: 'Computer Networks', topic: 'Data Link Layer, Framing, Error Control and MAC', category: 'Error Detection & Hamming', entry_type: 'Formula',
    title: 'Hamming Distance & Parity Bits',
    expression: 'Detect s-bit errors: d_min ≥ s + 1 · Correct t-bit errors: d_min ≥ 2t + 1 · Hamming Parity Bits r: 2ʳ ≥ m + r + 1',
    variables: [{ sym: 'd_min', desc: 'Minimum Hamming distance between codewords' }, { sym: 'm', desc: 'Data bits' }, { sym: 'r', desc: 'Parity bits' }],
    units: 'Bits',
    explanation: 'Minimum Hamming distance bounds guaranteed error detection and correction capability; CRC with degree-k generator appends k FCS bits.',
    when_to_use: 'Error detection/correction capacity and single-bit Hamming code overhead questions.',
    when_not_to_use: 'A single code cannot simultaneously achieve full s-bit detection AND t-bit correction unless d_min ≥ s + t + 1 (with s ≥ t).',
    conditions: 'Block code with fixed minimum Hamming distance d_min.',
    derivation: 'Sphere packing of radius t around valid codewords.',
    worked_example: 'To correct 1-bit and detect 2-bit errors simultaneously, d_min ≥ 2 + 1 + 1 = 4.',
    common_mistakes: 'Confusing detection threshold (s+1) with correction threshold (2t+1).'
  },
  ...GA_FORMULAS,
  ...EM_DL_EXTRA_FORMULAS,
  ...COA_PDS_EXTRA_FORMULAS,
  ...ALG_TOC_EXTRA_FORMULAS,
  ...CD_OS_EXTRA_FORMULAS,
  ...DB_CN_EXTRA_FORMULAS,
  ...GA_EXTRA_FORMULAS,
  ...GATE_ALL_SUBJECTS_FORMULAS
];

module.exports = { COMPLETE_FORMULAS };
