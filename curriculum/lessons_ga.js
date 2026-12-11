// Complete GATE CS Curriculum: General Aptitude (All 12 Topics)

const GA_LESSONS = {
  'Percentages, Ratios and Averages': {
    intro_meaning: 'Builds speed and accuracy in percentage multiplications, successive changes, direct/inverse ratio scaling, partnerships, weighted averages, and alligation mixtures.',
    intro_importance: 'Forms the computational backbone of almost every Quantitative Aptitude and Data Interpretation problem across GATE (15-mark GA section).',
    intro_prereqs: 'Basic fractions and cross-multiplication.',
    intro_basics: 'Convert percentages straight into **multipliers**: $+20\\%$ = $\\times 1.2$, $-15\\%$ = $\\times 0.85$, and fractions like $1/6 = 16.67\\%$, $1/7 = 14.28\\%$, $1/8 = 12.5\\%$!',
    lessons: [
      {
        title: 'Lesson 1: Fractions, Percentage Multipliers & Successive Change',
        simple_explanation: 'Two successive percentage changes a% and b% NEVER simply add — multiply (1 + a/100)(1 + b/100), giving net change (a + b + ab/100)%!',
        theory: `### Key Percentage Shortcuts
• **Net Successive Change ($a\\%$ then $b\\%$):** $a + b + \\frac{ab}{100}\\%$ (symmetric! $+20\\%$ then $-20\\%$ ALWAYS gives $-4\\%$ loss!).
• **Three Successive Changes ($a, b, c\\%$):** Multiplier $= (1+a/100)(1+b/100)(1+c/100)$.
• **Price × Consumption = Constant Expenditure:** If Price rises by $\\frac{p}{q}$ ($+R\\%$), decrease Consumption by $\\frac{R}{100 + R} \\times 100\\%$ to stay on budget! (E.g. $+25\\% = +1/4 \\implies$ reduce by $1/(4+1) = 1/5 = 20\\%$!)
• **Income − Expenditure = Savings:** When Income scales by $+x\\%$ and Savings stays constant, apply weighted average or ratio equation directly!
• **Must-Know Fraction Table:** $1/3=33.33\\%,\\; 1/6=16.67\\%,\\; 1/7=14.28\\%,\\; 1/8=12.5\\%,\\; 1/9=11.11\\%,\\; 1/11=9.09\\%,\\; 1/12=8.33\\%$.`,
        definitions: [
          'Percentage Points vs Percent: Moving from 20% to 25% is a rise of +5 percentage points, OR a +25% relative increase!'
        ],
        diagram_svg: '',
        example_problem: 'A rectangle’s length rises by 25% and width drops by 20%. Find percentage change in Area.',
        example_steps: 'Multiplier = 1.25 × 0.80 = 1.00 (or +25 − 20 + (25)(−20)/100 = +5 − 5 = **0% change!**).',
        common_mistakes: 'Adding `+20%` and `−20%` to `0%` instead of multiplying `1.2 × 0.8 = 0.96` (−4%!).',
        gate_relevance: 'Area/population/revenue scaling questions appear nearly annually in GATE GA.'
      },
      {
        title: 'Lesson 2: Ratios, Proportions & Chain Ratio Scaling',
        simple_explanation: 'Ratios compare relative sizes; combine A:B and B:C by making the bridging middle term B equal using LCM!',
        theory: `### Ratio Laws ($a/b = c/d = k$)
• **Componendo & Dividendo:** $\\frac{a + b}{a - b} = \\frac{c + d}{c - d}$.
• **Combining Chain Ratios:** Given $A:B = 2:3$ and $B:C = 4:5$, scale to common $B = 12 \\implies A:B:C = 8:12:15$!
• **Direct vs Inverse Variation:** Direct $x \\propto y$ ($x/y=k$); Inverse $x \\propto 1/y$ ($xy=k$).`,
        definitions: [
          'Partnership Rule: Profit split ratio = Σ(Capital_i × Duration_i).'
        ],
        diagram_svg: '',
        example_problem: 'If A’s salary is 25% MORE than B’s, by what percent is B’s salary LESS than A’s?',
        example_steps: 'Let B = 100 ⇒ A = 125. Difference = 25 on base A=125 ⇒ (25/125) × 100% = **20% less**!',
        common_mistakes: 'Dividing by old base B (100) instead of NEW comparison base ("than A" → divide by A = 125!).',
        gate_relevance: 'Base-switch trap ("more than A vs less than B") catches careless test-takers every year!'
      },
      {
        title: 'Lesson 3: Averages, Group Shifts & Replace/Add Tricks',
        simple_explanation: 'Think of Average as equal redistribution: if a newcomer lifts the average of 10 people by +2, the newcomer carries the old average PLUS (11 × 2) extra weight!',
        theory: `### Fast Average Equations
• **Weighted Average:** $\\bar{x}_w = \\frac{\\sum n_i \\bar{x}_i}{\\sum n_i}$.
• **Replacing One Member ($n$ items):** New Item $= \\text{Removed Item} + n \\cdot (\\Delta \\text{Avg})$.
• **Adding One Member ($n \\to n + 1$):** New Member $= \\text{Old Avg} + (n + 1) \\cdot (\\Delta \\text{Avg})$.`,
        definitions: [
          'Arithmetic-Geometric-Harmonic Mean Inequality: AM ≥ GM ≥ HM for all positive numbers (equal iff all terms identical!).'
        ],
        diagram_svg: '',
        example_problem: 'The average age of 15 students is 20 years. When the teacher’s age is added, the average becomes 22 years. Find teacher’s age.',
        example_steps: 'Teacher brings old avg (20) + lifts all 16 people (including self!) by +2 = 20 + 16×2 = **52 years**! (Verify sum: 16×22 − 15×20 = 352 − 300 = 52 ✓.)',
        common_mistakes: 'Multiplying the shift by `n = 15` instead of `n + 1 = 16` when a new member joins the group!',
        gate_relevance: 'Replacement/addition age/weight puzzles and AM/GM minimums appear regularly.'
      },
      {
        title: 'Lesson 4: Mixtures & Alligation Criss-Cross Method',
        simple_explanation: 'Alligation finds the exact mixing ratio needed to hit a target weighted concentration/price by taking cross differences from the mean!',
        theory: `### Rule of Alligation ($C_1 < M < C_2$)
$$\\frac{\\text{Quantity of Cheaper }(C_1)}{\\text{Quantity of Dearer }(C_2)} = \\frac{C_2 - M}{M - C_1}$$
• **Repeated Dilution Formula ($V$ vessel, replace $x$ with pure liquid/water $n$ times):**
  $$\\text{Remaining Original} = V \\left(1 - \\frac{x}{V}\\right)^n$$`,
        definitions: [
          'Alligation Cross: Fast visual shortcut avoiding 2-variable linear equations on weighted mixture blending.'
        ],
        diagram_svg: '',
        example_problem: 'A 40 L milk container has 4 L milk drawn out and replaced with water; this is repeated 3 times total. How much milk remains?',
        example_steps: 'Apply dilution formula: V = 40, x = 4 (fraction 1/10), n = 3.\nMilk left = 40 × (1 − 4/40)³ = 40 × (0.9)³ = 40 × 0.729 = **29.16 Liters**!',
        common_mistakes: 'Subtracting 3 × 4 = 12 L linearly (wrong because draws 2 & 3 remove water-diluted mixture, NOT pure milk!).',
        gate_relevance: 'Milk-water replacement ratios and alligation averages are fast high-yield GA NATs.'
      }
    ]
  },

  'Profit, Loss, Discount and Interest': {
    intro_meaning: 'Covers Cost Price (CP), Selling Price (SP), Marked Price (MP), Dishonest dealer weight traps, Simple Interest (SI), and Compound Interest (CI) across annual/semi-annual/quarterly compounding.',
    intro_importance: 'Earns quick 1–2 mark scores in GA when using clean multiplier chains (`CP × (1+P) = MP × (1−D)`) and the exact 2-year / 3-year `CI − SI` difference formulas!',
    intro_prereqs: 'Percentage multipliers and exponents.',
    intro_basics: 'Markup sits on **CP** (`CP → MP`), Profit/Loss sits on **CP** (`CP → SP`), whereas Discount **ALWAYS** sits on **Marked Price MP** (`MP → SP`) — NEVER calculate discount on CP!',
    lessons: [
      {
        title: 'Lesson 1: CP, SP, Profit/Loss % & Same-SP Two-Item Rule',
        simple_explanation: 'Profit% and Loss% are ALWAYS measured relative to Cost Price CP (unless explicitly stated as % of SP). Selling two items at the SAME SP with +x% gain and −x% loss ALWAYS gives net LOSS of (x/10)² %!',
        theory: `### Core Commercial Formulas
• $SP = CP \\cdot \\left(1 + \\frac{P\\%}{100}\\right)$ or $CP \\cdot \\left(1 - \\frac{L\\%}{100}\\right)$.
• **Two Items Sold at SAME Selling Price $SP$ ($+x\\%$ profit on one, $-x\\%$ loss on other):**
  Always net **LOSS** $= \\left(\\frac{x}{10}\\right)^2 \\%$!
• **Dishonest Shopkeeper ($w_{\\text{false}}$ delivered per $w_{\\text{true}}$ billed):**
  $$\\text{Profit}\\% = \\frac{\\text{True Wt} - \\text{Delivered Wt}}{\\text{Delivered Wt}} \\times 100\\%$$`,
        definitions: [
          'Break-Even Point: Revenue equals Cost (zero profit/loss).'
        ],
        diagram_svg: '',
        example_problem: 'A shopkeeper claims to sell at Cost Price yet uses an 800 g weight instead of 1 kg. Find true Profit %.',
        example_steps: 'Profit = 200 g gained on actual cost outlay of ONLY 800 g ⇒ (200 / 800) × 100% = **25% profit**! (NOT 20%!)',
        common_mistakes: 'Computing dishonest dealer profit on billed 1000 g (`200/1000 = 20%`) instead of **actual delivered 800 g** (`25%`)!',
        gate_relevance: 'Dishonest scale % and same-SP two-item net loss appear frequently in GA.'
      },
      {
        title: 'Lesson 2: Marked Price, Discounts & Markup Equation',
        simple_explanation: 'Tie CP directly to MP in ONE ratio using `(100 + Profit%) / (100 − Discount%)`!',
        theory: `### Instant CP-to-MP Link
Since $SP = CP\\left(1 + \\frac{P}{100}\\right) = MP\\left(1 - \\frac{D}{100}\\right)$:
$$\\frac{MP}{CP} = \\frac{100 + P\\%}{100 - D\\%}$$
• **Successive Discounts ($d_1\\%, d_2\\%$):** Single equivalent discount $= d_1 + d_2 - \\frac{d_1 d_2}{100}\\%$.
• **"Buy $x$ Get $y$ Free":** Equivalent Discount $= \\frac{y}{x + y} \\times 100\\%$!`,
        definitions: [
          'Markup %: ((MP − CP) / CP) × 100%.'
        ],
        diagram_svg: '',
        example_problem: 'A seller allows a 20% discount on Marked Price and STILL earns 25% profit on Cost Price ₹400. Find Marked Price.',
        example_steps: 'MP / CP = (100 + 25) / (100 − 20) = 125 / 80.\nMP = 400 × (125 / 80) = 5 × 125 = **₹625**!',
        common_mistakes: 'Applying 20% discount to ₹400 CP instead of MP.',
        gate_relevance: 'Solving MP/CP = (100+P)/(100−D) eliminates algebra completely.'
      },
      {
        title: 'Lesson 3: Simple Interest (SI) & Doubling Rules',
        simple_explanation: 'SI grows linearly by fixed interest P·R/100 every year — never compounding on past interest.',
        theory: `### Simple Interest Equations
• $SI = \\frac{P \\cdot R \\cdot T}{100}$; $\\; A = P + SI = P\\left(1 + \\frac{RT}{100}\\right)$.
• **Doubling/n-Times Trap:** If sum becomes $n$ times in $T$ years at SI $\\implies$ Rate $R = \\frac{(n - 1)\\cdot 100}{T}\\%$! (To become $n_2$ times takes $T_2 = T_1 \\cdot \\frac{n_2 - 1}{n_1 - 1}$ — subtract 1 for principal!).`,
        definitions: [
          'Principal (P): Original borrowed or invested sum.'
        ],
        diagram_svg: '',
        example_problem: 'At Simple Interest, a sum triples in 8 years. In how many years will it become 7 times itself?',
        example_steps: 'Tripling adds +2P interest in 8 yrs (each +1P takes 4 yrs).\nBecoming 7 times needs +6P interest = 6 × 4 = **24 years**!',
        common_mistakes: 'Taking `(7/3) × 8` instead of `(7−1)/(3−1) × 8 = 3 × 8 = 24`!',
        gate_relevance: 'Fast SI vs CI growth comparisons in GA.'
      },
      {
        title: 'Lesson 4: Compound Interest (CI), Fractional Compounding & CI−SI Gap',
        simple_explanation: 'CI multiplies principal by (1 + r) every period! Notice the first year of CI equals first year of SI; divergence begins in Year 2 when Year 1’s interest earns interest!',
        theory: `### Exact Compound Interest & Difference Formulas
• $A = P\\left(1 + \\frac{R}{100 k}\\right)^{k T}$ ($k=1$ annual, $k=2$ half-yearly, $k=4$ quarterly, $e^{RT}$ continuous!).
• **Exact 2-Year CI − SI Difference:** $CI_2 - SI_2 = P \\left(\\frac{R}{100}\\right)^2$!
• **Exact 3-Year CI − SI Difference:** $CI_3 - SI_3 = P \\left(\\frac{R}{100}\\right)^2 \\left(3 + \\frac{R}{100}\\right)$!
• **Equal Period Multiplier:** In CI, money multiplies by the **exact same ratio** in equal time spans (triples in 4 yrs $\\implies 3^2 = 9\\times$ in 8 yrs, $3^3 = 27\\times$ in 12 yrs!).`,
        definitions: [
          'Effective Annual Rate (EAR): Actual 1-year % yield after k sub-annual compoundings: (1 + r/k)^k − 1.'
        ],
        diagram_svg: '',
        example_problem: 'The difference between CI and SI on ₹P at 10% p.a. for 2 years is ₹65. Find P.',
        example_steps: 'CI₂ − SI₂ = P(10/100)² = P / 100 = 65 ⇒ **P = ₹6,500**!',
        common_mistakes: 'Applying 2-year `(R/100)²` formula to 3-year problems without multiplying by `(3 + R/100)`.',
        gate_relevance: '`CI − SI` difference and geometric doubling/tripling in CI appear routinely.'
      }
    ]
  },

  'Time, Work, Speed and Data Interpretation': {
    intro_meaning: 'Covers Work-Rate LCM unit methods, Pipes & Cisterns (with leaks), Man-Days chain rule (`M₁D₁H₁/W₁ = M₂D₂H₂/W₂`), Average Speed, Relative Speed (Trains & Platforms), Boats/Streams, and Circular Track meetings.',
    intro_importance: 'Time & Work and Time-Speed-Distance (especially Circular Tracks & Harmonic Average Speed!) appear consistently for 2–4 marks in GATE GA!',
    intro_prereqs: 'LCM and basic linear equations.',
    intro_basics: 'In **Time & Work**, pick Total Work = **LCM of individual days** so efficiencies stay clean integers! In **Speed**, Average Speed over equal distances is the **Harmonic Mean** $\\frac{2uv}{u+v}$ — NEVER the arithmetic average $(u+v)/2$!',
    lessons: [
      {
        title: 'Lesson 1: Time & Work, LCM Unit Method & Negative Work (Leaks)',
        simple_explanation: 'Turn fractions 1/12 + 1/15 into clean integers by setting Total Work = LCM(12, 15) = 60 units (so speeds are +5 and +4 units/day!). Outlets simply take negative units/hour.',
        theory: `### Work-Rate Principles
• **Individual Rates Add:** Total Rate $= \\frac{1}{T_A} + \\frac{1}{T_B} - \\frac{1}{T_{\\text{leak}}}$.
• **Man-Days-Hours Formula:** $\\frac{M_1 D_1 H_1}{W_1} = \\frac{M_2 D_2 H_2}{W_2}$ (assuming equal worker efficiency!).
• **Efficiency Ratio:** More efficient $\\implies$ less time ($E \\propto 1/T$).`,
        definitions: [
          'Alternating Turns: Sum 2-day pair work cycles first up to highest safe multiple below total work, then finish remaining fraction carefully in strict turn order!'
        ],
        diagram_svg: '',
        example_problem: 'Pipe A fills a tank in 10 hrs, Pipe B fills in 15 hrs, and Leak C empties the full tank in 30 hrs. All 3 open together — how long to fill?',
        example_steps: 'Take Total Capacity = LCM(10, 15, 30) = 30 units.\nRates: A = +3 u/hr, B = +2 u/hr, C = −1 u/hr.\nNet Rate = 3 + 2 − 1 = +4 units/hr ⇒ Time = 30 / 4 = **7.5 hours**!',
        common_mistakes: 'Averaging 10 and 15 hours instead of adding rates `1/10 + 1/15`, OR handling alternating work remainders symmetrically when one worker finishes early.',
        gate_relevance: 'Pipes with leaks, leaving-early before completion, and M₁D₁H₁ comparisons.'
      },
      {
        title: 'Lesson 2: Speed, Distance, Average Speed & Trains',
        simple_explanation: 'Watch units (`km/h × 5/18 = m/s`), use Harmonic Mean for equal distances, and add BOTH train lengths when two trains pass each other completely!',
        theory: `### Speed & Train Conversions
• **Unit Conversion:** $1\\text{ km/h} = \\frac{5}{18}\\text{ m/s}$; $\\; 1\\text{ m/s} = \\frac{18}{5}\\text{ km/h}$.
• **Equal Distances at $v_1, v_2$:** $\\text{Avg Speed} = \\frac{2 v_1 v_2}{v_1 + v_2}$ (**Harmonic Mean**, ALWAYS $\\le (v_1+v_2)/2$!).
• **Equal Time Intervals at $v_1, v_2$:** $\\text{Avg Speed} = \\frac{v_1 + v_2}{2}$ (Arithmetic Mean!).
• **Passing Distances:**
  - Train passing a **Pole / Standing Person:** Distance $= L_{\\text{train}}$.
  - Train passing **Platform / Bridge:** Distance $= L_{\\text{train}} + L_{\\text{platform}}$.
  - Train passing **Second Train:** Distance $= L_1 + L_2$; Speed $= v_1 + v_2$ (**opposite**) or $|v_1 - v_2|$ (**same direction**)!`,
        definitions: [
          'Stoppage Time per Hour: (Speed_nonstop − Speed_with_stops) / Speed_nonstop × 60 minutes.'
        ],
        diagram_svg: '',
        example_problem: 'A train travels A → B at 60 km/h and returns B → A at 40 km/h. Find average speed for the round trip.',
        example_steps: 'Equal distances ⇒ Avg Speed = (2 × 60 × 40) / (60 + 40) = 4800 / 100 = **48 km/h** (NOT 50 km/h!).',
        common_mistakes: 'Taking `(60 + 40)/2 = 50 km/h` for equal-distance round trips!',
        gate_relevance: 'Harmonic avg speed and opposite/same-direction train lengths appear regularly.'
      },
      {
        title: 'Lesson 3: Boats, Streams & Escalators',
        simple_explanation: 'Downstream adds stream speed (u + v); Upstream subtracts stream speed (u − v). Adding & subtracting those two directly gives still-water speed and river current!',
        theory: `### Boat & Current Rules
Given Boat speed in still water $= u$ and Stream speed $= v$:
• **Downstream $D = u + v$**, **Upstream $U = u - v$**.
• $u = \\frac{D + U}{2}$, $\\; v = \\frac{D - U}{2}$.
• **Round-Trip Upstream + Downstream over Distance $d$:** Total Time $= \\frac{d}{u + v} + \\frac{d}{u - v} = \\frac{2 d u}{u^2 - v^2}$ (**ALWAYS LONGER** than $\\frac{2d}{u}$ in still water!).`,
        definitions: [
          'Escalator Problems: Same relative speed principle — walking WITH escalator adds steps/sec; walking AGAINST subtracts!'
        ],
        diagram_svg: '',
        example_problem: 'A boat goes 12 km downstream in 1.5 hrs and returns upstream in 3 hrs. Find stream speed v.',
        example_steps: 'D = 12 / 1.5 = 8 km/h; U = 12 / 3 = 4 km/h.\nStream v = (D − U) / 2 = (8 − 4) / 2 = **2 km/h** (still-water u = 6 km/h).',
        common_mistakes: 'Assuming current speeds up downstream by as much as it slows upstream (because time $\\propto 1/v$, slower return dominates and total round-trip time INCREASES!).',
        gate_relevance: 'Downstream/upstream round-trip time ratios.'
      },
      {
        title: 'Lesson 4: Circular Tracks, Clocks & Races',
        simple_explanation: 'Around a circular track of length L, runners first meet again at L / Relative_Speed, yet meet AT THE STARTING LINE only at LCM of their individual lap times!',
        theory: `### Circular Track Meeting Formulas (Track length $L$, speeds $u > v$)
• **First Meeting ANYWHERE on Track:** Same dir $\\frac{L}{u - v}$; Opposite dir $\\frac{L}{u + v}$.
• **First Meeting AT STARTING POINT:** $\\text{LCM}\\!\\left(\\frac{L}{u},\\; \\frac{L}{v}\\right)$.
• **Distinct Meeting Points Count ($u:v$ reduced to coprime $p:q$):**
  - Same Direction: **$|p - q|$** distinct points around track!
  - Opposite Direction: **$p + q$** distinct points around track!
• **Clock Angle Formula ($H$ hrs $M$ mins):** $\\theta = \\left| 30 H - \\frac{11}{2} M \\right|$!`,
        definitions: [
          'Clock Hands Coincide: Every 65 + 5/11 minutes (11 times per 12 hours, NOT 12!).'
        ],
        diagram_svg: '',
        example_problem: 'Two runners start together on a circular track with speeds in ratio 5 : 3 in OPPOSITE directions vs SAME direction. At how many distinct points on the track do they meet?',
        example_steps: 'Ratio already coprime p:q = 5:3.\n• **Opposite direction:** 5 + 3 = **8** distinct meeting points!\n• **Same direction:** |5 − 3| = **2** distinct meeting points!',
        common_mistakes: 'Forgetting to reduce speed ratio to lowest coprime terms `p:q` BEFORE computing `p + q` or `|p − q|`!',
        gate_relevance: 'Circular track distinct meeting points and clock angle calculations are classic GATE GA favorites!'
      }
    ]
  },

  'Powers, Logarithms and Number Properties': {
    intro_meaning: 'Covers laws of indices, logarithms & change-of-base, divisibility tests, prime factorization, HCF/LCM, modular remainders (cyclicity of unit digits & Fermat/Euler totient), and Arithmetic/Geometric progressions.',
    intro_importance: 'Remainder / last-digit problems (`7^2028 mod 10` or `mod 13`), AP/GP sums, and logarithmic equation traps earn 2–4 guaranteed marks practically EVERY GATE year!',
    intro_prereqs: 'Basic arithmetic and prime factoring.',
    intro_basics: 'Always check **Unit-Digit Cycles** (mod 10 repeats at most every **4 powers**!) and **Domain Constraints inside Logarithms** ($\\log_b(x)$ requires $x > 0$ and $b > 0, b \\neq 1$ — always reject extraneous negative roots!).',
    lessons: [
      {
        title: 'Lesson 1: Laws of Exponents, Surds & Logarithms',
        simple_explanation: 'Logs invert exponents ($\\log_b a = c \\iff b^c = a$). Change-of-base $\\log_b a = \\frac{\\ln a}{\\ln b}$ lets you combine any mismatched bases instantly!',
        theory: `### Complete Log & Exponent Rules
• $a^m \\cdot a^n = a^{m+n}$; $\\; (a^m)^n = a^{mn} \\neq a^{(m^n)}$! (**Tower exponent is top-down!**)
• $\\log_b(xy) = \\log_b x + \\log_b y$; $\\; \\log_b(x^k) = k\\log_b x$; $\\; \\log_{b^k}(x) = \\frac{1}{k}\\log_b x$.
• **Base Switch:** $\\log_b a = \\frac{1}{\\log_a b}$; $\\; a^{\\log_b c} = c^{\\log_b a}$.
• **Domain Validity (CRITICAL!):** $x > 0$, base $b > 0,\\; b \\neq 1$. Check roots of $\\log(x-2)+\\log(x+1)=\\dots$ at the END!`,
        definitions: [
          'Characteristic & Mantissa: ⌊log₁₀ N⌋ + 1 gives the EXACT number of decimal digits in integer N!'
        ],
        diagram_svg: '',
        example_problem: 'How many decimal digits does 2¹⁰⁰ have (given log₁₀ 2 ≈ 0.30103)?',
        example_steps: 'log₁₀(2¹⁰⁰) = 100 × 0.30103 = 30.103 ⇒ Number of digits = ⌊30.103⌋ + 1 = **31 digits**!',
        common_mistakes: 'Evaluating `log(x + y) = log x + log y` or failing to reject extraneous negative roots created by `2 log x = log(x²)`!',
        gate_relevance: 'Digit count via `⌊log₁₀ N⌋ + 1` and logarithmic domain traps appear nearly every year in GA!'
      },
      {
        title: 'Lesson 2: Divisibility Rules, Factors & Trailing Zeros',
        simple_explanation: 'From N = p₁^a p₂^b..., immediately get exact count of factors (a+1)(b+1)..., sum of factors, and Legendre’s highest prime power dividing n!',
        theory: `### Number Theory Toolbox ($N = p_1^{a_1} p_2^{a_2} \\cdots p_k^{a_k}$)
• **Total Positive Divisors:** $\\tau(N) = (a_1 + 1)(a_2 + 1)\\cdots(a_k + 1)$ (**Odd iff $N$ is a perfect square!**).
• **Sum of Divisors:** $\\sigma(N) = \\prod \\frac{p_i^{a_i+1} - 1}{p_i - 1}$.
• **Legendre’s Formula (Power of prime $p$ in $n!$):** $e_p(n!) = \\lfloor n/p \\rfloor + \\lfloor n/p^2 \\rfloor + \\lfloor n/p^3 \\rfloor + \\dots$
  - **Trailing Zeros of $n!$:** Count of **5s** ($e_5(n!)$, since $2$s are always plenty!).
• **Divisibility Checks:** \`7/11/13\` alternating 3-digit block sum; \`11\` alternating digit sum; \`8\` last 3 digits; \`9\` sum of digits.`,
        definitions: [
          'Perfect Number: Sum of proper divisors equals the number itself (6, 28, 496...).'
        ],
        diagram_svg: '',
        example_problem: 'Find the number of trailing zeros at the end of 126! and check how many factors of 360 exist.',
        example_steps: '1. Trailing zeros in 126!: ⌊126/5⌋ + ⌊126/25⌋ + ⌊126/125⌋ = 25 + 5 + 1 = **31 trailing zeros**!\n2. Factors of 360 = 2³ · 3² · 5¹: (3+1)(2+1)(1+1) = 4 × 3 × 2 = **24 factors**!',
        common_mistakes: 'Stopping Legendre at `⌊n/5⌋` instead of continuing `⌊n/25⌋, ⌊n/125⌋`!',
        gate_relevance: 'Legendre factorial trailing zeros and divisor counts appear consistently in GA.'
      },
      {
        title: 'Lesson 3: Modular Remainders, Unit Digits & Fermat/Euler Theorems',
        simple_explanation: 'Reduce huge powers like 7^2028 mod m cleanly using unit-digit cycles (period ≤ 4), Fermat’s Little Theorem, or Chinese Remainder splits!',
        theory: `### Fast Remainder Shortcuts
• **Unit Digit Cycle (mod 10):** Last digit of $a^n$ repeats with period **4** for ALL digits (\`2, 3, 7, 8\` period 4; \`4, 9\` period 2; \`0, 1, 5, 6\` period 1) — shortcut: keep $n \\bmod 4$ (if $0$, use **$4$** when $n \\ge 1$!).
• **Fermat’s Little Theorem ($p$ prime, $p \\nmid a$):** $a^{p-1} \\equiv 1 \\pmod p$!
• **Euler’s Totient ($\\gcd(a, m) = 1$):** $a^{\\phi(m)} \\equiv 1 \\pmod m$.
• **Negative Remainder Trick:** Replace $26 \\bmod 27$ with **$-1$**, so $26^{99} \\equiv (-1)^{99} = -1 \\equiv 26 \\pmod{27}$ instantly!`,
        definitions: [
          'HCF × LCM Identity: For any TWO positive integers a, b: HCF(a, b) × LCM(a, b) = a × b! (Caution: Does NOT hold unchanged for ≥ 3 numbers!)'
        ],
        diagram_svg: '',
        example_problem: 'Find the last digit (units digit) of `7^2028` and remainder when `2^50` is divided by `7`.',
        example_steps: '1. Unit digit of `7^2028`: Period of 7 is 4 (`7, 9, 3, 1`). Since 2028 is divisible by 4, it lands on 4th cycle position ⇒ **`1`**!\n2. `2^50 mod 7`: Notice `2³ = 8 ≡ 1 (mod 7)`! Write `2^50 = (2³)¹⁶ · 2² ≡ 1¹⁶ · 4 = 4 (mod 7)`!',
        common_mistakes: 'Replacing exponent $n \\equiv 0 \\pmod 4$ with exponent $0$ ($7^0=1$ happens to match for 7, YET fails completely on even base `2⁴ = 6` vs `2⁰ = 1`!! Always use exponent **4** when remainder mod 4 is 0!).',
        gate_relevance: 'Unit digits & `a^n mod m` remainders are staples of GATE GA.'
      },
      {
        title: 'Lesson 4: Number Series, AP, GP & HP Shortcuts',
        simple_explanation: 'AP adds fixed d each step; GP multiplies fixed r each step; Telescoping fractions cancel adjacent pairs cleanly.',
        theory: `### Progression Formulas ($n$ terms)
• **AP:** $T_n = a + (n-1)d$, $\\; S_n = \\frac{n}{2}[2a + (n-1)d] = n \\cdot \\text{Middle Term}$ (for odd $n$).
• **GP:** $T_n = a r^{n-1}$, $\\; S_n = a\\frac{r^n - 1}{r - 1}$, $\\; S_\\infty = \\frac{a}{1 - r}$ (valid strictly for $|r| < 1$!).
• **Power Sums:** $\\sum k = \\frac{n(n+1)}{2}$, $\\; \\sum k^2 = \\frac{n(n+1)(2n+1)}{6}$, $\\; \\sum k^3 = \\left[\\frac{n(n+1)}{2}\\right]^2$.`,
        definitions: [
          'Harmonic Progression (HP): Reciprocals 1/a_i form an AP.'
        ],
        diagram_svg: '',
        example_problem: 'Evaluate 1/(1×2) + 1/(2×3) + ... + 1/(99×100) + ∞ GP `3 + 1 + 1/3 + ...`.',
        example_steps: '1. Telescoping sum = (1 − 1/2) + (1/2 − 1/3) + ... + (1/99 − 1/100) = 1 − 1/100 = **99/100**.\n2. Infinite GP with a=3, r=1/3 ⇒ 3 / (1 − 1/3) = **9/2 = 4.5**.',
        common_mistakes: 'Applying $a / (1 − r)$ when $|r| \\ge 1$!',
        gate_relevance: 'AP/GP word problems and infinite GP bouncing-ball distances in GA.'
      }
    ]
  },

  'Permutations, Combinations and Binomial Basics': {
    intro_meaning: 'Covers Fundamental Counting Principle (AND=multiply, OR=add), Permutations with/without repetition, Circular order, Combination identities, Digit/Word dictionary rank, and Binomial expansion terms.',
    intro_importance: 'Word-anagram constraints ("vowels never together"), committee selections ("at least one"), and circular/necklace counts appear nearly yearly in GATE GA.',
    intro_prereqs: 'Factorials.',
    intro_basics: 'Think in clear stages: put **forced items first**, use the **Gap Method** when items must NOT sit adjacent, and **Tie Together ("String Method")** when items MUST sit side by side!',
    lessons: [
      {
        title: 'Lesson 1: Counting Principle, Factorials & Digit/Word Constraints',
        simple_explanation: 'Multiply independent choices; subtract forbidden cases from total when "at least one" or "never together" makes direct cases messy!',
        theory: `### Key Counting Tactics
• **String Method (Always Together):** Treat $k$ grouped items as 1 mega-block $\\implies (n - k + 1)! \\times k!$!
• **Gap Method (NEVER Adjacent):** First seat the $m$ unrestricted items leaving $(m + 1)$ gaps around them, then pick gaps with $\\binom{m+1}{k} \\cdot k!$! (*Note: Total − Together fails when $k \\ge 3$ items must have ZERO pairs touching — use **Gap Method** always for $k \\ge 3$!*)
• **Identical Repeats:** Word of $n$ letters with counts $p, q, r$ gives $\\frac{n!}{p!q!r!}$.`,
        definitions: [
          '0! = 1: By empty-product convention (critical edge case!).'
        ],
        diagram_svg: '',
        example_problem: 'How many 4-digit EVEN numbers can be formed using digits {0, 1, 2, 3, 4, 5} WITHOUT repetition?',
        example_steps: 'Split into TWO disjoint cases because `0` in units place helps leading digit while `2/4` forbid `0` in thousands place:\n• **Case 1 (Ends with `0`):** Units=1 choice; Leading=5; next=4; next=3 ⇒ `5×4×3×1 = 60`.\n• **Case 2 (Ends with `2` or `4`):** Units=2 choices; Leading cannot be `0` or chosen unit = **4** choices; next=4; next=3 ⇒ `4×4×3×2 = 96`.\nTotal = 60 + 96 = **156 numbers**!',
        common_mistakes: 'Counting a single product without splitting Cases when `0` is allowed at the end yet forbidden in the leftmost digit!',
        gate_relevance: 'Digit construction with 0-leading restriction and Gap-method seating puzzles appear routinely.'
      },
      {
        title: 'Lesson 2: Combinations, Committees & Dictionary Rank',
        simple_explanation: 'Order does not matter in C(n, r) = n! / (r!(n−r)!). Use complementary counting `Total − Forbidden` whenever "at least" constraints appear.',
        theory: `### Identities & Geometric Counting
• **Pascal & Reflection:** $\\binom{n}{r} = \\binom{n}{n-r}$; $\\; \\binom{n}{r} + \\binom{n}{r-1} = \\binom{n+1}{r}$; $\\; \\sum_{r=1}^n \\binom{n}{r} = 2^n - 1$ (**non-empty** subsets!).
• **Committee Constraints:** For *"at least 1 member from Group B"*, use **Complementary Counting** ($\\text{All choices} - \\text{Zero from B}$)!
• **Diagonals of Convex $n$-gon:** $\\binom{n}{2} - n = \\frac{n(n-3)}{2}$; Interior intersection points (no 3 concurrent) $= \\binom{n}{4}$.
• **Triangles & Lines from $n$ Points ($k$ collinear):** Distinct lines $= \\binom{n}{2} - \\binom{k}{2} + 1$; Triangles $= \\binom{n}{3} - \\binom{k}{3}$.`,
        definitions: [
          'Handshake Puzzle: n people shake hands once each = C(n, 2) = n(n−1)/2 handshakes.'
        ],
        diagram_svg: '',
        example_problem: 'In a room of people, 66 total handshakes occur. How many people are in the room? Plus dictionary rank of `GATE`?',
        example_steps: '1. Handshakes: n(n−1)/2 = 66 ⇒ n(n−1) = 132 = 12 × 11 ⇒ **12 people**!\n2. Dictionary rank of `GATE`: Sorted letters `A, E, G, T`. Before `G`: starts with `A` (3!=6) + `E` (3!=6) = 12. Starts with `GA`: next is `T` (`E` comes before `T`, +1!) ⇒ 12 + 1 + 1 = **Rank 14**!',
        common_mistakes: 'Adding `+1` twice or forgetting `A...` before `GA...` in dictionary rank.',
        gate_relevance: 'Collinear triangle exclusions, handshake equations, and anagram ranking.'
      },
      {
        title: 'Lesson 3: Circular Permutations & Necklace Reflection',
        simple_explanation: 'Rotating a round table shifts all seats identically without changing neighbors, reducing n! by a factor of n down to (n−1)!.',
        theory: `### Round-Table vs Necklace Rules
• **Distinct Circular Arrangements ($n$ people):** $(n - 1)!$ (fix 1 person as reference anchor, permute remaining $n - 1$!).
• **Necklace / Garland (Flip symmetry clockwise = anticlockwise):** $\\frac{(n - 1)!}{2}$ (for $n \\ge 3$).`,
        definitions: [
          'Reference Anchor Method: Breaking circular symmetry by fixing 1 seat first avoids overcounting rotations!'
        ],
        diagram_svg: '',
        example_problem: '6 men and 6 women sit around a circular table alternating male-female. In how many ways?',
        example_steps: 'Fix 6 men around circle first: (6 − 1)! = 5! = 120 ways.\nNow 6 gaps sit deterministically between the men ⇒ place 6 women in 6! = 720 ways.\nTotal = 5! × 6! = 120 × 720 = **86,400 ways**!',
        common_mistakes: 'Using (12 − 1)! directly or dividing both men and women by circular rotation twice (`5! × 5!` ❌ — once men break circular symmetry, gaps are FIXED)!',
        gate_relevance: 'Alternating circular seating arrangements appear often.'
      },
      {
        title: 'Lesson 4: Binomial Theorem, General Term & Middle Term',
        simple_explanation: 'General term T_{r+1} gives exact coefficients of x^k inside messy algebraic expansions (x + a/x)^n cleanly!',
        theory: `### Binomial Expansion Formulas
$$(x + y)^n = \\sum_{r=0}^n \\binom{n}{r} x^{n-r} y^r \\implies T_{r+1} = \\binom{n}{r} x^{n-r} y^r$$
• **Constant (Independent-of-$x$) Term:** Equate net exponent of $x$ in $T_{r+1}$ to **$0$** to solve for $r$!
• **Total Terms in Multinomial $(x + y + z)^n$:** $\\binom{n + k - 1}{k - 1}$ ($\\binom{n+2}{2}$ for 3 variables!).`,
        definitions: [
          'Largest Binomial Coefficient: Middle term C(n, n/2) when n is even, or equal pair C(n, (n±1)/2) when n is odd.'
        ],
        diagram_svg: '',
        example_problem: 'Find the constant term (independent of x) in (x² + 1/x)⁶.',
        example_steps: 'T_{r+1} = C(6, r) · (x²)^{6−r} · (x⁻¹)^r = C(6, r) · x^{12 − 3r}.\nSet 12 − 3r = 0 ⇒ r = 4!\nConstant term = C(6, 4) = **15**!',
        common_mistakes: 'Equating `r = k` instead of setting the **combined exponent `(n−r)·a + r·b = target`**!',
        gate_relevance: 'Constant term and middle coefficient queries.'
      }
    ]
  },

  'Elementary Probability Rules': {
    intro_meaning: 'Covers classical probability spaces for coins, dice, cards, balls with/without replacement, addition/multiplication laws, independent events, and conditional probability in General Aptitude.',
    intro_importance: 'Earns 1–2 reliable marks in GA alongside EM Probability (often featuring biased dice, non-replacement draws, or seating-next-to-each-other probability!).',
    intro_prereqs: 'Combinations $\\binom{n}{r}$ and basic fractions.',
    intro_basics: 'Whenever possible, count **total favorable arrangements over total symmetric arrangements** (`#Favorable / #Total`), OR invert "at least once" into `1 − P(none)`!',
    lessons: [
      {
        title: 'Lesson 1: Sample Space, Dice Sums & Card Deck Basics',
        simple_explanation: 'Know 52-card decks (4 suits × 13 ranks; 12 face cards J/Q/K!) and the fast triangular 2-dice sum counts (7 peaks at 6/36 = 1/6)!',
        theory: `### Essential Reference Benchmarks
• **2 Fair Dice Sum Distribution (Out of 36):** Sum 2/12: 1, Sum 3/11: 2, Sum 4/10: 3, Sum 5/9: 4, Sum 6/8: 5, **Sum 7: 6**! Notice probability rises linearly up to Sum 7 ($\\frac{6}{36} = \\frac{1}{6}$) and drops symmetrically afterward!
• **Coin Flip Symmetry:** Flipping $n$ fair coins gives $\\binom{n}{k} / 2^n$ probability for exactly $k$ Heads; by symmetry $P(\\text{Heads} > \\text{Tails}) = 1/2$ for ANY **odd** $n$!
• **Standard 52 Cards:** 26 Red (♥, ♦) + 26 Black (♠, ♣); 13 ranks per suit (Ace, 2..10, J, Q, K); **12 Face Cards** (J/Q/K × 4; Ace is NOT a face card!).
• **Birthday / Hash Collision Complement:** Probability of ALL $k$ draws distinct $= \\frac{N!}{(N-k)! N^k}$, so **at least one match** $= 1 - \\prod_{i=0}^{k-1} \\left(1 - \\frac{i}{N}\\right)$.`,
        definitions: [
          'Odds in Favor vs Odds Against: Odds in favor = P(A) : P(Aᶜ).'
        ],
        diagram_svg: '',
        example_problem: 'Two cards are drawn WITHOUT replacement from a standard 52-card deck. Find P(both are Aces).',
        example_steps: 'Method 1 (Chain): (4/52) × (3/51) = (1/13) × (1/17) = **1 / 221**.\nMethod 2 (Combinations): C(4, 2) / C(52, 2) = 6 / 1326 = **1 / 221**!',
        common_mistakes: 'Treating "Ace" as a face card, OR forgetting denominator shrinks from 52 to 51 without replacement!',
        gate_relevance: 'Dice sum & card draw calculations appear frequently in GA.'
      },
      {
        title: 'Lesson 2: Addition, Multiplication & Complementary Shortcuts',
        simple_explanation: 'Independent events multiply P(A)P(B); dependent sequential draws adjust remaining totals step-by-step.',
        theory: `### Key Rules
• **At Least One Solved Problem (Independent solvers $p_1, p_2, p_3$):**
  $$P(\\text{Solved}) = 1 - (1 - p_1)(1 - p_2)(1 - p_3)$$
• **Sitting Together in Circle ($n$ people):** Fix 2 people as one unit with $2!$ internal orders across $(n-2)!$ remaining seats out of $(n-1)!$ circular arrangements: **$P = \\frac{2}{n - 1}$**! (In a straight **row** of $n$: $\\frac{2}{n}$!)`,
        definitions: [
          'Equally Likely Symmetry: Any fixed position in random sampling WITHOUT replacement has exact same marginal probability!'
        ],
        diagram_svg: '',
        example_problem: '6 people sit randomly around a round table. What is P(Alice and Bob sit right next to each other)?',
        example_steps: 'Place Alice anywhere first (5 remaining seats around circle; 2 adjacent to Alice!).\nP(Bob takes adjacent seat) = **2 / 5**! (Matches formula 2 / (n − 1) = 2/5 ✓.)',
        common_mistakes: 'Using row formula `2/n` (`2/6`) for a **circular** table instead of `2/(n − 1)` (`2/5`)!',
        gate_relevance: 'Multiple-solver `1 − ∏(1−pᵢ)` and circular adjacent-seating probabilities are classic GA puzzles.'
      },
      {
        title: 'Lesson 3: Conditional Probability & Urn Draws',
        simple_explanation: 'When conditioning on first draw outcomes, update bag contents cleanly or use Total Probability symmetry!',
        theory: `### Conditional Rules & Symmetry
• **Conditional Definition ($P(B)>0$):** $P(A \\mid B) = \\frac{P(A \\cap B)}{P(B)}$ and Multiplication Chain Rule $P(A \\cap B \\cap C) = P(A) P(B|A) P(C|A\\cap B)$.
• **Independent Trials / Stopping Rules:** On repeated independent trials with success prob $p$, failing all first $k$ tries is $(1-p)^k$, so stopping in $\\le k$ tries is $1 - (1-p)^k$!
• **Two-Stage Draw Symmetry:** Drawing a random ball WITHOUT looking at Draw 1 preserves exact unconditional $P(\\text{Red on Draw 2}) = P(\\text{Red on Draw 1})$ by Law of Total Probability!`,
        definitions: [
          'With vs Without Replacement: Sampling with replacement makes successive draws Independent; without replacement changes ratios!'
        ],
        diagram_svg: '',
        example_problem: 'A fair coin is tossed until Heads appears OR at most 3 tosses occur. Find P(coin stops BEFORE needing 3rd toss, i.e., in ≤ 2 tosses).',
        example_steps: 'Fails to stop in ≤ 2 tosses ONLY on TT (prob 1/2 × 1/2 = 1/4).\nStops in ≤ 2 tosses = 1 − 1/4 = **3/4**!',
        common_mistakes: 'Enumerating unequal-length stopping sequences (`H, TH, TTH, TTT`) as having equal probability `1/4` each (`P(H)=1/2`, NOT `1/4`!).',
        gate_relevance: 'Coin stopping-time expectations and conditional urn draws.'
      },
      {
        title: 'Lesson 4: Counting-Based Geometric & Grid Probability',
        simple_explanation: 'When continuous intervals or chessboard/grid choices appear, probability equals Favorable Area / Total Area (or Lattice Paths / Total Paths)!',
        theory: `### Geometric & Grid Formulas
• **Continuous Probability:** $P(E) = \\frac{\\text{Favorable Length/Area/Volume}}{\\text{Total Length/Area/Volume}}$.
• **Lattice Shortest Paths on $m \\times n$ Grid:** $\\binom{m + n}{m}$!`,
        definitions: [
          'Continuous Zero-Measure Point: Selecting one exact point x = 0.5 in [0, 1] has probability 0!'
        ],
        diagram_svg: '',
        example_problem: 'Two numbers x, y are picked uniformly at random from [0, 1]. Find P(x + y ≤ 1).',
        example_steps: 'Total Sample Space = unit square [0,1]×[0,1] (Area = 1).\nLine x + y = 1 cuts triangle below diagonal with base 1, height 1 ⇒ Favorable Area = (1/2)×1×1 = **0.5**!',
        common_mistakes: 'Restricting random real picks in `[0, 1]` to integer endpoints only!',
        gate_relevance: 'Unit-square area probability (`x+y ≤ 1` or `|x−y| ≤ 0.5`) appears frequently in GATE GA.'
      }
    ]
  },

  '2D Geometry: Lines, Triangles, Polygons and Circles': {
    intro_meaning: 'Covers angle-parallel lines, Triangle theorems (Pythagoras, Similarity/AAA, Area Heron/Trig, Centroid/Incenter/Circumcenter), Regular Polygons (interior angle sum $(n-2)\\cdot 180^\\circ$), Quadrilaterals, and Circle chords/tangents/sectors.',
    intro_importance: 'Mensuration & 2D Geometry ("shaded region inside circle/square", tangent-radius right angles, similarity ratios) contribute 1–3 marks almost every GATE paper!',
    intro_prereqs: 'Pythagoras and basic areas.',
    intro_basics: 'Look immediately for **hidden right angles** (angle in a semicircle = $90^\\circ$; radius $\\perp$ tangent = $90^\\circ$) and **Similar Triangles** (areas scale as the **SQUARE** of side ratios: $A_1/A_2 = (s_1/s_2)^2$)!',
    lessons: [
      {
        title: 'Lesson 1: Lines, Angles & Triangles (Similarity & Centers)',
        simple_explanation: 'Triangle area = ½bh = (√3/4)a² (equilateral!). Similar triangles preserve side ratios linearly and scale AREA ratios by k²!',
        theory: `### Essential Triangle Laws
• **Triangle Inequality:** Sum of any two sides $>$ third side; Difference $<$ third side ($|a-b| < c < a+b$).
• **Equilateral Triangle (side $a$):** Height $h = \\frac{\\sqrt{3}}{2}a$; Area $= \\frac{\\sqrt{3}}{4}a^2$; Inradius $r = \\frac{a}{2\\sqrt{3}}$; Circumradius $R = \\frac{a}{\\sqrt{3}}$ ($R = 2r$!).
• **Right Triangle ($a, b$, hyp $c$):** Area $= \\frac{1}{2}ab$; Circumradius $R = c/2$; Inradius $r = \\frac{a + b - c}{2}$!
• **Pythagorean Triples (Memorize!):** \`(3,4,5)\`, \`(5,12,13)\`, \`(8,15,17)\`, \`(7,24,25)\`!`,
        definitions: [
          'Centroid G: Intersection of medians; divides each median in 2:1 ratio from vertex and splits triangle into 6 equal-area pieces!'
        ],
        diagram_svg: '',
        example_problem: 'A line parallel to base BC cuts triangle ABC at half its height from A. What is the ratio of the small top triangle’s area to the lower trapezoid’s area?',
        example_steps: 'Top triangle ~ ABC with side/height scale = 1/2.\nArea ratio of top triangle to whole ABC = (1/2)² = 1/4.\nLower trapezoid gets 1 − 1/4 = 3/4 ⇒ **Top : Trapezoid = 1 : 3**!',
        common_mistakes: 'Answering `1 : 2` (linear ratio) or forgetting to subtract top area `1/4` from `1` when asked against the trapezoid!',
        gate_relevance: 'Area ratio = (side ratio)² and `R = c/2` in right triangles appear frequently.'
      },
      {
        title: 'Lesson 2: Polygons & Quadrilaterals (Square, Rhombus, Trapezium)',
        simple_explanation: 'Sum of ALL exterior angles of ANY convex polygon is ALWAYS 360°! Interior sum is (n−2)×180°.',
        theory: `### Polygon & Quadrilateral Summary
• **Regular $n$-gon:** Exterior angle $= \\frac{360^\\circ}{n}$; Interior angle $= 180^\\circ - \\frac{360^\\circ}{n}$; **Diagonals $= \\frac{n(n-3)}{2}$**.
• **Regular Hexagon (side $a$):** Composed of **6 equilateral triangles** $\\implies$ Area $= 6 \\cdot \\frac{\\sqrt{3}}{4}a^2 = \\frac{3\\sqrt{3}}{2}a^2$!
• **Quadrilateral Areas:**
  - Square (diag $d$): Area $= a^2 = d^2 / 2$.
  - **Rhombus (diags $d_1, d_2$):** Diagonals bisect at $90^\\circ$; Area $= \\frac{1}{2} d_1 d_2$.
  - **Trapezium:** Area $= \\frac{1}{2}(b_1 + b_2) h$.`,
        definitions: [
          'Max Area Fixed Perimeter: Among all n-gons with fixed perimeter, the REGULAR n-gon maximizes area (Circle maximizes globally!).'
        ],
        diagram_svg: '',
        example_problem: 'Each interior angle of a regular polygon is 150°. Find its number of sides and diagonals.',
        example_steps: 'Exterior angle = 180° − 150° = 30°.\nSides n = 360° / 30° = **12 sides**!\nDiagonals = 12(12 − 3) / 2 = **54 diagonals**!',
        common_mistakes: 'Solving `(n−2)×180/n = 150` slowly instead of finding Exterior Angle `180 − θ` first (`360/30 = 12` in 2 seconds!).',
        gate_relevance: 'Regular hexagon 6-equilateral split and polygon angle/diagonal counts.'
      },
      {
        title: 'Lesson 3: Circles, Sectors, Arcs & Tangent/Chord Theorems',
        simple_explanation: 'Memorize angle in semicircle = 90°, chord bisector ⊥ radius, equal tangents from external point, and Sector Area = (θ/360)πr²!',
        theory: `### Essential Circle Theorems
• **Sectors & Arcs (angle $\\theta$ in radians / degrees):**
  Arc Length $= r\\theta_{\\text{rad}} = \\frac{\\theta^\\circ}{360^\\circ}(2\\pi r)$; Sector Area $= \\frac{1}{2} r^2 \\theta_{\\text{rad}} = \\frac{\\theta^\\circ}{360^\\circ}\\pi r^2$.
• **Thales Theorem:** Angle subtended by a diameter at circumference $= \\mathbf{90^\\circ}$!
• **Inscribed Angle:** Central angle $= 2 \\times$ circumference angle on same arc!
• **Tangents & Chords:** Tangent $\\perp$ Radius; two tangents from external point $P$ have **EQUAL length**; Alternating/Secant Power: $PA \\cdot PB = PT^2$!
• **Cyclic Quadrilateral:** Opposite angles sum to $180^\\circ$!`,
        definitions: [
          'Segment of Circle Area: Sector Area − Triangle Area = (1/2)r²(θ − sin θ).'
        ],
        diagram_svg: '',
        example_problem: 'A square of side 10 cm has 4 quarter-circles (radius 10 cm or radius 5 cm) — suppose a circle is inscribed inside square of side 10 cm, AND another square is inscribed inside that circle! Find inner square’s area.',
        example_steps: 'Outer square side = 10 ⇒ Inscribed circle diameter = 10 (radius = 5).\nInner square diagonal MUST equal circle diameter = 10!\nInner square area = d² / 2 = 10² / 2 = **50 cm²** (exact HALF of outer square 100 cm²)!',
        common_mistakes: 'Assuming inner inscribed square’s **side** equals circle diameter instead of its **diagonal**!',
        gate_relevance: 'Shaded leaf/petal areas inside squares+circles (`π/2 − 1` r²) and concentric inscribed polygons appear regularly in GA!'
      },
      {
        title: 'Lesson 4: Coordinate Geometry Distance, Slope & Max-Area Tricks',
        simple_explanation: 'Coordinate distance √((x₂−x₁)² + (y₂−y₁)²) and Shoelace polygon area handle shaded/folded 2D shapes algebraically!',
        theory: `### Quick Coordinate Tools
• **Distance & Midpoint:** $d = \\sqrt{\\Delta x^2 + \\Delta y^2}$; $\\; M = (\\tfrac{x_1+x_2}{2}, \\tfrac{y_1+y_2}{2})$.
• **Perpendicular Lines ($m_1, m_2$):** $m_1 \\cdot m_2 = -1$.
• **Shoelace Triangle Area ($(x_1,y_1), (x_2,y_2), (x_3,y_3)$):** $\\frac{1}{2}|x_1(y_2-y_3) + x_2(y_3-y_1) + x_3(y_1-y_2)|$.`,
        definitions: [
          'Point-to-Line Perpendicular Distance: |ax₀ + by₀ + c| / √(a² + b²).'
        ],
        diagram_svg: '',
        example_problem: 'Find the area of the triangle bounded by x = 0, y = 0, and 3x + 4y = 12.',
        example_steps: 'Intercepts: x = 4 (at y=0), y = 3 (at x=0) ⇒ Right triangle with legs 4, 3!\nArea = (1/2) × 4 × 3 = **6 sq units** (hypotenuse = 5).',
        common_mistakes: 'Misreading `|ax + by| = c` diamond shape (`4` quadrants!) as 1 triangle instead of 4× Area.',
        gate_relevance: '`c |x| + d |y| = k` diamond area (`2 k² / cd`) appears regularly in GATE GA!'
      }
    ]
  },

  '3D Mensuration: Area, Surface Area and Volume': {
    intro_meaning: 'Covers 3D solid Surface Areas (CSA/LSA and TSA) and Volumes for Cubes, Cuboids, Cylinders, Cones (with slant height $l = \\sqrt{r^2 + h^2}$), Spheres, Hemispheres, Frustums, and melting/recasting invariance!',
    intro_importance: 'Earns 1–2 marks cleanly on melting/recasting ratios ("how many small spheres fit"), hollowed-out blocks, and cylinder/cone-to-sphere scaling!',
    intro_prereqs: 'Circle area & Pythagoras ($l^2 = r^2 + h^2$).',
    intro_basics: 'Notice scaling EVERY linear dimension by factor $k$ scales **Surface Area by $k^2$** and **Volume by $k^3$**! And **Melting & Recasting** ALWAYS preserves **TOTAL VOLUME** (while Surface Area changes!).',
    lessons: [
      {
        title: 'Lesson 1: Cube & Cuboid (Diagonal, Painted Cubes Puzzle!)',
        simple_explanation: 'Remember Cuboid space diagonal = √(l² + w² + h²). GATE ALSO loves the Painted Cube Cut into n³ unit cubes puzzle (corners=3 faces, edges=2, middles=1, interior=0!).',
        theory: `### Cube & Cuboid Equations
• **Cube (side $a$):** $V = a^3$, $LSA = 4a^2$, $TSA = 6a^2$, Space Diagonal $= \\sqrt{3}a$.
• **Cuboid ($l, b, h$):** $V = lbh$, $LSA = 2(l+b)h$, $TSA = 2(lb+bh+hl)$, Diagonal $= \\sqrt{l^2+b^2+h^2}$.

### Painted $n\\times n\\times n$ Cube Cut Into $n^3$ Unit Cubes (GATE FAVORITE!)
• **3 faces painted (Corners):** Always **8** ($n \\ge 2$)!
• **2 faces painted (Edges excluding corners):** **$12(n - 2)$**.
• **1 face painted (Face centers):** **$6(n - 2)^2$**.
• **0 faces painted (Hidden interior):** **$(n - 2)^3$**. *(Sum check: $8 + 12(n-2) + 6(n-2)^2 + (n-2)^3 = n^3$!)*`,
        definitions: [
          'TSA vs CSA/LSA: Lateral/Curved excludes Top & Bottom caps; Total includes ALL external faces (watch hollow open-top boxes!).'
        ],
        diagram_svg: '',
        example_problem: 'A 5×5×5 painted cube is sliced into 125 unit cubes. How many unit cubes have (a) 0 painted faces and (b) EXACTLY 2 painted faces?',
        example_steps: 'Here n = 5 ⇒ n − 2 = 3.\n(a) 0 faces = 3³ = **27 cubes**.\n(b) Exactly 2 faces = 12 × 3 = **36 cubes**! (Check: 8 + 36 + 6(9) + 27 = 8+36+54+27 = 125 ✓.)',
        common_mistakes: 'Including corner cubes (`3` faces) inside "2 faces painted" when "at least 2" vs "exactly 2" is asked!',
        gate_relevance: 'Painted cube slicing (`n³`) and cuboid surface area / space diagonal questions appear repeatedly in GATE GA!'
      },
      {
        title: 'Lesson 2: Cylinder & Cone (Curved Surface, Slant Height & Unrolling)',
        simple_explanation: 'A Cylinder’s curved wall unrolls into a clean rectangle (2πr × h); a Cone’s curved surface unrolls into a circular sector of radius l!',
        theory: `### Cylinder & Cone Formula Sheet
• **Right Circular Cylinder ($r, h$):** $V = \\pi r^2 h$; $CSA = 2\\pi r h$; $TSA = 2\\pi r(r + h)$.
• **Right Circular Cone ($r, h$, Slant $l = \\sqrt{r^2 + h^2}$):**
  - $V = \\mathbf{\\frac{1}{3}} \\pi r^2 h$ (exact $1/3$ of enclosing cylinder!)
  - $CSA = \\pi r l$; $\\; TSA = \\pi r(r + l)$.`,
        definitions: [
          'Hollow Cylinder Shell Volume: π(R² − r²)h.'
        ],
        diagram_svg: '',
        example_problem: 'A conical tent has radius 7 m and height 24 m. How much canvas (CSA, using π ≈ 22/7) is needed? Also what if a rectangle 44×10 rolls into a cylinder along width vs length?',
        example_steps: '1. Notice (7, 24, 25) Pythagorean triple ⇒ Slant l = 25 m!\nCSA = π r l = (22/7) × 7 × 25 = 22 × 25 = **550 m²**.\n2. Rolling 44×10 along 44 makes circumference 2πr = 44 ⇒ r = 7, h = 10 ⇒ V = (22/7)(49)(10) = 1540!',
        common_mistakes: 'Plugging vertical height $h$ instead of **slant height $l = \\sqrt{r^2 + h^2}$** into Cone $CSA = \\pi r l$!',
        gate_relevance: 'Paper-sheet rolled cylinders and conical tents.'
      },
      {
        title: 'Lesson 3: Sphere, Hemisphere & Solid Cutting Traps',
        simple_explanation: 'Beware when slicing a solid sphere in HALF: total surface area JUMPS from 4πr² up to 2 × 3πr² = 6πr² because two flat circular faces (πr² each!) were exposed!',
        theory: `### Sphere & Hemisphere Table
• **Sphere ($R$):** $V = \\frac{4}{3}\\pi R^3$; $\\; TSA = 4\\pi R^2$.
• **Hemisphere ($R$):** $V = \\frac{2}{3}\\pi R^3$; $\\; CSA = 2\\pi R^2$; $\\; TSA = \\mathbf{3\\pi R^2}$ (**includes flat circular base $\\pi R^2$!**).
• **3-D Scaling Law:** Scaling radius/edge by $k$: Area scales by $k^2$, Volume scales by $k^3$!`,
        definitions: [
          'Recasting Conserves Volume: Total Volume Before Melting = Total Volume After Casting.'
        ],
        diagram_svg: '',
        example_problem: 'A solid sphere is cut cleanly into 4 identical quarter-wedges by two perpendicular diameter planes. By what percentage does Total Surface Area increase?',
        example_steps: 'Original TSA = 4πR².\nEach full circular cut plane exposes TWO semicircles (= 1 full circle πR² per side × 2 = **+2πR² per cut**!).\nTwo cuts add +4πR² extra flat area ⇒ New TSA = 8πR² (**+100% increase**)!',
        common_mistakes: 'Saying Hemisphere TSA is `2πR²` (forgetting the exposed flat circular base `+πR²`!)!',
        gate_relevance: 'Slicing spheres/cubes and measuring % jump in Surface Area.'
      },
      {
        title: 'Lesson 4: Combined 2D/3D Relationships & Shortest Ant-Crawl Surface Paths',
        simple_explanation: 'To find the shortest distance an ant crawls across faces of a box or cylinder, UNFOLD the 3D surface into a flat 2D net and use a straight-line hypotenuse!',
        theory: `### Ant-on-Box / Cylinder Net Unfolding
• **Cuboid $(l, b, h)$ Opposite Corner Shortest Surface Path:** Unfolding two adjacent faces flattens to 3 candidate triangles: $\\sqrt{(l+b)^2 + h^2}$, $\\sqrt{(b+h)^2 + l^2}$, $\\sqrt{(h+l)^2 + b^2}$ — **minimum pairs the TWO SMALLEST sides together inside \`(s₁ + s₂)² + s₃²\`!**
• **Cylinder Helical Shortest Path (Circumference $C$, height $h$):** $\\sqrt{C^2 + h^2}$ (for 1 full wrap)!`,
        definitions: [
          'Prisms & Pyramids: General Prism Vol = BaseArea × h; General Pyramid Vol = (1/3) BaseArea × h.'
        ],
        diagram_svg: '',
        example_problem: 'An ant walks on the outer surface of a 3×4×5 room from (0,0,0) to (3,4,5). Find the minimum surface distance!',
        example_steps: 'Combine the two SMALLEST dimensions (3 and 4) in the sum:\nd = √((3 + 4)² + 5²) = √(49 + 25) = √74 ≈ 8.60! (Compare vs √((4+5)²+3²)=√90 > √74!)',
        common_mistakes: 'Using 3D straight-line space diagonal √(3²+4²+5²) = √50 when walking must stay on the **surface**!',
        gate_relevance: 'Unfolding 3D cubes/cylinders for shortest spider-fly path is an iconic GATE Spatial/Mensuration puzzle!'
      }
    ]
  },

  'Elementary Statistics: Mean, Median, Mode and Standard Deviation': {
    intro_meaning: 'Covers central tendency (Arithmetic Mean, Median, Mode), dispersion (Range, Variance $\\sigma^2$, Standard Deviation $\\sigma$), grouped frequency calculation, empirical relation, and shift/scale sensitivity.',
    intro_importance: 'Checking how adding `+c` vs multiplying `×k` transforms Mean vs Standard Deviation, finding Median/Mode of discrete frequency lists, and pooled Mean/Variance earn 1–2 easy marks!',
    intro_prereqs: 'Summations $\\sum x_i$.',
    intro_basics: 'Adding a constant $+c$ shifts the Mean/Median/Mode by $+c$ yet leaves Spread (**Range, Variance, SD**) completely **UNCHANGED**! Multiplying by $k$ scales Mean & SD by $|k|$, and Variance by $k^2$!',
    lessons: [
      {
        title: 'Lesson 1: Mean, Median & Mode (Ungrouped & Grouped Data)',
        simple_explanation: 'Sort first for Median! Mean gets pulled by extreme outliers; Median ignores extreme magnitudes cleanly.',
        theory: `### Central Tendency Rules ($n$ sorted values $x_1 \\le x_2 \\le \\dots \\le x_n$)
• **Mean:** $\\bar{x} = \\frac{1}{n}\\sum x_i$ (or $\\frac{\\sum f_i x_i}{\\sum f_i}$ for frequency table).
• **Median:**
  - Odd $n$: exact middle element $x_{(n+1)/2}$.
  - Even $n$: average of middle pair $\\frac{x_{n/2} + x_{n/2 + 1}}{2}$.
• **Mode:** Most frequent observation (a dataset can be bimodal/multimodal).
• **Empirical Skewness Relation:** $\\text{Mode} \\approx 3\\,\\text{Median} - 2\\,\\text{Mean}$!`,
        definitions: [
          'Outlier Sensitivity: Mean is sensitive to outliers; Median & Mode are robust against extreme outliers!'
        ],
        diagram_svg: '',
        example_problem: 'Data sorted: `2, 5, 7, x, 14, 18` has Mean = 10. Find x, Median, and check if Mode changes if x replaces with Mean.',
        example_steps: 'Sum = 6 × 10 = 60 ⇒ 2 + 5 + 7 + x + 14 + 18 = 60 ⇒ 46 + x = 60 ⇒ **x = 14**!\nNow dataset is `2, 5, 7, 14, 14, 18` (n=6 even): Median = (7 + 14)/2 = **10.5**; Mode = **14**!',
        common_mistakes: 'Finding Median WITHOUT sorting the array first, OR forgetting to take average of two middle terms for even $n$!',
        gate_relevance: 'Median-with-unknown-x and Mode = 3 Median − 2 Mean equations.'
      },
      {
        title: 'Lesson 2: Range, Variance & Standard Deviation',
        simple_explanation: 'Variance measures average squared deviation from the mean; Standard Deviation takes its square root back into original units.',
        theory: `### Dispersion Formulas
• **Range:** $\\max(x_i) - \\min(x_i)$.
• **Population Variance:** $\\sigma^2 = \\frac{1}{n}\\sum (x_i - \\bar{x})^2 = \\frac{1}{n}\\sum x_i^2 - \\bar{x}^2$. (Note: Unbiased Sample Variance divides by $n - 1$.)
• **Standard Deviation:** $\\sigma = \\sqrt{\\sigma^2} \\ge 0$ ($\\sigma = 0 \\iff$ ALL values are identical!).
• **Combined Mean & Variance:** Remember combined variance includes **both** inner variances AND squared mean gaps $(\\bar{x}_1 - \\bar{x})^2$!`,
        definitions: [
          'Coefficient of Variation (CV): (σ / μ) × 100% — dimensionless measure comparing spread across different scales!'
        ],
        diagram_svg: '',
        example_problem: 'Compute Mean and Population SD of `{4, 6, 8, 10, 12}`.',
        example_steps: 'Notice symmetric AP centered at **Mean = 8**!\nDeviations from 8: `−4, −2, 0, +2, +4`.\nSquares: `16, 4, 0, 4, 16` ⇒ Sum = 40.\nVariance = 40 / 5 = 8 ⇒ SD = **√8 = 2√2 ≈ 2.83**!',
        common_mistakes: 'Taking $\\frac{1}{n}(\\sum x_i^2)$ without subtracting $\\bar{x}^2$!',
        gate_relevance: 'Computing $\\sigma$ quickly via deviations $(x_i - \\bar{x})$ and combined variance formulas.'
      },
      {
        title: 'Lesson 3: Effect of Linear Transformations ($y = ax + b$)',
        simple_explanation: 'Shifting every number by +b leaves ALL spread metrics unchanged; multiplying by a scales SD by |a| and Variance by a²!',
        theory: `### Transformation Rules ($y_i = a x_i + b$)
• **Mean / Median / Mode:** $y_{\\text{new}} = a \\cdot x_{\\text{old}} + b$.
• **Range & Standard Deviation:** $\\text{SD}(Y) = |a| \\cdot \\text{SD}(X)$ (**$b$ disappears completely!**).
• **Variance:** $\\text{Var}(Y) = a^2 \\cdot \\text{Var}(X)$.`,
        definitions: [
          'Origin Shift vs Scale Change: Mean changes under BOTH Origin Shift (+b) and Scale Change (×a); Variance/SD depends ONLY on Scale Change!'
        ],
        diagram_svg: '',
        example_problem: 'A dataset has Mean = 50 and Variance = 25 (SD = 5). Every observation xᵢ is transformed to yᵢ = −2 xᵢ + 15. Find new Mean, SD, and Variance.',
        example_steps: '• New Mean = −2(50) + 15 = **−85**.\n• New SD = |−2| × 5 = **10** (note positive because |−2| = 2!).\n• New Variance = (−2)² × 25 = 4 × 25 = **100**!',
        common_mistakes: 'Writing negative Standard Deviation (`−10` ❌) or adding `+15` into Standard Deviation!',
        gate_relevance: 'Transformation invariances (`y = ax + b`) are frequent 1-mark GA/EM questions!'
      },
      {
        title: 'Lesson 4: Grouped Frequency Distributions & Skewness',
        simple_explanation: 'For grouped class intervals (10–20, 20–30), take class midpoints mᵢ to estimate Mean and Variance, and inspect histogram tails for skewness.',
        theory: `### Skewness & Histogram Shape
• **Symmetric (Bell-shaped):** $\\text{Mean} = \\text{Median} = \\text{Mode}$.
• **Right (Positively) Skewed (long right tail):** $\\text{Mean} > \\text{Median} > \\text{Mode}$.
• **Left (Negatively) Skewed (long left tail):** $\\text{Mean} < \\text{Median} < \\text{Mode}$.`,
        definitions: [
          'Cumulative Frequency (Ogive): Plots running frequency total to locate Median (50th percentile) directly on grouped intervals.'
        ],
        diagram_svg: '',
        example_problem: 'In a salary distribution of 100 employees where 98 earn ₹40k–₹60k and 2 executives earn ₹50 Lakh, compare Mean vs Median.',
        example_steps: 'Extreme high outliers pull the Mean strongly RIGHTWARD (**Positively Skewed**): Mean ≫ Median!',
        common_mistakes: 'Mixing up Right-skewed vs Left-skewed naming — **Skew direction ALWAYS names where the LONG TAIL points**, NOT where the peak sits!',
        gate_relevance: 'Skewness comparison (`Mean vs Median vs Mode`) and grouped-frequency mean NATs.'
      }
    ]
  },

  'Data Interpretation: Tables, Bar, Pie and Line Charts': {
    intro_meaning: 'Trains rapid visual parsing and precise percentage/ratio calculations across Tabular matrices, Stacked/Clustered Bar charts, Line trends, and Degree/Percentage Pie charts.',
    intro_importance: 'Data Interpretation contributes 2–4 marks consistently in GATE GA — mostly requiring careful base reading, percentage-point vs percentage-change precision, and degree-to-value conversion in Pie charts!',
    intro_prereqs: 'Percentages, ratios, and weighted averages.',
    intro_basics: 'Wait before dividing large 5-digit numbers! Most GATE DI questions only need **2–3 significant digits approximation** OR simplify cleanly via ratios — AND remember in a Pie Chart: **$100\\% = 360^\\circ \\implies 1\\% = 3.6^\\circ$**!',
    lessons: [
      {
        title: 'Lesson 1: Tabular Data & Growth Rate vs Percentage-Point Change',
        simple_explanation: 'Check table column headers, units (Crores vs Lakhs, % vs absolute), and base years BEFORE multiplying!',
        theory: `### Core DI Equations
• **Percentage Growth / Change:** $\\frac{\\text{Final} - \\text{Initial}}{\\text{Initial}} \\times 100\\%$ (ALWAYS divide by **Initial/Old**, NEVER Final!).
• **Share / Market %:** $\\frac{\\text{Component}}{\\text{Total}} \\times 100\\%$.
• **CAGR / Multi-Year Sequential Change:** Year-on-year percentages multiply, NOT add!`,
        definitions: [
          'Absolute Difference vs Relative % Growth: A company jumping 10 → 20 adds +10 absolute (+100% relative), whereas 100 → 120 adds +20 absolute (only +20% relative!).'
        ],
        diagram_svg: '',
        example_problem: 'Department budget rose from ₹120 Cr in 2024 to ₹156 Cr in 2025, then fell to ₹117 Cr in 2026. Find 2024→2025 % rise and net 2024→2026 % change.',
        example_steps: '1. 2024→2025: (156 − 120)/120 = 36/120 = **+30%**.\n2. 2025→2026: (117 − 156)/156 = −39/156 = −1/4 = −25%.\n3. Net 2024→2026: (117 − 120)/120 = −3/120 = **−2.5% net decrease**! (Notice 1.30 × 0.75 = 0.975 ✓.)',
        common_mistakes: 'Computing drop from 156 to 117 by dividing by 117 instead of initial 156.',
        gate_relevance: 'Multi-year revenue/budget percentage growth tables.'
      },
      {
        title: 'Lesson 2: Bar Charts & Line Graphs (Stacked Shares & Slopes)',
        simple_explanation: 'In stacked bar charts, intermediate segments equal (Top Y − Bottom Y), NOT the top edge directly! Steepest line segment shows fastest rate of change.',
        theory: `### Bar & Line Reading Traps
• **Stacked Bar Value:** Segment value $= Y_{\\text{top}} - Y_{\\text{bottom}}$ (do NOT read the top boundary!).
• **Line Graph Slope:** Absolute change $= y_2 - y_1$ (steepest visual slope); **Relative % growth** $= (y_2 - y_1)/y_1$ (**Watch out:** a smaller base starting near bottom can have HIGHER % growth than a flatter-looking high-value peak!).`,
        definitions: [
          'Clustered Bar Chart: Compares multiple categories side-by-side per X-axis tick directly from 0 baseline.'
        ],
        diagram_svg: '',
        example_problem: 'A stacked bar for 2025 has Dept A (`0..30`), Dept B (`30..85`), Dept C (`85..120`). What % of 2025 total belongs to Dept B?',
        example_steps: 'Dept B height = 85 − 30 = **55** (NOT 85!!).\nTotal bar height = 120.\nShare of Dept B = (55 / 120) × 100% = **45.83%**!',
        common_mistakes: 'Reading the top boundary (`85`) directly on a stacked bar instead of subtracting the segment bottom (`30`)!',
        gate_relevance: 'Stacked-bar segment subtraction and steepest-%-growth vs steepest-slope line traps.'
      },
      {
        title: 'Lesson 3: Pie Charts — Degree ($360^\\circ$) ↔ Percent ($100\\%$) Conversions',
        simple_explanation: 'One whole pie equals BOTH 100% and 360°. Multiply % by 3.6 to get degrees; divide degrees by 3.6 (× 5/18!) to get percent!',
        theory: `### Master Pie Chart Equivalents
• $100\\% = 360^\\circ \\implies \\mathbf{1\\% = 3.6^\\circ}$ and $\\mathbf{1^\\circ = \\frac{5}{18}\\%}$.
• **Fast Benchmark Angles:**
  - $18^\\circ = 5\\%$ | $36^\\circ = 10\\%$ | $54^\\circ = 15\\%$ | $72^\\circ = 20\\%$ | $90^\\circ = 25\\%$ | $108^\\circ = 30\\%$ | $144^\\circ = 40\\%$!
• **Sector Value:** $\\text{Value} = \\frac{\\theta^\\circ}{360^\\circ} \\times \\text{Total Budget}$.`,
        definitions: [
          'Dual Pie Charts: NEVER directly compare sector angles/percentages across TWO DIFFERENT pie charts unless you multiply each by its own chart’s TOTAL value first!'
        ],
        diagram_svg: '',
        example_problem: 'Pie Chart 2024 (Total = ₹400 Cr) shows R&D = 72°. Pie Chart 2025 (Total = ₹600 Cr) shows R&D = 54°. Did R&D absolute spending rise, fall, or stay flat?',
        example_steps: '• 2024 R&D = (72° / 360°) × 400 = (1/5) × 400 = **₹80 Cr**.\n• 2025 R&D = (54° / 360°) × 600 = (3/20) × 600 = **₹90 Cr**!\nEven though R&D angle dropped (`72° → 54°`), R&D spending **ROSE by ₹10 Cr (+12.5%)**!',
        common_mistakes: 'Saying R&D spending fell because its pie share shrunk from 72° (20%) to 54° (15%) while forgetting the overall pie grew from ₹400 Cr to ₹600 Cr!',
        gate_relevance: 'Dual-pie total-scaling trap and $3.6^\\circ / \\%$ conversions appear annually in GATE GA!'
      },
      {
        title: 'Lesson 4: Combined DI (Radar/Scatter/Log Plots & Bounds)',
        simple_explanation: 'When charts use non-linear/logarithmic axes or scattered points against y = x trend lines, read grid ticks carefully: points above y = x mean Metric Y > Metric X!',
        theory: `### Multi-Chart & Ratio Bounds Shortcuts
• **Cross-Ratio Quick Compare ($A/B$ vs $C/D$):** Notice if numerator grows MORE % than denominator grows %, the ratio **INCREASES**!
• **Break-Even / Profit Line Charts:** Profit = Income − Expenditure; % Profit (on Expenditure) = $(\\text{Inc} - \\text{Exp}) / \\text{Exp} \\times 100\\%$ (**Caution:** in DI Income/Expenditure charts, always verify whether Profit% denominator is **Expenditure** or **Income**!).`,
        definitions: [
          'Index Number Base 100: All relative series scaled to Start Year = 100.'
        ],
        diagram_svg: '',
        example_problem: 'Company profit margin is defined as (Income − Expenditure)/Expenditure = 25% in 2025 when Income = ₹500 Cr. Find Expenditure.',
        example_steps: 'Let Exp = E. Since Inc / E = 1.25 ⇒ 500 / E = 1.25 ⇒ E = 500 / 1.25 = **₹400 Cr**! (NOT 500 × 0.75 = 375 Cr!)',
        common_mistakes: 'Subtracting `25%` of Income (`500 × 0.75 = 375`) when Profit % is defined on **Expenditure**!',
        gate_relevance: 'Income-Expenditure profit base traps appear directly in GATE GA DI charts.'
      }
    ]
  },

  'Logical Reasoning and Spatial Aptitude': {
    intro_meaning: 'Covers Deductive Logic (Syllogisms via Venn counterexamples, Conditional/Biconditional traps), Inductive Number/Letter Series, Analogies, Coding-Decoding, Direction/Blood-Relation puzzles, and **Spatial Aptitude** (2D/3D rotations, Mirror/Water reflections, Paper Folding & Cutting, Cube/Net assembly, and Embedded patterns).',
    intro_importance: 'Spatial & Analytical Aptitude together account for 4–6 marks EVERY YEAR in GATE GA (especially Paper Folding/Cutting symmetry, Mirror/Rotation tracking, Cube net opposite-faces, and Syllogism/Assumption checks)!',
    intro_prereqs: 'None — purely systematic visual & logical rules.',
    intro_basics: 'In **Deduction**, a conclusion is valid ONLY if NO counterexample diagram satisfies all premises while breaking it. In **Spatial Folding/Cutting**, **unfold backwards** across each crease and remember **opposite faces of a cube NEVER touch edge OR corner!**',
    lessons: [
      {
        title: 'Lesson 1: Deductive Logic, Syllogisms & Conditional Negation',
        simple_explanation: 'Always try to BREAK a conclusion with a valid counterexample Venn diagram! If even one valid Venn setup violates the conclusion, the conclusion does NOT follow.',
        theory: `### Syllogism & Logic Truths
• **"All A are B"** ($A \\subseteq B$) does NOT imply "All B are A", YET implies **"Some A are B"** AND **"Some B are A"** (assuming non-empty)!
• **"Some A are B"** ($A \\cap B \\neq \\emptyset$) is symmetric ("Some B are A"), yet NEVER implies **"Some A are NOT B"** (remember: "All A are B" allows "Some A are B" simultaneously!).
• **Complement Pair ("Either I or II follows"):** When Conclusion I (\`Some A are C\`) and II (\`No A is C\`) form a contradiction pair and neither is forced alone, **Either I or II follows**!
• **Only vs If:** "Only graduates can apply" $\\equiv \\text{Apply} \\implies \\text{Graduate}$ (Notice it does NOT guarantee every graduate applies!).`,
        definitions: [
          'Contrapositive Rule: "If P then Q" ALWAYS guarantees "If NOT Q then NOT P" — never "If Q then P"!'
        ],
        diagram_svg: '',
        example_problem: 'Premises: (1) Only engineers can lead Team X. (2) Priya leads Team X. (3) Arjun is an engineer. What necessarily follows?',
        example_steps: 'Rule (1): Lead_X ⇒ Engineer!\n• From (2): Priya leads Team X ⇒ **Priya MUST be an engineer!** (Valid Modus Ponens!)\n• From (3): Arjun is an engineer ⇒ converse NOT guaranteed (Arjun may or may not lead Team X!).',
        common_mistakes: 'Reversing `"Only A can B"` into `A → B` instead of **`B → A`**, OR accepting a "possibility" as necessarily following!',
        gate_relevance: '`"Only P are Q"` conditional reversals and Venn syllogisms appear regularly in GATE GA.'
      },
      {
        title: 'Lesson 2: Numerical Reasoning, Analogies, Coding & Blood Relations',
        simple_explanation: 'Solve number series systematically by checking 1st differences, 2nd differences, ratios, squares/cubes ± offset, and interleaved even/odd subseries!',
        theory: `### Fast Sequence & Reasoning Playbook
• **Sequence Checklist:**
  1. Look at 1st & 2nd finite differences ($\\Delta, \\Delta^2$).
  2. Look at multiplicative shifts ($\\times k \\pm c$: e.g., $2, 5, 11, 23 \\to \\times 2 + 1$).
  3. Check **two interleaved series** (odd indices vs even indices!) when terms bounce up and down!
  4. Check Fibonacci ($a_n = a_{n-1} + a_{n-2}$), Primes ($2,3,5,7,11,13$), Squares/Cubes ($n^2\\pm 1,\\; n^3\\pm n$).
• **Analogies ($A : B :: C : D$):** State exact directional verb bridge ("\`Knife\` *cuts* \`Bread\` :: \`Scissors\` *cuts* \`Cloth\`" — keep direction identical!).`,
        definitions: [
          'Circular Arrangement / Seating Direction: Facing CENTER flips "Right = Counter-clockwise" and "Left = Clockwise"; Facing OUTWARD flips back!'
        ],
        diagram_svg: '',
        example_problem: 'Find the next term in `3, 10, 29, 66, 127, ?`.',
        example_steps: 'Compare to perfect cubes n³: 1+2=3, 8+2=10, 27+2=29, 64+2=66, 125+2=127.\nPattern is n³ + 2 ⇒ Next term (n=6) = 6³ + 2 = 216 + 2 = **218**!',
        common_mistakes: 'Matching an alternating series monotonically, or reversing Left/Right when people face Center vs North.',
        gate_relevance: 'Series completion and seating-logic puzzles are standard 1–2 mark GA staples.'
      },
      {
        title: 'Lesson 3: Spatial Transformations — Rotations, Mirror & Paper Folding/Cutting',
        simple_explanation: 'Track ONE asymmetric corner/arrow step-by-step instead of rotating the whole picture mentally! Unfold paper cuts STRICTLY in REVERSE order of folds across crease lines.',
        theory: `### Spatial Geometry Laws (Zero-Guess Method!)
• **Vertical Mirror (\`|\` right/left of object):** Swaps **Left ↔ Right**, keeps **Top = Top**, flips text horizontally!
• **Horizontal Water Reflection (\`—\` below object):** Swaps **Top ↔ Bottom**, keeps **Left = Left**!
• **2D Clockwise Rotation (90° CW):** Top $\\to$ Right $\\to$ Bottom $\\to$ Left! Note **Mirror + 180° rotation is NOT pure rotation** (**Chirality / Parity flip!** No 2D rotation can ever flip a \`P\` into a backwards \`q\` without reflection!).
• **Paper Folding & Cutting Unfold Rule:** Unfold step $k$, then $k-1, \\dots, 1$: each unfold **mirrors every cut/hole across that exact fold crease**! Diagonal $45^\\circ$ fold maps horizontal edge $\\leftrightarrow$ vertical edge!`,
        definitions: [
          'Chirality Invariance: Rigid 2D rotations preserve handedness (clockwise vertex order stays clockwise!), whereas reflections REVERSE handedness!'
        ],
        diagram_svg: '',
        example_problem: 'A square paper is folded bottom-to-top along horizontal midline, then right-to-left along vertical midline (leaving top-left quadrant). A triangular corner notch is snipped off the **CENTER corner** (where all 4 folded quadrants meet!). What shape opens in the center?',
        example_steps: 'Step 1: The inner corner where folds meet unfolds horizontally (mirror left→right) into a triangle double-wide.\nStep 2: Unfold vertically (mirror top→bottom) into ALL 4 quadrants around the center ⇒ produces a **symmetric central Diamond (Rhombus)** right in the middle of the sheet!',
        common_mistakes: 'Confusing a shape rotated by 180° with a mirrored reflection (always test handedness around the perimeter arrows!), OR unfolding paper creases in forward order instead of reverse order!',
        gate_relevance: 'Spatial paper-folding/cutting & rotation-vs-reflection questions appear almost EVERY year in GATE CS (added explicitly in GATE 2021+ syllabus!).'
      },
      {
        title: 'Lesson 4: 2D Nets ↔ 3D Cubes, Cross-Sections & Assembling Patterns',
        simple_explanation: 'In any 6-square Cube Net, every pair of squares separated by 1 middle square in a straight strip folds onto OPPOSITE faces — so they can NEVER share an edge or corner on the assembled cube!',
        theory: `### Cube Net & 3D Solid Rules (Instant Elimination!)
1. **Opposite Faces in Straight-of-3 Strip:** In \`[A][B][C]\`, **$A$ and $C$ are ALWAYS OPPOSITE**! (Also in Z-step \`[A][B]\` over \`[C][D]\`: $A$ opposes $D$!)
2. **Adjacency Test:** **Two opposite faces can NEVER be visible at the same corner in any 3D cube view!** (Instantly eliminates 2–3 MCQ options in 5 seconds!)
3. **Orientation / Handedness Check:** Order 3 visible corner faces clockwise (e.g. Top → Right → Front) — must match folded net’s clockwise order around that vertex!
4. **3D Counting & Hidden Faces:** For stacked unit-cube towers or sliced prisms, count layer-by-layer (Top view × max height, or cross-section slices!).`,
        definitions: [
          'Euler Characteristic for Convex Polyhedra: V − E + F = 2 (Cube: 8 − 12 + 6 = 2).'
        ],
        diagram_svg: '',
        example_problem: 'In a standard `T`-shaped cube net (row `1, 2, 3` with vertical stem `4, 5, 6` hanging down from `2`), which faces are OPPOSITE each other?',
        example_steps: '• In horizontal row `1-2-3`: **`1` ↔ `3`** are Opposite!\n• In vertical column `2-4-5-6`: **`2` ↔ `5`** (skipping `4`) and **`4` ↔ `6`** (skipping `5`) are Opposite!\nAny 3D view showing `1` and `3`, or `2` and `5`, simultaneously at one corner is **IMPOSSIBLE**!',
        common_mistakes: 'Accepting a 3D view showing two opposite faces side-by-side without testing the `skip-1-in-strip` opposite rule first!',
        gate_relevance: '3D cube folding/unfolding, stacked block counting, and 2D/3D pattern assembly appear every year in Spatial Aptitude!'
      }
    ]
  },

  'English Grammar, Vocabulary and Reading': {
    intro_meaning: 'Covers core English Grammar (Subject-Verb Agreement, Tenses, Conditionals, Articles, Prepositions, Modifiers, Parallelism), Contextual Vocabulary & Idioms, Verbal Analogies, Narrative Sequencing (Para-jumbles), and Critical Reading Comprehension.',
    intro_importance: 'Verbal Aptitude yields 4–6 quick high-accuracy marks in GATE GA (~1/3 of the entire GA section!) when you systematically spot Subject-Verb agreement, conditional verb forms, dangling modifiers, and inference evidence!',
    intro_prereqs: 'Standard English reading comprehension.',
    intro_basics: 'Strip away prepositional clutter (`"The list [of items] IS ready"`, NOT `ARE`)! Always distinguish **"If + Past Subjunctive → would + V1"** (hypothetical) from real future conditionals, and stick strictly to passage text in Reading Comprehension!',
    lessons: [
      {
        title: 'Lesson 1: Subject-Verb Agreement, Tenses & Conditionals',
        simple_explanation: 'The verb MUST match the true grammatical Head Subject (not a nearby noun tucked inside `of ...`!), and `neither...nor / either...or` agrees with the CLOSEST subject!',
        theory: `### High-Frequency GATE Grammar Rules
1. **True Head Noun (\`of / along with / as well as\`):**
   - *"The captain, **along with** his players, **was** cheered."* (Head = *captain*!)
   - **Rule of Proximity (\`Neither A nor B\` / \`Either A or B\`):** Verb agrees with **$B$** (closer noun: *"Neither the manager nor the **engineers were** notified"*).
   - **Indefinite Pronouns:** *Each, every, everyone, nobody, neither/either (alone), none (singular formal)* take **SINGULAR** verbs!
   - **Collective & Special:** *"A number of students **are**..."* vs *"The number of students **is**..."*!
2. **Three Conditional Mood Patterns:**
   - **Zero/Real Future:** If $V_1$, will $+ V_1$.
   - **Hypothetical Present (Subjunctive):** If I **were** rich, I **would** travel (**NEVER** \`"If I was..."\` in formal English!).
   - **Unreal Past (3rd Conditional):** If she **had studied** ($had + V_3$), she **would have passed** (**NEVER** \`"If she would have..."\`!).
3. **Parallelism:** Paired forms (\`not only... but also...\`, \`rather... than...\`) must match parts of speech identically!`,
        definitions: [
          'Dangling Modifier: Participial opener ("Walking down the hall, the clock caught my eye") wrongly claims the clock was walking — subject right after comma MUST be the doer!'
        ],
        diagram_svg: '',
        example_problem: 'Choose the grammatically valid sentence:\n(A) Neither the servers nor the router were online.\n(B) If I would have known earlier, I had helped.\n(C) The quality of these processors has improved dramatically.',
        example_steps: '• (A) Closest noun after `nor` is singular `router` ⇒ needs `was`, not `were` ❌.\n• (B) Type-3 Conditional needs `If I had known..., I would have helped.` ❌.\n• (C) Head noun is singular `quality` (ignore `of these processors`) ⇒ `has improved` ✔!',
        common_mistakes: 'Matching the verb to the plural word inside `of these processors`, OR using `would have` inside the `If` clause!',
        gate_relevance: 'Fill-in-the-blank grammar MCQs in GATE GA overwhelmingly test Subject-Verb agreement, Conditionals, and Prepositions!'
      },
      {
        title: 'Lesson 2: Articles (`a/an/the`), Prepositions & Modifiers',
        simple_explanation: 'Choose `a` vs `an` strictly by INITIAL SPOKEN SOUND (not spelling letter!): `an hour`, `a university` (`yoo-` sound)! Watch subtle preposition distinctions (`between vs among`, `since vs for`, `into vs in`).',
        theory: `### Preposition & Determiner Distinctions
• **\`a\` vs \`an\` (Sound Rule!):** \`a university\`, \`a European\`, \`a one-way ticket\` (consonant *y/w* sound!) vs \`an honest\`, \`an M.Tech\`, \`an hour\` (vowel sound!).
• **Time (\`Since\` vs \`For\`):** **\`Since\`** + exact **starting point** (*since 2020*); **\`For\`** + **duration** (*for 4 years*) — BOTH pair with Perfect/Perfect-Continuous tenses (*have been studying*)!
• **\`Between\` (2 distinct items or mutual pairwise) vs \`Among\` (3+ group)**; **\`Beside\` (next to) vs \`Besides\` (in addition to)**; **\`Fewer\` (countable: fewer bugs) vs \`Less\` (uncountable: less memory)**!
• **Fixed Preposition Collocations:** *comprise* (NO \`of\` active: *"consists of"* vs *"comprises"*), *discuss* (NO \`about\`), *despite* (NO \`of\`: *"in spite of"* vs *"despite"*), *abstain from*, *comply with*, *prefer A **to** B* (NEVER \`"prefer A than B"\`!).`,
        definitions: [
          'Zero Article: General plural/abstract concepts ("Computers process data", NOT "The computers process...") require no article.'
        ],
        diagram_svg: '',
        example_problem: 'Spot the error in: "Despite of finishing fewer code lines than yesterday, she prefers Python than Java."',
        example_steps: 'Three classic GATE traps!\n1. `Despite of` → `Despite` (never `Despite of`, or write `In spite of`)!\n2. `fewer` vs `less`: countable `lines` uses `fewer` (`fewer code lines` ✔), while uncountable `code` uses `less` (`less code`).\n3. `prefers Python than Java` → `prefers Python TO Java`!',
        common_mistakes: 'Using `Despite of`, `comprises of`, `discuss about`, or `prefer ... than ...`!',
        gate_relevance: 'Preposition pairs (`for/since`, `among/between`, `prefer to`) and sound-based `a/an` fill-in-the-blanks appear nearly every GATE year!'
      },
      {
        title: 'Lesson 3: Vocabulary in Context, Idioms & Verbal Analogies',
        simple_explanation: 'Even if a tough GRE word appears inside a sentence completion blank, clue words ("although", "nevertheless", "because", "consequently") tell you the exact emotional/logical polarity (+ or −) required!',
        theory: `### Sentence Completion & Analogy Strategy
1. **Contrast Signals** (\`but, however, although, yet, paradoxically, despite\`): Second half **FLIPS** polarity of first half!
2. **Reinforcement Signals** (\`moreover, furthermore, therefore, thus, similarly\`): Second half **MATCHES / AMPLIFIES** first half!
3. **Key Greek/Latin Roots:** \`bene-\` (good), \`mal-\` (bad), \`ambi-\` (both), \`equiv-\` (equal), \`omni-\` (all), \`epi-\` (upon), \`chrono-\` (time), \`eu-\` (good/pleasant), \`caco-\` (harsh/bad), \`pseudo-\` (false).
4. **High-Yield Phrasal Idioms:** *call off* (cancel), *put off* (postpone), *put up with* (tolerate), *bring about* (cause), *break down* (fail/analyze), *look up to* (admire), *turn down* (reject).`,
        definitions: [
          'Homophones Frequently Tested: Complement (completes) vs Compliment (praise); Affect (verb) vs Effect (noun/result); Principal (main/head) vs Principle (rule).'
        ],
        diagram_svg: '',
        example_problem: 'Blank fill: "Although the early benchmarks looked _____, the algorithm’s exponential slowdown under large graphs proved _____." (Options contrast hopeful/encouraging with disastrous/catastrophic).',
        example_steps: '`Although` signals strong CONTRAST between Clause 1 and Clause 2. Clause 2 has negative "exponential slowdown" ⇒ needs negative word (`disastrous/concerning`), forcing Clause 1 to be positive (`promising/encouraging`)!',
        common_mistakes: 'Picking a fancy synonym without checking polarity flip triggered by `Although / Yet / Paradoxically`.',
        gate_relevance: 'Double-blank contextual vocabulary and verbal analogies (`word1 : word2 :: word3 : ?`) appear consistently.'
      },
      {
        title: 'Lesson 4: Narrative Sequencing (Para-Jumbles) & Reading Comprehension',
        simple_explanation: 'Order scrambled sentences by locking an independent Opener first, then chaining Pronouns/Connectors (`this`, `such`, `however`, `consequently`). In Reading Comprehension, eliminate Extreme/Out-of-Scope choices ruthlessly!',
        theory: `### Para-Jumble Mandatory Pair Rules
• **Find the Opener:** Independent general noun introduction — NEVER starts with dangling pronouns (\`He, They, These, Such\`) or contrast transitions (\`However, Therefore, Instead\`).
• **Chronology & Pronoun-Antecedent:** *"A neural network was trained..."* MUST come BEFORE *"It converged slowly..."*; Acronym expansion (*"Support Vector Machines (SVM)..."*) comes BEFORE *"SVMs..."*!
• **General → Specific → Example → Conclusion** flow!

### Reading Comprehension 4-Trap Filter
Reject options containing:
1. **Extreme Absolutes** (\`always, never, only, completely, impossible\`) unless the passage explicitly states absolute certainty!
2. **Out-of-Scope Facts** (true in real world yet NEVER mentioned or implied in passage!).
3. **Reversed Cause-Effect** or **Distorted Tone** (criticizing vs cautiously exploring).`,
        definitions: [
          'Main Idea vs Supporting Detail: Correct main thesis covers the WHOLE passage breadth, not just 1 isolated example paragraph!'
        ],
        diagram_svg: '',
        example_problem: 'Sequence 4 sentences:\n(P) Consequently, legacy single-core clocks hit a thermal wall around 4 GHz.\n(Q) For decades, CPU makers doubled performance simply by shrinking transistors and raising clock frequency.\n(R) Engineers therefore shifted architecture toward multi-core parallel processors.\n(S) However, higher switching frequencies exponentially increased power density and heat dissipation.',
        example_steps: '1. **Opener:** `Q` introduces historical CPU scaling broadly (no dangling connector).\n2. `S` contrasts `Q` with `"However, higher frequencies increased heat"` ⇒ `Q → S`!\n3. `P` gives immediate physical consequence (`Consequently... thermal wall`) ⇒ `S → P`!\n4. `R` gives engineering solution (`therefore shifted to multi-core`) ⇒ `P → R`!\nExact Sequence: **`Q → S → P → R`**!',
        common_mistakes: 'Importing outside CS knowledge into Reading Comprehension instead of verifying what the author ACTUALLY argued inside the given paragraph.',
        gate_relevance: '4-sentence narrative sequencing and short inference paragraphs typically carry 2–4 marks in GATE GA!'
      }
    ]
  }
};

const GA_EXTRA_FORMULAS = [
  {
    subject: 'General Aptitude', topic: 'Logical Reasoning and Spatial Aptitude', category: 'Syllogism & Spatial Rules', entry_type: 'Conceptual Rule',
    title: 'Paper Folding Mirror-Backwards Rule & Cube Opposite Faces Rule',
    expression: 'Cube Net Straight Strip [A][B][C]: A ↔ C Opposite (Never Touch Edge/Corner) · Vertical Mirror flips L↔R',
    variables: [],
    explanation: 'Opposite faces of a standard 6-square cube net sit 1 square apart along any straight strip (or Z-step) and can never share a vertex or edge in 3D views. Paper cuts unfold symmetrically in reverse fold order.',
    when_to_use: 'Eliminating impossible 3D cube views, tracking rotated vs reflected 2D shapes, and predicting unfolded paper holes.',
    conditions: 'Standard 6-face regular cube nets and crisp fold creases.',
    derivation: '90° folds align alternating strip squares parallel to each other.',
    worked_example: 'T-net row 1-2-3 with stem 2-4-5-6 makes pairs (1,3), (2,5), (4,6) opposite.',
    common_mistakes: 'Confusing rigid 180° 2D rotation with mirror chirality flip, or failing to reverse fold order when unfolding cuts.'
  },
  {
    subject: 'General Aptitude', topic: 'English Grammar, Vocabulary and Reading', category: 'Grammar & Conditional Laws', entry_type: 'Conceptual Rule',
    title: 'Subject-Verb Head/Proximity, Type-3 Conditionals & `Since/For`',
    expression: 'Neither A nor B → match B · Type 3: If + had V₃, would have V₃ · Since (point) vs For (duration)',
    variables: [],
    explanation: 'Strip `of / along with` phrases to find the true subject head; match `either/or / neither/nor` to the closer noun; never put `would have` inside an `If` clause; use `a/an` strictly by initial spoken sound.',
    when_to_use: 'Solving GATE Verbal grammar blanks, sentence correction, and narrative para-jumble links.',
    conditions: 'Standard formal English grammar rules.',
    derivation: 'Standard English syntactic agreement & conditional tense sequence.',
    worked_example: '`Neither the switches nor the router WAS active` (matches singular `router`); `an hour`, `a university`.',
    common_mistakes: 'Matching plural nouns inside `of` prepositional phrases or using `Despite of` / `prefer A than B`.'
  }
];

module.exports = { GA_LESSONS, GA_EXTRA_FORMULAS };
