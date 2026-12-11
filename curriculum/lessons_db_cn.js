// Complete GATE CS Curriculum: Databases (5 topics) + Computer Networks (5 topics)

const DB_CN_LESSONS = {
  // ================= DATABASES (5 TOPICS) =================
  'ER Model and Relational Model': {
    intro_meaning: 'Covers Conceptual Schema design using Entity-Relationship (ER) diagrams (entities, weak entities, cardinality ratios 1:1 / 1:N / M:N, total vs partial participation) and translating ER schemas cleanly into minimum Relational tables with Keys and Referential Integrity.',
    intro_importance: 'Converting ER diagrams into the **MINIMUM NUMBER OF RELATIONAL TABLES** (merging 1:1 and 1:N total-participation relationships!) and Foreign Key Referential Actions (`ON DELETE CASCADE / SET NULL`) earn 1–2 guaranteed marks in GATE DBMS!',
    intro_prereqs: 'Basic sets and mathematical relations.',
    intro_basics: 'Every **Entity Set** starts as one table and every **Relationship Set** starts as one table — UNLESS its cardinality is **1:1** or **M:1 (N:1)**, where merging into the "Many" side (or the **Total Participation** side in 1:1!) eliminates an entire table!',
    lessons: [
      {
        title: 'Lesson 1: Entity Types, Attributes & Cardinality / Participation Constraints',
        simple_explanation: 'Strong entities have their own primary key; Weak entities borrow a parent’s primary key + partial discriminator key and ALWAYS have Total Participation in an Identifying Relationship!',
        theory: `### Core ER Concepts & Symbols
• **Simple vs Composite vs Multi-Valued Attribute:** Multi-valued attribute (double oval, e.g., \`phone_numbers\`) CANNOT sit inside the main 1NF relation — MUST split into its own separate table \`(PK, attr)\`!
• **Derived Attribute:** Dashed oval (e.g., \`age\` from \`DOB\`) — NOT stored as a column in physical tables!
• **Weak Entity Set (Double Rectangle):** Has NO standalone Primary Key — identified uniquely only via **(Owner Entity PK + Partial Key / Discriminator)** through a **Double-Diamond Identifying Relationship**! Always has **Total Participation** (double line) on the weak entity side!
• **Cardinality vs Participation:**
  - **1:1, 1:N, M:N** cap maximum participation.
  - **Total Participation (Double Line):** Min $\\ge 1$ (every entity MUST participate!). Notice Foreign Key \`NOT NULL\` enforces Total Participation on the referencing side!`,
        definitions: [
          'Weak Entity Key: Composite key formed by Owner PK + Partial Key (dotted underline).',
          'Aggregation: Treats a relationship set as an entity-like abstraction so another relationship can connect to it.'
        ],
        diagram_svg: '',
        example_problem: 'In a University DB, `Department(dept_id)` has 1-to-Many relation `Offers` with `Course(c_id)` where every Course must belong to at most 1 Department, and `Course` is weak or strong with total participation. What happens to `Offers`?',
        example_steps: 'In `1 : N` (`Department 1 ——< Offers >—— N Course`), each Course maps to at most ONE Department! Add `dept_id` as a Foreign Key inside `Course(c_id, title, dept_id)` (with `NOT NULL` if total participation)! NO separate `Offers` table is needed!',
        common_mistakes: 'Making a separate table for a Weak Entity’s Identifying Relationship — weak entity’s table ALREADY imports Owner’s PK (`(owner_PK, partial_key)`), so its Identifying Relationship NEVER produces an extra table!',
        gate_relevance: 'Weak entity PK rules and multi-valued attribute table splits appear regularly in ER MCQs.'
      },
      {
        title: 'Lesson 2: ER-to-Relational Mapping & Minimum Table Rule (GATE NAT!)',
        simple_explanation: 'Counting minimum tables needed from an ER diagram follows crisp mechanical merge rules for M:N (stays separate!), 1:N (merge into Many side!), and 1:1 (merge into Total Participation side!).',
        theory: `### Exact Minimum Relational Tables Rules (GATE Classic!)
1. **Strong Entity $E$:** $1$ table (PK = $E$'s key).
2. **Weak Entity $W$ + Identifying Rel $R_I$:** **$1$ table TOTAL** (PK = $\\text{OwnerPK} \\cup \\text{Discriminator}$, FK $\\to$ Owner!).
3. **Multi-Valued Attribute on $E$:** $+1$ separate table \`(E_PK, value)\`!
4. **Binary Relationship $R(E_1, E_2)$:**
   • **$M : N$:** **ALWAYS needs its OWN separate table!** (PK = $E_1.\\text{PK} \\cup E_2.\\text{PK}$).
   • **$1 : N$ (One $E_1$, Many $E_2$):** Merge $R$ into the **$N$-side ($E_2$)**! If $E_2$’s participation is *Partial*, some FKs become \`NULL\`; if *Total*, add \`NOT NULL\` — either way, for **MINIMUM tables**, merge into **$E_2$**! (ONLY keep separate if strictly avoiding NULLs in partial $N$-side!)
   • **$1 : 1$:** Merge into whichever side has **Total Participation** (if both partial, merge into either $\\implies$ still $2$ tables for entities + 0 for $R$! If BOTH $E_1$ and $E_2$ have Total 1:1 and identical lifecycle, can even merge into **1 single table**!).
5. **Ternary Relationship:** Needs its own table with PK determined by cardinalities!`,
        definitions: [
          'Composite Foreign Key in Self-Relationship: A 1:N recursive relation (Employee manages Employee) folds right into ONE Employee table by adding a `manager_emp_id` column!'
        ],
        diagram_svg: '',
        example_problem: 'An ER diagram has 2 Strong Entities A, B with M:N relation R (where R has descriptive attribute `since`), plus A has 1 multi-valued attribute `tags` and B has 1 weak entity W. Find the MINIMUM number of relational tables.',
        example_steps: 'Count step by step:\n1. Entity A → 1 table\n2. `tags` multi-valued on A → +1 table `(A_pk, tag)`\n3. Entity B → 1 table\n4. Weak entity W (absorbs its identifying relation!) → +1 table\n5. M:N relation R → **MUST** be its own table `(A_pk, B_pk, since)` → +1 table.\nTotal Minimum Tables = 1 + 1 + 1 + 1 + 1 = **5 tables**!',
        common_mistakes: 'Creating a separate table for a **1:N** relationship OR creating a separate table for a **Weak Entity’s Identifying Relationship**!',
        gate_relevance: 'Finding exact minimum tables (and exact Foreign Key columns allowing/forbidding NULLs) is the #1 GATE question on ER modeling!'
      },
      {
        title: 'Lesson 3: Relational Model Keys (Super, Candidate, Primary, Foreign) & Constraints',
        simple_explanation: 'A Superkey uniquely identifies tuples; a Candidate Key has ZERO redundant attributes; Foreign Keys preserve Referential Integrity across tables.',
        theory: `### Key Hierarchy & Referential Integrity Actions
• **Superkey $\\supseteq$ Candidate Key $\\supseteq$ Primary Key:** Every Candidate Key is a minimal Superkey; a table can have multiple Candidate Keys (**Alternate Keys** = non-selected candidate keys).
• **Unique vs Primary Key (SQL):** Primary Key CANNOT contain \`NULL\` and there is 1 per table; \`UNIQUE\` key MAY allow \`NULL\`s!
• **Referential Integrity ($R_2.\\text{FK} \\to R_1.\\text{PK}$):**
  - Violations CANNOT occur on \`INSERT\` into referenced $R_1$ or \`DELETE\` from referencing $R_2$!
  - Violations **CAN** occur on \`INSERT/UPDATE\` into $R_2$ (referencing $R_1$), OR \`DELETE/UPDATE\` on $R_1$ (referenced parent)!
  - **Self-Referential \`ON DELETE CASCADE\` Trap:** Deleting a manager tuple cascades downward through all subordinates referencing \`manager_id\`!`,
        definitions: [
          'Domain Constraint: Attribute value must be atomic (1NF) and match declared column domain.',
          'Entity Integrity Constraint: No attribute of any Primary Key may ever contain NULL.'
        ],
        diagram_svg: '',
        example_problem: 'Table `Emp(id PK, mgr FK → Emp.id ON DELETE CASCADE)` holds tuples `(1, NULL), (2, 1), (3, 2), (4, 2), (5, 4)`. How many total tuples are deleted if we run `DELETE FROM Emp WHERE id = 2`?',
        example_steps: 'Trace cascade downward:\n• Deleting `2` triggers cascade delete of `3` (mgr=2) and `4` (mgr=2).\n• Deleting `4` triggers cascade delete of `5` (mgr=4).\n• `(1, NULL)` is ancestor, NOT referencing `2` ⇒ survives!\nTotal deleted tuples = `{2, 3, 4, 5}` = **4 tuples**!',
        common_mistakes: 'Confusing `ON DELETE CASCADE` direction — deleting a CHILD row never deletes its PARENT; deleting a PARENT row deletes referencing CHILD rows recursively!',
        gate_relevance: '`ON DELETE CASCADE / SET NULL` exact deleted-tuple counts appear frequently in GATE DBMS!'
      },
      {
        title: 'Lesson 4: Cardinality Min/Max Tuple Size Bounds Across Joins',
        simple_explanation: 'Foreign key & uniqueness constraints tightly control minimum and maximum row counts when two tables join!',
        theory: `### Join Size Bounds for $R(A, B) \\bowtie S(B, C)$ ($|R|=m, |S|=n$)
1. **No keys / arbitrary values:** Min $= \\mathbf{0}$ (disjoint $B$ values!), Max $= \\mathbf{m \\cdot n}$ (all equal!).
2. **$B$ is Candidate Key of $S$ (at most 1 match per $R$ row):** Max $= \\mathbf{m}$!
3. **Additionally $R.B$ is Foreign Key $\\to S.B$ (with \`NOT NULL\`):** **EXACTLY $m$ tuples** (\`Min = Max = m\`, since every $R$ row matches 1 unique $S$ row!).`,
        definitions: [
          'Natural Join: Matches equality across ALL common attribute names and drops duplicate column copies.'
        ],
        diagram_svg: '',
        example_problem: 'Relations R(A PK, B) with 100 tuples and S(B PK, C) with 40 tuples, where R.B is a NOT NULL Foreign Key referencing S.B. Find exact size of R ⋈ S.',
        example_steps: 'Every tuple in R has a non-null B that MUST exist in S.B (FK), and S.B is a PK (unique in S) ⇒ every one of the 100 R-tuples matches **exactly 1** S-tuple!\n|R ⋈ S| = **100** (Min = Max = 100!).',
        common_mistakes: 'Writing `min(100, 40) = 40` for $|R \\bowtie S|$ when many tuples of $R$ can point to the same $S$ row!',
        gate_relevance: 'Computing exact min/max bounds on $R \\bowtie S$ under PK/FK constraints appears practically every GATE year!'
      }
    ]
  },

  'Relational Algebra, Tuple Calculus and SQL': {
    intro_meaning: 'Covers Procedural Relational Algebra ($\\sigma, \\pi, \\times, \\bowtie, \\cup, -, \\div$, Outer Joins), Declarative Tuple/Domain Relational Calculus ($\\{t \\mid P(t)\\}$, Universal quantification via $\\neg\\exists$), and SQL Query semantics (`GROUP BY`, `HAVING`, Correlated Subqueries, `EXISTS`, `NULL` 3-valued logic, `COUNT(*)` vs `COUNT(col)`).',
    intro_importance: 'RELATIONAL ALGEBRA + SQL QUERIES CONTRIBUTE 3–5 GUARANTEED MARKS EVERY SINGLE YEAR in GATE DBMS! Especially **Relational Division (`ALL` queries like "students enrolled in ALL courses")**, **`NULL` traps with `NOT IN` vs `NOT EXISTS`**, **`GROUP BY/HAVING`**, and **Correlated Subqueries**!',
    intro_prereqs: 'First-Order Predicate Logic (quantifier negation $\\forall x \\equiv \\neg\\exists x\\neg$) and set operations.',
    intro_basics: 'Relational Algebra tells **HOW** to compute (step-by-step operators); Tuple Calculus & SQL tell **WHAT** you want! Watch `NULL` in SQL: `NULL = NULL` is **UNKNOWN** (NOT True!), AND `NOT IN (1, 2, NULL)` ALWAYS returns **EMPTY** because `x != NULL` is UNKNOWN!!',
    lessons: [
      {
        title: 'Lesson 1: Core & Derived Relational Algebra Operators + Division',
        simple_explanation: 'The 5 basic operators {σ, π, ×, ∪, −} generate everything else: Intersection (R ∩ S = R − (R − S)), Natural Join, and **Relational Division (R ÷ S)** which finds keys paired with EVERY value of S!',
        theory: `### Six Fundamental Algebra Operators
• **Selection ($\\sigma_P(R)$):** Horizontal row filter (commutative: $\\sigma_A(\\sigma_B(R)) = \\sigma_B(\\sigma_A(R))$).
• **Projection ($\\pi_L(R)$):** Vertical column slice (**automatically eliminates duplicate tuples in Pure Relational Algebra!** — unlike SQL \`SELECT\` which keeps duplicates unless \`DISTINCT\` is written!).
• **Cartesian Product ($R \\times S$), Union ($R \\cup S$), Difference ($R - S$), Rename ($\\rho$).**

### Derived Operators (Essential Identities!)
• **Natural Join ($R \\bowtie S$):** $\\pi_{\\text{all}}(\\sigma_{\\text{common eq}}(R \\times S))$.
• **Division ($R(X, Y) \\div S(Y)$ — "Find every $X$ paired with ALL $Y \\in S$"):**
  $$R \\div S = \\pi_X(R) - \\pi_X\\!\\left((\\pi_X(R) \\times S) - R\\right)$$
  *(Read in English: Start with all candidate $X$s $\\pi_X(R)$, subtract any $X$ appearing inside the forbidden pairs \`(all X×S pairs) − (actual R pairs)\`! Notice if $S = \\emptyset$, check edge case or non-empty domain!)*`,
        definitions: [
          'Union Compatibility: R ∪ S and R − S require same arity (number of columns) and matching compatible domains.',
          'Left / Right / Full Outer Join (⟕, ⟖, ⟗): Preserves unmatched tuples of Left, Right, or Both sides padded with NULL.'
        ],
        diagram_svg: '',
        example_problem: 'Using `Enrolled(sid, cid)` and `Courses(cid)`, express "Find `sid` of students enrolled in EVERY course offered" using basic operators.',
        example_steps: 'Directly `Enrolled(sid, cid) ÷ Courses(cid)` = `π_sid(Enrolled) − π_sid( (π_sid(Enrolled) × Courses) − Enrolled )`!\nIntuition: `(π_sid(Enrolled) × Courses) − Enrolled` lists every missing `(student, course)` pair where a student skipped a course; subtracting those disqualifying `sid`s leaves students missing ZERO courses!',
        common_mistakes: 'Trying to find "ALL" queries in pure RA using `⋈` (`Enrolled ⋈ Courses` only finds students taking **AT LEAST ONE** course, NEVER "ALL courses"!).',
        gate_relevance: 'Translating "EVERY / ALL / NONE" English queries into Relational Division (`−` twice!) or TRC (`∀ / ¬∃`) is tested nearly every year!'
      },
      {
        title: 'Lesson 2: Tuple Relational Calculus (TRC) & Safety',
        simple_explanation: 'TRC queries take the form `{ t | P(t) }`. Be careful with Universal Quantification (`∀`) inside OR/Implications — an Unsafe expression can match infinite tuples outside the database!',
        theory: `### Safe Queries & Implication Pattern in TRC
• Remember FOL rules:
  - \`∀x (A(x) → B(x))\` (= \`¬∃x (A(x) ∧ ¬B(x))\`) is for "ALL $x$ in $A$ satisfy $B$".
  - \`∃x (A(x) ∧ B(x))\` is for "SOME $x$ in $A$ satisfies $B$".
• **Safe Expression:** Output values must stay bounded inside finite active domain $dom(P) \\cup dom(\\text{DB})$! E.g. \`{ t | ¬(t ∈ Employee) }\` is **UNSAFE** (infinite strings/numbers not in \`Employee\`!).
• **Expressive Power Theorem (Codd’s Theorem):** Pure Relational Algebra $\\equiv$ Safe Tuple Relational Calculus $\\equiv$ Safe Domain Relational Calculus! (**Note:** Aggregate functions \`SUM/COUNT\` and transitive closure like \`all ancestors\` are **NOT** expressible in standard RA/TRC!)`,
        definitions: [
          'Codd’s Equivalence: Any query expressible in RA is expressible in safe TRC/DRC and vice versa.'
        ],
        diagram_svg: '',
        example_problem: 'Why can pure Relational Algebra NOT compute "All direct AND indirect prerequisites of CS300" (Transitive Closure)?',
        example_steps: 'Because pure RA expressions have fixed finite nesting depth (say $k$ joins), whereas arbitrary graph paths in a `Prereq` table can require unbounded length $> k$! SQL uses `WITH RECURSIVE` CTEs to add transitive closure!',
        common_mistakes: 'Writing TRC universal quantification as `∀s ∈ Courses (s.cid = e.cid ∧ e.sid = t.sid)` without `→`, falsely claiming EVERY course equals that single row!',
        gate_relevance: 'Equivalence checking between SQL `NOT EXISTS`, TRC `∀/¬∃`, and RA `−` (`÷`) is a perennial 2-mark GATE question.'
      },
      {
        title: 'Lesson 3: SQL Execution Order, Aggregation & Correlated Subqueries',
        simple_explanation: 'SQL evaluates `FROM → WHERE → GROUP BY → HAVING → SELECT → ORDER BY`! Notice `WHERE` filters raw rows BEFORE grouping, while `HAVING` filters whole groups AFTER aggregates!',
        theory: `### Strict SQL Clause Execution Sequence (GATE Gold!)
1. **\`FROM / JOIN\`:** Build row combinations.
2. **\`WHERE\`:** Filter individual rows (**CANNOT reference \`SUM/COUNT/AVG\` or column aliases!**).
3. **\`GROUP BY\`:** Group surviving rows (**SELECT can ONLY project grouped columns + Aggregates!**).
4. **\`HAVING\`:** Keep groups passing aggregate predicate.
5. **\`SELECT [DISTINCT]\`:** Project final columns.
6. **\`ORDER BY / LIMIT\`:** Sort and slice.

### Correlated Subqueries & \`EXISTS\` vs \`IN\`
• **Non-correlated:** Inner query executes **once**, produces set, outer query matches.
• **Correlated:** Inner query references an outer table tuple (\`WHERE s2.dept = s1.dept\`) and re-evaluates conceptually **once per outer row**!
• **\`EXISTS (subquery)\`:** Purely boolean (\`TRUE\` iff inner returns $\\ge 1$ row — ignores \`SELECT\` values, immune to \`NULL\` columns inside rows!).`,
        definitions: [
          'ANY / ALL Comparisons: `x > ALL (subquery)` ≡ `x > max(...)` (if empty set, ALL is vacuously TRUE!); `x > ANY (subquery)` ≡ `x > min(...)` (if empty, FALSE!).'
        ],
        diagram_svg: '',
        example_problem: "Table `Sales(dept, amt)` has 3 rows for `'IT'` (`10, 20, 30`) and 1 row for `'HR'` (`NULL`). What does `SELECT dept, COUNT(*), COUNT(amt), AVG(amt) FROM Sales GROUP BY dept` output, and what happens if `WHERE amt > 0` runs first?",
        example_steps: "• Without `WHERE`: For `'IT'`: COUNT(*)=3, COUNT(amt)=3, AVG=20. For `'HR'`: COUNT(*)=**1** (counts row!), COUNT(amt)=**0** (`COUNT(col)` SKIPS NULLs!), AVG(amt)=**NULL**!\n• If `WHERE amt > 0` runs first: `'HR'` row fails `NULL > 0` (UNKNOWN!), so `'HR'` disappears completely before `GROUP BY`!",
        common_mistakes: '1. Mixing up `COUNT(*)` (counts ALL rows including NULLs!) vs `COUNT(col)` (ignores NULL values in `col`!).\n2. Thinking SQL `SELECT` eliminates duplicates like Relational Algebra `π` (SQL keeps ALL duplicates unless `SELECT DISTINCT` is specified!).',
        gate_relevance: '`COUNT(*)` vs `COUNT(col)` with NULLs and SQL correlated subqueries counting surviving rows are practically guaranteed yearly!'
      },
      {
        title: 'Lesson 4: Three-Valued Logic (`NULL`) & `NOT IN` Traps in SQL',
        simple_explanation: 'SQL logic has THREE truth values: TRUE, FALSE, UNKNOWN! Any comparison `NULL = x`, `NULL != x`, or `NULL = NULL` returns UNKNOWN — which fails `WHERE` filters!',
        theory: `### Three-Valued Logic Truth Rules (\`T\`, \`F\`, \`U\`)
• **AND:** \`F && U = F\`, \`T && U = U\`.
• **OR:** \`T || U = T\`, \`F || U = U\`.
• **\`WHERE cond\`:** Keeps row **ONLY if \`cond\` is \`TRUE\`** (discards both \`FALSE\` and \`UNKNOWN\`!).
• **THE DEADLY \`NOT IN\` + \`NULL\` TRAP (MUST KNOW FOR GATE!):**
  Suppose subquery \`(SELECT mgr_id FROM Dept)\` returns \`{10, 20, NULL}\`.
  Then \`WHERE emp.id NOT IN (10, 20, NULL)\` expands to:
  \`emp.id != 10 AND emp.id != 20 AND emp.id != NULL\`!
  Since \`emp.id != NULL\` is ALWAYS **\`UNKNOWN\`**, the \`AND\` evaluates to either \`F\` or \`U\` for **EVERY SINGLE ROW** $\\implies$ **\`NOT IN\` returns ZERO ROWS (EMPTY TABLE)!!**
  (*Fix:* Use **\`WHERE NOT EXISTS (...)\`** OR filter \`WHERE mgr_id IS NOT NULL\` inside subquery! Notice **\`IN\`** still works on matching \`10, 20\` because \`F || T || U = T\`!)`,
        definitions: [
          'IS NULL / IS NOT NULL: The ONLY SQL predicates that actually test NULL safely (never write `= NULL`!).'
        ],
        diagram_svg: '',
        example_problem: 'R(x) = {1, 2, 3}, S(x) = {2, NULL}. Compare `(A) SELECT x FROM R WHERE x IN (SELECT x FROM S)` vs `(B) SELECT x FROM R WHERE x NOT IN (SELECT x FROM S)`.',
        example_steps: '• (A) `x = 2`: `2=2 (T) OR 2=NULL (U)` = **TRUE** ⇒ outputs `{2}`!\n• (B) `x = 1`: `1!=2 (T) AND 1!=NULL (U)` = **UNKNOWN**! `x = 3`: **UNKNOWN**! ⇒ Outputs **EMPTY SET (0 rows)!!**',
        common_mistakes: 'Writing `{1, 3}` as output of `NOT IN {2, NULL}` without expanding the `AND ... != NULL` UNKNOWN trap!',
        gate_relevance: '`NOT IN` with `NULL` vs `NOT EXISTS` is one of the most iconic SQL traps in GATE CS history!'
      }
    ]
  },

  'Functional Dependencies and Normalisation': {
    intro_meaning: 'Covers Armstrong’s Axioms, Attribute Closure $X^+$, finding ALL Candidate Keys & Prime Attributes, Canonical Minimal Cover, Normal Forms hierarchy (**1NF $\\supset$ 2NF $\\supset$ 3NF $\\supset$ BCNF**), and **Lossless-Join vs Dependency-Preserving Decompositions**.',
    intro_importance: 'NORMALISATION IS GUARANTEED FOR 2–5 MARKS EVERY SINGLE YEAR in GATE DBMS! Especially finding exact candidate key count, classifying Highest Normal Form (2NF vs 3NF vs BCNF), and testing Lossless Join + Dependency Preservation!',
    intro_prereqs: 'Relational keys and basic set logic.',
    intro_basics: 'Normalisation prevents insertion, deletion, and update anomalies caused when one table mixes independent facts. Check FDs against normal forms cleanly from strictest to loosest: **BCNF $\\to$ 3NF $\\to$ 2NF $\\to$ 1NF**!',
    lessons: [
      {
        title: 'Lesson 1: Armstrong’s Axioms, Attribute Closure & Candidate Key Finder',
        simple_explanation: 'Compute X⁺ quickly by sweeping FDs repeatedly to see what attributes X forces; combine a smart Left-Middle-Right partitioning method so you NEVER miss ANY Candidate Key!',
        theory: `### Armstrong’s Inference Rules (Sound & Complete!)
• **Reflexivity:** $Y \\subseteq X \\implies X \\to Y$ (Trivial FD!).
• **Augmentation:** $X \\to Y \\implies XZ \\to YZ$.
• **Transitivity:** $X \\to Y \\land Y \\to Z \\implies X \\to Z$.
• *(Derived):* Union, Decomposition (**split RHS ONLY, NEVER split LHS!**), Pseudotransitivity!

### Foolproof Method to Find ALL Candidate Keys of $R$ under $F$
1. Partition attributes into **4 sets** based on non-trivial FDs:
   - **Essential ($E$):** Never appear on **ANY RHS** of $F$! Every Candidate Key **MUST contain ALL of $E$**!
   - **RHS-only:** Appear ONLY on RHS (never LHS) $\\implies$ can NEVER belong to any Candidate Key!
   - **Mixed (LHS & RHS)** and **Isolated (neither)**.
2. Test $E^+$ first! If $E^+ = R$, then **$E$ is the UNIQUE Candidate Key** (DONE in 5 seconds!).
3. Otherwise expand $E$ with 1, 2, ... Mixed attributes systematically, pruning supersets once a Candidate Key is found!`,
        definitions: [
          'Prime Attribute: Appears in AT LEAST ONE Candidate Key of R.',
          'Canonical (Minimal) Cover Fc: Minimal equivalent FD set with (1) singleton RHS (A→B), (2) no extraneous LHS attributes, (3) no redundant FDs!'
        ],
        diagram_svg: '',
        example_problem: 'Find ALL Candidate Keys & Prime Attributes for R(A,B,C,D,E,F) with F = { A → BC, CD → E, B → D, E → A }.',
        example_steps: 'Step 1: Look at RHS attributes: {B, C, E, D, A}. Wait — **F never appears on any RHS**! And B, C, E, D, A all appear on LHS & RHS.\nStep 2: Try F⁺ = {F} (not all!). Since F must be in EVERY key, test pairs containing F:\n• (AF)⁺ = A,F,B,C,D,E = R ✓ ⇒ **AF** is a CK!\n• (EF)⁺ = E,F,A,B,C,D = R ✓ ⇒ **EF** is a CK!\n• (BF)⁺ = {B,D,F}; (CF)⁺ = {C,F}; (DF)⁺ = {D,F} (none full!).\n• Try triples excluding A and E (using B,C,D): (BCF)⁺ = B,C,F,D,E,A = R ✓ ⇒ **BCF** is a CK! (BDF)⁺ = {B,D,F} no; (CDF)⁺ = C,D,F,E,A,B = R ✓ ⇒ **CDF** is a CK!\nCandidate Keys: **{AF, EF, BCF, CDF}** (4 keys!); Prime = **{A, B, C, D, E, F}** (all 6 are prime!).',
        common_mistakes: '1. Stopping after finding `{AF}` without checking attributes reachable by cycles (`E→A`, `BC→DE→A`)!\n2. Decomposing LHS (`AB → C` does **NOT** imply `A → C`!).',
        gate_relevance: 'Exact Candidate Key counts (like splitting `{A,B,C,D}` keys with `n` candidate keys) and Minimal Cover reduction appear every year.'
      },
      {
        title: 'Lesson 2: Normal Forms Hierarchy (1NF → 2NF → 3NF → BCNF)',
        simple_explanation: 'Every relation in SQL is at least 1NF (atomic attributes). Walk DOWN from BCNF to 2NF testing EVERY non-trivial FD X → A (with singleton RHS A): whichever strictest level passes ALL FDs is the Highest Normal Form!',
        theory: `### Exact Testing Rules (Check EVERY non-trivial FD $X \\to A$, where $A \\notin X$)
| Normal Form | Condition on $X \\to A$ ($A \\notin X$) | Eliminates |
|---|---|---|
| **1NF** | Only atomic domain values (no sets/nested tables) | Repeating groups |
| **2NF** | Either ($X$ NOT proper subset of ANY CK) OR ($A$ is Prime) | **Partial Dependencies** (CK subset $\\to$ Non-Prime) |
| **3NF** | Either **$X$ is a Superkey** OR **$A$ is Prime** | Transitive dependencies ($\text{Non-Key} \\to \text{Non-Prime}$) |
| **BCNF** | **$X$ MUST be a Superkey!** (Zero exceptions!) | **ALL** FD redundancy (even $\text{Non-Key} \\to \text{Prime}$!) |

### Crucial Normal Form Theorems (INSTANT Exam Shortcuts!)
1. **Binary Relation Theorem:** Every **2-attribute** relation $R(A, B)$ is **ALWAYS in BCNF!**
2. **All-Prime Theorem:** If **EVERY attribute is Prime**, $R$ is **ALWAYS at least in 3NF**! (May still fail BCNF if a non-superkey LHS determines a Prime attribute!)
3. **All Single-Attribute Keys:** If every CK has length 1, NO proper subset exists $\\implies$ **ALWAYS at least in 2NF**!`,
        definitions: [
          'Partial Dependency: Proper subset of some Candidate Key determines a Non-Prime attribute.'
        ],
        diagram_svg: '',
        example_problem: 'R(A, B, C, D) has F = { AB → C, AB → D, C → A }. Find its Highest Normal Form.',
        example_steps: 'Step 1: Find CKs: B must stay (not on RHS); (AB)⁺ = ABCD ⇒ AB is a CK. Since C→A, try (CB)⁺ = C,A,B,D = R ⇒ **CB is ALSO a CK!**\nCandidate Keys = {AB, CB}. Prime = {A, B, C}, Non-Prime = {D}.\nStep 2: Test FDs:\n• AB → C, AB → D: AB is superkey (Passes BCNF!)\n• **C → A**: Is C a superkey? NO ($C^+=AC$). So **FAILS BCNF!** Is RHS `A` a Prime attribute? **YES** ($A \\in AB$) ⇒ Passes **3NF**!\nHighest Normal Form = **3NF**!',
        common_mistakes: 'Testing BCNF/3NF ONLY against Candidate Keys instead of ANY Superkey, or failing to decompose RHS sets into singletons! For example, after splitting `C → AD` into `C → A` and `C → D`, if `D` is non-prime then `C → D` violates 3NF. ALWAYS split RHS into singletons before checking "RHS is Prime".',
        gate_relevance: 'Finding Highest Normal Form (`1NF/2NF/3NF/BCNF`) appears nearly every single GATE year!'
      },
      {
        title: 'Lesson 3: Lossless Join & Dependency-Preserving Decompositions',
        simple_explanation: 'A decomposition splits R into R₁, R₂ without losing rows on Join (Lossless Join = MUST HAVE!) and without needing cross-table Joins to enforce FDs (Dependency Preserving = desirable!).',
        theory: `### Lossless Join Theorem (Binary Split $R \\to R_1, R_2$)
Decomposition $(R_1, R_2)$ is **Lossless Join** under $F$ **iff** the common attributes $(R_1 \\cap R_2)$ form a **Superkey** in $R_1$ OR $R_2$:
$$(R_1 \\cap R_2)^+ \\supseteq R_1 \\quad \\mathbf{OR} \\quad (R_1 \\cap R_2)^+ \\supseteq R_2$$
*(For $\\ge 3$ sub-relations $R_1 \\dots R_k$, run the **Chase Matrix Algorithm** with \`a\`s and \`b\`s!)*

### Dependency Preservation ($F^+ = (F_1 \\cup F_2 \\cup \\dots \\cup F_k)^+$)
Let $F_i$ be all FDs in $F^+$ involving **only attributes within $R_i$**! (Careful: NOT just original syntactic rules from $F$ — derive closure FDs too!)
**Test fast for any FD $X \\to Y \\in F$:** Start \`res = X\`; repeatedly intersect \`(res ∩ R_i)^+ ∩ R_i\` into \`res\` across all $R_i$; preserved iff \`Y ⊆ res\`!

### The Famous 3NF vs BCNF Trade-off Theorem (EXAM FACT!)
• **3NF Decomposition (Bernstein’s Synthesis):** Every schema ALWAYS has a **BOTH Lossless Join AND Dependency-Preserving 3NF** decomposition!
• **BCNF Decomposition:** Every schema ALWAYS has a **Lossless Join BCNF** decomposition, **HOWEVER Dependency Preservation CANNOT always be guaranteed!** (Classic example: $R(A,B,C),\\; F=\\{AB\\to C, C\\to B\\}$ loses $AB\\to C$ in any BCNF split!)`,
        definitions: [
          'Spurious Tuples: Fake extra rows created when joining a Lossy decomposition ($R_1 \\cap R_2$ wasn’t a key in either table!).'
        ],
        diagram_svg: '',
        example_problem: 'R(A, B, C, D) with F = { A → B, B → C, C → D, D → B } is decomposed into R1(A, B), R2(B, C), R3(B, D). Check Lossless Join AND Dependency Preservation.',
        example_steps: '1. **Lossless Join (Chase / Stepwise binary):** Join R2(BC) ⋈ R3(BD): common = B, and in F⁺, B → C → D ⇒ B⁺ = {B,C,D} covers R2 & R3 (Lossless → produces BCD). Next join R1(AB) ⋈ BCD: common = B, and B⁺ = BCD covers BCD ⇒ **LOSSLESS JOIN**!\n2. **Dependency Preservation:** Project onto R1(AB): `A→B`; onto R2(BC): `B→C` and `C→B` (since `C→D→B` lies in F⁺); onto R3(BD): `D→B` and `B→D` (since `B→C→D` lies in F⁺). Together `{A→B, B→C, C→B, B→D, D→B}` implies `C→D` (`C→B→D` ✓) ⇒ **DEPENDENCY PRESERVING**!',
        common_mistakes: 'Testing Dependency Preservation only on the syntactic FDs listed inside `F` rather than checking transitive closure FDs `C → B` projected inside `R2(B,C)`!',
        gate_relevance: 'Binary lossless superkey tests, multi-table Chase algorithm, and 3NF-always-DP vs BCNF-sometimes-loses-DP appear almost every year!'
      },
      {
        title: 'Lesson 4: Multi-Valued Dependencies (4NF Overview)',
        simple_explanation: '4NF handles independent multi-valued attributes ($X \\twoheadrightarrow Y$) stored together in one all-key table where no FD violations exist, yet Cartesian bloat repeats rows needlessly.',
        theory: `### Key 4NF Facts
• **Multi-Valued Dependency ($X \\twoheadrightarrow Y$):** Holds on $R(X, Y, Z)$ iff swapping the $Y$-values between two tuples sharing $X$ still belongs to $R$. Every FD $X \\to Y$ is also an MVD $X \\twoheadrightarrow Y$.
• **4NF Rule:** For every non-trivial MVD $X \\twoheadrightarrow Y$ ($Y \\neq \\emptyset, X \\cup Y \\neq R$), $X$ MUST be a **Superkey**!
• **4NF $\\implies$ BCNF $\\implies$ 3NF $\\implies$ 2NF $\\implies$ 1NF.**`,
        definitions: [
          'All-Key BCNF Anomaly: A relation R(Course, Teacher, Book) with trivial FDs only is already in BCNF, yet stores redundant Teacher×Book combinations → fixed only by splitting in 4NF!'
        ],
        diagram_svg: '',
        example_problem: 'True or False: Every relation in BCNF is automatically in 4NF.',
        example_steps: 'FALSE! All-key relations with independent repeating lists (like Student ↠ Phone and Student ↠ Email inside R(Student, Phone, Email)) are in BCNF (no non-trivial FDs!) yet violate 4NF!',
        common_mistakes: 'Thinking BCNF has zero redundancy of any kind — it eliminates all **FD** redundancy, not **MVD** Cartesian redundancy.',
        gate_relevance: 'Strict hierarchy checking (4NF ⊂ BCNF ⊂ 3NF ⊂ 2NF ⊂ 1NF).'
      }
    ]
  },

  'Transactions and Concurrency Control': {
    intro_meaning: 'Covers ACID properties, Schedules (Serial vs Serializable), **Conflict Serializability** (Precedence Graph cycle test), **View Serializability** (Blind Write distinction), Recoverability & Cascadeless Schedules, Lock-Based **Two-Phase Locking (Basic / Strict / Rigorous 2PL)**, Timestamp Ordering, Thomas Write Rule, and Wait-Die / Wound-Wait deadlock schemes.',
    intro_importance: 'CONCURRENCY CONTROL IS ONE OF THE HIGHEST-YIELD TOPICS IN GATE DBMS (3–5 marks EVERY year!): drawing Precedence Graphs for Conflict Serializability, View-vs-Conflict Serializable (**Blind Write** rule!), Recoverable/Cascadeless checks, and Strict 2PL properties!',
    intro_prereqs: 'Directed graph cycle detection.',
    intro_basics: 'Two concurrent operations in different transactions **CONFLICT** iff they touch the **SAME data item** AND **at least ONE is a Write** (`R-W`, `W-R`, `W-W`; note **`R-R` NEVER conflicts**!). Draw edges $T_i \\to T_j$ for conflicting pairs — **Acyclic Precedence Graph $\\iff$ Conflict Serializable**!',
    lessons: [
      {
        title: 'Lesson 1: ACID, Conflict Serializability & Precedence Graph Test',
        simple_explanation: 'A schedule is Conflict Serializable iff swapping adjacent non-conflicting operations turns it into some Serial schedule — tested in seconds by checking whether its Precedence Graph has NO directed cycles!',
        theory: `### ACID Properties & Owners
• **Atomicity (All-or-Nothing):** Managed by **Recovery Manager** (UNDO log!).
• **Consistency:** Transaction logic + Integrity Constraints.
• **Isolation:** Managed by **Concurrency Control Manager** (2PL / Timestamp!).
• **Durability (Survives Crash):** Managed by **Recovery Manager** (REDO Write-Ahead Log!).

### Exact Precedence Graph Algorithm for Schedule $S$
1. Create node $T_i$ for each transaction.
2. For EVERY pair of operations $(op_i \\text{ in } T_i,\\; op_j \\text{ in } T_j)$ ($i \\neq j$) where $op_i$ precedes $op_j$ in $S$, touching **SAME data item $X$**, with at least one Write (**\`RW, WR, WW\`**): draw directed edge **$T_i \\to T_j$**.
3. **$S$ is Conflict Serializable $\\iff$ Precedence Graph is ACYCLIC (DAG)!**
4. **Number of Equivalent Serial Schedules:** Count ALL valid **Topological Orderings** of the Precedence Graph!`,
        definitions: [
          'Equivalent Schedules: Two schedules producing the exact same final DB state on every initial state (Conflict Equivalent vs View Equivalent).'
        ],
        diagram_svg: '',
        example_problem: 'Test Conflict Serializability of `S: r1(X); r2(X); w1(X); r3(X); w2(X)` and find all valid equivalent serial orders.',
        example_steps: 'Trace conflicts on X (remember ignore R-R):\n• `r1(X)` before `w2(X)` ⇒ **T1 → T2**\n• `r2(X)` before `w1(X)` ⇒ **T2 → T1** (an immediate 2-cycle `T1 ↔ T2`, while `r3(X)` also gives `T1 → T3 → T2`).\nResult: Precedence graph contains cycle `T1 → T2 → T1` ⇒ **NOT Conflict Serializable**!',
        common_mistakes: 'Drawing edges for `Read-Read` pairs, OR drawing `T1 → T2` ONLY between adjacent instructions instead of ALL pairs $(i < j)$ across the whole schedule!',
        gate_relevance: 'Checking Precedence Graphs & counting number of equivalent serial schedules (= topological sorts) appear almost EVERY year!'
      },
      {
        title: 'Lesson 2: View Serializability, Blind Writes & Recoverability',
        simple_explanation: 'View Serializability allows even more schedules using Blind Writes (overwriting X without reading it first!). Recoverable & Cascadeless prevent dirty-read disasters upon Aborts!',
        theory: `### View vs Conflict Hierarchy (Memorize!)
• **Conflict Serializable $\\implies$ View Serializable** (Strict subset!).
• **Critical Theorem:** If a schedule has **ZERO Blind Writes** (every \`write(X)\` follows that same transaction’s \`read(X)\`), then:
  $$\\text{View Serializable} \\iff \\text{Conflict Serializable}$$
  *(So **a View-Serializable schedule that is NOT Conflict-Serializable MUST contain a Blind Write!** Note that a Blind Write alone does not automatically guarantee View Serializability — always verify View equivalence: Initial Read + Updated Read-From (\`w_i(X) → r_j(X)\`) + Final Write!)*

### Recoverability Hierarchy (**Strict $\\subset$ Cascadeless $\\subset$ Recoverable**)
| Property | Condition Required | Guarantees? |
|---|---|---|
| **Recoverable** | If $T_j$ reads $X$ written by $T_i$ (**Dirty Read**), $T_i$ MUST \`commit\` BEFORE $T_j$ commits! | Safe rollback on crash/abort (zero inconsistent commits!) |
| **Cascadeless (ACA)** | Every transaction reads ONLY **committed** data (no Dirty Reads at all!) | Recoverable + **Zero Cascading Aborts!** |
| **Strict** | No transaction reads OR writes any $X$ written by uncommitted $T_i$ (neither \`R\` nor \`W\` until $T_i$ commits/aborts!) | Cascadeless + Easy **physical UNDO recovery**! |`,
        definitions: [
          'Blind Write: T_i executes write(X) without having previously read(X) in T_i.',
          'Dirty Read (WR Conflict before Commit): T2 reading an uncommitted value written by T1.'
        ],
        diagram_svg: '',
        example_problem: 'Classic Thomas-style schedule `S: r1(X); w2(X); w1(X); w3(X)`. Is S Conflict Serializable? Is S View Serializable?',
        example_steps: '1. **Conflict Precedence Graph:** `r1(X) → w2(X)` gives `T1 → T2`; `w2(X) → w1(X)` gives `T2 → T1` (Cycle!) ⇒ **NOT Conflict Serializable!**\n2. **View Equivalence vs `<T1, T2, T3>`:**\n  • Initial Read of X: T1 in both ✓\n  • Updated Reads: None ✓\n  • Final Write of X: T3 in both ✓\nYES! View equivalent to `<T1, T2, T3>` (**View Serializable, thanks to blind write `w2(X)` & `w3(X)`!**).',
        common_mistakes: 'Saying ANY schedule with a Blind Write IS View Serializable — you STILL must check Initial Read, Read-From, and Final Write equivalence!',
        gate_relevance: 'Blind-write View-vs-Conflict checks and classifying schedules as Strict / Cascadeless / Recoverable / Irrecoverable are classic GATE questions.'
      },
      {
        title: 'Lesson 3: Two-Phase Locking (Basic, Conservative, Strict, Rigorous 2PL)',
        simple_explanation: '2PL splits every transaction into a Growing Phase (only acquire locks) followed strictly by a Shrinking Phase (only release locks) — proving Conflict Serializability for ALL schedules it produces!',
        theory: `### Four 2PL Variants & Deadlock / Cascade Trade-off
| Protocol | Growing Phase | Shrinking Phase (When Unlocked?) | **Conflict Ser?** | **Cascadeless / Strict?** | **Deadlock Free?** |
|---|---|---|---|---|---|
| **Basic 2PL** | Acquire S / X locks | Release anytime after last lock | **Yes** | **No!** (Can release X-lock before commit → dirty read!) | **No** (can deadlock!) |
| **Conservative (Static) 2PL** | Pre-acquire ALL locks at start! | Release anytime | **Yes** | No | **YES! (Deadlock-Free!)** |
| **Strict 2PL** | Acquire S / X locks | Hold ALL **Exclusive (X) locks until Commit/Abort**! | **Yes** | **YES (Strict & Recoverable!)** | **No** |
| **Rigorous 2PL** | Acquire S / X locks | Hold ALL **(S & X) locks until Commit/Abort**! | **Yes** | **YES (Commit Order = Serial Order!)** | **No** |`,
        definitions: [
          'Lock Compatibility: Shared-Shared (S-S) is Compatible ✔; any pair with Exclusive (S-X, X-S, X-X) Conflicts ✘!',
          'Phantom Problem: Solved via Index/Predicate locking or Serializable isolation (Row locks alone miss newly INSERTed rows matching a WHERE predicate!).'
        ],
        diagram_svg: '',
        example_problem: 'Why can Basic 2PL STILL suffer from Cascading Aborts AND Deadlocks even though it guarantees Conflict Serializability?',
        example_steps: '1. **Deadlock:** T1 holds X(A) waits for X(B); T2 holds X(B) waits for X(A) — both are still inside Growing phase!\n2. **Cascading Abort:** Under Basic 2PL, T1 acquires all its locks, modifies X, **unlocks X BEFORE committing**, then T2 reads dirty X — if T1 later aborts, T2 must cascading-abort!',
        common_mistakes: 'Claiming 2PL eliminates Deadlocks — ONLY **Conservative 2PL** is deadlock-free! Basic/Strict/Rigorous 2PL CAN deadlock!',
        gate_relevance: 'Strict 2PL vs Basic 2PL properties (`Strict ⊂ Rigorous`? Care: Rigorous ⊂ Strict! Rigorous holds MORE locks!) appear constantly.'
      },
      {
        title: 'Lesson 4: Timestamp Ordering, Thomas Write Rule & Wait-Die / Wound-Wait',
        simple_explanation: 'Timestamp protocols enforce fixed serialization order equal to transaction start timestamp TS(Tᵢ) (ZERO Deadlocks — aborts conflicting out-of-order transactions instead!).',
        theory: `### Basic Timestamp Ordering ($TS(T)$, $R\\text{-}TS(X)$, $W\\text{-}TS(X)$)
• On **\`read(X)\` by $T$:** Reject & abort $T$ if **$TS(T) < W\\text{-}TS(X)$** (trying to read future value already overwritten!); else allow and set $R\\text{-}TS(X) = \\max(R\\text{-}TS(X), TS(T))$.
• On **\`write(X)\` by $T$:**
  - Reject if **$TS(T) < R\\text{-}TS(X)$** (newer txn already read old value!).
  - Under **Basic TS**: Reject if **$TS(T) < W\\text{-}TS(X)$** (obsolete write!).
  - **Thomas Write Rule:** If $TS(T) \\ge R\\text{-}TS(X)$ AND $TS(T) < W\\text{-}TS(X)$, **SIMPLY IGNORE** the obsolete write instead of aborting! (**Allows non-Conflict-Serializable View-Serializable schedules!**)

### Lock Deadlock Prevention (Older $T_i$ has SMALLER timestamp!)
• **Wait-Die (Non-preemptive):** **Older WAITS** for Younger; **Younger DIES (aborts)** against Older!
• **Wound-Wait (Preemptive):** **Older WOUNDS (aborts) Younger**; **Younger WAITS** for Older! (Aborts fewer txns!)`,
        definitions: [
          'Starvation Prevention: Restarted aborted transactions keep their ORIGINAL older timestamp TS(T), guaranteeing eventual priority!'
        ],
        diagram_svg: '',
        example_problem: 'T1 (TS=5) holds X, and T2 (TS=10) requests X. Who waits or dies under Wait-Die vs Wound-Wait?',
        example_steps: 'T1 (TS=5) is OLDER; T2 (TS=10) is YOUNGER requesting lock held by Older T1:\n• **Wait-Die:** Younger dies against Older ⇒ **T2 dies (aborts)**!\n• **Wound-Wait:** Younger waits for Older ⇒ **T2 waits**! (Conversely, if Older T1 requested from Younger T2: Wait-Die lets T1 WAIT; Wound-Wait makes T1 WOUND/abort T2!)',
        common_mistakes: 'Reversing timestamp order (`TS=10` is YOUNGER than `TS=5`, NOT older!) or letting Wait-Die preempt another transaction!',
        gate_relevance: 'Thomas Write Rule allowing View-only schedules, Timestamp Ordering rollback conditions, and Wait-Die vs Wound-Wait rules appear regularly.'
      }
    ]
  },

  'File Organisation, Indexing and B+ Trees': {
    intro_meaning: 'Covers Heap/Sorted/Hashed file storage, Primary vs Clustering vs Secondary Single/Multi-level Indexes, Dense vs Sparse indexes, and **B-Tree vs B+ Tree Exact Order ($p$), Record Pointer, and Height/Block Calculations**.',
    intro_importance: 'B-TREE AND B+ TREE ORDER ($p$) & MAX KEY / MIN KEY NATs EARN 2–4 GUARANTEED MARKS PRACTICALLY EVERY SINGLE YEAR in GATE DBMS! Watch carefully for whether a problem defines **Order $p$** = **max block pointers** vs **max keys** AND distinguish **B-Tree** (stores record pointers in internal nodes!) from **B+ Tree** (data/record pointers strictly in leaves ONLY!)!',
    intro_prereqs: 'Balanced search trees and Disk block byte math.',
    intro_basics: 'A Disk Block holds 1 Tree Node! In a **B-Tree**, every node mixes **Search Keys + Data Record Pointers + Block Child Pointers**; in a **B+ Tree**, Internal nodes hold ONLY **Keys + Block Pointers** (much higher branching fanout!), while Leaves hold **Data Pointers + a Next-Leaf linked chain**!',
    lessons: [
      {
        title: 'Lesson 1: Dense vs Sparse, Primary, Clustering & Secondary Indexes',
        simple_explanation: 'Sparse indexes keep only ONE entry per disk block (requiring data file physically SORTED on that key!). Secondary indexes point to unsorted fields and MUST ALWAYS be Dense!',
        theory: `### Index Taxonomy Table (Elmasri / Navathe Standard!)
| Index Type | Data File Ordered On Search Key? | Key Unique? | **Dense or Sparse?** |
|---|---|---|---|
| **Primary Index** | **Ordered** | **Key (Unique)** | **Sparse** (1 anchor entry per Data Block!) |
| **Clustering Index** | **Ordered** | Non-key (Duplicates allowed!) | **Sparse** (1 entry per distinct value / block anchor!) |
| **Secondary Index (Key/Non-Key)** | **UNORDERED** on this field! | Either | **ALWAYS DENSE!** (1 entry per EVERY record!) |

• **Number of Index Blocks:** $\\lceil (\\text{Entries}) / \\text{Blocking Factor} \\rceil$, where Blocking Factor $bfr_I = \\lfloor \\text{BlockSize} / (K + P_r) \\rfloor$.
• **Multi-Level Index Search I/Os:** $\\lceil \\log_{bfr_I}(\\text{Level 1 entries}) \\rceil + 1$ data block read!`,
        definitions: [
          'Blocking Factor (bfr): Maximum fixed-length records (or index entries) fitting cleanly inside ONE unspanned disk block: ⌊B / R⌋.'
        ],
        diagram_svg: '',
        example_problem: 'A file has 30,000 fixed-length records of 100 B in 1024 B blocks (unspanned). An ordered Primary Key field is 9 B and block pointer is 6 B. Compare binary search cost on Data File vs Primary Index!',
        example_steps: '1. Data File: bfr = ⌊1024 / 100⌋ = 10 recs/block ⇒ Data blocks b = 30000 / 10 = 3000 blocks.\nBinary search on data file = ⌈log₂ 3000⌉ = **12 block reads**.\n2. Primary Index (Sparse: 1 entry per data block = 3000 entries!): Index entry = 9 + 6 = 15 B ⇒ bfr_I = ⌊1024 / 15⌋ = 68 entries/block.\nIndex blocks = ⌈3000 / 68⌉ = **45 blocks** ⇒ Binary search index = ⌈log₂ 45⌉ = 6 + 1 data block read = **7 reads**!',
        common_mistakes: 'Using **total records** (30,000) instead of **number of data blocks** (3,000) as entry count in a Sparse Primary Index, OR allowing fractional spanned records across blocks!',
        gate_relevance: 'Unspanned blocking factor, Dense-vs-Sparse entries count, and Primary vs Secondary index search block reads appear regularly.'
      },
      {
        title: 'Lesson 2: B-Tree Exact Order Formula & Node Geometry',
        simple_explanation: 'Every B-Tree node holds Search Keys K AND Record/Data Pointers P_r AND Child Block Pointers P_b right inside internal nodes — shrink-wrapping total keys per node downward!',
        theory: `### Standard GATE (Navathe) B-Tree Equations
Let Disk Block Size $= B$, Block Pointer $= P_b$, Record/Data Pointer $= P_r$, Search Key $= K$, and Order (max block pointers) $= p$:
• **Internal (and Leaf!) B-Tree Node Inequality ($p$ block pointers $\\implies p-1$ keys + $p-1$ record pointers!):**
  $$p \\cdot P_b + (p - 1) \\cdot (K + P_r) \\le B$$
  *(Careful check: Solve $p = \\left\\lfloor \\frac{B + K + P_r}{P_b + K + P_r} \\right\\rfloor$!)*
• **Node Constraints in a B-Tree of Order $p$:**
  - Root: $2 \\dots p$ children ($1 \\dots p-1$ keys).
  - Non-root Internal Node: $\\lceil p / 2 \\rceil \\dots p$ children ($\\lceil p/2 \\rceil - 1 \\dots p-1$ keys)!`,
        definitions: [
          'Order Ambiguity Alert (GATE Rule!): In Navathe/GATE, "Order p" means MAX CHILD BLOCK POINTERS per node (so max keys = p − 1). In CLRS, "minimum degree t" means max children = 2t, max keys = 2t − 1! Always verify phrasing in question!'
        ],
        diagram_svg: '',
        example_problem: 'Block size B = 512 B, Block pointer P_b = 6 B, Key K = 9 B, Record pointer P_r = 7 B. Find the maximum B-Tree order p (max child pointers).',
        example_steps: 'Plug into B-Tree equation: p(6) + (p − 1)(9 + 7) ≤ 512\n⇒ 6p + 16p − 16 ≤ 512\n⇒ 22p ≤ 528\n⇒ **p = ⌊528 / 22⌋ = 24**! (So max 24 block pointers and max **23 keys** per node!)',
        common_mistakes: 'Omitting the Record Pointer `(P_r)` inside B-Tree internal nodes (ONLY B+ Trees omit `P_r` from internal nodes!) OR multiplying `p` instead of `(p − 1)` by `(K + P_r)`!',
        gate_relevance: 'Solving `p · P_b + (p − 1)(K + P_r) ≤ B` is literally one of GATE DBMS’s top 5 guaranteed numericals!'
      },
      {
        title: 'Lesson 3: B+ Tree Internal vs Leaf Order Formulas & Linked Leaves',
        simple_explanation: 'B+ Trees pack MORE keys into internal nodes by dropping data record pointers cleanly down to the Leaf level only — giving a SHORTER, faster tree + fast range queries via linked leaves!',
        theory: `### Exact Navathe B+ Tree Equations (Internal vs Leaf Have DIFFERENT Orders!)
1. **Internal Node Order ($p$ block pointers, $p - 1$ keys — NO Record Pointers!):**
   $$p \\cdot P_b + (p - 1) \\cdot K \\le B \\implies p = \\left\\lfloor \\frac{B + K}{P_b + K} \\right\\rfloor$$
   - Internal non-root children: $\\lceil p/2 \\rceil \\dots p$ (min keys $= \\lceil p/2 \\rceil - 1$, max keys $= p - 1$).
2. **Leaf Node Order ($p_{\\text{leaf}}$ data entries + 1 Next-Leaf block pointer $P_b$!):**
   $$p_{\\text{leaf}} \\cdot (K + P_r) + P_b \\le B \\implies p_{\\text{leaf}} = \\left\\lfloor \\frac{B - P_b}{K + P_r} \\right\\rfloor$$
   - Leaf min key/record entries $= \\lceil p_{\\text{leaf}} / 2 \\rceil$ (standard Navathe!).
• **Why B+ Trees Win Real Databases:** Internal nodes store routing keys only (keys remain as separator guides after leaf deletion; keys are copied upward on leaf split), **ALL records are reached at identical leaf depth**, and range queries \`WHERE key BETWEEN a AND b\` scan leaves sequentially via \`next_leaf\`!`,
        definitions: [
          'Minimum Keys Root vs Non-Root Leaf: Root can have as few as 1 key (2 children) in Internal node, OR 1 entry in 1-node tree; non-root internal MUST have ≥ ⌈p/2⌉−1 keys!'
        ],
        diagram_svg: '',
        example_problem: 'Using B = 512 B, P_b = 6 B, K = 9 B, P_r = 7 B (same bytes as B-Tree Lesson 2!), find B+ Tree Internal Order p and Leaf Order p_leaf.',
        example_steps: '1. **Internal Order p:** p(6) + (p − 1)(9) ≤ 512 ⇒ 15p − 9 ≤ 512 ⇒ 15p ≤ 521 ⇒ **p = ⌊521/15⌋ = 34**! (vs only 24 in B-Tree! Max 33 keys/node!)\n2. **Leaf Order p_leaf:** p_leaf(9 + 7) + 6 ≤ 512 ⇒ 16 p_leaf ≤ 506 ⇒ **p_leaf = ⌊506/16⌋ = 31** records/leaf!',
        common_mistakes: 'Adding `P_r` into B+ Tree internal node equation, OR forgetting the single Next-Leaf pointer `P_b` on B+ Tree leaf blocks!',
        gate_relevance: 'Finding `p` vs `p_leaf` and max/min keys at height 3 in B+ Trees appear practically EVERY GATE year!'
      },
      {
        title: 'Lesson 4: B+ Tree Insertion/Splitting & Min/Max Keys by Height',
        simple_explanation: 'When a B+ Tree leaf splits, the median key COPIES UP into the parent (staying inside the leaf!). When an internal node splits, the median key PUSHES UP without staying in the child!',
        theory: `### Split & Height Bounds Summary ($h$ edges / levels — Check Base Carefully!)
• **Leaf Split (odd/even convention):** Left leaf takes $\\lceil (p_{\\text{leaf}}+1)/2 \\rceil$ entries; **COPY** divider key upward to parent!
• **Internal Split:** Middle key **MOVES** upward (not copied!).
• **Minimum Keys in B+ Tree (Internal order $p$, Leaf order $p_{\\text{leaf}}$, root at Level 0):**
  - Min Root children $= 2$; Level 2 internal nodes $= 2 \\cdot \\lceil p/2 \\rceil$; Leaves at depth $h$ $= 2 \\cdot (\\lceil p/2 \\rceil)^{h-1}$, each holding min keys $= \\lceil p_{\\text{leaf}} / 2 \\rceil$!`,
        definitions: [
          'Height vs Levels Trap: Always check whether a question defines single-node tree height = 0 or 1 before computing exponential bounds!'
        ],
        diagram_svg: '',
        example_problem: 'In a B+ tree of internal order p = 4 (max 3 keys, min 2 children/1 key per non-root internal node) and leaf max 3 keys (min 2 entries), what is the MINIMUM number of data keys in a 3-level tree (root = level 1, internal = level 2, leaves = level 3)?',
        example_steps: '• Level 1 (Root): min **2 children** (1 key).\n• Level 2 (Internal): 2 nodes × min ⌈4/2⌉ = 2 children each ⇒ **4 leaf nodes** at Level 3!\n• Level 3 (Leaves): 4 leaves × min 2 keys = **8 minimum keys**!',
        common_mistakes: 'Applying **Push-Up** (B-Tree) instead of **Copy-Up** when a B+ Tree LEAF splits — losing a key at the leaf level!',
        gate_relevance: 'Tracing small B+ Tree insertions/deletions and counting minimum entries for 3-level B+ Trees appear frequently.'
      }
    ]
  },

  // ================= COMPUTER NETWORKS (5 TOPICS) =================
  'OSI, TCP/IP and Switching': {
    intro_meaning: 'Covers the 7-layer OSI vs 4/5-layer TCP/IP protocol stack, Encapsulation/Headers, Circuit vs Virtual-Circuit vs Datagram Packet Switching, and fundamental Network Delay components ($T_t, T_p, T_q, T_{\\text{proc}}$) + Bandwidth-Delay Product (BDP).',
    intro_importance: 'Converting Mbps/Gbps (base $10^6 / 10^9$ in Networking!) vs Byte/KB ($1024$ or $1000$ careful check!), Transmission Delay $L/B$ vs Propagation Delay $d/v$, and pipelined Packet Switching timing yield 1–3 marks reliably!',
    intro_prereqs: 'Basic metric prefixes ($1\\text{ kbps}=10^3\\text{ bps}$, $1\\text{ Mbps}=10^6\\text{ bps}$, $1\\text{ B}=8\\text{ bits}$).',
    intro_basics: 'Think of **Transmission Delay ($T_t = L / R$)** as how long it takes to push all cars of a train onto a highway ramp; **Propagation Delay ($T_p = d / v$)** is how fast the first car drives down the highway to the destination!',
    lessons: [
      {
        title: 'Lesson 1: OSI vs TCP/IP Protocol Stack & Encapsulation',
        simple_explanation: 'Each layer wraps upper payload with its own header (PDU: Application Message → Transport Segment → Network Packet/Datagram → Data Link Frame → Physical Bits).',
        theory: `### OSI 7-Layer Stack vs Core Protocols & Devices
| Layer | Protocol Data Unit (PDU) | Key Protocols | Hardware Devices | Core Function |
|---|---|---|---|---|
| **7. Application** | Message | HTTP, DNS, SMTP, FTP | Gateway | User network apps |
| **6. Presentation** | Data | TLS/SSL, JPEG | Gateway | Encryption, compression |
| **5. Session** | Data | NetBIOS, RPC | Gateway | Dialog control, sync |
| **4. Transport** | **Segment / Datagram** | TCP, UDP | Gateway / Firewall | Process-to-process (**Port #**) |
| **3. Network** | **Packet** | IPv4, IPv6, ICMP, ARP*, RIP, OSPF | **Router**, L3 Switch | Host-to-host routing (**IP**) |
| **2. Data Link** | **Frame** | Ethernet, PPP, 802.11 | **Switch**, Bridge, NIC | Hop-to-hop (**MAC #**, framing, error check) |
| **1. Physical** | **Bits** | Manchester, 100Base-T | **Hub**, Repeater | Raw bit signals on wire |`,
        definitions: [
          'Collision Domain vs Broadcast Domain: Hub shares 1 Collision Domain; Switch splits Collision Domains PER PORT (still 1 Broadcast Domain!); Router splits BOTH Collision AND Broadcast Domains!'
        ],
        diagram_svg: '',
        example_problem: 'A LAN connects 8 hosts to an 8-port Switch, which connects to 1 port of a Router. How many Collision Domains and Broadcast Domains exist?',
        example_steps: '• **Collision Domains:** Each switch port is its own collision domain (8 between switch-hosts + 1 switch-router link = **9 collision domains**!).\n• **Broadcast Domains:** All connected via Layer-2 switch up to the Layer-3 Router interface ⇒ **1 broadcast domain**!',
        common_mistakes: 'Thinking a Layer-2 Switch isolates Broadcast Domains (switches ALWAYS flood broadcast `FF:FF:FF:FF:FF:FF` frames out all ports; ONLY Routers/VLANs stop broadcasts!) or thinking a Hub/Repeater splits Collision Domains!',
        gate_relevance: 'Counting Collision vs Broadcast domains and matching Hub/Bridge/Switch/Router/TCP/IP layers appear frequently.'
      },
      {
        title: 'Lesson 2: Four Delay Types & Bandwidth-Delay Product (BDP)',
        simple_explanation: 'Wait carefully on units: Link Bandwidth R ALWAYS uses SI powers of 10 (1 Mbps = 10⁶ bps), Packet Size L uses 8 bits/Byte! End-to-end total delay sums T_t + T_p + queuing + processing across hops.',
        theory: `### Fundamental Network Timing Formulas
1. **Transmission Delay:** $T_t = \\frac{\\text{Packet Length } L\\text{ (bits)}}{\\text{Link Bandwidth } R\\text{ (bps)}}$ *(ONLY depends on packet size & link speed, ZERO dependence on distance!)*.
2. **Propagation Delay:** $T_p = \\frac{\\text{Distance } d\\text{ (meters)}}{\\text{Signal Speed } v\\text{ (m/s)}}$ *(ONLY depends on cable length & medium speed $\\approx 2\\times 10^8$ m/s in fiber/copper, ZERO dependence on packet size or bandwidth!)*.
3. **Bandwidth-Delay Product ($\\text{BDP} = R \\times T_p$):** Maximum number of bits currently **"in flight"** on the wire at one instant! (Crucial for Stop-and-Wait vs Sliding Window sizing!)
4. **Store-and-Forward Delay Across $K$ Equal Links ($K - 1$ routers):**
   - For **1 single packet:** $K \\cdot (T_t + T_p)$.
   - **Pipelined $P$ packets across $K$ identical links ($K - 1$ routers):** First finishes at $K\\cdot T_t + K\\cdot T_p$; each remaining packet arrives $1\\, T_t$ later $\\implies \\mathbf{(K + P - 1)\\,T_t + \\sum T_p}$!`,
        definitions: [
          'Queuing Delay (d_queue): Variable delay waiting inside router output buffer (zero only when link uncontested).',
          'Bottleneck Link R_min: End-to-end throughput of a path is limited strictly by the MINIMUM link bandwidth along the route!'
        ],
        diagram_svg: '',
        example_problem: 'A 10 MB file is broken into 1000 packets and sent across 3 identical 10 Mbps links (2 store-and-forward routers), each link 200 km at v = 2 × 10⁸ m/s (ignoring headers). Find total time.',
        example_steps: 'Step 1: Under standard SI Networking units (10 MB = 10×10⁶ B), packet size L = 10⁷ B / 1000 = 10,000 B = 80,000 bits.\nStep 2: T_t per link = 80,000 b / (10×10⁶ bps) = 8 ms.\nStep 3: T_p per link = 200,000 m / (2×10⁸ m/s) = 1 ms.\nStep 4: Pipeline across K=3 links, P=1000 packets:\nTotal = (K + P − 1)T_t + K·T_p = (3 + 1000 − 1)(8 ms) + 3(1 ms) = 1002 × 8 + 3 = **8019 ms**!',
        common_mistakes: 'Counting $K \\cdot P \\cdot T_t$ for pipelined packet switching instead of $(K + P - 1) T_t$ — just like CPU pipelining, routers overlap packets!',
        gate_relevance: 'Pipelined store-and-forward packet switching `(K + P − 1)T_t` + optimal packet size tradeoffs appear practically every alternate year!'
      },
      {
        title: 'Lesson 3: Circuit Switching vs Packet Switching (Datagram & VC)',
        simple_explanation: 'Circuit switching reserves dedicated bandwidth end-to-end before sending (constant latency, zero per-packet headers, wastes idle link!); Packet switching shares links statistically on demand.',
        theory: `### Switching Taxonomy Comparison
| Feature | **Circuit Switching** | **Virtual Circuit (VC)** | **Datagram Packet Switching** |
|---|---|---|---|
| **Connection Setup?** | **Yes** (dedicated path!) | **Yes** (VC table state!) | **No** (connectionless!) |
| **Per-Packet Overhead** | Zero headers! | Small VC ID label | Full Dest IP Address header! |
| **Packet Ordering** | Always in order | Always in order (same path!) | **May arrive OUT OF ORDER!** |
| **Sharing / Efficiency** | Poor under bursty traffic | Good (statistical mux) | Best (statistical mux, resilient to link cuts!) |`,
        definitions: [
          'Statistical Multiplexing Gain: Sharing 1 link across N bursty sources that rarely peak simultaneously allows capacity < N × peak_rate!'
        ],
        diagram_svg: '',
        example_problem: 'Why does breaking a huge M-bit message into tiny packets with header size `h` improve store-and-forward pipeline latency up to an optimal packet payload `p*` — and hurt if `p` gets TOO small?',
        example_steps: 'If `p` is huge: routers sit idle waiting `T_t` for 1 giant packet (poor pipelining!). If `p` is tiny (`p ≪ h`): header bytes `h` explode total transmitted bits! Differentiating total time gives optimal payload roughly **p* = √(h · M / (K − 1))**!',
        common_mistakes: 'Thinking header bits `h` vanish when splitting packets — EVERY packet copies `h` header bits!',
        gate_relevance: 'Optimal packet-splitting payload derivations and Circuit-vs-Datagram setup+transmission comparisons.'
      },
      {
        title: 'Lesson 4: Physical Layer Encoding, Nyquist & Shannon Capacity',
        simple_explanation: 'Nyquist bounds maximum noiseless bit rate for M signal levels; Shannon bounds maximum error-free bit rate under random SNR noise regardless of levels!',
        theory: `### Channel Capacity Laws (Bandwidth $H$ Hz)
• **Nyquist (Noiseless, $V$ signal levels):** $C_{\\max} = 2 H \\log_2 V$ bps (Baud Rate $= 2H$ symbols/s).
• **Shannon-Hartley (Noisy channel with Signal-to-Noise Ratio $\\text{SNR}$ linear):**
  $$C_{\\max} = H \\log_2(1 + \\text{SNR}) \\text{ bps}$$
  *(Convert decibels first! $\\text{SNR}_{\\text{dB}} = 10 \\log_{10}(\\text{SNR}) \\implies \\text{SNR} = 10^{\\text{SNR}_{\\text{dB}} / 10}$!)*
• **Manchester Encoding Efficiency:** Self-clocking (transition mid-bit) $\\implies$ Baud rate $= 2 \\times$ Bit rate ($50\\%$ efficiency)!`,
        definitions: [
          'Bit Rate vs Baud Rate: Bit Rate = Baud Rate × log₂(Signal Levels).'
        ],
        diagram_svg: '',
        example_problem: 'A 1 MHz noisy channel has SNR = 30 dB (linear SNR = 10^(30/10) = 1000). Compute its Shannon maximum capacity.',
        example_steps: 'Step 1: 30 dB = 10 log₁₀(SNR) ⇒ SNR = 10³ = 1000.\nStep 2: C = 10⁶ × log₂(1 + 1000) ≈ 10⁶ × log₂(1001) ≈ 9.97 Mbps!',
        common_mistakes: 'Plugging **decibels (`30`)** directly into $\\log_2(1 + \\text{SNR})$ instead of converting $10^{30/10} = 1000$ first!',
        gate_relevance: 'Nyquist & Shannon bit-rate NATs appear in CN basics and Digital Comms crossovers.'
      }
    ]
  },

  'Data Link Layer, Framing, Error Control and MAC': {
    intro_meaning: 'Covers Framing (Byte/Bit stuffing), Error Detection/Correction (**CRC polynomial modulo-2 XOR division** & **Hamming Code minimum distance $d_{\\min}$**), ARQ Flow Control (**Stop-and-Wait, Go-Back-N, Selective Repeat efficiency & sequence bit counts**), and Random/Controlled MAC (**Pure/Slotted ALOHA, CSMA/CD Minimum Frame Size, Exponential Backoff**).',
    intro_importance: 'DATA LINK LAYER IS A GIGANTIC SCORING ENGINE IN GATE CN (3–5 marks practically EVERY SINGLE YEAR!): CRC remainder division, Hamming parity positions, **Sliding Window efficiency (`1 / (1 + 2a)` vs `W / (1 + 2a)`)**, Sequence number sizes (**$2^{k}-1$ for GBN vs $2^{k-1}$ for SR!**), and **CSMA/CD Min Frame Length (`≥ 2 · T_p · R`)**!',
    intro_prereqs: 'Propagation/Transmission delays ($T_p, T_t$) and binary XOR.',
    intro_basics: 'Define dimensionless ratio **$a = T_p / T_t$**. Notice Round-Trip propagation time is **$2a$** transmission times! **Stop-and-Wait** sends 1 frame per $(1 + 2a)$, so to keep the pipe **100% full**, Sliding Window needs $W \\ge 1 + 2a$ frames!',
    lessons: [
      {
        title: 'Lesson 1: Error Control — Parity, Hamming Distance & CRC Division',
        simple_explanation: 'Minimum Hamming distance d_min = s + 1 detects s-bit errors; d_min = 2t + 1 corrects t-bit errors! CRC appends r zeros and outputs the modulo-2 (XOR!) remainder divided by generator G(x).',
        theory: `### Hamming Distance & Error Bounds
• **To DETECT up to $s$ single-bit errors:** Need **$d_{\\min} \\ge s + 1$**.
• **To CORRECT up to $t$ single-bit errors:** Need **$d_{\\min} \\ge 2t + 1$**.
• **Combined ($t$ correct AND $s > t$ detect):** $d_{\\min} \\ge s + t + 1$.
• **Single-Error Correcting Hamming Code ($r$ parity bits covering $m$ data bits):**
  $$2^r \\ge m + r + 1$$
  *(Parity bits sit at powers of 2: positions $1, 2, 4, 8, \\dots$!)*

### Cyclic Redundancy Check (CRC) Rules (Modulo-2 Polynomial Division)
Given Data $D$ ($k$ bits) and Generator $G(x)$ of degree $r$ ($r + 1$ bits, MSB & LSB $= 1$):
1. Append **$r$ zeros** to $D$ $\\implies D \\cdot 2^r$.
2. Perform **XOR long division** (NO carries or borrows!) dividing $D \\cdot 2^r$ by $G$.
3. Replace those $r$ zeros with the $r$-bit **Remainder $R$** $\\implies$ Transmit $T = D \\cdot 2^r \\oplus R$ (Guaranteed $G \\mid T$!).
• **Detection Capability:** Catches ALL 1-bit errors (if $\ge 2$ terms), ALL 2-bit errors (if $G$ doesn’t divide $x^k + 1$), ALL odd-number bit errors (if **$(x + 1)$ divides $G(x)$** $\\iff G$ has **even number of terms**!), and ANY burst error $\\le r$ bits!`,
        definitions: [
          'Bit Stuffing (HDLC Flag 01111110): Sender stuffs a `0` right after ANY five consecutive `1`s in payload; receiver drops `0` following five `1`s!'
        ],
        diagram_svg: '',
        example_problem: 'Data `101110` is protected using CRC generator `G = 1001` (x³ + 1, degree r = 3). Find the transmitted frame!',
        example_steps: 'Step 1: Append r = 3 zeros ⇒ `101110000`.\nStep 2: Modulo-2 XOR divide `101110000` by `1001`:\n  `1011 ^ 1001 = 0010` → drop `1` → `1011`? Keep careful step-by-step XOR alignment:\n  101110000 ÷ 1001:\n  - 1011 ^ 1001 = 010 → bring down 1: `0101` (MSB 0! shift: bring 0 → `1010` ^ `1001` = `011` → bring 0 → `0110`, bring 0 → `1100` ^ `1001` = `101`, bring 0 → `1010` ^ `1001` = **`011` = Remainder `011`!**)\nStep 3: Transmitted frame = `101110` + `011` = **`101110011`**!',
        common_mistakes: 'Using decimal subtraction with borrows instead of **XOR** during CRC division, OR forgetting to append $r = \\deg(G)$ zeros (NOT $r + 1$!) before dividing!',
        gate_relevance: 'Exact CRC remainder strings, $2^r \\ge m + r + 1$ parity counts, and bit-stuffing length counts appear regularly.'
      },
      {
        title: 'Lesson 2: ARQ Flow Control — Stop-and-Wait, Go-Back-N & Selective Repeat',
        simple_explanation: 'Define a = T_p / T_t! Stop-and-Wait idles during round-trip flight; Go-Back-N fills the pipeline yet resends the whole window on loss; Selective Repeat buffers out-of-order frames cleanly using half the sequence space!',
        theory: `### Exact Flow Control & Sliding Window Matrix ($a = T_p / T_t$, $k$-bit Sequence Number)
| Protocol | Max Window Size (Sender / Receiver) | **Link Utilization / Efficiency ($\\eta$)** | On Single Frame Loss |
|---|---|---|---|
| **Stop-and-Wait** | $W_s = 1,\\; W_r = 1$ ($k \\ge 1$ bit!) | $\\eta = \\frac{1}{1 + 2a}$ *(negligible ACK $T_t$)* | Resends 1 frame after timeout |
| **Go-Back-N (GBN)** | **$W_s \\le 2^k - 1,\\; W_r = 1$** | $\\eta = \\min\\!\\left(1,\\; \\frac{W_s}{1 + 2a}\\right)$ | Resends **ALL $W_s$** buffered frames! |
| **Selective Repeat (SR)** | **$W_s = W_r \\le 2^{k-1}$** (**Half!**) | $\\eta = \\min\\!\\left(1,\\; \\frac{W_s}{1 + 2a}\\right)$ | Resends **ONLY** corrupted frame! |

• **Why SR needs $W_s \\le 2^{k-1}$ (vs $2^k - 1$ for GBN):** If all ACKs are lost and sender retransmits Sequence \`0\`, receiver’s slid window must NEVER overlap between Old \`0\` and New \`0\` — requiring $W_s + W_r \\le 2^k \\implies W \\le 2^{k-1}$!
• **Effective Throughput:** $\\text{Throughput} = \\eta \\times R$ (bandwidth)! *(If timeout/packet error rate $p$ is given in Stop-and-Wait: $\\eta = \\frac{1 - p}{1 + 2a}$, and GBN: $\\frac{1 - p}{1 + 2ap}$ when optimal window saturates!)*`,
        definitions: [
          'Piggybacking: Attaching ACK number inside the header of an outgoing reverse data frame to save ACK packets.'
        ],
        diagram_svg: '',
        example_problem: 'A 1 Gbps satellite link has 250 ms ONE-WAY propagation delay and 1000-Byte frames. Find (a) Stop-and-Wait efficiency, (b) minimum sender window W and minimum sequence number bits needed for 100% link utilization under Selective Repeat vs Go-Back-N.',
        example_steps: 'Step 1: Frame T_t = (1000 × 8 bits) / (10⁹ bps) = 8 μs = 0.008 ms.\nStep 2: a = T_p / T_t = 250 ms / 0.008 ms = **31,250**!\nStep 3: Stop-and-Wait η = 1 / (1 + 2×31250) = 1 / 62,501 ≈ **0.0016%** (terrible!).\nStep 4: For 100% util: need W ≥ 1 + 2a = **62,501**!\n• **Go-Back-N:** Need $2^k - 1 \\ge 62,501 \\implies 2^k \\ge 62,502 \\implies$ **k = 16 bits** ($2^{16}-1 = 65535$).\n• **Selective Repeat:** Need $2^{k-1} \\ge 62,501 \\implies k - 1 = 16 \\implies$ **k = 17 bits**!',
        common_mistakes: 'Forgetting to multiply ONE-WAY $T_p$ by $2$ for Round-Trip Time ($1 + 2a$), OR giving Selective Repeat $2^k - 1$ window size instead of **$2^{k-1}$**!',
        gate_relevance: '`W ≤ 2^k − 1` (GBN) vs `W ≤ 2^(k−1)` (SR), `η = W/(1+2a)`, and exact sequence-number bit NATs appear practically EVERY GATE year!'
      },
      {
        title: 'Lesson 3: Random Access MAC — Pure ALOHA, Slotted ALOHA & CSMA/CD',
        simple_explanation: 'Pure ALOHA transmits anytime (vulnerable across 2 frame times → 18.4% max!); Slotted ALOHA aligns to clock slots (doubles max to 36.8%!); Ethernet CSMA/CD listens before & WHILE sending so collisions abort fast!',
        theory: `### Exact ALOHA & CSMA/CD Equations
1. **Pure ALOHA:** Vulnerable period $= \\mathbf{2 T_t}$; Throughput $S = G\\,e^{-2G} \\implies$ Max **$S_{\\max} = \\frac{1}{2e} \\approx 18.4\\%$** at offered load $G = 0.5$!
2. **Slotted ALOHA:** Vulnerable period $= \\mathbf{1 T_t}$; Throughput $S = G\\,e^{-G} \\implies$ Max **$S_{\\max} = \\frac{1}{e} \\approx 36.8\\%$** at $G = 1$!
   *(With $N$ stations each sending with probability $p$ per slot: $P(\\text{success}) = N p (1 - p)^{N-1}$, maximized at $p = 1/N$!)*
3. **CSMA/CD Collision Detection Guarantee (CRITICAL GATE FORMULA!):**
   Sender MUST still be transmitting when the furthest collision jam returns ($2 T_p$ RTT!):
   $$T_t \\ge 2 T_p \\iff \\frac{L_{\\min}}{R} \\ge 2 \\frac{d}{v} \\iff \\mathbf{L_{\\min} \\ge 2 \\cdot T_p \\cdot R}$$
   *(Classic Ethernet: $R = 10\\text{ Mbps},\\; 2T_p \\approx 51.2\\,\\mu\\text{s} \\implies L_{\\min} = 512\\text{ bits} = \\mathbf{64\\text{ Bytes}}$! Increasing bandwidth $10\\times$ (Fast Ethernet 100 Mbps) requires shrinking cable length $10\\times$ to keep 64B min frame!)*
4. **CSMA/CD Efficiency:** $\\eta = \\frac{1}{1 + 6.44 a}$ (approx with $2e$ contention slots $\\times 2T_p$).`,
        definitions: [
          'Binary Exponential Backoff (BEB): After c collisions (capped at 10), pick k ∈ {0, 1, ..., 2^min(c,10) − 1} and wait k × 51.2 μs (drops/aborts at c = 16!).'
        ],
        diagram_svg: '',
        example_problem: 'A 100 Mbps Ethernet CSMA/CD LAN uses signal speed v = 2 × 10⁸ m/s over a maximum cable span of 2 km. Find the MINIMUM valid frame length in Bytes!',
        example_steps: 'Step 1: One-way propagation T_p = d / v = 2000 / (2×10⁸) = 10⁻⁵ s = 10 μs.\nStep 2: Worst-case RTT = 2 T_p = 20 μs.\nStep 3: Need T_t ≥ 2 T_p ⇒ L_min = R × 2T_p = (100 × 10⁶ bps) × (20 × 10⁻⁶ s) = 2000 bits = **250 Bytes**!',
        common_mistakes: 'Using $T_p$ instead of **$2 T_p$** in CSMA/CD minimum frame length (`L_min = 2 × T_p × R`), OR dividing by $1024$ instead of $8$ bits/byte!',
        gate_relevance: '`L_min ≥ 2 · T_p · R`, Pure-vs-Slotted ALOHA throughput $Ge^{-2G}$ / $Ge^{-G}$, and Binary Exponential Backoff collision ranges appear nearly every year!'
      },
      {
        title: 'Lesson 4: Ethernet Frame, Token Ring & Hidden/Exposed Node (Wi-Fi)',
        simple_explanation: 'Wi-Fi (802.11) cannot listen while transmitting over radio (no Collision Detection!), so it uses CSMA/CA (Collision Avoidance + RTS/CTS + ACK)!',
        theory: `### Wired Ethernet (802.3) vs Wi-Fi (802.11) & Token Ring
• **Ethernet MAC:** 48-bit (6-Byte) MAC address (Unicast iff LSB of 1st byte is \`0\`; Multicast \`1\`; Broadcast \`FF:FF:FF:FF:FF:FF\`). Standard Ethernet header = 14B + 4B FCS = 18B; min payload 46B, max 1500B!
• **Wi-Fi (CSMA/CA):** Radio waves drown out own antenna + suffer **Hidden Terminal** (A & C both reach B yet can’t hear each other!) & **Exposed Terminal** problems $\\implies$ Solved by **RTS / CTS virtual carrier sensing (NAV)** + mandatory per-frame **ACK**!
• **Token Ring Efficiency:** Since ring walk time $T_p$ spans $a$ total for $N$ stations: $\\eta = \\frac{1}{1 + a/N}$ (Early Token Release) vs $\\eta = \\frac{1}{1 + a}$ (Delayed Token Release)!`,
        definitions: [
          'Token Passing: Deterministic MAC with zero collisions and bounded access delay.'
        ],
        diagram_svg: '',
        example_problem: 'Why does IEEE 802.11 Wi-Fi use explicit ACK frames whereas IEEE 802.3 Wired Ethernet does NOT require Data Link ACKs?',
        example_steps: 'Wired Ethernet detects collisions WHILE transmitting ($T_t \\ge 2T_p$); if no collision happens, delivery on wire is nearly certain. Wireless transceivers CANNOT detect distant Hidden-Node collisions at the receiver while transmitting, so missing an explicit Link-Layer ACK triggers fast retry!',
        common_mistakes: 'Confusing **CSMA/CD** (Ethernet wired collision detection) with **CSMA/CA** (Wi-Fi wireless avoidance)!',
        gate_relevance: 'Hidden-terminal RTS/CTS mechanism and Ethernet 6-byte MAC unicast/multicast checks.'
      }
    ]
  },

  'IP Addressing, Subnetting and Routing': {
    intro_meaning: 'Covers IPv4 Classful & Classless (CIDR) addressing, Subnetting & Supernetting, Longest Prefix Match forwarding, IPv4 Header & **Fragmentation (MF, Offset × 8, Total Length!)**, Helper protocols (**ARP, RARP, DHCP, ICMP**), and Intra-domain Routing (**Distance Vector / RIP Count-to-Infinity vs Link State / OSPF Dijkstra**).',
    intro_importance: 'THIS IS THE SINGLE BIGGEST GATE CN TOPIC! Subnetting masks/usable hosts/broadcast IPs, IPv4 Fragmentation (multiples of **8 bytes**!), Longest Prefix Match, and Distance Vector Routing tables earn **4–6 marks nearly EVERY SINGLE YEAR!**',
    intro_prereqs: 'Binary bitmasks and Graph Shortest Paths.',
    intro_basics: 'An IPv4 address is 32 bits written as 4 octets (`w.x.y.z`). A **/n CIDR mask** locks the top $n$ Network bits and frees the bottom $(32 - n)$ Host bits — giving $2^{32-n}$ total IPs ($2^{32-n} - 2$ usable hosts!).',
    lessons: [
      {
        title: 'Lesson 1: Classful Addressing, CIDR Subnetting & Longest Prefix Match',
        simple_explanation: 'Classless CIDR replaces rigid Class A/B/C boundaries with arbitrary /n prefix lengths; routers resolve overlapping forwarding entries using Longest Prefix Match (largest /n wins!).',
        theory: `### Legacy Classful Quick Boundaries (First Octet)
• **Class A:** \`0xxxxxxx\` (\`0–127\`, default \`/8\`) | **Class B:** \`10xxxxxx\` (\`128–191\`, default \`/16\`) | **Class C:** \`110xxxxx\` (\`192–223\`, default \`/24\`) | **Class D (Multicast):** \`224–239\` | **Loopback:** \`127.0.0.0/8\`.

### CIDR & Variable-Length Subnetting (VLSM) Rules
• Total IPs in \`/n\` block $= 2^{32-n}$; **Usable Host IPs $= 2^{32-n} - 2$** (subtracts All-0s **Network ID** & All-1s **Directed Broadcast**; exception: \`/31\` RFC 3021 point-to-point uses 2!).
• **Supernetting (Route Aggregation) Conditions:** A group of $2^k$ contiguous blocks of size $S$ merges cleanly into ONE larger CIDR prefix ONLY IF:
  1. Count of blocks $= 2^k$ (power of 2!).
  2. All blocks are **contiguous** (zero gaps!).
  3. **Starting IP address MUST be divisible by Total Merged Size ($2^k \\cdot S$)!**
• **Longest Prefix Match (LPM):** Among all routing table entries \`(prefix & dest_IP) == route_prefix\`, ALWAYS pick the entry with the **LARGEST mask length \`/n\`** (ties break via default \`0.0.0.0/0\`)!`,
        definitions: [
          'Directed Broadcast vs Limited Broadcast: `subnet_bcast` vs `255.255.255.255` (never crosses a router!).',
          'NAT (Network Address Translation): Maps multiple Private LAN IPs (10.x, 172.16-31.x, 192.168.x) onto 1 Public IP using Port numbers (NAPT/PAT).'
        ],
        diagram_svg: '',
        example_problem: 'Can `200.1.0.0/24` and `200.1.1.0/24` aggregate into one `/23`? What about `200.1.1.0/24` and `200.1.2.0/24`?',
        example_steps: '1. `200.1.0.0/24` & `200.1.1.0/24`: Contiguous, 2¹ blocks, start octet `.0` IS divisible by 2! Binary `.0` = `00000000`, `.1` = `00000001` ⇒ merge cleanly into **`200.1.0.0/23`**!\n2. `200.1.1.0/24` & `200.1.2.0/24`: Start octet `.1` is **ODD** (NOT divisible by 2; binary `00000001` vs `00000010` differ at 2 bits!) ⇒ **CANNOT** merge into one `/23`!',
        common_mistakes: 'Merging any two adjacent `/24`s like `.1.0` and `.2.0` into a `/23` without checking alignment divisibility (`start % block_size == 0`)!',
        gate_relevance: 'CIDR subnet allocation (`120 hosts + 50 hosts + 10 hosts`), route aggregation validity, and Longest Prefix Match routing lookups appear practically EVERY year!'
      },
      {
        title: 'Lesson 2: IPv4 Header & Fragmentation Math (Multiple-of-8 Rule!)',
        simple_explanation: 'IPv4 header is 20–60 bytes (IHL counts 32-bit 4-Byte words!). Whenever MTU is smaller than datagram Total Length, routers split payload into multiples of **8 Bytes** so the 13-bit Fragment Offset fits cleanly!',
        theory: `### Key IPv4 Header Fields (20 Bytes Base + Options)
• **IHL (4 bits):** Header length in **4-byte words** (min \`5\` = 20 B, max \`15\` = 60 B!).
• **Total Length (16 bits):** Entire IP packet (**Header + Data**) in Bytes (max 65,535 B).
• **Identification (16b) + Flags (DF, MF) + Fragment Offset (13b):**
  - **DF (Don’t Fragment):** \`1\` drops packet + sends ICMP "Fragmentation Needed".
  - **MF (More Fragments):** \`1\` on ALL fragments except the **LAST fragment (\`MF = 0\`)**!
  - **Fragment Offset:** Measured strictly in **units of 8 Bytes** (**Multiply Offset by 8** to get Byte index! Therefore every non-last fragment’s **DATA payload MUST be divisible by 8**!).
• **TTL (8 bits):** Hop limit decremented by 1 at every router (drops + ICMP Time Exceeded at 0!).
• **Header Checksum (16b):** Covers ONLY IPv4 **Header** (NOT payload — recomputed at EVERY router because TTL changes!).`,
        definitions: [
          'IP Fragment Reassembly: Performed ONLY at the FINAL Destination host (intermediate routers NEVER reassemble; fragments themselves may be re-fragmented downstream!).'
        ],
        diagram_svg: '',
        example_problem: 'A 4000-Byte IP packet (20B IPv4 header + 3980B data) crosses a link with MTU = 1500 Bytes (each fragment adds a 20B IP header!). Find payload sizes, MF flags, and Fragment Offsets of all fragments.',
        example_steps: 'Step 1: Max payload per fragment = MTU − 20 = 1500 − 20 = 1480 B. Check divisibility by 8: 1480 / 8 = **185** (exact multiple of 8! Whenever MTU − 20 is not divisible by 8, always round DOWN to `⌊payload/8⌋ × 8`).\nStep 2: Split **3980 B** payload:\n• **Frag 1:** Data = 1480 B (Total=1500 B), Bytes `0..1479`, **Offset = 0/8 = 0**, **MF = 1**.\n• **Frag 2:** Data = 1480 B (Total=1500 B), Bytes `1480..2959`, **Offset = 1480/8 = 185**, **MF = 1**.\n• **Frag 3:** Remaining Data = 3980 − 2960 = **1020 B** (Total = 1040 B), Bytes `2960..3979`, **Offset = 2960/8 = 370**, **MF = 0** (last)!',
        common_mistakes: '1. Forgetting to subtract the **20B IP header** from MTU (fragment payload $\\le \\text{MTU} - \\text{IHL}$), OR rounding payload down wrongly when $\\text{MTU} - 20$ is NOT divisible by 8 (e.g. MTU=600 ⇒ payload 580 → round DOWN to **576 B**!)!\n2. Counting TCP header inside every fragment — ONLY **Fragment 1** carries the 20B TCP header inside its payload; Fragments 2 & 3 carry ONLY IP header (20B) + remaining data!',
        gate_relevance: 'Exact fragment count, last fragment offset, and last fragment total length NATs appear almost every 1–2 years in GATE CN!'
      },
      {
        title: 'Lesson 3: ARP, DHCP, ICMP & Helper Control Protocols',
        simple_explanation: 'IP packets need physical MAC addresses on the local hop (ARP!), dynamic IP configuration on boot (DHCP DORA!), and error diagnostics (`ping`/`traceroute` via ICMP!).',
        theory: `### Network Helper Protocols Summary
• **ARP (Address Resolution Protocol):** Maps **Known IPv4 $\\to$ Unknown MAC** on the same LAN! Sends **ARP Request = LAN Broadcast (\`FF:FF:FF:FF:FF:FF\`)**; target replies with **ARP Reply = Unicast** directly! (*Notice ARP packets stay strictly inside one broadcast domain / never cross routers!*)
• **Proxy ARP:** Router replies with its OWN MAC when host ARPs for a remote subnet.
• **DHCP (4-Step DORA over UDP ports 67/68):** \`Discover\` (Bcast) $\\to$ \`Offer\` $\\to$ \`Request\` (Bcast) $\\to$ \`Ack\`!
• **ICMP (Runs directly inside IP, Protocol #1):** Error reporting (Dest Unreachable, Time Exceeded) + Diagnostics (\`ping\` = Echo Req/Reply; \`traceroute\` = sends incrementing **TTL = 1, 2, 3...** to collect Router IPs from ICMP Time Exceeded messages!).`,
        definitions: [
          'Gratuitous ARP: Host sends ARP request for its OWN IP on startup to detect duplicate IP conflicts and update switch MAC tables.'
        ],
        diagram_svg: '',
        example_problem: 'Host A (on Subnet 1) sends an IP packet through Router R to Host B (on Subnet 2). As the frame leaves A toward R, what are the Source/Dest IP and Source/Dest MAC addresses?',
        example_steps: '• **L3 IP Header (end-to-end invariant unless NAT!):** Src IP = A, **Dest IP = B**!\n• **L2 Ethernet Frame (changes hop-by-hop!):** Src MAC = A, **Dest MAC = R_lan_interface_MAC** (resolved via ARP, NOT B’s MAC!). Then R strips L2, routes L3, and builds a new frame `(Src MAC = R_out, Dest MAC = B)`!',
        common_mistakes: 'Putting Final Destination Host B’s MAC address inside Host A’s L2 Ethernet frame when routing across a gateway router!',
        gate_relevance: 'Tracking `(Src IP, Dst IP, Src MAC, Dst MAC)` across routers and ARP Broadcast-vs-Unicast behavior are frequent 1-mark MCQs.'
      },
      {
        title: 'Lesson 4: Routing Algorithms — Distance Vector (RIP) vs Link State (OSPF)',
        simple_explanation: 'Distance Vector routers tell ONLY neighbors their distance tables (Bellman-Ford, slow Count-to-Infinity convergence on link failure!); Link State routers flood global topology maps to ALL routers and run Dijkstra locally (fast, loop-free!).',
        theory: `### Distance Vector vs Link State Routing Comparison
| Feature | **Distance Vector (RIP)** | **Link State (OSPF)** |
|---|---|---|
| **Underlying Algorithm** | Distributed **Bellman-Ford** | **Flooding + Dijkstra’s** SSSP |
| **What Gets Exchanged?** | Entire **Distance Vector** $\\to$ **Immediate Neighbors only** | **LSA (own link costs)** $\\to$ **ALL Routers (Flooding)** |
| **Good News vs Bad News** | Good news travels **fast**; **Bad News travels SLOW (Count-to-Infinity!)** | Converges rapidly on both |
| **Fixes for Count-to-Infinity** | **Split Horizon**, Poison Reverse, Triggered Updates, Small Infinity ($\\infty = 16$ hops in RIP) | Not needed (global view!) |
| **Inter-Domain (AS ↔ AS)** | **BGP (Path Vector)** — advertises full AS-path to eliminate loops + enforce **Routing Policies**! | Intra-AS only |`,
        definitions: [
          'Split Horizon: Never advertise a route back out the same interface from which you learned it (stops 2-node bounce loops, still fails 3-node loops!).'
        ],
        diagram_svg: '',
        example_problem: 'Routers X, Y, Z connect linearly `X —1— Y —1— Z`. Y’s distance table holds X=1, Z=1. Link `(X, Y)` breaks (`∞`), and before Y detects/floods it? Suppose X receives Y’s update saying "I reach Z via X? No, X reaches Z via Y (cost 2)". Wait — suppose `X —1— Y —4— Z` and `(Y, X)` goes down while Y previously told Z `d(Y,X)=1`, and Z tells Y `d(Z,X)=5`: explain Count-to-Infinity!',
        example_steps: 'If `(X, Y)` breaks, Y temporarily sets `d(Y,X) = ∞`, UNLESS Z immediately whispers "Wait, I can reach X in cost 5 (not realizing Z’s path ACTUALLY went through Y!)". Y adopts `via Z` with cost `4 + 5 = 9`, then tells Z `9`, causing Z to raise to `13`, bouncing up endlessly to `∞` (Count-to-Infinity)!',
        common_mistakes: 'Claiming Split Horizon prevents Count-to-Infinity in ALL topologies — it only fixes 2-node loops, NOT 3+ node triangular loops!',
        gate_relevance: 'Distance Vector table convergence steps (1 round of Bellman-Ford update!) and Count-to-Infinity vs Split Horizon appear nearly every GATE year!'
      }
    ]
  },

  'TCP, UDP and Congestion Control': {
    intro_meaning: 'Covers Transport Layer multiplexing via Port numbers, connectionless **UDP** (8-byte header, checksum, low overhead), **TCP** reliable byte stream (20-byte header, Sequence/ACK numbers, **3-Way Handshake**, **SYN Flood**, Teardown `TIME_WAIT`, Flow Control `rwnd`, **Wrap-Around Time**), and **TCP Congestion Control (Slow Start, AIMD Congestion Avoidance, Fast Retransmit / Recovery on 3 Dup ACKs vs Timeout)**.',
    intro_importance: 'TCP IS HUGE IN GATE CN (3–5 marks practically EVERY year!): Sequence/ACK numbering across data segments, **TCP Wrap-Around Time** (`2³² / Bandwidth`!), **Slow Start vs Congestion Avoidance threshold (`ssthresh`) traces**, and `cwnd = min(cwnd, rwnd)` effective window!',
    intro_prereqs: 'Sliding window ARQ and modular arithmetic.',
    intro_basics: 'Unlike Data Link protocols that count **Frames**, TCP counts **BYTES**! Its Sequence Number is the **byte offset of the first payload byte**, and its cumulative ACK Number is the **NEXT byte expected**!',
    lessons: [
      {
        title: 'Lesson 1: UDP vs TCP Headers, Ports & Byte-Oriented Seq/ACK',
        simple_explanation: 'UDP is thin best-effort framing (8B header: SrcPort, DstPort, Len, Checksum) great for DNS/VoIP; TCP guarantees ordered reliable delivery with 20B base header and byte-stream tracking.',
        theory: `### UDP vs TCP & Cumulative Byte Numbers
• **UDP (8-Byte Header):** Connectionless, NO flow/congestion control, preserves message boundaries (1 sendto = 1 recvfrom), checksum is optional in IPv4 (mandatory in IPv6).
• **TCP (20-Byte Base Header, up to 60B with Options):** Byte-stream (no message boundaries!), full-duplex, piggybacked cumulative ACKs:
  - If Segment 1 sends **Bytes \`100..599\`** ($\\text{Seq}=100$, length $500\\text{ B}$) $\\implies$ Receiver sends **\`ACK = 600\`** ("Everything up to 599 received safely; send byte 600 next!")!
• **TCP Sequence Wrap-Around Time ($32$-bit space $= 2^{32}$ Bytes $\\approx 4\\text{ GB}$):**
  $$T_{\\text{wrap}} = \\frac{2^{32}\\text{ Bytes}}{\\text{Link Rate (Bytes/sec)}} = \\frac{2^{35}\\text{ bits}}{R\\text{ (bps)}}$$
  *(If $T_{\\text{wrap}} < 2\\,\\text{MSL}$ [Maximum Segment Lifetime $\\approx 120\\text{ s}$], old zombie segments can collide $\\implies$ PAWS Timestamp option needed!)*`,
        definitions: [
          'Socket Pair (4-tuple): (Src IP, Src Port, Dst IP, Dst Port) uniquely identifies a TCP connection!',
          'Silly Window Syndrome: Sender/receiver exchanging tiny 1-byte segments; fixed by **Nagle’s Algorithm** (sender) & **Clark’s Solution** (receiver delays tiny window ads).'
        ],
        diagram_svg: '',
        example_problem: 'A TCP sender uses ISN = 1000 and sends two segments: 400 bytes, then 600 bytes. First arrives fine; second arrives cleanly too, yet receiver ACK for Segment 1 is LOST while ACK for Segment 2 reaches sender! What happens?',
        example_steps: '• After Seg 1 (Seq=1000, len=400), receiver sends `ACK = 1400` (lost).\n• After Seg 2 (Seq=1400, len=600), receiver sends `ACK = 2000`!\n• Because TCP ACKs are **CUMULATIVE**, receiving `ACK = 2000` confirms BOTH Seg 1 AND Seg 2! Sender advances window past 1999 with zero unnecessary retransmission!',
        common_mistakes: 'Counting sequence numbers by segment count (1, 2, 3...) instead of **BYTE count** (`1000, 1400, 2000...`), OR thinking `SYN` / `FIN` consume 0 sequence numbers (**`SYN` and `FIN` each consume 1 phantom sequence number!**)!',
        gate_relevance: 'Byte-level Seq/ACK progression, Wrap-Around Time ($2^{32}/R$), and Cumulative ACK recovery appear practically annually!'
      },
      {
        title: 'Lesson 2: TCP 3-Way Handshake, Connection Teardown & Timers',
        simple_explanation: 'TCP opens with SYN → SYN-ACK → ACK (using 1 Seq for SYN!) and closes cleanly half-by-half with FIN+ACK so neither side truncates trailing data!',
        theory: `### TCP 3-Way Handshake (Notice Phantom Byte Cost!)
1. Client $\\to$ Server: \`SYN=1, Seq = x\` (**consumes 1 seq!**).
2. Server $\\to$ Client: \`SYN=1, ACK=1, Seq = y, Ack = x + 1\` (**SYN consumes 1 seq!**).
3. Client $\\to$ Server: \`ACK=1, Seq = x + 1, Ack = y + 1\` (may already carry HTTP request payload!).
*(Why 3-way instead of 2-way? Prevents delayed old duplicate \`SYN\` packets from creating half-open phantom server connections!)*

### TCP Connection Termination & \`TIME_WAIT\`
• Active closer runs \`FIN (Seq=u)\` $\\to$ waits \`ACK(u+1)\` $\\to$ waits peer’s \`FIN (Seq=v)\` $\\to$ sends final \`ACK(v+1)\` and enters **\`TIME_WAIT\` for $2\\times\\text{MSL}$** (ensures final ACK arrives cleanly even if lost so passive side can retransmit FIN, AND lets old stray packets drain from network!).
• **Core TCP Timers:** Retransmission (RTO via Jacobson/Karn **RTT estimation**), Persistence (zero-window deadlock probe!), Keepalive, Time-Wait ($2\\text{ MSL}$).`,
        definitions: [
          'Karn’s Algorithm: NEVER update RTT average using retransmitted segments (because it is ambiguous whether ACK matches original or retry!).',
          'SYN Flood Attack: Sending millions of spoofed SYNs without step-3 ACK exhausts server half-open TCB backlog (mitigated by SYN Cookies!).'
        ],
        diagram_svg: '',
        example_problem: 'Client starts 3-way handshake with ISN = 500, Server uses ISN = 1200. After handshake completes, Client sends its first 250-byte data segment. State exact Seq & Ack values in all 4 packets!',
        example_steps: '1. SYN: Seq = 500\n2. SYN+ACK: Seq = 1200, Ack = **501** (SYN took 1 seq!)\n3. ACK: Seq = 501, Ack = **1201**\n4. First 250B Data: **Seq = 501**, Ack = 1201 (remember step-3 bare ACK did NOT consume a seq number; after this data segment server ACKs **1 + 500 + 250 = 751**!).',
        common_mistakes: 'Incrementing `Seq` on the 3rd bare `ACK` packet (`Seq = 502` ❌) — pure `ACK`s with 0 data consume **0 sequence numbers** (`Seq` stays `501`!)!',
        gate_relevance: 'TCP `SYN`/`FIN` sequence increments, `TIME_WAIT` ($2\\text{ MSL}$) purpose, and Karn’s RTT rule appear regularly.'
      },
      {
        title: 'Lesson 3: TCP Congestion Control — Slow Start, AIMD & Timeout vs 3 Dup ACKs',
        simple_explanation: 'Effective window = min(rwnd, cwnd). Slow Start doubles cwnd every RTT (exponential!) up to ssthresh, then switches to linear +1 MSS/RTT (Congestion Avoidance). Timeout slams cwnd back to 1 MSS; 3 Duplicate ACKs (Fast Retransmit) only halves cwnd!',
        theory: `### Complete TCP Tahoe vs TCP Reno Congestion Rules (MSS = 1 unit)
• **Initial:** \`cwnd = 1 MSS\`, \`ssthresh = initial\` (e.g. 64 KB).
• **Phase 1 — Slow Start (\`cwnd < ssthresh\`):** Every ACK adds \`+1 MSS\` $\\implies$ **\`cwnd\` DOUBLES every RTT!** ($1 \\to 2 \\to 4 \\to 8 \\dots$).
• **Phase 2 — Congestion Avoidance / AIMD (\`cwnd ≥ ssthresh\`):** Additive Increase $\\implies$ **\`cwnd\` grows LINEARLY by \`+1 MSS\` per RTT!**
• **Loss Events (Multiplicative Decrease):**
  1. **RTO Timeout (Severe congestion — both Tahoe & Reno):**
     $$\\text{ssthresh} = \\max(2,\\; \\lfloor \\text{cwnd}/2 \\rfloor), \\qquad \\mathbf{\\text{cwnd} = 1\\text{ MSS}} \\quad (\\text{re-enter Slow Start!})$$
  2. **3 Duplicate ACKs (Mild congestion — Fast Retransmit / Reno Fast Recovery):**
     $$\\text{ssthresh} = \\lfloor \\text{cwnd}/2 \\rfloor, \\qquad \\mathbf{\\text{cwnd} = \\text{ssthresh}} \\quad (\\text{stay in Congestion Avoidance linear } +1!)$$
     *(Note: Old **TCP Tahoe** drops \`cwnd = 1\` on BOTH Timeout AND 3 Dup ACKs! GATE asks Reno unless Tahoe explicitly named!)*`,
        definitions: [
          'Effective Send Window: min(cwnd [network capacity], rwnd [receiver buffer space]).',
          'AIMD (Additive Increase Multiplicative Decrease): Proven to converge fairly toward equal bandwidth sharing among competing flows!'
        ],
        diagram_svg: '',
        example_problem: 'MSS = 2 KB, `ssthresh = 16 KB` (8 MSS), initially `cwnd = 1 MSS`. Suppose a **Timeout** happens after RTT 5 when cwnd = 10 MSS, then later **3 Duplicate ACKs** occur at cwnd = 8 MSS (TCP Reno). Trace RTTs!',
        example_steps: '• **Start → Timeout:**\n  RTT 1: cwnd=1 → 2; RTT 2: 2 → 4; RTT 3: 4 → 8 (= ssthresh! switch linear!); RTT 4: 8 → 9; RTT 5: 9 → 10 (**Timeout!**).\n  **On Timeout at cwnd=10:** `ssthresh = 10/2 = 5 MSS`, **`cwnd = 1 MSS`**!\n• **Resume from cwnd=1, ssthresh=5:**\n  1 → 2 → 4 → **5** (caps at `ssthresh = 5` because doubling 4 to 8 would exceed `ssthresh`) → 6 → 7 → 8 (**3 Dup ACKs!**).\n• **On 3 Dup ACKs at cwnd=8 (Reno):** `ssthresh = 8/2 = 4 MSS`, **`cwnd = 4 MSS`** (enters linear growth: 4 → 5 → 6...)!',
        common_mistakes: 'Forgetting to cap Slow Start doubling right AT `ssthresh` (`4` doubles toward `8`, stops at `ssthresh = 5`!), OR dropping `cwnd` to `1` on 3 Duplicate ACKs under TCP Reno!',
        gate_relevance: 'Exact `cwnd` (in KB or MSS) after N RTTs with specified Timeout and 3-Dup-ACK rounds is a virtually ANNUAL 2-mark GATE NAT!'
      },
      {
        title: 'Lesson 4: High-Speed TCP Throughput & Flow Control (`rwnd = 0`)',
        simple_explanation: 'Even over high-bandwidth WAN links, TCP throughput saturates at min(W/RTT, R), and setting rwnd = 0 uses a Persistence Timer probe so deadlocks never lock up forever!',
        theory: `### TCP Steady-State Throughput & Window Deadlock
• **Max Window-Limited Throughput:** $\\text{Throughput} \\le \\frac{W_{\\max}}{\\text{RTT}}$ (if $W_{\\max}$ is window size in bits!). To fill a 10 Gbps link over 50 ms RTT, BDP needs $10^{10}\\times 0.05 = 500\\text{ Mb} = 62.5\\text{ MB} \\gg 64\\text{ KB}$ $\\implies$ **TCP Window Scale Option** shifts 16-bit \`rwnd\` up to $1\\text{ GB}$!
• **Zero-Window Persistence Deadlock Fix:** If receiver advertises \`rwnd = 0\` (buffer full) and later sends a \`rwnd > 0\` update ACK that gets **LOST**, sender’s **Persistence Timer** fires periodically sending a 1-byte zero-window probe cleanly!`,
        definitions: [
          'TCP Window Scale Option: Advertised during SYN/SYN-ACK to multiply 16-bit rwnd by 2^shift (0..14).'
        ],
        diagram_svg: '',
        example_problem: 'A TCP connection uses standard 16-bit unscaled `rwnd` (max 64 KB) over a 100 ms RTT path. What is the MAXIMUM achievable throughput regardless of link speed?',
        example_steps: 'Max Window = 64 KB = 65,536 × 8 bits = 524,288 bits (or ~512 Kbits).\nMax Throughput = Window / RTT = 524,288 b / 0.1 s = **5.24 Mbps**! Even on a 10 Gbps fiber link, an unscaled 64 KB window caps throughput at 5.24 Mbps!',
        common_mistakes: 'Answering 10 Gbps when link capacity vastly exceeds `Window / RTT`!',
        gate_relevance: 'TCP window bottleneck throughput (`W / RTT`) and `rwnd = 0` Persistence Timer questions.'
      }
    ]
  },

  'Application Layer Protocols': {
    intro_meaning: 'Covers key Internet Application protocols explicitly in GATE CS syllabus: **DNS** (Hierarchical resolution, Recursive vs Iterative, Resource Records `A/NS/MX/CNAME`, Caching), **HTTP/1.0 vs HTTP/1.1** (Non-Persistent vs Persistent with/without Pipelining RTT math!, Stateless Cookies), **Email (SMTP push vs POP3/IMAP pull, MIME)**, and **FTP** (Control port 21 vs Data port 20!).',
    intro_importance: '**HTTP Non-Persistent vs Persistent RTT NATs** (`2 RTT` per object vs `1 RTT` shared connection!), **DNS Recursive vs Iterative queries**, **Stateless vs Stateful classification**, and **SMTP/POP3/FTP ports & ASCII control** earn 1–2 guaranteed marks regularly!',
    intro_prereqs: 'TCP 3-Way Handshake RTT (1 RTT = SYN+SYN/ACK; 1 RTT = GET+Response) and UDP.',
    intro_basics: 'Fetching 1 object on a brand-new TCP connection ALWAYS costs **2 RTTs** (`1 RTT` TCP handshake + `1 RTT` HTTP GET + Object)! Sharing ONE **Persistent HTTP** connection eliminates the extra TCP handshakes for embedded images!',
    lessons: [
      {
        title: 'Lesson 1: DNS Hierarchy, Iterative vs Recursive & Resource Records',
        simple_explanation: 'DNS maps human domain names (www.example.com) to IP addresses over UDP Port 53 (falling back to TCP 53 for large zone transfers/responses > 512B).',
        theory: `### DNS Resolution & Record Types
• **Recursive Query:** Client asks Local DNS Resolver to return the final answer (Local Resolver does all heavy lifting!).
• **Iterative Query:** Root/TLD server responds directly with a **Referral (\`NS\` record)** ("Ask \`.com\` TLD next!") without chaining! (Typical DNS flows: Host $\\xrightarrow{\\text{Recursive}}$ Local Resolver $\\xrightarrow{\\text{Iterative}}$ Root $\\to$ TLD $\\to$ Authoritative!)
• **Core DNS Resource Records \`(Name, Value, Type, TTL)\`:**
  - **\`A\` / \`AAAA\`:** Hostname $\\to$ IPv4 / IPv6 address.
  - **\`NS\`:** Domain $\\to$ Authoritative Name Server hostname.
  - **\`CNAME\`:** Alias hostname $\\to$ Canonical true hostname.
  - **\`MX\`:** Mail domain $\\to$ Mail server hostname!`,
        definitions: [
          'DNS Caching (TTL): Resolvers cache A & NS records up to TTL seconds — hitting cached TLD/Auth cuts Root hops down to 0 RTT!'
        ],
        diagram_svg: '',
        example_problem: 'A browser resolves `cs.gate.in` cleanly with empty caches everywhere (Host → Local DNS recursive; Local DNS runs iterative queries to Root, `.in` TLD, `gate.in` Auth). How many DNS RTTs occur before HTTP begins?',
        example_steps: '1. Local → Root (1 RTT, gets `.in` TLD NS)\n2. Local → `.in` TLD (1 RTT, gets `gate.in` Auth NS)\n3. Local → `gate.in` Auth (1 RTT, gets `A` record IP!)\nTotal = **3 iterative RTTs** (plus local stub hop = ~3 RTT_internet + 0 local)! *(If `.in` TLD NS is already cached, drops to 2!)*',
        common_mistakes: 'Thinking DNS uses TCP exclusively — standard queries use fast **UDP Port 53** (only Zone Transfers / >512B replies use TCP 53)!',
        gate_relevance: 'Iterative vs Recursive DNS steps and `MX`/`CNAME`/`NS`/`A` record meanings appear regularly.'
      },
      {
        title: 'Lesson 2: HTTP/1.0 vs HTTP/1.1 RTT Calculations (Top GATE NAT!)',
        simple_explanation: 'Count TCP handshakes carefully! Suppose a base HTML page references N tiny embedded images (all fit inside 1 RTT transfer). Check whether connection is Non-Persistent, Persistent-No-Pipelining, or Persistent-Pipelined!',
        theory: `### Exact HTTP RTT Formula for 1 Base HTML + $N$ Embedded Objects (Ignoring DNS & $T_t$)
| HTTP Mode | TCP Connections Opened | **Total RTTs Needed** | Why? |
|---|---|---|---|
| **Non-Persistent (HTTP/1.0)** (Sequential) | $1 + N$ | **$(2 + 2N)\\text{ RTT}$** | Each of $1+N$ files pays \`1 RTT (TCP) + 1 RTT (HTTP)\`! |
| **Non-Persistent ($k$ Parallel Connections)** | $1 + N$ | **$2 + 2\\lceil N / k \\rceil\\text{ RTT}$** | HTML first ($2$ RTT), then batches of $k$ simultaneously! |
| **Persistent (No Pipelining)** | **$1$** | **$(2 + N)\\text{ RTT}$** | \`2 RTT\` for HTML, then 1 GET+Resp RTT per object sequentially on SAME TCP! |
| **Persistent WITH Pipelining (HTTP/1.1)** | **$1$** | **$3\\text{ RTT}$** *(if $N \\ge 1$!)* | \`2 RTT\` for HTML, then send **ALL $N$ GETs back-to-back in 1 RTT!** |`,
        definitions: [
          'HTTP Statelessness: HTTP servers retain ZERO client session history across requests; **Cookies (`Set-Cookie` / `Cookie`)** restore user session tracking!'
        ],
        diagram_svg: '',
        example_problem: 'A webpage has 1 base HTML file plus 10 small images. RTT = 50 ms (assume negligible transmission time). Find total load time under: (a) Non-Persistent Sequential, (b) Non-Persistent with 5 parallel connections, (c) Persistent without Pipelining, (d) Persistent WITH Pipelining.',
        example_steps: '• (a) `(2 + 2×10) = 22 RTT = 1100 ms`!\n• (b) HTML (`2 RTT`) + `⌈10/5⌉ = 2` parallel batches (`2 × 2 = 4 RTT`) = `6 RTT = 300 ms`!\n• (c) `(2 + 10) = 12 RTT = 600 ms`!\n• (d) `2 RTT` (HTML) + `1 RTT` (all 10 GETs pipelined!) = `3 RTT = 150 ms`!',
        common_mistakes: 'Counting only `1 RTT` instead of **`2 RTT`** for the base HTML on a fresh TCP connection, OR forgetting you CANNOT pipeline the 10 image GETs until AFTER you finish downloading and parsing the base HTML!',
        gate_relevance: 'HTTP Non-Persistent vs Persistent (with/without parallelism & pipelining) RTT NATs appear practically every 1–2 years in GATE CN!'
      },
      {
        title: 'Lesson 3: Email Protocols (SMTP vs POP3 vs IMAP) & MIME',
        simple_explanation: 'SMTP is strictly a PUSH protocol using 7-bit ASCII (Port 25) between Sender → Sender Mail Server → Receiver Mail Server; Recipient downloads mail using PULL protocols POP3 (110) or IMAP (143)!',
        theory: `### Email Architecture Protocols Matrix
| Protocol | Port (Default) | Transport | Role & Push/Pull | State & Capability |
|---|---|---|---|---|
| **SMTP** | **25** (587) | TCP | **PUSH** mail (User→Server, Server→Server) | Persistent connection, **7-bit ASCII only**! |
| **MIME** | (Extension) | — | Encodes **non-ASCII attachments** (images, PDFs) via Base64/Quoted-Printable inside SMTP! | Header lines inside email body |
| **POP3** | **110** | TCP | **PULL** mail (Receiver Client $\\leftarrow$ Server) | Simple, download-and-delete (stateless across sessions!) |
| **IMAP** | **143** | TCP | **PULL** mail | **Stateful** server folders, partial header fetch, multi-device sync! |`,
        definitions: [
          'Why SMTP CANNOT Pull from Receiver’s Mailbox: If receiver’s laptop is asleep, SMTP PUSH fails — so Receiver’s Always-On Mail Server stores mail until Receiver initiates POP3/IMAP PULL!'
        ],
        diagram_svg: '',
        example_problem: 'Why did HTTP NOT need MIME-style Base64 encoding to send JPEG images while SMTP DID?',
        example_steps: 'HTTP supports arbitrary binary 8-bit message bodies natively (`Content-Type: image/jpeg`); legacy SMTP strictly restricted bodies to 7-bit ASCII lines ending with `\\r\\n.\\r\\n`, forcing binary attachments to encode as 7-bit ASCII via MIME!',
        common_mistakes: 'Saying SMTP sends email straight from Sender’s laptop directly to Receiver’s laptop without intermediate mail servers, OR thinking SMTP fetches inbox mail!',
        gate_relevance: 'Distinguishing SMTP (push) vs POP3/IMAP (pull), MIME purpose, and Stateful vs Stateless protocols.'
      },
      {
        title: 'Lesson 4: FTP Dual-Connection Model & Protocol Ports Master Table',
        simple_explanation: 'Unlike HTTP/SMTP which send control & data inline on 1 socket, FTP opens TWO parallel TCP connections: an Always-Open Control Port 21 (out-of-band!) + a fresh Data Port 20 per file transfer!',
        theory: `### Essential Port Numbers & Stateful/Out-of-Band Classification
| Protocol | Transport | Port(s) | Stateful? | Notes |
|---|---|---|---|---|
| **FTP Control / Data** | TCP | **21** (Ctrl) / **20** (Data) | **Yes** | **Out-of-Band control**; Non-persistent Data conn per file! |
| **SSH** | TCP | **22** | Yes | Encrypted remote shell |
| **SMTP** | TCP | **25** | Yes | Mail PUSH (ASCII + MIME) |
| **DNS** | UDP / TCP | **53** | Stateless | UDP standard; TCP zone transfer / >512B |
| **DHCP** | UDP | **67 / 68** | Lease table | IP assignment via DORA |
| **HTTP / HTTPS** | TCP | **80 / 443** | **Stateless!** | HTTP/1.1 persistent by default |
| **POP3 / IMAP** | TCP | **110 / 143** | Stateles/Stateful | Mail PULL |`,
        definitions: [
          'Out-of-Band Control: Control commands (`USER`, `PASS`, `RETR`) travel on separate TCP port 21 rather than interleaved with file bytes (unlike In-Band HTTP!).'
        ],
        diagram_svg: '',
        example_problem: 'Classify `{HTTP, FTP, SMTP, DNS, POP3}` as (a) Stateful vs Stateless and (b) Out-of-Band vs In-Band control.',
        example_steps: '• **Stateless:** **HTTP**, **DNS**.\n• **Stateful:** **FTP** (tracks active directory & auth on control socket!), **SMTP**, **IMAP** (POP3 is stateless across sessions).\n• **Out-of-Band Control:** **FTP** ONLY (Port 21 Control + Port 20 Data)!',
        common_mistakes: 'Calling HTTP Stateful (cookies sit in headers on top of stateless HTTP!) or forgetting FTP uses Port **21** for control and **20** for data!',
        gate_relevance: 'Out-of-band FTP control (20/21), Stateful-vs-Stateless MCQs, and TCP-vs-UDP port matching.'
      }
    ]
  }
};

const DB_CN_EXTRA_FORMULAS = [
  // DB (including f=0 ER Model!)
  {
    subject: 'Databases', topic: 'ER Model and Relational Model', category: 'ER-to-Relational Mapping', entry_type: 'Conceptual Rule',
    title: 'Minimum Tables Rule & Foreign Key Placement in ER Diagrams',
    expression: 'M:N ⇒ Separate Table · 1:N ⇒ Merge to N-Side · 1:1 ⇒ Merge to Total Side · Weak Entity+ID-Rel ⇒ 1 Table',
    variables: [],
    explanation: 'Binary 1:N merges the relationship into the N-side relation; 1:1 merges into the total-participation side; M:N and multi-valued attributes always require dedicated tables. Weak entities absorb their identifying relationship.',
    when_to_use: 'Finding exact minimum relational table counts and placing Foreign Keys without NULLs.',
    conditions: 'Allowing NULLs if merging partial N-side; minimal distinct table count.',
    derivation: 'Each entity in N-side maps to ≤1 partner on 1-side, avoiding extra junction rows.',
    worked_example: 'Strong A, Strong B with M:N relation + 1 multi-valued attr on A = 1 + 1 + 1 + 1 = 4 minimum tables.',
    common_mistakes: 'Creating extra tables for Weak Entity Identifying Relationships or 1:N relationships.'
  },
  {
    subject: 'Databases', topic: 'Relational Algebra, Tuple Calculus and SQL', category: 'SQL NULLs & Joins', entry_type: 'Conceptual Rule',
    title: '3-Valued NULL Trap (`NOT IN`), `COUNT(*)` & Key Join Bounds',
    expression: 'x NOT IN (S containing NULL) = EMPTY!   ·   COUNT(*) includes NULLs, COUNT(col) skips NULLs',
    variables: [],
    explanation: 'SQL comparison with NULL evaluates to UNKNOWN; ANDing x != NULL inside NOT IN makes every row UNKNOWN (0 results). Use NOT EXISTS instead.',
    when_to_use: 'Evaluating SQL outputs on tables with NULLs or bounding join tuple counts.',
    conditions: 'ANSI SQL 3-valued logic (TRUE, FALSE, UNKNOWN).',
    derivation: 'A NOT IN B expands to x ≠ b₁ AND x ≠ b₂ ...; if any bᵢ is NULL, conjunction is ≤ UNKNOWN.',
    worked_example: 'WHERE x NOT IN (SELECT y FROM T) returns 0 rows whenever T.y contains even ONE NULL value!',
    common_mistakes: 'Assuming NULL = NULL evaluates True or skipping UNKNOWN propagation in NOT IN.'
  },
  {
    subject: 'Databases', topic: 'Functional Dependencies and Normalisation', category: 'Decomposition & Normal Forms', entry_type: 'Conceptual Rule',
    title: '2-Attribute BCNF, All-Prime 3NF & Chase/DP Preservation Rule',
    expression: 'Any 2-Attr Relation ∈ BCNF · All-Prime Relation ∈ 3NF · 3NF Always Lossless+DP · BCNF Always Lossless (Not Always DP)',
    variables: [],
    explanation: 'Every 2-attribute table is automatically in BCNF; every relation where all attributes are prime is at least 3NF. 3NF synthesis preserves both Lossless Join and FDs; BCNF guarantees Lossless Join only.',
    when_to_use: 'Rapid normal-form checks and decomposition feasibility.',
    conditions: 'Canonical single-attribute RHS FDs.',
    derivation: 'With 2 attrs {A,B}, any non-trivial LHS A or B is already a Candidate Key if A→B.',
    worked_example: 'R(A,B,C) with {AB→C, C→B} is 3NF (C→B has prime RHS B) yet NOT BCNF, and cannot be decomposed into BCNF while preserving AB→C!',
    common_mistakes: 'Checking RHS primality BEFORE decomposing compound RHS (`X → AB` into `X → A`, `X → B`).'
  },
  {
    subject: 'Databases', topic: 'Transactions and Concurrency Control', category: 'Serializability & Recovery', entry_type: 'Conceptual Rule',
    title: 'Blind-Write View Theorem, Recoverability Chain & 2PL Matrix',
    expression: 'Strict ⊂ Cascadeless ⊂ Recoverable   ·   No Blind Writes ⟹ (View Ser ⟺ Conflict Ser)',
    variables: [],
    explanation: 'Without blind writes, View Serializability reduces identically to Conflict Serializability. Strict schedules forbid both reading and writing uncommitted data; only Conservative 2PL is deadlock-free.',
    when_to_use: 'Comparing Conflict vs View serializability, Cascade/Strict checks, and Wait-Die vs Wound-Wait.',
    conditions: 'Standard read/write transaction schedules.',
    derivation: 'Without blind writes, every W-W order is also fixed by intervening R-W/W-R edges.',
    worked_example: 'Wait-Die: Older waits, Younger dies; Wound-Wait: Older wounds (aborts) Younger, Younger waits.',
    common_mistakes: 'Thinking Basic 2PL or Strict 2PL prevents Deadlocks (both CAN deadlock; only Conservative 2PL cannot!).'
  },
  // CN (including f=0 Application Layer!)
  {
    subject: 'Computer Networks', topic: 'OSI, TCP/IP and Switching', category: 'Domains & Pipelining', entry_type: 'Formula',
    title: 'Pipeline Packet Delay & Shannon / Nyquist Capacity',
    expression: 'T_pipe (P pkts, K links) = (K + P − 1)·T_t + K·T_p   ·   C_Nyquist = 2H log₂V   ·   C_Shannon = H log₂(1 + SNR)',
    variables: [{ sym: 'K', desc: 'Number of links' }, { sym: 'P', desc: 'Packets' }, { sym: 'H', desc: 'Bandwidth (Hz)' }],
    explanation: 'Pipelined store-and-forward sends P packets across K equal links in (K+P−1) transmission steps plus end-to-end propagation; Shannon requires linear SNR (10^(dB/10)).',
    when_to_use: 'Computing end-to-end pipelined delay and channel capacity limits.',
    conditions: 'Equal link rates R; no queuing drops; linear SNR in Shannon.',
    derivation: '1st packet finishes at K(T_t+T_p), each of remaining P−1 arrives 1 T_t later.',
    worked_example: '3 links, 100 packets, T_t=2ms, T_p=1ms ⇒ (3+100−1)×2 + 3×1 = 207 ms.',
    common_mistakes: 'Plugging dB directly into log₂(1 + SNR) instead of 10^(dB/10).'
  },
  {
    subject: 'Computer Networks', topic: 'Data Link Layer, Framing, Error Control and MAC', category: 'ALOHA & Sequence Bits', entry_type: 'Formula',
    title: 'Pure/Slotted ALOHA Throughput & GBN vs SR Window Bounds',
    expression: 'Pure ALOHA Max = 1/(2e) ≈ 18.4%   ·   Slotted ALOHA = 1/e ≈ 36.8%   ·   GBN: W ≤ 2^k − 1   ·   SR: W ≤ 2^{k−1}',
    variables: [{ sym: 'k', desc: 'Sequence number bits' }, { sym: 'W', desc: 'Sender window size' }],
    explanation: 'Pure ALOHA’s 2T_t vulnerable window halves throughput compared to Slotted ALOHA; Selective Repeat cuts usable sender window to half the sequence space (2^(k−1)) to prevent wrap ambiguity.',
    when_to_use: 'Calculating ALOHA efficiency and minimum k bits for sliding window protocols.',
    conditions: 'Equal sender & receiver windows W_s = W_r for Selective Repeat.',
    derivation: 'W_s + W_r ≤ 2^k avoids old/new frame overlap after lost ACKs.',
    worked_example: 'To support sender window W = 32 cleanly: GBN needs 2^k−1 ≥ 32 (k=6 bits); SR needs 2^(k−1) ≥ 32 (k=6 bits too; for W=16: GBN k=5, SR k=5, whereas W=8: GBN k=4, SR k=4; W=15: GBN k=4 vs SR k=5!).',
    common_mistakes: 'Allowing Selective Repeat W_s = 2^k − 1 instead of 2^(k − 1).'
  },
  {
    subject: 'Computer Networks', topic: 'Application Layer Protocols', category: 'HTTP, DNS, Email & FTP', entry_type: 'Formula',
    title: 'HTTP Non-Persistent vs Persistent RTTs & Default Protocol Ports',
    expression: 'Non-Persist: (2 + 2N) RTT   ·   Persist(No-Pipe): (2 + N) RTT   ·   Persist(Pipelined): 3 RTT',
    variables: [{ sym: 'N', desc: 'Number of embedded objects referenced in base HTML' }],
    explanation: 'Base HTML takes 1 TCP handshake RTT + 1 HTTP GET RTT = 2 RTTs. Non-persistent repeats TCP+GET per object; persistent reuses TCP (1 RTT/object, or 1 RTT combined with pipelining).',
    when_to_use: 'Calculating web page load latency and identifying DNS (53), SMTP (25), POP3 (110), IMAP (143), FTP (20/21), HTTP (80/443).',
    conditions: 'Sequential fetch; negligible transmission time vs RTT; N ≥ 1 objects.',
    derivation: 'Persistent eliminates N extra 3-way handshake SYN RTTs.',
    worked_example: '1 HTML + 8 images, RTT = 20ms: Non-Persist = 18×20 = 360ms; Persist Non-Pipelined = 10×20 = 200ms; Pipelined = 3×20 = 60ms.',
    common_mistakes: 'Pipelining image GETs BEFORE receiving and parsing the base HTML (always takes ≥ 2 RTT before first image request!).'
  }
];

module.exports = { DB_CN_LESSONS, DB_CN_EXTRA_FORMULAS };
