// Comprehensive Official-Aligned GATE General Aptitude Formula Handbook (KaTeX Formatted)
// Covers: A. Numerical Computation, B. Permutations & Combinations, C. Geometry & Mensuration,
// D. Elementary Statistics, E. Elementary Probability, F. Data Interpretation

const GA_FORMULAS = [
  // === A. NUMERICAL COMPUTATION ===
  {
    subject: 'General Aptitude', topic: 'Percentages, Ratios and Averages', category: 'A. Numerical Computation · Ratios & Percentages', entry_type: 'Formula',
    title: 'Percentages, Percentage Change & Successive Change',
    expression: '$$\\%\\text{ Change} = \\frac{\\text{New} - \\text{Old}}{\\text{Old}} \\times 100, \\qquad \\text{Net } \\% = a + b + \\frac{ab}{100}$$',
    variables: [{ sym: 'a, b', desc: 'Successive percentage changes (+ for increase, − for decrease)' }],
    units: 'Percentage (%)',
    explanation: 'Measures relative increase/decrease over the original base value, and combines two sequential percentage changes without recomputing intermediate totals.',
    when_to_use: 'Population changes, price hikes/markdowns, successive discounts, and DI table percentage growth.',
    when_not_to_use: 'Never use the new value as the denominator unless explicitly asked for reverse discount on selling price.',
    conditions: 'Base (Old) value ≠ 0; net formula iterates sequentially for 3+ changes.',
    derivation: '$$(1 + \\frac{a}{100})(1 + \\frac{b}{100}) - 1 = \\frac{a + b}{100} + \\frac{ab}{10000}$$',
    worked_example: 'Salary rises 25% then falls 20%: Net % = 25 − 20 + (25)(−20)/100 = 5 − 5 = 0% (back to original).',
    common_mistakes: 'Computing (+20% then −20%) as 0% instead of −4%.'
  },
  {
    subject: 'General Aptitude', topic: 'Percentages, Ratios and Averages', category: 'A. Numerical Computation · Ratios & Proportions', entry_type: 'Formula',
    title: 'Ratio, Direct/Inverse Proportion & Fractions',
    expression: '$$a:b = c:d \\iff ad = bc, \\qquad \\text{Direct: } \\frac{x_1}{y_1} = \\frac{x_2}{y_2}, \\qquad \\text{Inverse: } x_1 y_1 = x_2 y_2$$',
    variables: [{ sym: 'x, y', desc: 'Proportional quantities' }, { sym: 'a,b,c,d', desc: 'Terms of proportion (b,d ≠ 0)' }],
    units: 'Dimensionless ratio',
    explanation: 'Product of means equals product of extremes; direct variation keeps x/y constant, whereas inverse variation keeps xy constant.',
    when_to_use: 'Scaling mixtures, shared work/workers (workers ∝ 1/days), speeds at constant distance, and fraction-to-ratio comparisons.',
    when_not_to_use: 'Do not apply linear scaling when fixed overhead offsets exist (e.g. y = mx + c with c ≠ 0).',
    conditions: 'Non-zero denominators b, d, y₁, y₂.',
    derivation: 'From y = kx (direct ⇒ y/x = k) and y = k/x (inverse ⇒ xy = k).',
    worked_example: 'If 12 workers take 15 days, 18 workers take x = (12 × 15)/18 = 10 days (inverse proportion).',
    common_mistakes: 'Applying direct ratio instead of inverse ratio to worker-days or speed-time problems.'
  },
  {
    subject: 'General Aptitude', topic: 'Percentages, Ratios and Averages', category: 'A. Numerical Computation · Averages & Mixtures', entry_type: 'Formula',
    title: 'Arithmetic Average, Weighted Average & Alligation Rule',
    expression: '$$\\bar{x}_w = \\frac{\\sum_{i=1}^{k} w_i x_i}{\\sum_{i=1}^{k} w_i}, \\qquad \\frac{q_1}{q_2} = \\frac{p_2 - p_m}{p_m - p_1}$$',
    variables: [{ sym: 'w_i', desc: 'Group size or weight' }, { sym: 'p_1 < p_m < p_2', desc: 'Cheaper price, mean mixture value, dearer price' }],
    units: 'Same unit as averaged quantity',
    explanation: 'Weighted average scales each group mean by its count; alligation gives the mixing ratio q₁ : q₂ to obtain target mean p_m.',
    when_to_use: 'Combining two classes/solutions/alloys with known concentrations or prices.',
    when_not_to_use: 'Target mean p_m must lie strictly between p₁ and p₂.',
    conditions: 'p₁ ≤ p_m ≤ p₂; total weight ∑wᵢ > 0.',
    derivation: '$$\\frac{q_1 p_1 + q_2 p_2}{q_1 + q_2} = p_m \\implies q_1(p_m - p_1) = q_2(p_2 - p_m)$$',
    worked_example: 'Mix ₹40/kg rice and ₹70/kg rice to get ₹50/kg: Ratio = (70−50):(50−40) = 20:10 = 2:1.',
    common_mistakes: 'Taking unweighted mean (p₁ + p₂)/2 when quantities q₁ and q₂ differ.'
  },
  {
    subject: 'General Aptitude', topic: 'Profit, Loss, Discount and Interest', category: 'A. Numerical Computation · Commercial Arithmetic', entry_type: 'Formula',
    title: 'Profit, Loss & Marked Price Discount',
    expression: '$$\\%P = \\frac{SP - CP}{CP}\\times 100, \\qquad SP = MP\\left(1 - \\frac{d}{100}\\right), \\qquad \\frac{MP}{CP} = \\frac{100 + P\\%}{100 - d\\%}$$',
    variables: [{ sym: 'CP', desc: 'Cost Price' }, { sym: 'SP', desc: 'Selling Price' }, { sym: 'MP', desc: 'Marked / List Price' }, { sym: 'd\\%', desc: 'Discount %' }],
    units: 'Currency / Percentage',
    explanation: 'Profit/loss is always computed on Cost Price (CP), while discount is always computed on Marked Price (MP).',
    when_to_use: 'Pricing, markup/discount, and dishonest-weight GATE aptitude questions.',
    when_not_to_use: 'Never calculate profit % on Selling Price unless specifically asked.',
    conditions: 'CP > 0, MP > 0, 0 ≤ d < 100.',
    derivation: 'Equating SP = CP(1 + P/100) = MP(1 − d/100) directly gives MP/CP.',
    worked_example: 'Article costs ₹500, marked up for 20% discount to still earn 12% profit: MP = 500 × (112/80) = ₹700.',
    common_mistakes: 'Applying discount % directly onto CP instead of MP.'
  },
  {
    subject: 'General Aptitude', topic: 'Profit, Loss, Discount and Interest', category: 'A. Numerical Computation · Interest', entry_type: 'Formula',
    title: 'Simple Interest & Compound Interest',
    expression: '$$SI = \\frac{P \\cdot R \\cdot T}{100}, \\qquad A_{CI} = P\\left(1 + \\frac{R}{100k}\\right)^{kT}, \\qquad CI - SI_{2\\text{yr}} = P\\left(\\frac{R}{100}\\right)^2$$',
    variables: [{ sym: 'P', desc: 'Principal' }, { sym: 'R', desc: 'Annual rate (%)' }, { sym: 'T', desc: 'Time (years)' }, { sym: 'k', desc: 'Compounding periods per year (1=annual, 2=half-yearly, 4=quarterly)' }],
    units: 'Currency',
    explanation: 'Simple interest accrues only on initial principal P; compound interest compounds accumulated interest k times yearly.',
    when_to_use: 'Growth/depreciation, loan/investment returns, and 2-year CI vs SI difference.',
    when_not_to_use: 'For continuous compounding, use A = P e^{rT} instead.',
    conditions: 'Positive Principal P, rate R ≥ 0, non-negative time T.',
    derivation: 'For 2 years annual compounding, A − P = 2(PR/100) + P(R/100)² = SI + P(R/100)².',
    worked_example: 'Principal ₹10,000 at 10% p.a. for 2 years: CI − SI = 10000 × (10/100)² = ₹100.',
    common_mistakes: 'Forgetting to halve rate (R/2) and double time (2T) for half-yearly compounding.'
  },
  {
    subject: 'General Aptitude', topic: 'Time, Work, Speed and Data Interpretation', category: 'A. Numerical Computation · Work & Pipes', entry_type: 'Formula',
    title: 'Time, Work, Efficiency & Pipes / Cisterns',
    expression: '$$W = \\text{Rate} \\times \\text{Time}, \\qquad \\frac{1}{T_{\\text{net}}} = \\sum \\frac{1}{t_{\\text{inlet}}} - \\sum \\frac{1}{t_{\\text{outlet}}}, \\qquad M_1 D_1 H_1 = M_2 D_2 H_2$$',
    variables: [{ sym: 't_i', desc: 'Solo completion time' }, { sym: 'M, D, H', desc: 'Workers, days, hours per day (assuming uniform work W)' }],
    units: 'Hours / Days',
    explanation: 'Work rates add algebraically: inlets/workers have positive rates (+1/t), while leaks/drains subtract (−1/t).',
    when_to_use: 'Combined work schedules, alternating work days, pipes/cistern filling, and worker-hour scaling.',
    when_not_to_use: 'Cannot add completion times (t₁ + t₂) directly; must add 1-day/1-hour rates (1/t₁ + 1/t₂).',
    conditions: 'Constant individual work rates.',
    derivation: 'Total work W = 1 unit ⇒ fraction completed per day = 1/t.',
    worked_example: 'Pipe A fills in 6h, Pipe B empties in 12h: Net rate = 1/6 − 1/12 = 1/12 ⇒ fills in 12 hours.',
    common_mistakes: 'Adding times t₁ + t₂ instead of adding reciprocal work rates.'
  },
  {
    subject: 'General Aptitude', topic: 'Time, Work, Speed and Data Interpretation', category: 'A. Numerical Computation · Speed, Trains & Boats', entry_type: 'Formula',
    title: 'Speed, Relative Speed, Trains & Boats in Streams',
    expression: '$$v_{\\text{avg}} = \\frac{2xy}{x+y} \\text{ (equal dist)}, \\qquad v_{\\text{down}} = b + s, \\quad v_{\\text{up}} = b - s, \\qquad t_{\\text{cross}} = \\frac{L_1 + L_2}{v_{\\text{rel}}}$$',
    variables: [{ sym: 'b', desc: 'Boat speed in still water' }, { sym: 's', desc: 'Stream speed' }, { sym: 'L_1, L_2', desc: 'Train/bridge lengths' }],
    units: 'km/h (× 5/18 = m/s)',
    explanation: 'Opposite motion adds speeds (v₁ + v₂); same-direction motion subtracts speeds (|v₁ − v₂|). Crossing distance equals sum of object lengths.',
    when_to_use: 'Average speed over equal segments, two trains passing, and downstream/upstream boat trips.',
    when_not_to_use: 'Harmonic mean 2xy/(x+y) applies ONLY when distances of both legs are equal (if times are equal, use arithmetic mean (x+y)/2).',
    conditions: 'Uniform speed on each segment; b > s for upstream travel.',
    derivation: 'Total time T = d/x + d/y ⇒ v_avg = 2d / (d(1/x + 1/y)) = 2xy/(x+y).',
    worked_example: 'Train 150 m at 54 km/h (15 m/s) crosses 210 m bridge in (150 + 210)/15 = 360/15 = 24 s.',
    common_mistakes: 'Forgetting to convert km/h to m/s (multiply by 5/18) or omitting bridge length.'
  },
  {
    subject: 'General Aptitude', topic: 'Powers, Logarithms and Number Properties', category: 'A. Numerical Computation · Exponents & Logs', entry_type: 'Formula',
    title: 'Laws of Exponents & Logarithms',
    expression: '$$a^m a^n = a^{m+n}, \\quad \\log_b(xy) = \\log_b x + \\log_b y, \\quad \\log_b(x^k) = k\\log_b x, \\quad \\log_b a = \\frac{\\ln a}{\\ln b}$$',
    variables: [{ sym: 'a, x, y', desc: 'Positive real numbers' }, { sym: 'b', desc: 'Logarithm base (b > 0, b ≠ 1)' }],
    units: 'Real numbers',
    explanation: 'Exponents turn multiplication into addition of powers; logarithms invert exponentiation and convert bases cleanly via change of base.',
    when_to_use: 'Growth equations, compound exponents, algebraic simplification, and complexity/log equations in GA.',
    when_not_to_use: 'Never split log(x + y) as log(x) + log(y).',
    conditions: 'Positive arguments x > 0, y > 0 and base b > 0, b ≠ 1.',
    derivation: 'Let u = log_b x and v = log_b y so b^u = x, b^v = y ⇒ xy = b^{u+v}.',
    worked_example: 'Solve log₂(8x) = 5 ⇒ 8x = 2⁵ = 32 ⇒ x = 4.',
    common_mistakes: 'Confusing log(x/y) with log(x)/log(y) (correct: log x − log y).'
  },
  {
    subject: 'General Aptitude', topic: 'Powers, Logarithms and Number Properties', category: 'A. Numerical Computation · Divisibility & Remainders', entry_type: 'Formula',
    title: 'Division Algorithm, Modular Remainders & Divisibility',
    expression: '$$N = qD + r \\ (0 \\le r < D), \\qquad (a \\pm b)\\bmod m = ((a\\bmod m) \\pm (b\\bmod m))\\bmod m$$',
    variables: [{ sym: 'N', desc: 'Dividend integer' }, { sym: 'D', desc: 'Divisor (> 0)' }, { sym: 'r', desc: 'Remainder' }],
    units: 'Integers',
    explanation: 'Remainders are preserved under addition, subtraction, and multiplication modulo m, allowing huge powers like aⁿ mod m to be reduced via cycles/Euler-Fermat.',
    when_to_use: 'Last digit / remainder of large powers, divisibility rules (3, 9, 11), and cyclicity puzzles.',
    when_not_to_use: 'Division is NOT valid directly in mod arithmetic unless gcd(divisor, m) = 1.',
    conditions: 'Integer arithmetic with positive modulus m ≥ 1.',
    derivation: 'If a ≡ r₁ (mod m) and b ≡ r₂ (mod m), then ab = (k₁m + r₁)(k₂m + r₂) ≡ r₁r₂ (mod m).',
    worked_example: 'Find 7¹⁰⁰ mod 6: Since 7 ≡ 1 (mod 6), 7¹⁰⁰ ≡ 1¹⁰⁰ = 1 (mod 6).',
    common_mistakes: 'Leaving negative intermediate remainders without adding back modulus m.'
  },
  {
    subject: 'General Aptitude', topic: 'Powers, Logarithms and Number Properties', category: 'A. Numerical Computation · Series', entry_type: 'Formula',
    title: 'Arithmetic Progression (AP) & Geometric Progression (GP)',
    expression: '$$S_n^{\\text{AP}} = \\frac{n}{2}\\left(2a + (n-1)d\\right), \\qquad S_n^{\\text{GP}} = a\\frac{r^n - 1}{r - 1}, \\qquad S_\\infty^{\\text{GP}} = \\frac{a}{1 - r} \\ (|r| < 1)$$',
    variables: [{ sym: 'a', desc: 'First term' }, { sym: 'd', desc: 'Common difference' }, { sym: 'r', desc: 'Common ratio' }, { sym: 'n', desc: 'Number of terms' }],
    units: 'Numeric sum',
    explanation: 'Computes sums of linear (AP) and exponential (GP) number sequences, plus special sums ∑k = n(n+1)/2 and ∑k² = n(n+1)(2n+1)/6.',
    when_to_use: 'Sequence sums, bouncing-ball infinite series, and progression word problems.',
    when_not_to_use: 'Infinite GP sum formula applies ONLY when |r| < 1.',
    conditions: 'r ≠ 1 for finite GP fraction; |r| < 1 for infinite GP convergence.',
    derivation: 'Pair first + last terms in AP (Gauss method), or compute S − rS for GP.',
    worked_example: 'Infinite sum 12 + 6 + 3 + ... has a = 12, r = 0.5 ⇒ S_∞ = 12/(1 − 0.5) = 24.',
    common_mistakes: 'Using n terms when indexing starts at 0 (e.g. a + ar + ... + arⁿ has n + 1 terms).'
  },

  // === B. PERMUTATIONS & COMBINATIONS ===
  {
    subject: 'General Aptitude', topic: 'Permutations, Combinations and Binomial Basics', category: 'B. Permutations & Combinations', entry_type: 'Formula',
    title: 'Permutations, Combinations & Repetition Arrangements',
    expression: '$$^nP_r = \\frac{n!}{(n-r)!}, \\qquad ^nC_r = \\binom{n}{r} = \\frac{n!}{r!(n-r)!}, \\qquad \\text{Multiset: } \\frac{n!}{n_1! n_2! \\cdots n_k!}$$',
    variables: [{ sym: 'n', desc: 'Total objects' }, { sym: 'r', desc: 'Objects selected/arranged' }, { sym: 'n_i', desc: 'Count of identical items of type i' }],
    units: 'Positive integer count',
    explanation: 'Permutations count ordered arrangements; combinations count unordered selections; dividing by nᵢ! removes duplicates from identical items.',
    when_to_use: 'Counting committee selections, word anagrams, and ordered seating/digits problems.',
    when_not_to_use: 'Do not use n! when identical items exist or circular symmetry removes rotations.',
    conditions: '0 ≤ r ≤ n integers.',
    derivation: 'r positions can be filled in n(n−1)⋯(n−r+1) ways; dividing by r! removes internal ordering.',
    worked_example: 'Distinct words from "STATISTICS" (10 letters: S×3, T×3, I×2): 10!/(3!3!2!) = 50,400.',
    common_mistakes: 'Counting ordered pairs instead of unordered selections (missing ÷ r!).'
  },
  {
    subject: 'General Aptitude', topic: 'Permutations, Combinations and Binomial Basics', category: 'B. Permutations & Combinations', entry_type: 'Formula',
    title: 'Circular Permutations & Binomial Theorem',
    expression: '$$\\text{Circular (n distinct)} = (n-1)!, \\qquad (a+b)^n = \\sum_{k=0}^{n} \\binom{n}{k} a^{n-k} b^k$$',
    variables: [{ sym: 'n', desc: 'Distinct objects or binomial power' }, { sym: 'k', desc: 'Term index (0 ≤ k ≤ n)' }],
    units: 'Count / Algebraic expansion',
    explanation: 'Fixing one object eliminates n identical rotations around a circle ((n−1)!; halve to (n−1)!/2 if reflections are identical like beads). Binomial theorem expands (a+b)ⁿ via combination coefficients.',
    when_to_use: 'Round-table seating, necklace arrangements, and coefficient/constant-term problems.',
    when_not_to_use: 'If seats around the table are numbered/distinct, rotations are distinct ⇒ linear n!.',
    conditions: 'Integer n ≥ 1 for circular permutations and non-negative integer n for finite binomial sum.',
    derivation: 'n! linear permutations collapse into (n−1)! orbits under n cyclic rotations.',
    worked_example: 'Coefficient of x² in (2x − 1)⁴ is C(4,2)(2x)²(−1)² = 6 × 4 = 24.',
    common_mistakes: 'Using (n−1)!/2 for people seated at a table (people care about left vs right neighbor, so rotations only: (n−1)!).'
  },

  // === C. GEOMETRY & MENSURATION ===
  {
    subject: 'General Aptitude', topic: '2D Geometry: Lines, Triangles, Polygons and Circles', category: 'C. Geometry & Mensuration · 2D Polygons & Triangles', entry_type: 'Formula',
    title: 'Triangles, Pythagoras, Congruence/Similarity & Polygons',
    expression: '$$a^2 + b^2 = c^2, \\qquad \\text{Area}_{\\triangle} = \\frac{1}{2}bh = \\sqrt{s(s-a)(s-b)(s-c)}, \\qquad \\sum \\text{Interior Angles} = (n-2)\\cdot 180^\\circ$$',
    variables: [{ sym: 's', desc: 'Semi-perimeter (a+b+c)/2' }, { sym: 'n', desc: 'Sides of polygon' }],
    units: 'Length (cm/m), Area (cm²/m²), Degrees',
    explanation: 'Relates right-triangle sides (Pythagoras), general triangle areas (Heron’s formula), and n-gon interior angle sum. Similar triangles scale lengths by k and areas by k².',
    when_to_use: 'Triangle areas, regular polygon interior/exterior angles (exterior = 360°/n), and similar-figure ratio problems.',
    when_not_to_use: 'Pythagoras requires a 90° angle; Heron requires triangle inequality a + b > c.',
    conditions: 'Euclidean plane geometry; n ≥ 3 for polygons.',
    derivation: 'Triangulating a convex n-gon from one vertex yields n − 2 triangles.',
    worked_example: 'Each interior angle of a regular octagon (n=8): (8−2)×180° / 8 = 1080°/8 = 135°.',
    common_mistakes: 'Scaling area by linear factor k instead of k² when sides scale by k.'
  },
  {
    subject: 'General Aptitude', topic: '2D Geometry: Lines, Triangles, Polygons and Circles', category: 'C. Geometry & Mensuration · Circles & Quadrilaterals', entry_type: 'Formula',
    title: 'Circles, Sectors, Arcs & Quadrilaterals',
    expression: '$$C = 2\\pi r, \\quad A_{\\text{circle}} = \\pi r^2, \\quad A_{\\text{sector}} = \\frac{\\theta}{360^\\circ}\\pi r^2, \\quad A_{\\text{trapezium}} = \\frac{1}{2}(a+b)h$$',
    variables: [{ sym: 'r', desc: 'Radius' }, { sym: '\\theta', desc: 'Central angle (degrees)' }, { sym: 'a,b,h', desc: 'Parallel sides and height' }],
    units: 'Linear & Square units',
    explanation: 'Computes circle perimeter/area, fractional sector area/arc length, and standard quadrilateral areas (rectangle l·w, rhombus ½ d₁d₂, trapezium ½(a+b)h).',
    when_to_use: 'Shaded region areas, circular track laps, wheel rotations (Distance = n × 2πr), and quadrilateral area questions.',
    when_not_to_use: 'Do not confuse radius r with diameter d = 2r.',
    conditions: 'Positive lengths and 0° ≤ θ ≤ 360°.',
    derivation: 'Sector area scales linearly with central angle θ out of full 360°.',
    worked_example: 'Area of 60° sector of radius 6 cm = (60/360) × π × 36 = 6π ≈ 18.85 cm².',
    common_mistakes: 'Substituting diameter instead of radius into πr².'
  },
  {
    subject: 'General Aptitude', topic: '3D Mensuration: Area, Surface Area and Volume', category: 'C. Geometry & Mensuration · 3D Solids', entry_type: 'Formula',
    title: 'Cube, Cuboid, Cylinder, Cone & Sphere',
    expression: '$$V_{\\text{cuboid}} = lbh, \\quad V_{\\text{cyl}} = \\pi r^2 h, \\quad V_{\\text{cone}} = \\frac{1}{3}\\pi r^2 h, \\quad V_{\\text{sphere}} = \\frac{4}{3}\\pi r^3, \\quad A_{\\text{sphere}} = 4\\pi r^2$$',
    variables: [{ sym: 'l,b,h', desc: 'Dimensions of cuboid / cylinder / cone' }, { sym: 'r', desc: 'Base / sphere radius' }],
    units: 'Surface Area (units²), Volume (units³)',
    explanation: 'Key 3D solid formulas: Cube volume a³ (TSA 6a², diagonal a√3), Cylinder CSA 2πrh (TSA 2πr(r+h)), Cone slant height l = √(r²+h²), CSA πrl, Hemisphere TSA = 3πr².',
    when_to_use: 'Melting/recasting solids (volume conserved), tank capacities, and painted surface/cube cutting problems.',
    when_not_to_use: 'Remember Cone curved surface uses slant height l = √(r² + h²), NOT vertical height h.',
    conditions: 'Positive dimensions; volume conservation assumes no material loss on recasting.',
    derivation: 'Integration of cross-sectional slices along height h.',
    worked_example: 'A sphere of radius 3 cm melted into cones of r = 3 cm, h = 3 cm gives (4/3)π(27) ÷ (1/3)π(9)(3) = 4 cones.',
    common_mistakes: 'Forgetting the circular base area πr² on top of a closed hemisphere (TSA = 3πr², CSA = 2πr²).'
  },

  // === D. ELEMENTARY STATISTICS ===
  {
    subject: 'General Aptitude', topic: 'Elementary Statistics: Mean, Median, Mode and Standard Deviation', category: 'D. Elementary Statistics', entry_type: 'Formula',
    title: 'Mean, Median, Mode, Range, Variance & Standard Deviation',
    expression: '$$\\bar{x} = \\frac{\\sum_{i=1}^n x_i}{n}, \\qquad \\sigma^2 = \\frac{1}{n}\\sum_{i=1}^n (x_i - \\bar{x})^2 = \\frac{\\sum x_i^2}{n} - \\bar{x}^2, \\qquad \\sigma = \\sqrt{\\sigma^2}$$',
    variables: [{ sym: 'x_i', desc: 'Data observations' }, { sym: 'n', desc: 'Number of observations' }, { sym: '\\sigma', desc: 'Standard deviation' }],
    units: 'Mean/Median/SD in data units; Variance in units²',
    explanation: 'Mean balances total sum; Median is the middle value when sorted; Mode is most frequent value; Range = Max − Min; Variance/SD measure spread around the mean.',
    when_to_use: 'Spread comparisons, frequency distributions, and transformed dataset mean/SD questions.',
    when_not_to_use: 'Adding constant c shifts mean/median by +c, leaving Variance/SD unchanged; multiplying by k scales SD by |k| and Variance by k².',
    conditions: 'Population variance divides by n (note: sample variance divides by n − 1).',
    derivation: '$$\\frac{1}{n}\\sum(x_i^2 - 2x_i\\bar{x} + \\bar{x}^2) = \\frac{\\sum x_i^2}{n} - 2\\bar{x}^2 + \\bar{x}^2 = \\frac{\\sum x_i^2}{n} - \\bar{x}^2$$',
    worked_example: 'For data {2, 4, 6, 8, 10}: Mean = 6, Range = 10 − 2 = 8, Variance = (16+4+0+4+16)/5 = 8, SD = √8 ≈ 2.83.',
    common_mistakes: 'Scaling variance by k instead of k² when every observation is multiplied by k.'
  },

  // === E. ELEMENTARY PROBABILITY ===
  {
    subject: 'General Aptitude', topic: 'Elementary Probability Rules', category: 'E. Elementary Probability', entry_type: 'Formula',
    title: 'Probability Laws, Addition/Multiplication & Independence',
    expression: '$$P(A) = \\frac{|A|}{|S|}, \\quad P(A^c) = 1 - P(A), \\quad P(A\\cup B) = P(A)+P(B)-P(A\\cap B), \\quad P(A|B)=\\frac{P(A\\cap B)}{P(B)}$$',
    variables: [{ sym: 'S', desc: 'Equally likely finite sample space' }, { sym: 'A, B', desc: 'Events' }],
    units: 'Probability ∈ [0, 1]',
    explanation: 'Events A and B are independent iff P(A ∩ B) = P(A)·P(B), and mutually exclusive iff P(A ∩ B) = 0.',
    when_to_use: 'Dice/coin/card problems, counting-based probability, "at least one" events (1 − P(none)), and conditional probability.',
    when_not_to_use: 'P(A ∪ B) = P(A) + P(B) holds ONLY when A and B are mutually exclusive, NOT for independent events.',
    conditions: 'P(B) > 0 for conditional probability P(A|B).',
    derivation: 'Axiomatic probability measure over finite sets.',
    worked_example: 'Probability at least one head in 3 coin tosses = 1 − P(TTT) = 1 − 1/8 = 7/8.',
    common_mistakes: 'Confusing mutually exclusive events (P(A∩B)=0) with independent events (P(A∩B)=P(A)P(B)).'
  },

  // === F. DATA INTERPRETATION ===
  {
    subject: 'General Aptitude', topic: 'Data Interpretation: Tables, Bar, Pie and Line Charts', category: 'F. Data Interpretation', entry_type: 'Formula',
    title: 'Data Interpretation: Pie Angles, Growth & Table Shares',
    expression: '$$\\text{Pie Sector Angle } \\theta = \\left(\\frac{\\text{Component Value}}{\\text{Total}}\\right)\\times 360^\\circ, \\qquad \\text{Growth Rate} = \\frac{V_2 - V_1}{V_1}\\times 100\\%$$',
    variables: [{ sym: '\\theta', desc: 'Central angle of category slice in pie chart' }, { sym: 'V_1, V_2', desc: 'Period 1 and Period 2 values' }],
    units: 'Degrees (°) / % / Ratio',
    explanation: 'Converts raw table entries into percentages, pie sector degrees (1% = 3.6°), year-on-year growth rates, and multi-chart cross-ratios.',
    when_to_use: 'Combined pie + table / bar + line chart DI sets in GATE General Aptitude.',
    when_not_to_use: 'Never compare raw percentages directly across two pie charts unless both charts have identical totals!',
    conditions: 'Pie slices sum to 100% = 360°.',
    derivation: 'Full circle spans 360°, corresponding to 100% of total value.',
    worked_example: 'A 15% slice in a pie chart subtends 15 × 3.6° = 54°. If Total = ₹800 Cr, value = 0.15 × 800 = ₹120 Cr.',
    common_mistakes: 'Comparing % shares from two different-sized pie totals without multiplying by each chart’s base total.'
  }
];

module.exports = { GA_FORMULAS };
