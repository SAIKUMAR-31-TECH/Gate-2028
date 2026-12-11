// Complete GATE CS Curriculum: Computer Organization & Architecture (5 topics) + Programming & Data Structures (7 topics)

const COA_PDS_LESSONS = {
  // ================= COMPUTER ORGANIZATION AND ARCHITECTURE =================
  'Instruction Formats and Addressing Modes': {
    intro_meaning: 'Defines how CPU machine instructions encode opcodes and locate operands in registers, memory, or the instruction word itself.',
    intro_importance: 'Expanding opcodes (counting remaining 1-address/0-address instructions) and Effective Address (EA) calculations appear regularly for 2–4 marks in GATE COA.',
    intro_prereqs: 'Binary encoding ($2^k$ patterns in $k$ bits) and 2’s complement signed offsets.',
    intro_basics: 'An instruction word is divided into bits: `[Opcode | Mode | Operand(s)]`. Notice an opcode pattern reserved as a "prefix/escape code" unlocks more instructions with fewer operand fields!',
    lessons: [
      {
        title: 'Lesson 1: CPU Instruction Cycle & 0/1/2/3-Address Formats',
        simple_explanation: 'Instructions differ by how many explicit addresses they carry: 3-address RISC instructions keep everything in registers/explicit slots, while 0-address stack machines pop implicitly from a stack.',
        theory: `### Instruction Cycle Phases
1. **Fetch:** $MAR \\leftarrow PC$, Memory read $\\rightarrow MDR$, $IR \\leftarrow MDR$, $PC \\leftarrow PC + \\text{inst\\_len}$.
2. **Decode:** Control unit inspects opcode & registers.
3. **Execute:** Compute Effective Address, fetch operands, perform ALU operation, store result.

### 0, 1, 2, and 3-Address Architectures ($X = (A + B) \\times (C + D)$)
| Architecture | Operand Storage | Instructions Needed | Instruction Size vs Code Length |
|---|---|---|---|
| **3-Address** (GPR) | $M/R$ destinations | \`ADD R1, A, B\`; \`ADD R2, C, D\`; \`MUL X, R1, R2\` (**3 inst**) | Longest instruction, shortest code |
| **2-Address** (x86-like) | Overwrites one source | \`MOV R1, A\`; \`ADD R1, B\`; \`MOV R2, C\`; \`ADD R2, D\`; \`MUL R1, R2\`; \`MOV X, R1\` (**6 inst**) | Moderate instruction size |
| **1-Address** (Accumulator) | Implicit \`AC\` register | \`LOAD A\`; \`ADD B\`; \`STORE T\`; \`LOAD C\`; \`ADD D\`; \`MUL T\`; \`STORE X\` (**7 inst**) | Compact instruction |
| **0-Address** (Stack) | Implicit TOS / TOS-1 | \`PUSH A; PUSH B; ADD; PUSH C; PUSH D; ADD; MUL; POP X\` (**8 inst**) | Opcode only for ALU ops |`,
        definitions: [
          'IR (Instruction Register): Holds currently executing instruction bits.',
          'PC (Program Counter): Holds address of the NEXT instruction to fetch.',
          'MAR / MDR: Memory Address Register / Memory Data Register.'
        ],
        diagram_svg: '',
        example_problem: 'Evaluate (A + B) × (C − D) using 0-address stack instructions, showing stack contents at each step.',
        example_steps: 'PUSH A [A] → PUSH B [A,B] → ADD [A+B] → PUSH C [A+B,C] → PUSH D [A+B,C,D] → SUB [A+B, C−D] → MUL [(A+B)(C−D)] → POP X.',
        common_mistakes: 'In non-commutative operations like SUB or DIV on a stack: `PUSH C; PUSH D; SUB` computes `(second_from_top) − (top) = C − D` (NOT `D − C`!).',
        gate_relevance: 'Stack evaluation order and register-spill count in 1/2/3-address machines appear often.'
      },
      {
        title: 'Lesson 2: Expanding Opcode Technique (GATE NAT Guarantee)',
        simple_explanation: 'When an instruction format allows mixing 2-address, 1-address, and 0-address instructions in fixed N-bit words, unallocated bit patterns at a higher address level act as escape prefixes for lower levels!',
        theory: `### Exact Expanding Opcode Formula
Suppose instruction length $= N$ bits and each address takes $r$ bits ($R = 2^r$ possible addresses per field).
• **2-address level:** Max opcodes $= 2^{N - 2r}$. If we actually create $x$ 2-address instructions, remaining unused opcodes $= 2^{N - 2r} - x$.
• Each unused 2-address prefix expands with the freed $r$-bit address field $\\implies$ gives $(2^{N - 2r} - x) \\times 2^r$ **1-address instructions**!
• If we allocate $y$ 1-address instructions from those, remaining prefixes $= (2^{N-2r}-x)\\cdot 2^r - y$.
• Each expands across the second $r$-bit field $\\implies \\left[(2^{N-2r}-x)\\cdot 2^r - y\\right] \\times 2^r$ **0-address instructions**!
**Universal Sanity Check:** Every instruction consumes a disjoint slice of size $2^{k \\cdot r}$ out of total instruction space $2^N$:
$$x \\cdot 2^{2r} + y \\cdot 2^{r} + z \\cdot 1 \\le 2^N$$`,
        definitions: [
          'Instruction Word Space 2^N: Total distinct bit patterns encodable in an N-bit instruction.'
        ],
        diagram_svg: '',
        example_problem: 'A CPU has 16-bit instructions and 64 registers (6 bits per register). If there exist 14 two-address instructions and 120 one-address instructions, find the MAXIMUM number of zero-address instructions supported.',
        example_steps: 'Step 1: Total space = 2¹⁶ = 65536 patterns; 1 register address uses r = 6 bits (2⁶ = 64).\nStep 2: 14 two-address insts use 14 × 2¹² = 14 × 4096 = 57344 patterns.\nRemaining patterns = 65536 − 57344 = 8192.\nStep 3: 120 one-address insts use 120 × 2⁶ = 120 × 64 = 7680 patterns.\nStep 4: Remaining patterns for zero-address = 8192 − 7680 = 512 instructions!',
        common_mistakes: 'Counting address bit lengths wrongly (64 registers needs 6 bits, not 5!) or dividing rather than multiplying remaining prefixes by 2^r.',
        gate_relevance: 'Total bit-budget inequality $x\\cdot 2^{2r} + y\\cdot 2^r + z \\le 2^N$ solves ANY expanding opcode question in 15 seconds with zero errors!'
      },
      {
        title: 'Lesson 3: All 10 Addressing Modes & Effective Address (EA)',
        simple_explanation: 'Addressing modes tell the CPU how to turn an instruction’s address field A into the actual operand value or memory location EA.',
        theory: `### Complete Addressing Modes Comparison Table
| Mode | Effective Address $EA$ / Operand | Memory Reads (after Fetch) | Primary Use Case |
|---|---|---|---|
| **Implied** | Operand fixed by opcode (e.g., \`CMA\`) | $0$ | Stack / Accumulator ops |
| **Immediate** | Operand $= A$ inside instruction itself | $0$ | Constants (\`ADD R1, #5\`) |
| **Register** | Operand in $R_A$ | $0$ | Fast loop counters / temporaries |
| **Register Indirect** | $EA = [R_A]$ (pointer in reg) | $1$ | Pointers \`*ptr\` in C |
| **Direct (Absolute)** | $EA = A$ | $1$ | Static/global variables |
| **Memory Indirect** | $EA = M[A]$ (two-hop pointer!) | **$2$** | Double pointers \`**p\` |
| **PC-Relative** | $EA = [PC_{updated}] + A$ | Branch / $1$ | **Position-independent code & loops!** |
| **Indexed** | $EA = A + [IX]$ | $1$ | Array traversal \`arr[i]\` ($A$=base, $IX$=$i$) |
| **Base-Register** | $EA = [BR] + A$ | $1$ | **Program relocation** |
| **Autoincrement / Dec** | $EA = [R]$, then $R \\leftarrow R \\pm s$ (or before) | $1$ | Stepping pointers / stack Push & Pop |`,
        definitions: [
          'Relocatable Code: Machine code whose target addresses depend on PC-relative offsets rather than hardcoded physical addresses.'
        ],
        diagram_svg: '',
        example_problem: 'A 2-byte instruction stored at byte address 1000 uses PC-relative addressing with signed offset byte −25. If word/byte addressable memory holds bytes and PC advances during Fetch, what is the branch target address?',
        example_steps: 'Step 1: During Instruction Fetch of the 2-byte instruction at 1000..1001, PC automatically increments to NEXT instruction: PC = 1000 + 2 = 1002!\nStep 2: EA = PC + offset = 1002 + (−25) = 977.',
        common_mistakes: 'Computing PC-relative EA as 1000 + (−25) = 975 using the CURRENT instruction address instead of the UPDATED PC (1002)!',
        gate_relevance: 'PC-relative target calculation with updated PC and matching addressing modes to C constructs (arrays → Indexed, relocation → Base, PIC → PC-relative) appear every year.'
      },
      {
        title: 'Lesson 4: Endianness, Alignment & RISC vs CISC Design',
        simple_explanation: 'RISC uses fixed-length instructions and load/store register architecture to pipeline smoothly; CISC packs complex multi-cycle operations into variable-length instructions.',
        theory: `### Little-Endian vs Big-Endian Memory Layout (32-bit \`0x12345678\` at \`0x100\`)
• **Big-Endian:** MSB (\`0x12\`) at lowest address \`0x100\` (\`12 34 56 78\`) — **Network Byte Order**!
• **Little-Endian:** LSB (\`0x78\`) at lowest address \`0x100\` (\`78 56 34 12\`) — x86 / ARM default!

### RISC vs CISC & Instruction Alignment
• **RISC:** Fixed-width (32-bit), **Load/Store only** (ALU cannot touch memory directly), lots of GPRs (32+), Hardwired control, $CPI \\approx 1$.
• **CISC:** Variable-width bytes, ALU operands can be directly in memory, Microprogrammed control, compact code size.
• **Natural Memory Alignment:** A $k$-byte access starting at address divisible by $k$ reads in **1 bus cycle**; unaligned reads may require 2 memory cycles!`,
        definitions: [
          'Load/Store Architecture: Only LOAD and STORE instructions access main memory; all arithmetic acts strictly on CPU registers.'
        ],
        diagram_svg: '',
        example_problem: 'A 32-bit little-endian CPU stores int x = 0x1A2B3C4D starting at address 200. What byte is read from unsigned char *p = (unsigned char*)201?',
        example_steps: 'Little-Endian puts LSB at lowest address:\nAddr 200: 0x4D | Addr 201: 0x3C | Addr 202: 0x2B | Addr 203: 0x1A.\nReading address 201 returns 0x3C!',
        common_mistakes: 'Reversing individual nibbles inside a byte (writing C3 instead of 3C) — endianness reverses BYTES, never bits/nibbles within a byte!',
        gate_relevance: 'C pointer casting mixed with endianness is a classic COA + PDS crossover GATE question.'
      }
    ]
  },

  'ALU, Data Path and Control Unit': {
    intro_meaning: 'Covers integer/floating ALU operations (Booth’s multiplication, restoring division), single-cycle vs multi-cycle datapaths, hardwired vs horizontal/vertical microprogrammed control units, and CPU performance equations.',
    intro_importance: 'Control-signal bit width calculations (horizontal vs vertical microprogramming), CPU execution time / CPI / Amdahl’s law, and datapath cycle latency yield 2–3 reliable marks.',
    intro_prereqs: '2’s complement arithmetic and combinational/sequential hardware.',
    intro_basics: 'The **Datapath** (registers, MUXs, ALU) performs work; the **Control Unit** (either fast combinational logic **Hardwired** or ROM lookup **Microprogrammed**) tells which gates/MUXs turn on every clock tick.',
    lessons: [
      {
        title: 'Lesson 1: CPU Execution Time, CPI & Amdahl’s Law',
        simple_explanation: 'Hardware performance follows one master law: CPU Time = IC × CPI × Clock Period. Speeding up only 40% of execution can never give more than 1 / 0.6 = 1.67× total speedup!',
        theory: `### Core CPU Performance Equations
• $\\text{CPU Time} = \\text{IC} \\times \\text{CPI}_{\\text{avg}} \\times T_{\\text{clk}} = \\frac{\\text{IC} \\times \\text{CPI}_{\\text{avg}}}{f_{\\text{clk}}}$
• **Weighted Average CPI:** $\\text{CPI}_{\\text{avg}} = \\sum_{i} \\text{freq}_i \\times \\text{CPI}_i$
• **MIPS (not always proportional to speed across different ISAs!):** $\\text{MIPS} = \\frac{f_{\\text{clk}}}{\\text{CPI} \\times 10^6}$
• **Amdahl’s Law:** If fraction $f$ is sped up by factor $S$:
  $$\\text{Speedup}_{\\text{overall}} = \\frac{1}{(1 - f) + \\frac{f}{S}} \\qquad \\text{Maximum Speedup } (S \\to \\infty) = \\frac{1}{1 - f}$$`,
        definitions: [
          'IC (Instruction Count): Dynamic number of instructions executed during a program run (depends on compiler & ISA).',
          'CPI (Cycles Per Instruction): Average clock cycles consumed per executed instruction.'
        ],
        diagram_svg: '',
        example_problem: 'A program spends 60% of its runtime in floating-point (FP) ops. How fast must FP be improved to achieve an overall 2× speedup?',
        example_steps: 'Step 1: Set Speedup = 2, f = 0.60, 1 − f = 0.40.\nStep 2: 2 = 1 / (0.40 + 0.60 / S) ⇒ 0.40 + 0.60 / S = 0.50.\nStep 3: 0.60 / S = 0.10 ⇒ S = 6×!',
        common_mistakes: 'Taking weighted average of SPEEDUPS instead of weighted average of TIMES (execution time adds linearly, speedup does NOT!).',
        gate_relevance: 'Amdahl’s Law and CPI trade-off problems (comparing two compiler optimizations) appear frequently.'
      },
      {
        title: 'Lesson 2: ALU Operations — Booth’s Signed Multiplication',
        simple_explanation: 'Booth’s algorithm multiplies two signed 2’s complement integers directly by scanning adjacent bit pairs (q₀, q₋₁) and skipping strings of 1s or 0s via Shift-only steps.',
        theory: `### Booth’s Algorithm Rules ($M$ = Multiplicand, $Q$ = Multiplier, $q_{-1}$ init $0$, $A$ init $0$)
At each step (for $n$ iterations, inspecting $(Q_0, q_{-1})$):
• **\`00\` or \`11\`:** Do nothing — only **Arithmetic Right Shift** $(A, Q, q_{-1})$!
• **\`01\` (End of a string of 1s):** $A \\leftarrow A + M$, then Arithmetic Right Shift!
• **\`10\` (Start of a string of 1s):** $A \\leftarrow A - M$, then Arithmetic Right Shift!

• **Worst-Case Multiplier (Alternating \`010101...\`):** Needs $n$ Add/Sub operations!
• **Best-Case Multiplier (\`0000...\` or \`11111110\`):** Minimum Add/Sub operations (strings of identical bits require 0 ALU ops across the middle!).`,
        definitions: [
          'Arithmetic Right Shift (ASR): Shifts right while preserving MSB sign bit A_{n−1} unchanged (divides signed value by 2).'
        ],
        diagram_svg: '',
        example_problem: 'How many additions/subtractions does Booth’s algorithm perform for 8-bit multiplier Q = 00111110 (+62)?',
        example_steps: 'Append q₋₁ = 0: bits are 0 0 1 1 1 1 1 0 [0].\nScan pairs right-to-left (LSB to MSB):\n(0,0) skip | (1,0) SUB! | (1,1) skip ×4 | (0,1) ADD! | (0,0) skip.\nTotal = ONLY 2 Add/Sub operations (+64M − 2M = 62M) instead of 5 additions!',
        common_mistakes: 'Using logical right shift (filling 0 into MSB) instead of Arithmetic Right Shift (duplicating A’s sign bit!).',
        gate_relevance: 'Finding worst-case / best-case Booth multipliers and counting exact Add/Sub steps are common COA MCQs.'
      },
      {
        title: 'Lesson 3: Single-Cycle vs Multi-Cycle Datapath Control',
        simple_explanation: 'In Single-Cycle datapaths every instruction completes in 1 long clock cycle set by the SLOWEST instruction (Load Word); Multi-Cycle breaks instructions into short 1-stage micro-steps using temporary registers.',
        theory: `### Single-Cycle vs Multi-Cycle Comparison
| Aspect | Single-Cycle Datapath | Multi-Cycle Datapath |
|---|---|---|
| **Clock Period $T_{clk}$** | Determined by **slowest instruction** ($\\text{LW}$) | Determined by **slowest single unit** (e.g. Mem or ALU) |
| **CPI** | Always **1.0** | Varies by instruction ($3$–$5$) |
| **Functional Units** | Needs separate Instruction & Data Mem + multiple adders | Shares ONE Memory and ONE ALU across cycles! |
| **Extra Latches** | No inter-stage registers needed | Needs \`IR\`, \`MDR\`, \`A\`, \`B\`, \`ALUOut\` |`,
        definitions: [
          'Bus Organization (1-bus vs 3-bus): A single internal CPU bus transfers only 1 register per clock tick, requiring 3 micro-steps for ADD R1, R2, R3; a 3-bus CPU computes it in 1 clock tick.'
        ],
        diagram_svg: '',
        example_problem: 'Unit delays are Mem=200ps, ALU=100ps, RegFile=50ps. Compare Single-Cycle vs Multi-Cycle for Load (uses Mem+Reg+ALU+Mem+Reg) and R-type (Mem+Reg+ALU+Reg).',
        example_steps: 'Single-Cycle T_clk = Load path = 200+50+100+200+50 = 600 ps (CPI=1 ⇒ R-type also takes 600 ps!).\nMulti-Cycle T_clk = max single unit = 200 ps. Load takes 5 cycles = 1000 ps; R-type takes 4 cycles = 800 ps (worse until pipelined, unless fast instructions dominate vs extreme worst-case instruction!).',
        common_mistakes: 'Assuming Multi-Cycle is automatically faster than Single-Cycle on every workload — pipelining overlaps stages, whereas unpipelined multi-cycle pays max(stage) × num_stages!',
        gate_relevance: 'Counting control-step clock cycles in 1-bus vs 2-bus datapaths for `ADD [R1], R2` appears in GATE COA.'
      },
      {
        title: 'Lesson 4: Hardwired vs Microprogrammed Control (Horizontal/Vertical)',
        simple_explanation: 'Hardwired control builds fixed logic gates + FSMs (ultra-fast, rigid); Microprogrammed control stores sequences of microinstructions in Control Memory ROM (flexible, easy CISC patching).',
        theory: `### Horizontal vs Vertical Microprogramming ($N$ Control Signals)
| Feature | Horizontal Microprogramming | Vertical Microprogramming |
|---|---|---|
| **Control Signal Encoding** | **1 bit per control signal** ($N$ bits!) | **Encoded fields** ($\\lceil \\log_2 k \\rceil$ bits per mutually exclusive group) |
| **Instruction Width** | Very WIDE | Compact / Narrow |
| **Decoder Needed?** | **No external decoder** | **Yes** ($m:2^m$ decoders needed!) |
| **Speed & Parallelism** | Faster; high parallel signals per micro-step | Slower (decoder delay); low parallelism |

### Control Word Bit Calculation
Total Control Word Width $= (\\text{Control Field Bits}) + (\\text{Next-Address / Branch Condition Bits}) + (\\text{Jump Address Bits})$.
Control Memory Size $= (\\text{Number of microinstructions}) \\times (\\text{Control Word Width})$.`,
        definitions: [
          'Wilkes Design: Foundational control-store layout holding control signals + next microinstruction address.',
          'Nanoprogramming: Two-level control store (micro + nano ROM) shrinking very wide control memories.'
        ],
        diagram_svg: '',
        example_problem: 'A CPU has 120 control signals split into 4 mutually exclusive groups of sizes 16, 32, 8, and 64 (each needing a "no-op" state too). Find minimum Control Bits in Horizontal vs Vertical format.',
        example_steps: 'Horizontal: 1 bit per signal = 120 bits (NO decoders).\nVertical (including +1 "none active" state per group): ⌈log₂(17)⌉ + ⌈log₂(33)⌉ + ⌈log₂(9)⌉ + ⌈log₂(65)⌉ = 5 + 6 + 4 + 7 = 22 bits! (If "no-op" fits inside an already unused power-of-2 code when non-power-of-2, use exact N; for powers of 2 like 16, +1 forces 5 bits!)',
        common_mistakes: 'Forgetting that if a mutually exclusive group of size 16 requires a "NONE active" state, 16+1 = 17 states needs **5 bits** instead of 4!',
        gate_relevance: 'Horizontal vs Vertical control word sizing NATs are among the highest-yield Control Unit questions in GATE.'
      }
    ]
  },

  'Instruction Pipelining and Hazards': {
    intro_meaning: 'Overlaps execution of consecutive instructions (IF, ID, EX, MEM, WB) assembly-line style to push throughput toward 1 instruction per cycle, while handling Structural, Data (RAW/WAR/WAW), and Control hazards.',
    intro_importance: 'Pipelining is ONE OF THE MOST TESTED TOPICS IN ALL OF GATE COA (nearly 2–4 marks every year!): stage cycle time with buffer delay, speedup, forwarding stall cycles, and branch penalties.',
    intro_prereqs: 'Multi-cycle instruction phases and register read/write timing.',
    intro_basics: 'Think of laundry: instead of washing, drying, and folding Load 1 before starting Load 2, start Load 2 washing as soon as Load 1 moves to the dryer! Total time per single load stays the same (or slightly slower due to latches), while **Throughput** jumps up to $k\\times$!',
    lessons: [
      {
        title: 'Lesson 1: Pipeline Performance, Stage Buffers & CPI Calculation',
        simple_explanation: 'A k-stage pipeline’s clock period is limited by the SLOWEST stage plus inter-stage latch (pipeline register) overhead!',
        theory: `### Exact Pipeline Timing Formulas ($k$ stages, $n$ instructions)
Let stage delays be $d_1, d_2, \\dots, d_k$ and inter-stage buffer delay be $d_{\\text{reg}}$:
• **Pipelined Clock Period:** $T_{\\text{pipe}} = \\max(d_1, \\dots, d_k) + d_{\\text{reg}}$
• **Non-pipelined Cycle Time:** $T_{\\text{seq}} = \\sum_{i=1}^k d_i$ (NO buffer delay unless specified!)
• **Time for $n$ Instructions (No stalls):** $(k + n - 1) \\times T_{\\text{pipe}}$
• **Total Cycles with Stalls:** $(k + n - 1) + \\text{Total Stall Cycles}$ (so $\\text{Effective CPI} = 1 + \\text{Avg Stalls/Inst}$)
• **Speedup ($n$ large, ideal):** $S = \\frac{T_{\\text{seq}}}{(1 + \\text{stalls/inst}) \\cdot T_{\\text{pipe}}} \\xrightarrow{n\\to\\infty, \\text{ideal}} k$ (when stages are equal).`,
        definitions: [
          'Throughput: Completed instructions per second = 1 / (CPI_eff × T_pipe).',
          'Non-uniform Stage Bottleneck: Splitting ONLY non-bottleneck stages does NOT improve T_pipe!'
        ],
        diagram_svg: '',
        example_problem: 'A non-pipelined processor has 5 stages of 5, 7, 10, 8, 6 ns. When pipelined with 1 ns latch overhead per stage, find (a) T_pipe, (b) time for 100 instructions, and (c) asymptotic speedup.',
        example_steps: 'Step 1: Non-pipelined T_seq = 5 + 7 + 10 + 8 + 6 = 36 ns.\nStep 2: Bottleneck stage = 10 ns ⇒ T_pipe = 10 + 1 = 11 ns.\nStep 3: Time for n=100 instructions = (5 + 100 − 1) × 11 ns = 104 × 11 = 1144 ns.\nStep 4: Asymptotic Speedup (n → ∞) = 36 / 11 = 3.27×.',
        common_mistakes: 'Adding pipeline latch overhead $d_{\\text{reg}}$ to the NON-PIPELINED latency $T_{\\text{seq}}$!',
        gate_relevance: 'Finding $T_{pipe}$ with buffer delay and weighted branch/data stall CPI is a staple 2-mark GATE NAT.'
      },
      {
        title: 'Lesson 2: Three Hazard Classes — Structural, Data (RAW/WAR/WAW) & Control',
        simple_explanation: 'Hazards prevent the next instruction from executing in its designated cycle: Structural = hardware collision, Data = ordering dependency, Control = branch direction unknown.',
        theory: `### Hazard Taxonomy & Dependencies
1. **Structural Hazard:** Two pipeline stages need the **exact same hardware unit** in the same cycle (e.g., single unified memory accessed simultaneously by IF and MEM!). *Fix:* Separate I-Cache and D-Cache (Harvard style) or duplicate hardware.
2. **Data Hazards (True vs Name Dependencies):**
   • **RAW (Read After Write — True Dependency):** $I_2$ reads a register written by earlier $I_1$. **Cannot be eliminated by renaming**; requires Forwarding or Stalling!
   • **WAR (Write After Read — Anti Dependency):** $I_2$ writes before earlier $I_1$ reads (occurs only in **Out-of-Order** pipelines). Eliminated by **Register Renaming**!
   • **WAW (Write After Write — Output Dependency):** $I_2$ writes before earlier $I_1$ writes (Out-of-Order or variable-length pipelines). Eliminated by **Register Renaming**!
3. **Control (Branch) Hazard:** Next PC is unknown until branch condition & target are resolved.`,
        definitions: [
          'In-Order 5-Stage RISC Pipeline (IF-ID-EX-MEM-WB): Can ONLY suffer from RAW data hazards (never WAR or WAW, because reads always happen in ID and writes always happen in WB in program order!).'
        ],
        diagram_svg: '',
        example_problem: 'Identify all data dependencies in:\nI1: R1 ← R2 + R3\nI2: R4 ← R1 * R5\nI3: R1 ← R6 + R7\nI4: R5 ← R8 + R9',
        example_steps: '• RAW: (I1 → I2) on R1.\n• WAW: (I1 → I3) both write R1.\n• WAR: (I2 → I3) because I2 reads R1 before I3 writes R1; also (I2 → I4) because I2 reads R5 before I4 writes R5.',
        common_mistakes: 'Claiming an in-order 5-stage RISC pipeline stalls on WAR or WAW hazards — only Out-of-Order execution (or uneven-length pipes) causes WAR/WAW stalls!',
        gate_relevance: 'Counting RAW/WAR/WAW dependencies in instruction traces and checking which ones vanish under Register Renaming appear frequently.'
      },
      {
        title: 'Lesson 3: Operand Forwarding (Bypassing) & Load-Use Stall',
        simple_explanation: 'Operand forwarding routes ALU/MEM outputs directly from pipeline latches (EX/MEM or MEM/WB) straight into the next instruction’s ALU input — eliminating almost all ALU RAW stalls, EXCEPT immediately after a Load!',
        theory: `### Exact Forwarding vs Stalling Rules (Standard 5-Stage RISC)
Assume Register File supports **Split-Cycle Write/Read** (write in 1st half of WB, read in 2nd half of ID — 0 stall across a 2-instruction gap):
• **Without Forwarding:** $I_2$ (needs $R$ in ID) must wait until $I_1$ completes WB $\\implies$ **$2$ stall cycles** if immediate ($I_1 \\to I_2$), **$1$ stall** if separated by 1 instruction ($I_1, I_{\\text{other}}, I_2$). (Or 3 / 2 stalls if RegFile cannot write-before-read in same cycle!)
• **WITH Forwarding (EX→EX and MEM→EX):**
  - \`ADD R1,...\` followed immediately by \`SUB ..., R1\`: **$0$ stall cycles!** (EX/MEM → EX bypasses result in time!)
  - **Load-Use Hazard (\`LW R1, ...\` immediately followed by \`ADD ..., R1\`):** Memory value isn’t produced until end of **MEM**, too late for next instruction’s **EX**! Forces **at least $1$ stall cycle** even WITH full forwarding! (*Compiler fix:* Instruction Scheduling moves an independent instruction into the load-delay slot!)`,
        definitions: [
          'Bubble (NOP): Control signals zeroed out in one pipeline stage, propagating idle slot downstream.'
        ],
        diagram_svg: '',
        example_problem: 'Count total clock cycles to execute 3 instructions WITH forwarding and split-cycle RegFile:\nI1: LW R1, 0(R2)\nI2: ADD R3, R1, R4\nI3: SUB R5, R3, R6',
        example_steps: 'Cycle 1: I1=IF\nCycle 2: I1=ID, I2=IF\nCycle 3: I1=EX, I2=ID (wants R1, I1 hasn’t done MEM yet!)\nCycle 4: I1=MEM, I2=STALL (bubble in EX)\nCycle 5: I1=WB, I2=EX (MEM/WB forwards R1!), I3=ID\nCycle 6: I2=MEM, I3=EX (EX/MEM forwards R3!)\nCycle 7: I2=WB, I3=MEM\nCycle 8: I3=WB.\nCheck: (k + n − 1) + 1 stall = (5 + 3 − 1) + 1 = 8 cycles!',
        common_mistakes: 'Adding a stall between ADD (R3) and SUB (R3) when forwarding is enabled — ALU-to-ALU has ZERO stalls with EX/MEM→EX forwarding!',
        gate_relevance: 'Exact cycle-count traces for short 4–6 instruction snippets (with/without forwarding) are guaranteed GATE COA staples.'
      },
      {
        title: 'Lesson 4: Control Hazards, Branch Penalties & Delayed Branching',
        simple_explanation: 'When a conditional branch resolves in stage b (e.g., ID stage 2 or EX stage 3), instructions already fetched behind it must be flushed unless predicted correctly or filled via a delay slot.',
        theory: `### Control Hazard Stall Formula
• If branch outcome & target are resolved at the **end of stage $b$** (1-indexed: IF=1, ID=2, EX=3, MEM=4):
  - **Without prediction (always stall):** Every branch pays **$(b - 1)$ stall cycles**!
  - **Predict-Not-Taken / Static Prediction:** Correctly predicted branches pay **$0$ stalls**; mispredicted taken branches flush **$(b - 1)$ cycles**!
  - **Penalty Contribution to CPI:** $\\Delta \\text{CPI} = (\\text{Branch Frequency}) \\times (\\text{Misprediction Rate}) \\times (b - 1)$.
• **Unconditional Jump (Branch Delay Slot):** Putting 1 independent instruction right after the branch converts the wasted stall slot into useful work!`,
        definitions: [
          '2-Bit Saturating Branch Predictor: Only flips prediction after TWO consecutive mispredictions (keeps loop branches right on loop exit!).'
        ],
        diagram_svg: '',
        example_problem: 'In a 6-stage pipeline, 25% of instructions are conditional branches, of which 60% are taken. Hardware uses static "predict not-taken" and resolves branches at end of Stage 4. Find effective CPI (assuming no other stalls).',
        example_steps: 'Step 1: Misprediction occurs only when a branch IS taken ⇒ Misprediction rate = 60% = 0.60.\nStep 2: Misprediction penalty = b − 1 = 4 − 1 = 3 stall cycles.\nStep 3: Extra CPI = 0.25 × 0.60 × 3 = 0.45.\nEffective CPI = 1 + 0.45 = 1.45.',
        common_mistakes: 'Using stage number $b$ instead of $(b - 1)$ as the stall penalty! Think: if resolved in Stage 1 (IF), penalty is 0; Stage 2 (ID) → 1 cycle flushed.',
        gate_relevance: 'CPI computation from branch frequency, misprediction %, and resolution stage is a classic 2-mark NAT.'
      }
    ]
  },

  'Cache and Memory Hierarchy': {
    intro_meaning: 'Explains why fast tiny SRAM caches sit between CPU and large DRAM main memory (Temporal & Spatial Locality), Direct vs Associative vs Set-Associative mapping, Tag array sizing, Write policies, and AMAT.',
    intro_importance: 'CACHE MEMORY IS ONE OF THE TOP 3 HIGHEST-YIELD TOPICS IN GATE CS (2–5 marks practically EVERY SINGLE YEAR!): Tag/Index/Offset bit splits, Cache Tag overhead, Write-back dirty bits, Hit/Miss simulation traces, and AMAT.',
    intro_prereqs: 'Binary logarithms ($2^{10}=1\\text{K}, 2^{20}=1\\text{M}, 2^{30}=1\\text{G}$) and Byte vs Word addressing.',
    intro_basics: 'A cache divides both Main Memory and Cache into fixed-size **Blocks (Lines)**. Every physical memory address splits right-to-left into `[ Tag | Cache Index (Set) | Block Offset ]`.',
    lessons: [
      {
        title: 'Lesson 1: Locality, Hierarchy & Cache Bit-Split Geometry',
        simple_explanation: 'All three cache mappings follow ONE master bit-split equation: Physical Address Bits = Tag + Set Index + Block Offset!',
        theory: `### Universal Cache Geometry Formulas
Suppose Physical Address $= A$ bits (RAM size $2^A$ bytes), Cache data capacity $= C$ bytes, Block/Line size $= B$ bytes, and Set Associativity $= k$ ($k$-way):
1. **Block Offset Bits:** $b = \\log_2 B$ (ALWAYS the lowest bits!).
2. **Number of Cache Lines (Blocks):** $L = C / B$.
3. **Number of Sets ($S$):** $S = L / k = \\frac{C}{k \\cdot B}$:
   • **Direct Mapped ($k = 1$):** $S = L$ sets $\\implies$ Index $= \\log_2(C/B)$ bits.
   • **$k$-Way Set Associative:** Index $= \\log_2(L / k)$ bits.
   • **Fully Associative ($k = L, S = 1$):** Index $= \\mathbf{0}$ bits!
4. **Tag Bits per Block:** $\\text{Tag} = A - \\text{Index} - b$.
   *(Notice: Increasing associativity $k$ halves Sets $S$, **shrinks Index by 1 bit**, and **grows Tag by 1 bit**!)*`,
        definitions: [
          'Temporal Locality: Recently accessed item is likely needed again soon (loops).',
          'Spatial Locality: Nearby memory addresses are likely needed soon (sequential array scans).'
        ],
        diagram_svg: '<svg viewBox="0 0 380 68" width="100%" style="max-width:400px"><rect x="10" y="16" width="150" height="34" fill="none" stroke="currentColor" stroke-width="2"/><rect x="160" y="16" width="120" height="34" fill="none" stroke="currentColor" stroke-width="2"/><rect x="280" y="16" width="90" height="34" fill="none" stroke="currentColor" stroke-width="2"/><text x="85" y="37" text-anchor="middle" fill="currentColor" font-size="13">Tag (A−s−b)</text><text x="220" y="37" text-anchor="middle" fill="currentColor" font-size="13">Set Index (s)</text><text x="325" y="37" text-anchor="middle" fill="currentColor" font-size="13">Offset (b)</text></svg>',
        example_problem: 'A 32-bit physical address byte-addressable system has a 64 KB, 4-way set associative cache with 64-byte blocks. Find Offset, Index, Tag bits, and total Tag Directory size (with 1 Valid + 1 Dirty bit per line).',
        example_steps: 'Step 1: Block Offset b = log₂(64) = 6 bits.\nStep 2: Total lines L = 64 KB / 64 B = 1024 = 2¹⁰ lines.\nStep 3: Number of sets S = 1024 / 4 = 256 = 2⁸ ⇒ Set Index s = 8 bits.\nStep 4: Tag bits = 32 − 8 − 6 = 18 bits.\nStep 5: Metadata per line = 18 (Tag) + 1 (Valid) + 1 (Dirty) = 20 bits.\nTotal Tag Memory = 1024 lines × 20 bits = 20,480 bits = 2560 Bytes = 2.5 KB!',
        common_mistakes: 'Multiplying Tag bits by Sets $S$ instead of Total Lines $L = S \\times k$ when computing total Tag RAM size! Every way in every set needs its own Tag!',
        gate_relevance: 'Tag bit count and Total Tag Array bits/bytes is practically an annual GATE NAT question.'
      },
      {
        title: 'Lesson 2: Cache Indexing, VIPT (L1 Virtual Cache Trick) & AMAT',
        simple_explanation: 'Wait-time depends on hit rate and whether we probe L1, L2, and Main Memory sequentially or in parallel (hierarchical vs lookaside).',
        theory: `### AMAT (Average Memory Access Time) & Multi-Level Caches
• **1-Level Simultaneous / Look-Aside:** $\\text{AMAT} = H_1 T_1 + (1 - H_1)(T_{\\text{mem}})$
• **1-Level Hierarchical (Wait for miss before starting RAM):** $\\text{AMAT} = T_1 + (1 - H_1) \\cdot T_{\\text{miss\\_penalty}}$
• **2-Level Hierarchical (Local Miss Rates $m_1, m_2$):**
  $$\\text{AMAT} = T_{L1} + m_1 \\cdot \\left(T_{L2} + m_2 \\cdot T_{\\text{mem}}\\right)$$
  *(Watch wording: **Local miss rate** $m_2 =$ misses out of L2 accesses; **Global miss rate** $= m_1 \\times m_2 =$ misses out of total CPU accesses!)*

### Virtually Indexed Physically Tagged (VIPT) Condition (GATE Favorite!)
To index Cache in parallel with TLB translation WITHOUT Aliasing/Synonyms:
$$\\text{Index} + \\text{Block Offset} \\le \\text{Page Offset} \\iff \\frac{\\text{Cache Size}}{\\text{Associativity}} \\le \\text{Page Size}$$`,
        definitions: [
          'Three Cs of Misses: Compulsory (Cold first access), Capacity (cache too small), Conflict (set collisions — ZERO in Fully Associative!).',
          'Inclusive vs Exclusive Cache: Inclusive duplicates L1 inside L2; Exclusive never duplicates (Effective capacity = L1 + L2).'
        ],
        diagram_svg: '',
        example_problem: 'A system has 4 KB pages and wants a 16 KB L1 VIPT cache so Index+Offset stays inside the 12-bit Page Offset. What MINIMUM associativity k is required?',
        example_steps: 'Step 1: Need Cache Size / k ≤ Page Size ⇒ 16 KB / k ≤ 4 KB.\nStep 2: k ≥ 4 ⇒ Minimum 4-way set associative! (With k=4 and B=64B: Offset=6, Index=log₂(16K/(4×64))=6 ⇒ 6+6=12 ≤ 12 bits!)',
        common_mistakes: 'Mixing up Local vs Global L2 miss rates in AMAT, or forgetting CPU already spent T_L1 probing L1 before calling L2 in hierarchical access!',
        gate_relevance: 'VIPT condition (Cache/k ≤ PageSize) and Local-vs-Global L2 miss AMAT appear in 2-mark GATE questions.'
      },
      {
        title: 'Lesson 3: Write Policies (Write-Through vs Write-Back & Allocate)',
        simple_explanation: 'Write-Through updates RAM immediately on every store (slow memory traffic unless buffered); Write-Back only updates the cache and marks a Dirty bit until eviction.',
        theory: `### Write Policy Combinations
| Write Hit Policy | Write Miss Policy | Dirty Bit Needed? | Bus Write Traffic |
|---|---|---|---|
| **Write-Through** (updates cache + RAM) | Typically **No-Write-Allocate** (write straight to RAM) | **No** | High (every store writes RAM) |
| **Write-Back** (updates cache only) | **Write-Allocate** (fetch block into cache first, modify it) | **Yes** | Low (writes back an entire block ONLY when dirty victim is evicted) |

### Write-Back Miss Time Equation
On a cache miss in Write-Back when probability that the evicted victim block is dirty is $d$:
$$\\text{Effective Miss Penalty} = T_{\\text{fetch\\_block}} + d \\cdot T_{\\text{write\\_dirty\\_block}}$$`,
        definitions: [
          'Read-Through vs Read-Allocate: Reads always load the missed block into cache (subject to spatial locality).',
          'Write Coalescing / Write Buffer: Small FIFO hiding Write-Through stall latency.'
        ],
        diagram_svg: '',
        example_problem: 'A Write-Back cache has hit rate 90%, access time 2 ns, miss fetch penalty 50 ns, and 30% of replaced blocks are dirty (requiring another 50 ns write-back). Find AMAT.',
        example_steps: 'Step 1: Miss rate = 1 − 0.90 = 0.10.\nStep 2: Effective miss penalty = 50 + 0.30 × 50 = 65 ns.\nStep 3: AMAT = 2 + 0.10 × 65 = 8.5 ns.',
        common_mistakes: 'Counting dirty write-back on cache HITS instead of only on cache MISSES where the evicted victim block is dirty!',
        gate_relevance: 'Dirty-block miss penalty and Write-Through vs Write-Back tag/memory bandwidth comparisons are classic GATE questions.'
      },
      {
        title: 'Lesson 4: Cache Hit/Miss Trace Simulation (Direct, LRU, FIFO)',
        simple_explanation: 'GATE frequently gives a concrete byte/block address sequence and asks for exact Hits, Misses, and final Cache contents under Direct Mapped or Set-Associative LRU/FIFO.',
        theory: `### Foolproof Step-by-Step Trace Checklist
1. First convert **Byte/Word Addresses $\\to$ Block Numbers** via $\\lfloor \\text{Addr} / B \\rfloor$ (**do NOT compute index mod sets before dividing by block size $B$!**).
2. Find **Set Index $= (\\text{Block Number}) \\bmod S$**.
3. Track each set’s ways + **recency order** (for **LRU**: move HIT blocks to Most-Recently-Used too! For **FIFO**: Hits do NOT update insertion order!).
4. Check final cache tags or Hit/Miss sequence carefully (note **Main Memory Access Size** vs word/byte offsets!).`,
        definitions: [
          'Set Conflict Miss: Miss occurring only because limited associativity S < Total Lines caused eviction even though other sets have empty space.'
        ],
        diagram_svg: '',
        example_problem: 'A 2-way set-associative cache has 4 blocks total (so S = 2 sets: Set 0 & Set 1), using LRU. Block sequence accessed is: 0, 4, 0, 8, 4. Classify Hit/Miss for each!',
        example_steps: 'Set index = Block mod 2 (evens → Set 0, odds → Set 1):\n• Access 0 (Set 0): MISS → Set 0: [0]\n• Access 4 (Set 0): MISS → Set 0: [0, 4] (4 is MRU, 0 is LRU)\n• Access 0 (Set 0): HIT! (LRU refreshes 0 as MRU → Set 0: [4, 0])\n• Access 8 (Set 0): MISS → evicts LRU (4!) → Set 0: [0, 8]\n• Access 4 (Set 0): MISS → evicts LRU (0!) → Set 0: [8, 4].\nResult: 1 Hit (20%), 4 Misses. (Under FIFO, Access 0 would NOT refresh 0, so Access 8 would evict 0 instead of 4!)',
        common_mistakes: 'Forgetting to promote a HIT block to MRU when simulating LRU (making LRU act identically to FIFO!).',
        gate_relevance: 'Exact LRU vs FIFO vs Optimal hit-count trace questions appear every 1–2 years in GATE COA.'
      }
    ]
  },

  'I/O Interface, Interrupts and DMA': {
    intro_meaning: 'Covers Programmed I/O, Interrupt-driven I/O, Vectored/Daisy-chain priority, DMA Cycle Stealing vs Burst mode, and Magnetic Disk / SSD timing calculations.',
    intro_importance: 'DMA CPU-stall percentage calculations and Disk track/sector/rotational-latency NAT questions yield clean, easy 1–2 marks in GATE COA.',
    intro_prereqs: 'Basic CPU bus cycles and RPM unit conversions.',
    intro_basics: 'Instead of making the fast CPU wait inside a polling loop for a slow disk or keyboard, hardware uses **Interrupts** (CPU stops when notified) or **DMA** (controller moves whole RAM blocks independently and pauses CPU only for memory bus access!).',
    lessons: [
      {
        title: 'Lesson 1: Memory-Mapped I/O vs Isolated I/O & Modes',
        simple_explanation: 'Memory-mapped I/O shares RAM’s address space so standard LOAD/STORE instructions work directly on device registers; Isolated I/O keeps a separate port space with special IN/OUT instructions.',
        theory: `### I/O Addressing Comparison
| Feature | Memory-Mapped I/O | Isolated (Port-Mapped) I/O |
|---|---|---|
| **Address Space** | Shared with RAM (reduces usable RAM slots) | Separate I/O address space |
| **Instructions** | Uses standard \`LOAD\`, \`STORE\`, arithmetic directly | Needs dedicated \`IN\`, \`OUT\` instructions |
| **Control Lines** | Single \`MEM_RD / MEM_WR\` control lines | Extra \`IO/M̄\` pin distinguishes RAM vs I/O |

### Three Data Transfer Mechanisms
1. **Programmed I/O (Polling):** CPU constantly loops checking \`Status == Ready\` (100% CPU wasted!).
2. **Interrupt-Driven I/O:** Device raises INTR only when ready; CPU saves context, runs ISR (good for low-rate byte devices like keyboards, awful for high-speed GB/s disks!).
3. **DMA (Direct Memory Access):** Transfers entire blocks straight between I/O and RAM without touching CPU registers — interrupts CPU ONLY at **start + completion**!`,
        definitions: [
          'Vectored Interrupt: Device itself sends interrupt vector address / type ID so CPU jumps straight to ISR without polling all devices.',
          'Daisy Chaining: Serial interrupt acknowledge grant line passes from highest-priority device closest to CPU onward.'
        ],
        diagram_svg: '',
        example_problem: 'Which I/O mode triggers an interrupt per byte vs per multi-KB disk block?',
        example_steps: 'Interrupt-driven I/O interrupts once per byte/word transfer; DMA interrupts only ONCE when the entire block transfer finishes!',
        common_mistakes: 'Thinking Memory-Mapped I/O needs special I/O instructions — its whole advantage is reusing normal LOAD/STORE instructions!',
        gate_relevance: 'Concept checks on I/O mode trade-offs and daisy-chain priority.'
      },
      {
        title: 'Lesson 2: DMA Modes & Cycle-Stealing CPU Stall Formula',
        simple_explanation: 'DMA uses either Burst mode (hogs bus for whole block), Cycle Stealing (borrows memory bus 1 word at a time while pausing CPU briefly), or Transparent mode (uses bus only when CPU isn’t using it).',
        theory: `### DMA CPU Stall Overhead Calculation (Classic GATE NAT!)
Suppose an I/O device generates bytes at rate $R_{\\text{io}}$ (Bytes/sec) into a DMA buffer of size $B$ (or transfers $w$ bytes per memory cycle $T_{\\text{bus}}$):
1. **Buffer Fill Time (Interval between transfers):** $T_{\\text{fill}} = \\frac{\\text{Transfer Unit}}{R_{\\text{io}}}$.
2. **Bus Hold Time during Transfer:** $T_{\\text{dma}}$ (number of bus cycles $\\times$ cycle time).
3. **% CPU Stalled (Cycle Stealing / Burst):**
   $$\\text{\\% CPU Stalled} = \\frac{T_{\\text{dma}}}{T_{\\text{fill}}} \\times 100\\%$$
   **Check DMA Initialization vs Transfer:** CPU spends $T_{\\text{setup}} + T_{\\text{ISR}}$ ONLY once per entire block, whereas Cycle Stealing pauses CPU during memory-bus writes.`,
        definitions: [
          'Cycle Stealing: DMA borrows 1 bus cycle per word/buffer so CPU slows slightly instead of freezing for milliseconds.'
        ],
        diagram_svg: '',
        example_problem: 'A DMA controller transfers 32-bit words from a 4 MB/s disk to RAM using cycle stealing. One RAM write cycle takes 50 ns. Find the % of time CPU is blocked from accessing memory.',
        example_steps: 'Step 1: Bytes per second = 4 × 10⁶ B/s; Word size = 4 Bytes ⇒ transfers needed = 4×10⁶ / 4 = 10⁶ writes/sec.\nStep 2: Time spent holding bus per second = 10⁶ × 50 ns = 0.05 seconds.\nStep 3: CPU stall percentage = (0.05 / 1.0) × 100% = 5%!',
        common_mistakes: 'Forgetting to divide the I/O byte rate by Bus/Word Width (4 Bytes or 8 Bytes per cycle) when calculating number of DMA memory writes/sec!',
        gate_relevance: 'DMA % stall NAT questions (especially mixing MB/s rates with 16/32-bit bus widths) appear repeatedly in GATE.'
      },
      {
        title: 'Lesson 3: Interrupt Handling, Priority & Masking',
        simple_explanation: 'Interrupts transfer control safely to OS handlers (ISRs) using hardware vector tables and priority masks.',
        theory: `### Interrupt Execution Sequence & Types
1. Finish current instruction $\\to$ Check INTR (if \`IF = 1\` unmasked) $\\to$ Push \`PC\` and \`PSW\` (Flags) onto kernel stack $\\to$ Disable nested interrupts (unless higher priority enabled) $\\to$ Load ISR address from Interrupt Vector Table $\\to$ Execute ISR $\\to$ \`IRET\` pops flags & \`PC\`.
• **Maskable vs Non-Maskable (NMI):** Maskable interrupts can be masked by \`IF\` flag; NMI (power fail, parity error) NEVER masks.
• **Hardware vs Software Interrupt (\`INT / SYSCALL\`):** Hardware comes from external pins async; Traps/Exceptions (div-by-0, page fault, syscall) are synchronous to instructions.`,
        definitions: [
          'Interrupt Latency: Delay from interrupt signal assertion to first instruction of ISR executing.'
        ],
        diagram_svg: '',
        example_problem: 'During execution of instruction I_k, an external interrupt arrives; simultaneously instruction I_k triggers a Page Fault trap. What happens to PC saved on stack?',
        example_steps: '• For an **external asynchronous interrupt**, CPU finishes I_k first and saves **PC = address of I_{k+1}**.\n• For a **synchronous fault/trap** (like Page Fault or Divide-by-0), CPU must retry I_k after OS fixes it ⇒ saves **PC = address of I_k**!',
        common_mistakes: 'Saving PC of I_{k+1} on a Page Fault — the faulting instruction itself must be restarted cleanly!',
        gate_relevance: 'Distinguishing interrupts vs traps and vectored vs polled overhead.'
      },
      {
        title: 'Lesson 4: Magnetic Disk Performance & Address Calculations',
        simple_explanation: 'Disk access time breaks into Seek Time (moving head arm to cylinder), Rotational Latency (waiting half a platter spin on average), and Transfer Time (bytes leaving spinning track).',
        theory: `### Exact Magnetic Disk Formulas
• **Average Rotational Latency:** $\\frac{1}{2} \\times \\text{Time for 1 Full Rotation} = \\frac{1}{2} \\times \\frac{60\\text{ s}}{\\text{RPM}}$ (in ms: $\\frac{30,000}{\\text{RPM}}$ ms).
• **Track Transfer Rate:** $(\\text{Track Capacity}) \\times \\left(\\frac{\\text{RPM}}{60}\\right)$.
• **Total Disk Read Time (Single Sector / Contiguous Block):**
  $$T_{\\text{disk}} = T_{\\text{seek}} + T_{\\text{rot\\_avg}} + T_{\\text{transfer}} + T_{\\text{controller}}$$
• **CHS Disk Capacity:** $\\text{Surfaces} \\times \\text{Tracks/Surface} \\times \\text{Sectors/Track} \\times \\text{Bytes/Sector}$ (Number of cylinders = Tracks per surface).`,
        definitions: [
          'Cylinder: Set of same-radius tracks across ALL surfaces read/written simultaneously without moving head arm.'
        ],
        diagram_svg: '',
        example_problem: 'A disk spins at 6000 RPM, has 5 ms avg seek time, and tracks hold 100 sectors × 512 B. Find (a) avg rotational latency, (b) transfer rate, and (c) time to read 1 sector.',
        example_steps: 'Step 1: 1 rotation = 60,000 ms / 6000 = 10 ms ⇒ Avg rotational latency = 10/2 = 5 ms.\nStep 2: Track capacity = 51,200 B. Revolutions/sec = 6000/60 = 100 RPS ⇒ Rate = 5.12 × 10⁶ B/s.\nStep 3: 1 sector transfer time = 10 ms / 100 sectors = 0.1 ms.\nTotal read time = 5 + 5 + 0.1 = 10.1 ms.',
        common_mistakes: 'Using full rotation time instead of HALF rotation time for Average Rotational Latency, or dividing by 1024 vs 1000 carelessly (check MB vs MiB specs!).',
        gate_relevance: 'Magnetic disk timing and cylinder-head-sector (CHS) bit field calculations appear often across COA and OS.'
      }
    ]
  },

  // ================= PROGRAMMING AND DATA STRUCTURES (7 TOPICS) =================
  'C Basics, Operators and Control Flow': {
    intro_meaning: 'Covers C integer types & implicit type promotion (signed/unsigned trap!), full operator precedence & associativity, short-circuit evaluation, side-effects, loops/switch-case fallthrough, and storage classes (auto, static, extern, register).',
    intro_importance: 'C Output Tracing contributes 4–7 marks EVERY YEAR across PDS — especially `static` variables, unsigned promotion wraps, `printf`/`scanf` return values, and short-circuiting `&&`/`||`!',
    intro_prereqs: 'None — starts from basic variables and control statements.',
    intro_basics: 'In GATE C questions, ALWAYS trace step-by-step on paper: never evaluate `a && b` right-side if `a==0`, never forget `switch` falls through without `break`, and remember `static` locals initialize **ONLY ONCE** and keep their values between calls!',
    lessons: [
      {
        title: 'Lesson 1: Data Types, Integer Overflow & Signed/Unsigned Promotion',
        simple_explanation: 'When a signed int meets an unsigned int in a comparison or expression, C converts the signed operand to UNSIGNED (modulo 2^32) — turning -1 into 4294967295!',
        theory: `### C Type Promotion Rules (Huge GATE Trap!)
1. **Integer Promotion:** \`char\` and \`short\` automatically promote to \`int\` before arithmetic (\`sizeof('a') == sizeof(int) == 4\` in C!).
2. **Signed vs Unsigned Comparison:** In \`-1 < 1U\`, signed \`-1\` promotes to \`unsigned int\` ($\`2^{32}-1\`$), so **\`-1 < 1U\` evaluates to \`0\` (FALSE)!**
3. **\`sizeof\` Compile-Time Trap:** Expressions inside \`sizeof(x++)\` are **NOT evaluated** at runtime (\`x\` stays unchanged!).
4. **Printf / Scanf Return Values:** \`printf("hi")\` returns **number of characters printed** (\`2\`); \`scanf\` returns **number of inputs successfully matched**.`,
        definitions: [
          'L-value vs R-value: L-value refers to an identifiable memory location (x, *p, arr[i]); expressions like (x+1) or constants are R-values and cannot appear on LHS of = or ++.'
        ],
        diagram_svg: '',
        example_problem: 'Predict output:\n```c\nint x = -5; unsigned int y = 2;\nprintf("%d", (x < y) + sizeof(x++));\nprintf(" %d", x);\n```',
        example_steps: 'Step 1: (x < y) promotes signed x = -5 to huge unsigned (2³² − 5) ⇒ (x < y) is 0 (FALSE).\nStep 2: sizeof(x++) is 4 (assuming 32-bit int), AND x++ is NOT executed!\nStep 3: Output = "4 -5".',
        common_mistakes: 'Evaluating side effects inside `sizeof()`, or assuming `-5 < 2U` evaluates mathematically as True.',
        gate_relevance: 'Unsigned wraparounds and `sizeof` side-effect non-evaluation appear regularly in C 1-mark MCQs.'
      },
      {
        title: 'Lesson 2: Operator Precedence, Associativity & Short-Circuiting',
        simple_explanation: 'Relational (<, ==) binds tighter than bitwise (&, |) EXCEPT assignment (=) and logical (&&, ||), while ternary ?: and assignments associate Right-to-Left.',
        theory: `### Must-Know C Precedence Table (Highest → Lowest)
1. **Postfix:** \`()\`, \`[]\`, \`->\`, \`.\`, \`++\`, \`--\` (**Left-to-Right**)
2. **Unary:** \`++x\`, \`--x\`, \`!\`, \`~\`, \`*\`, \`&\`, \`sizeof\`, \`(type)\` (**Right-to-Left!** Note: \`*p++\` parses as \`*(p++)\`, NOT \`(*p)++\`!)
3. **Multiplicative / Additive:** \`* / %\` $\\to$ \`+ -\` (**L-to-R**)
4. **Bitwise Shift:** \`<<\` \`>>\` (**L-to-R**)
5. **Relational & Equality:** \`< <= > >=\` $\\to$ \`== !=\` (**L-to-R**; beware \`a < b < c\` parses as \`(a < b) < c\` which evaluates to \`0/1 < c\`!)
6. **Bitwise AND / XOR / OR:** \`&\` $\\to$ \`^\` $\\to$ \`|\` (Note: \`a & 1 == 0\` parses as \`a & (1 == 0)\` because \`==\` beats \`&\`!)
7. **Logical AND / OR:** \`&&\` $\\to$ \`||\` (**Guaranteed Left-to-Right + Short-Circuit!**)
8. **Ternary & Assignment:** \`?:\`, \`=\`, \`+=\`, ... (**Right-to-Left!**)
9. **Comma Operator:** \`,\` (**Lowest**, evaluates L-to-R, returns **rightmost** value: \`x = (1, 2, 3)\` sets \`x = 3\`!)`,
        definitions: [
          'Short-Circuit Evaluation: In (A && B), if A is 0, B is NEVER evaluated; in (A || B), if A is non-zero, B is NEVER evaluated.'
        ],
        diagram_svg: '',
        example_problem: 'Trace x, y, z after:\n```c\nint x = 1, y = 0, z = 5;\nz = (x++ || ++y) && (y = 3);\n```',
        example_steps: 'Step 1: Inside (x++ || ++y): LHS uses post-increment x = 1 (TRUE!). Short-circuit SKIPS ++y! x becomes 2, y stays 0.\nStep 2: Now RHS of && runs: (y = 3) sets y = 3 and evaluates to 3 (TRUE).\nStep 3: 1 && 3 = 1 ⇒ z = 1.\nFinal: x=2, y=3, z=1.',
        common_mistakes: 'Evaluating `a < b < c` as chained math (in C, `5 > 3 > 1` becomes `(5 > 3) > 1` → `1 > 1` → `0` FALSE!) or forgetting `==` beats `&`!',
        gate_relevance: 'Short-circuit skipping `++y`, `*p++` vs `(*p)++`, and chained comparisons are daily GATE bread and butter.'
      },
      {
        title: 'Lesson 3: Loops, Break/Continue, Switch-Case & Bit Tricks',
        simple_explanation: 'Remember switch jumps straight to matching case (skipping declarations before it) and FALLS THROUGH downward until a break or closing brace; continue skips to loop condition/increment.',
        theory: `### Control Flow & Switch Rules
• **\`switch\` Fallthrough:** Matches integer/char expression, jumps directly to matching \`case\` (or \`default\` regardless of where \`default\` sits!), and executes EVERY subsequent case downward until \`break\`! Statements before the first \`case\` are **dead code**!
• **\`continue\` Trap in \`for\` vs \`while\`:**
  - In \`for(init; cond; incr)\`, \`continue\` **STILL executes \`incr\`** before re-testing \`cond\`!
  - In \`while(cond)\`, \`continue\` jumps straight back to \`cond\` — **skipping any increment below it** (classic infinite-loop trap!).
• **Useful Bitwise Idioms:**
  - \`x & (x - 1)\`: Clears lowest set 1-bit (Brian Kernighan popcount loop; zero iff $x$ is power of 2 or 0!).
  - \`x & (-x)\`: Isolates lowest set 1-bit.`,
        definitions: [
          'Dangling Else: An unmatched else ALWAYS binds to the nearest preceding unmatched if.'
        ],
        diagram_svg: '',
        example_problem: 'What is printed?\n```c\nint i = 0;\nfor(; i < 3; i++) {\n  switch(i) {\n    case 0: printf("A");\n    case 1: printf("B"); break;\n    default: printf("C");\n  }\n}\n```',
        example_steps: '• i=0: matches case 0 (prints "A"), NO break ⇒ falls into case 1 (prints "B"), hits break!\n• i=1: matches case 1 (prints "B"), hits break.\n• i=2: matches default (prints "C").\nOutput: "ABBC".',
        common_mistakes: 'Stopping after matching `case 0:` when there is no `break;`!',
        gate_relevance: 'Switch fallthrough inside loops and `x & (x-1)` loop output tracing appear frequently in GATE.'
      },
      {
        title: 'Lesson 4: Storage Classes (`auto`, `static`, `extern`, `register`)',
        simple_explanation: 'Storage classes control Lifetime (stack vs permanent data segment), Default initial value (garbage vs 0), and Linkage/Scope (block vs file vs multi-file).',
        theory: `### Storage Classes Master Matrix (C Standard)
| Storage Class | Memory Location | Default Init | Scope | Lifetime |
|---|---|---|---|---|
| **\`auto\`** (default local) | Stack | **Garbage** | Block | Block execution only |
| **\`register\`** | CPU Reg (hint) | **Garbage** | Block | Block (**Cannot take \`&x\`!**) |
| **\`static\` (local)** | Data / BSS | **\`0\`** | Block | **Entire program run!** |
| **\`static\` (global)** | Data / BSS | **\`0\`** | **Current file only** | Entire program run |
| **\`extern\`** | Data / BSS | **\`0\`** | Global (across files) | Entire program run |

### Key GATE Traps with \`static\`
1. A \`static\` local variable initializes **ONLY ONCE** at program startup (never resets when function is called again or inside recursion!).
2. A \`static\` initializer MUST be a compile-time constant expression in C (NOT another variable!).`,
        definitions: [
          'Name Shadowing: An inner block declaring `int x` hides outer `x` inside that inner block without modifying outer `x`.'
        ],
        diagram_svg: '',
        example_problem: 'Trace what prints:\n```c\nint f() {\n  static int k = 5;\n  return k--;\n}\nint main() {\n  for(f(); f(); f()) printf("%d ", f());\n}\n```',
        example_steps: '• Init `f()`: returns 5, k becomes 4.\n• Cond `f()`: returns 4 (non-zero TRUE), k becomes 3.\n• Body `printf`: calls `f()` → returns 3 (prints "3 "), k becomes 2.\n• Post `f()`: returns 2, k becomes 1.\n• Cond `f()`: returns 1 (TRUE), k becomes 0.\n• Body `printf`: calls `f()` → returns 0 (prints "0 "), k becomes -1.\n• Post `f()`: returns -1, k becomes -2.\n• Cond `f()`: returns -2 — in C, any non-zero value (even negative `-2 != 0`) is TRUE, so the loop continues indefinitely printing "-2 -4 -6 ...".',
        common_mistakes: 'Thinking `k == 0` stops later calls or forgetting negative integers are TRUTHY in C (`while(f())` only terminates when return value is **exactly 0**!).',
        gate_relevance: '`for(f(); f(); f())` with `static int` is literally a classic verbatim GATE CS question style!'
      }
    ]
  },

  'Functions and Recursion': {
    intro_meaning: 'Covers call-by-value vs call-by-reference (pointers), static vs dynamic scoping, activation records (call stack frames), and tracing single/multi-branch/static-variable recursive functions.',
    intro_importance: 'Recursion output tracing (counting total calls, stack depth, return values, and \`static\` interaction) contributes 2–4 guaranteed marks in every GATE CS paper!',
    intro_prereqs: 'Functions, parameters, and stack memory model.',
    intro_basics: 'Every recursive call pushes its own brand-new stack frame (its own parameters and `auto` locals) onto the Call Stack, EXCEPT `static` variables which live globally in Data memory and share across ALL frames!',
    lessons: [
      {
        title: 'Lesson 1: Parameter Passing & Static vs Dynamic Scoping',
        simple_explanation: 'C passes EVERYTHING by value (to mutate caller variables you pass a pointer by value). Static scoping resolves free variables by reading enclosing source blocks; Dynamic scoping walks backwards up the live Call Stack.',
        theory: `### Parameter Passing Comparison (Comp/Prog Crossover)
• **Call by Value (C default):** Callee receives copy of actual argument; caller unchanged.
• **Call by Reference (Punched pointers in C / C++ \`&\`):** Callee modifies caller’s L-value directly! *Trap:* \`swap(&a, &a)\` with XOR trick zeroes out both!
• **Call by Name (Macro-like text substitution):** Evaluates argument expression at every use (Jensen’s device).

### Static (Lexical) vs Dynamic Scoping
• **Static Scoping (C, Java, Python default):** Any non-local variable inside function $g()$ looks in the lexically enclosing block/global scope where $g()$ was **defined**.
• **Dynamic Scoping (Bash / older Lisp):** Non-local variable looks inside the **most recent active caller** on the runtime call stack!`,
        definitions: [
          'Activation Record (Stack Frame): Holds parameters, return address, saved registers, and local variables for one function invocation.'
        ],
        diagram_svg: '',
        example_problem: 'Global `int x = 10;`. `void g(){ printf("%d ", x); }`, `void f(){ int x = 20; g(); }`, `int main(){ f(); }`.\nCompare Static vs Dynamic Scoping.',
        example_steps: '• Static Scoping: `g()` sees global `x = 10` (defined at top level) ⇒ prints `10`.\n• Dynamic Scoping: `g()` was called by `f()`, which has active local `x = 20` ⇒ prints `20`!',
        common_mistakes: 'Confusing `void swap(int *p, int *q)` pointer-swap vs value-swap (`int *t = p; p = q; q = t;` swaps only local copies of pointers, NOT `*p` and `*q`!).',
        gate_relevance: 'Dynamic-vs-static scoping and buggy pointer-swap tracing appear very often in GATE.'
      },
      {
        title: 'Lesson 2: Tracing Recursion via Call Trees & Call Stack',
        simple_explanation: 'Never guess recursive output in your head — always draw the Call Tree cleanly left-to-right, tracking prints before vs after recursive calls!',
        theory: `### Before vs After Print Patterns
• Print **BEFORE** recursive call $\\implies$ printed top-down (Pre-order / forward).
• Print **AFTER** recursive call $\\implies$ printed bottom-up on unwind (Post-order / reverse!).
• Recursive call **BEFORE AND AFTER** print (like \`f(n-1); print(n); f(n-1);\`) $\\implies$ Symmetric In-order sequence of length $2^n - 1$!
• **Tail Recursion:** Recursive call is the absolute last operation ($O(1)$ stack space after compiler TCO). Non-tail recursion uses $O(\\text{depth})$ stack frames.`,
        definitions: [
          'Base Case: Condition returning immediately without making another recursive call.',
          'Call Tree Nodes = Total function calls; Call Tree Height = Maximum Call Stack depth.'
        ],
        diagram_svg: '',
        example_problem: 'What is printed by `f(3)`?\n```c\nvoid f(int n) {\n  if(n <= 0) return;\n  f(n - 1);\n  printf("%d ", n);\n  f(n - 2);\n}\n```',
        example_steps: 'Trace systematically:\nf(3): calls f(2) → prints 3 → calls f(1).\nf(2): calls f(1) → prints 2 → calls f(0)[ret].\nf(1): calls f(0)[ret] → prints 1 → calls f(-1)[ret]. ⇒ f(1) prints "1".\nSo f(2) prints: "1 2".\nf(3) prints: "1 2" + "3 " + f(1)["1"] = "1 2 3 1"!',
        common_mistakes: 'Losing track of statements AFTER a recursive call when unwinding deep stack frames — write pending post-call work explicitly beside each tree node!',
        gate_relevance: 'Binary/Fibonacci-style recursive trace prints and counting how many times base case runs are perennial GATE questions.'
      },
      {
        title: 'Lesson 3: Recursion Combined with `static` & Global Variables',
        simple_explanation: 'When a recursive function accesses a `static` or global variable, its value persists across ALL nodes in the recursion tree and updates in exact DFS execution order!',
        theory: `### Golden Rule for \`static\` inside Recursion (Exam Savior!)
Suppose \`f(n)\` has \`static int x = 0;\`:
• If \`x++\` happens **BEFORE** the recursive return \`return f(n-1) + x;\`:
  **TRICK!** In C, \`return f(n-1) + x;\` may evaluate operands left/right; when \`f(n)\` unwinds AFTER all calls reach base case, **\`x\` has ALREADY reached its FINAL value at the base case!** So every unwinding frame adds the **FINAL value of \`x\`**!
  *(Be careful: distinguish \`int temp = x; return temp + f(n-1);\` vs \`return f(n-1) + x;\`!)*`,
        definitions: [
          'Post-Recursion Shared Read: A static variable read after returning from deeper calls reflects ALL mutations performed throughout the entire recursion.'
        ],
        diagram_svg: '',
        example_problem: 'Find `fun(4)`:\n```c\nint fun(int n) {\n  static int s = 0;\n  if(n <= 0) return 1;\n  if(n > 2) { s = n; return fun(n - 2) + 2; }\n  return fun(n - 1) + s;\n}\n```',
        example_steps: 'Step 1: Call fun(4): n=4 > 2 ⇒ sets s = 4, calls fun(2) + 2.\nStep 2: Call fun(2): n=2 ≤ 2 ⇒ calls fun(1) + s.\nStep 3: Call fun(1): n=1 ≤ 2 ⇒ calls fun(0) + s.\nStep 4: fun(0) returns 1 (s stays 4 throughout!).\nStep 5: Unwind:\n  fun(1) = fun(0) + s = 1 + 4 = 5.\n  fun(2) = fun(1) + s = 5 + 4 = 9.\n  fun(4) = fun(2) + 2 = 9 + 2 = 11!',
        common_mistakes: 'Treating `static int s` as if each recursive frame has its own copy of `s`!',
        gate_relevance: 'Static-variable recursion puzzles are famous GATE C 2-mark questions (tested almost identically in 2014, 2015, 2019, 2021!).'
      },
      {
        title: 'Lesson 4: Standard Recursive Counts & Recurrence Translation',
        simple_explanation: 'Converting recursive C code directly into a recurrence relation $T(n)$ lets you count exact work, calls, or outputs cleanly for large $n$.',
        theory: `### Common C Recursion Patterns in GATE
• **Tower of Hanoi ($n$ disks):** $T(n) = 2T(n-1) + 1 \\implies$ exact **$2^n - 1$** moves; stack depth $= n$.
• **McCarthy 91 Function:** For any $n \\le 100$, returns **$91$**; for $n > 100$, returns $n - 10$.
• **GCD (Euclid’s):** Worst case occurs on consecutive **Fibonacci numbers** $(F_{k+1}, F_k)$, taking $\\Theta(\\log \\min(a,b))$ recursive calls.
• **Counting Binary Calls:** $C(n) = C(n-1) + C(n-2) + 1 \\implies$ grows as Fibonacci $\\Theta(\\phi^n)$ ($\\phi \\approx 1.618$).`,
        definitions: [
          'Call Frame Overhead: Each non-tail call consumes stack memory O(depth); deep recursion without base termination causes Stack Overflow.'
        ],
        diagram_svg: '',
        example_problem: 'How many total function calls (including main’s initial call) occur for `fib(5)` where `fib(0)=0, fib(1)=1, fib(n)=fib(n-1)+fib(n-2)`?',
        example_steps: 'Write recurrence C(n) = calls for fib(n):\nC(0) = 1, C(1) = 1.\nC(2) = C(1) + C(0) + 1 = 3.\nC(3) = C(2) + C(1) + 1 = 5.\nC(4) = C(3) + C(2) + 1 = 9.\nC(5) = C(4) + C(3) + 1 = 15 calls! (Notice C(n) = 2·F_{n+1} − 1!)',
        common_mistakes: 'Forgetting the "+ 1" for the root call itself when writing C(n) = C(n−1) + C(n−2) + 1.',
        gate_relevance: 'Counting recursive calls for large inputs like `f(20)` via recurrence rather than brute-force trees.'
      }
    ]
  },

  'Pointers, Arrays, Strings and Structures': {
    intro_meaning: 'Covers pointer arithmetic, array-to-pointer decay, 2D arrays & Row/Column-major memory address formulas, string literals vs char arrays, dynamic memory (`malloc/calloc/free`), memory leaks, and structs/unions.',
    intro_importance: 'Pointer & 2D array address arithmetic (like `*(*(a + i) + j)` and Row-Major vs Column-Major offset formulas) yields 3–5 marks in GATE PDS almost every single year!',
    intro_prereqs: 'Memory byte addresses and C loops.',
    intro_basics: 'Think of a pointer `int *p` as storing an **address**, and `p + 1` adds **`sizeof(int)` bytes** (NOT 1 byte!). And `a[i]` is purely syntactic sugar for `*(a + i)` (so `i[a]` is also valid C!).',
    lessons: [
      {
        title: 'Lesson 1: Pointer Arithmetic, Dereferencing & Array Decay',
        simple_explanation: 'Adding integer k to pointer T *p shifts the address by k × sizeof(T) bytes. Subtracting two pointers of the same array yields the integer element gap (NOT bytes!).',
        theory: `### Pointer Golden Rules in C
• **Addition:** \`(T*)p + k\` $\\implies$ address $\\text{addr}(p) + k \\times \\text{sizeof}(T)$.
• **Subtraction:** \`p2 - p1\` (for \`T *p1, *p2\`) $\\implies \\frac{\\text{addr}(p_2) - \\text{addr}(p_1)}{\\text{sizeof}(T)}$ (**element count**, never bytes!). Note: \`p1 + p2\` is **illegal** in C!
• **Array vs Pointer Sizes:** Given \`int a[10]; int *p = a;\`:
  - \`sizeof(a)\` $= 10 \\times 4 = \\mathbf{40}$ (whole array!).
  - \`sizeof(p)\` $= \\mathbf{4}$ or $\\mathbf{8}$ (size of a pointer variable!).
  - \`a + 1\` advances by 1 \`int\` ($+4$ B); whereas **\`&a + 1\` jumps past the ENTIRE array** ($+40$ B)!
• **Priority Alert:** \`*p++\` $\\equiv *(p++)$ (returns \`*p\`, advances \`p\`); \`(*p)++\` increments the **value** \`*p\`; \`*++p\` advances \`p\` first then dereferences.`,
        definitions: [
          'Array Decay: Outside sizeof() and &a, array name `a` converts implicitly into `&a[0]` (pointer to element 0).',
          'Double Pointer (T **pp): Holds address of a T* pointer; dereferencing *pp gives a T*, **pp gives T.'
        ],
        diagram_svg: '',
        example_problem: 'Given `int a[] = {10, 20, 30, 40, 50};`, what does `*(&a + 1) − 1` print? Wait — `(int*)(&a + 1) - 1` vs `*( (int*)(&a + 1) - 1 )`?',
        example_steps: 'Step 1: `a` has type `int[5]`, so `&a` has type `int (*)[5]` (pointer to entire 5-int array).\nStep 2: `&a + 1` points right AFTER element `50`!\nStep 3: Casting to `(int*)(&a + 1) - 1` backs up by 1 `int` ⇒ points directly at `50`!\nDereferencing `*` prints `50`!',
        common_mistakes: 'Thinking `&a + 1` moves only 4 bytes forward instead of jumping `sizeof(a) = 20` bytes past the entire array!',
        gate_relevance: '`&a + 1`, `(*p)++` vs `*p++`, and subtracting pointers `(ptr2 - ptr1)` appear nearly every GATE year.'
      },
      {
        title: 'Lesson 2: 2D Arrays, Row/Column-Major Mapping & Strings',
        simple_explanation: 'Memory is flat 1D RAM, so 2D array A[M][N] lays rows sequentially (Row-Major in C) or columns sequentially (Column-Major in Fortran).',
        theory: `### Exact 2D Array Address Formulas ($A[L_r..U_r][L_c..U_c]$, element size $w$, base $B$)
Let $M = U_r - L_r + 1$ (rows), $N = U_c - L_c + 1$ (cols):
• **Row-Major (C/C++/Java):** $\\text{Addr}(A[i][j]) = B + w \\cdot \\left[ (i - L_r)\\cdot N + (j - L_c) \\right]$
• **Column-Major:** $\\text{Addr}(A[i][j]) = B + w \\cdot \\left[ (j - L_c)\\cdot M + (i - L_r) \\right]$
• **Pointer Equivalence in C:** Given \`int a[3][4]\`:
  \`a[i][j]\` $\\equiv$ \`*(a[i] + j)\` $\\equiv$ \`*(*(a + i) + j)\`!
  Note: \`a + i\` jumps by an ENTIRE row ($4 \\times \\text{sizeof(int)}$)!

### C String Literals vs Char Arrays (Top Trap!)
• \`char s[] = "GATE";\` $\\implies$ Mutable array on Stack, \`sizeof(s) = 5\` (includes \`\\0\`!), \`strlen(s) = 4\`.
• \`char *p = "GATE";\` $\\implies$ Read-only code segment string literal (\`p[0] = 'M'\` is **Undefined Behavior / Segfault**!). \`sizeof(p) = pointer size\`.`,
        definitions: [
          'Null Terminator (\\0): Byte 0x00 marking end of C strings; forgetting +1 byte in malloc(strlen(s)+1) causes buffer overflow!'
        ],
        diagram_svg: '',
        example_problem: 'A 2D array A[1..10][1..15] of 4-byte integers starts at address 2000 in Column-Major order. Find Addr(A[4][6]).',
        example_steps: 'Step 1: Rows M = 10 − 1 + 1 = 10; Cols N = 15.\nStep 2: Column-Major offset = (j − L_c)·M + (i − L_r) = (6 − 1)·10 + (4 − 1) = 50 + 3 = 53 elements.\nStep 3: Address = 2000 + 53 × 4 = 2000 + 212 = 2212.',
        common_mistakes: 'Using column count N inside Column-Major formula instead of row count M (remember: Column-Major skips M elements per full column)!',
        gate_relevance: 'Row/Col-major offset NATs and 2D pointer dereferencing `**(*(a+1)+2)` appear almost every year.'
      },
      {
        title: 'Lesson 3: Dynamic Allocation (`malloc`, `calloc`, `realloc`, `free`)',
        simple_explanation: 'Heap memory lives beyond function returns until freed explicitly, preventing stack-use-after-return bugs — unless leaked or freed twice.',
        theory: `### Heap Allocation Pitfalls
• **\`malloc(bytes)\`:** Allocates uninitialized garbage bytes (returns \`void*\` or \`NULL\`).
• **\`calloc(n, size)\`:** Allocates \`n * size\` bytes and **zero-initializes ALL bits to 0**!
• **\`free(p)\`:** Returns memory to heap allocator; **does NOT set \`p = NULL\` automatically**! Using \`p\` after \`free(p)\` is a **Dangling Pointer** bug!
• **Returning Local Stack Address Trap:** Returning \`&x\` for an \`auto\` local variable creates a dangling pointer — stack frame is popped on return!
• **Memory Leak:** Overwriting the only pointer \`p = malloc(...)\` without freeing old memory makes the old block unreachable forever.`,
        definitions: [
          'Memory Leak: Allocated heap block whose pointer reference is lost before free().',
          'Dangling Pointer: Pointer still holding address of freed heap memory or popped stack frame.'
        ],
        diagram_svg: '',
        example_problem: 'Spot both bugs in:\n```c\nint *makeArr(int n) {\n  int *p = (int*)malloc(n);\n  free(p);\n  return p;\n}\n```',
        example_steps: 'Bug 1: `malloc(n)` allocates only `n` BYTES instead of `n * sizeof(int)`!\nBug 2: `free(p)` releases the heap memory right before returning `p` ⇒ caller receives a Dangling Pointer!',
        common_mistakes: 'Passing element count `n` instead of `n * sizeof(T)` to `malloc()`, or forgetting `p = NULL` after `free(p)`.',
        gate_relevance: 'Pointer leak / dangling / returning stack address identification is tested regularly in PDS MCQs.'
      },
      {
        title: 'Lesson 4: Structs, Padding/Alignment, Unions & Self-Referential Types',
        simple_explanation: 'A `struct` allocates separate memory for every field (possibly with alignment padding); a `union` overlays ALL fields at offset 0 so its size equals its largest member.',
        theory: `### Struct vs Union Memory Rules
• **Struct Size & Alignment:** Each member of size $k$ starts at an offset divisible by $k$ (assuming natural alignment); total \`sizeof(struct)\` pads up to a multiple of the **largest member’s alignment**!
• **Union Size:** \`max(sizeof(members))\`, padded to largest alignment. Writing one union field overwrites the shared bytes of all other fields (used to inspect raw float/endian bytes!).
• **Operator Precedence:** \`p->x\` $\\equiv$ \`(*p).x\`. Beware: \`++p->x\` increments **\`p->x\`** (because \`->\` beats prefix \`++\`), whereas \`p++->x\` increments \`p\` after reading \`x\`!
• **Self-Referential Struct:** Cannot hold \`struct Node next;\` (infinite size!), MUST hold a pointer \`struct Node *next;\`.`,
        definitions: [
          'Struct Alignment Padding: Compiler-inserted unused bytes ensuring aligned CPU memory fetches.'
        ],
        diagram_svg: '',
        example_problem: 'With natural alignment (char=1B, int=4B, double=8B), compare `struct A { char c; int x; char d; }` vs `struct B { int x; char c; char d; }`.',
        example_steps: '• struct A: `c` at 0 (1B), pad 3B [1..3], `x` at 4..7 (4B), `d` at 8 (1B), pad 3B [9..11] to multiple of max align 4 ⇒ **12 bytes**!\n• struct B: `x` at 0..3 (4B), `c` at 4, `d` at 5, pad 2B [6..7] to multiple of 4 ⇒ **8 bytes**! Member ordering changes struct size!',
        common_mistakes: 'Adding field sizes naively (`1 + 4 + 1 = 6`) while ignoring alignment padding between members and trailing struct padding.',
        gate_relevance: 'Pointer-to-struct arrays (`*p++->c`) and union byte-overlay questions appear frequently.'
      }
    ]
  },

  'Linked Lists, Stacks and Queues': {
    intro_meaning: 'Covers singly, doubly, and circular linked lists, LIFO stacks (postfix conversion/evaluation, stack permutations/Catalan numbers), and FIFO/circular/priority queues.',
    intro_importance: 'Time complexities of singly-vs-doubly linked operations (especially head-only vs tail-pointer!), stack-sortable permutation checks, and Infix→Postfix conversion yield 2–4 marks regularly.',
    intro_prereqs: 'Pointers and arrays.',
    intro_basics: 'Arrays give $O(1)$ random access but $O(n)$ middle insert/delete; Linked Lists trade random access ($O(n)$ search) for $O(1)$ pointer-relinking insertions!',
    lessons: [
      {
        title: 'Lesson 1: Linked Lists — Complexity & Pointer Manipulation',
        simple_explanation: 'Be careful which pointers you have! Deleting a node in a Singly Linked List in O(1) requires either its predecessor pointer OR the clever "copy-next-data-and-delete-next" trick.',
        theory: `### Operation Time Complexities ($n$ nodes)
| Operation | Singly LL (head only) | Singly LL (head + tail) | Doubly LL (head + tail) |
|---|---|---|---|
| Insert / Delete at Front | $\\Theta(1)$ | $\\Theta(1)$ | $\\Theta(1)$ |
| Insert at End | $\\Theta(n)$ | $\\Theta(1)$ | $\\Theta(1)$ |
| Delete **Last** Node | $\\Theta(n)$ | **$\\Theta(n)$!** *(need prev of tail!)* | **$\\Theta(1)$** *(has \`tail->prev\`!)* |
| Delete given arbitrary node \`ptr\` | $\\Theta(n)$ *(or $O(1)$ copy-trick except tail)* | $\\Theta(n)$ | $\\Theta(1)$ |
| Binary Search | $\\Theta(n)$ *(no $O(1)$ mid jump!)* | $\\Theta(n)$ | $\\Theta(n)$ |

### Classic Pointer Idioms for GATE
• **Cycle Detection (Floyd’s Tortoise & Hare):** Fast moves 2 steps, Slow moves 1 step $\\implies O(n)$ time, $O(1)$ space!
• **Find Middle in 1 Pass:** When Fast hits \`NULL\`, Slow sits at middle!
• **Reversing Singly LL (3 pointers):** \`prev = NULL; while(cur){ next=cur->next; cur->next=prev; prev=cur; cur=next; }\``,
        definitions: [
          'XOR Linked List: Stores `prev ^ next` in one pointer field per node, saving memory vs standard Doubly LL.'
        ],
        diagram_svg: '',
        example_problem: 'A Singly Linked List maintains BOTH `front` and `rear` pointers to implement a Queue vs Stack. Which queue orientation gives O(1) for BOTH Enqueue and Dequeue?',
        example_steps: '• Delete at `front` is O(1); Insert at `rear` is O(1).\n• Deleting at `rear` would be O(n) (cannot step backward in Singly LL).\nAnswer: Dequeue at `front`, Enqueue at `rear` ⇒ Both O(1). Note: A Circular LL with a single `last` pointer also achieves O(1) insert at front (via `last->next`), insert at rear, and delete at front.',
        common_mistakes: 'Thinking a Singly Linked List with a `tail` pointer can DELETE the last node in $O(1)$ — updating `tail` requires finding `tail->prev` which STILL costs $\\Theta(n)$!',
        gate_relevance: 'The exact `delete last node with head+tail singly LL` question has been tested repeatedly in GATE!'
      },
      {
        title: 'Lesson 2: Stacks — Infix, Postfix, Prefix & Parenthesis Matching',
        simple_explanation: 'Postfix (Reverse Polish) eliminates parentheses completely using one left-to-right stack scan; watch RIGHT-associativity of exponentiation (^)!',
        theory: `### Infix → Postfix Operator Stack Rules
Scan left to right:
1. **Operand:** Output directly.
2. **\`(\`:** Push onto stack.
3. **\`)\`:** Pop and output until matching \`(\` (discard \`(\`).
4. **Operator \`op\`:** While stack top has **higher precedence**, OR (**equal precedence AND \`op\` is Left-Associative** like \`+, -, *, /\`), pop & output; then push \`op\`!
   • **TRAP for \`^\` (Exponentiation):** \`^\` is **Right-Associative**! So \`a ^ b ^ c\` pushes BOTH \`^\`s ⇒ Postfix = \`a b c ^ ^\`!
• **Precedence:** \`^\` (R→L) > \`* / %\` (L→R) > \`+ -\` (L→R).

### Evaluating Postfix Left-to-Right
Pop \`op2 = pop()\`, then \`op1 = pop()\`, push \`op1 op op2\`! (Remember: top of stack is ALWAYS the RIGHT operand \`op2\`!)`,
        definitions: [
          'Minimum Queues for 1 Stack: 2 queues (either push O(n) or pop O(n)).',
          'Minimum Stacks for 1 Queue: 2 stacks (amortized O(1) per enqueue & dequeue!).'
        ],
        diagram_svg: '',
        example_problem: 'Convert infix `A + B * C ^ D ^ E - F` to Postfix.',
        example_steps: 'Step 1: Precedence order: `^` (Right-Assoc!) > `*` > `+`, `-`.\nStep 2: Group explicitly: `((A + (B * (C ^ (D ^ E)))) - F)`.\nStep 3: Postfix: `A B C D E ^ ^ * + F -`.',
        common_mistakes: 'Treating `^` as Left-Associative (`A B C D ^ E ^`) or subtracting `op2 − op1` backwards when evaluating postfix!',
        gate_relevance: 'Exponent associativity in Infix→Postfix and tracking max stack depth during postfix evaluation appear routinely.'
      },
      {
        title: 'Lesson 3: Stack Permutations & Catalan Numbers',
        simple_explanation: 'Given input stream 1, 2, ..., n pushed into a single stack in order, how many distinct pop output permutations exist? Exactly the nth Catalan number Cₙ!',
        theory: `### Stack Permutation Rules (Classic GATE Question!)
• **Exact Valid Output Count:** $C_n = \\frac{1}{n+1}\\binom{2n}{n}$ ($C_1=1, C_2=2, C_3=5, C_4=14, C_5=42$).
• **231-Avoidance Criterion (FASTEST Test!):** An output permutation is **IMPOSSIBLE** via one stack **iff** there exist three elements appearing in relative order **Large → Smallest → Medium** (a \`... 3 ... 1 ... 2 ...\` pattern, i.e. $k < i < j$ where $j$ pops first, then $k$, then $i$)!
  *Why?* Once $j$ has been pushed and popped, both $k$ and $i$ ($k < i < j$) are ALREADY sitting inside the stack with $i$ **above** $k$ — so $i$ MUST pop BEFORE $k$! It is physically impossible to pop $k$ before $i$!`,
        definitions: [
          'Deque: Double-ended queue allowing O(1) push/pop at both front and back.'
        ],
        diagram_svg: '',
        example_problem: 'For input 1, 2, 3, 4, 5 pushed onto a stack, can output `3, 4, 1, 2, 5` be generated?',
        example_steps: 'Check 3-1-2 triple: look at `(3, 1, 2)` inside `3, 4, 1, 2, 5`!\nWhen `3` popped, `1` and `2` were both already below `3` in the stack with `2` ABOVE `1`!\nThus `2` must pop before `1` — popping `1` before `2` is IMPOSSIBLE!',
        common_mistakes: 'Simulating every permutation blindly instead of spotting any `Big ... Small ... Middle` subsequence in 3 seconds!',
        gate_relevance: 'Checking valid stack permutations and Catalan counts appear constantly across GATE CS.'
      },
      {
        title: 'Lesson 4: Circular Queues, Priority Queues & Two Stacks in Array',
        simple_explanation: 'Circular queues wrap indices cleanly with `(idx + 1) % N` to eliminate false full conditions; two stacks share one array O(1) by growing from opposite ends toward each other.',
        theory: `### Circular Queue Formulas (Array size $N$, indices $0..N-1$)
• **Empty Condition:** \`front == -1\` (or \`front == rear\` if sacrificing 1 slot).
• **Full Condition (1-slot sacrificed convention):** \`(rear + 1) % N == front\` (holds $N - 1$ elements cleanly without ambiguity!).
• **Number of Elements (Sacrificed slot):** \`(rear - front + N) % N\`.
• **Priority Queue Complexity:** Unsorted array gives $O(1)$ insert / $O(n)$ extractMax; Binary Heap gives $O(\\log n)$ insert / $O(\\log n)$ extractMax / $O(1)$ peekMax!`,
        definitions: [
          'Two Stacks in One Array A[0..N−1]: Stack 1 starts at top1 = −1 (+1), Stack 2 starts at top2 = N (−1); Full ONLY when top1 + 1 == top2 (100% space utilization!).'
        ],
        diagram_svg: '',
        example_problem: 'A circular array queue of capacity N = 8 (storing max 7 elements) currently has `front = 5` and `rear = 2`. How many elements are in the queue? Wait — if front points AT first item and rear points at NEXT free slot (0..7):',
        example_steps: 'Check `(rear - front + N) % N` = `(2 - 5 + 8) % 8 = 5` elements (indices 5, 6, 7, 0, 1; slot 2 is next free slot; slot 3, 4 empty!). If `rear` points at last element inclusive, add `+ 1`.',
        common_mistakes: 'Mixing up the two circular queue conventions (`rear` = last filled index vs `rear` = next empty slot)! Check base case (1 element vs empty)!',
        gate_relevance: 'Exact `empty` and `full` condition predicates for circular queues and amortized 2-stack queue complexity are recurring GATE questions.'
      }
    ]
  },

  'Trees, BST and AVL Trees': {
    intro_meaning: 'Covers general/binary trees, strict/complete/full binary trees, traversals (Pre/In/Post/Level), expression trees, Binary Search Trees (BST), and height-balanced AVL rotations.',
    intro_importance: 'Reconstructing trees from Inorder + Pre/Postorder, internal-vs-leaf node equations, BST min/max/delete, and AVL minimum nodes (`F(h) = F(h-1) + F(h-2) + 1`) yield 3–5 marks practically EVERY GATE year!',
    intro_prereqs: 'Recursion and linked pointers.',
    intro_basics: 'Wait carefully for **Height definitions**! Unless stated otherwise, single-node tree height $= 0$ ($h_{\\text{empty}} = -1$). Every node in an $n$-ary tree has **one incoming edge** except the root, giving $|E| = n - 1$ immediately!',
    lessons: [
      {
        title: 'Lesson 1: Binary Tree Invariants & Strict / Full / Complete Trees',
        simple_explanation: 'Degree counting on trees produces rock-solid exact identities relating internal degree-2 nodes, degree-1 nodes, and leaf nodes regardless of tree shape!',
        theory: `### Fundamental Tree Formulas
1. **Strict (Full) $k$-ary Tree** (every internal node has **exact** $k$ children):
   $$L = (k - 1)I + 1 \\qquad \\text{and} \\qquad N = kI + 1 = \\frac{kL - 1}{k - 1}$$
   For Binary ($k = 2$): **$L = I + 1$**, Total nodes $= 2I + 1$ (always odd!).
2. **Arbitrary Binary Tree ($n_0, n_1, n_2$ nodes of degree $0, 1, 2$):**
   $$n_0 = n_2 + 1 \\quad \\text{(independent of } n_1 \\text{)}$$
3. **Number of Distinct Trees with $n$ Nodes:**
   • Unlabeled Binary Trees $= C_n = \\frac{1}{n+1}\\binom{2n}{n}$; Labeled Binary Trees $= n! \\cdot C_n$.
4. **Height vs Nodes (Single node $h = 0$):**
   • **Min nodes** in binary tree of height $h$: $h + 1$ (skewed chain).
   • **Max nodes** in binary tree of height $h$: $2^{h+1} - 1$ (perfect tree).
   • **Complete Binary Tree ($n$ nodes):** Height $= \\lfloor \\log_2 n \\rfloor$.`,
        definitions: [
          'Complete Binary Tree: Every level completely filled except possibly the bottom level, which fills strictly left-to-right.',
          'Threaded Binary Tree: Replaces NULL pointers with pointers to inorder predecessor/successor for stackless O(n) traversal.'
        ],
        diagram_svg: '',
        example_problem: 'A ternary tree (every internal node has 0 or 3 children) has 25 leaf nodes. How many internal nodes and total nodes does it have?',
        example_steps: 'Step 1: Here k = 3, L = 25.\nStep 2: Apply L = (k − 1)I + 1 ⇒ 25 = 2I + 1 ⇒ 2I = 24 ⇒ I = 12 internal nodes!\nStep 3: Total nodes = I + L = 12 + 25 = 37 (Check: kI + 1 = 3(12) + 1 = 37 ✓).',
        common_mistakes: 'Thinking degree-1 nodes $n_1$ affect $n_0 = n_2 + 1$ — they cancel completely! Only degree-2 nodes add leaves.',
        gate_relevance: '`L = (k−1)I + 1` and `n₀ = n₂ + 1` appear as direct 1-mark and 2-mark GATE NATs.'
      },
      {
        title: 'Lesson 2: Tree Traversals & Unique Tree Reconstruction',
        simple_explanation: 'Inorder visits Left-Root-Right; Preorder visits Root-Left-Right; Postorder visits Left-Right-Root. Inorder + either Preorder or Postorder uniquely determines ANY binary tree!',
        theory: `### Reconstruction Uniqueness Rules (Exam Classic!)
• **Unique Binary Tree?**
  - **Preorder + Inorder:** **YES (Unique)**
  - **Postorder + Inorder:** **YES (Unique)**
  - **Level-order + Inorder:** **YES (Unique)**
  - **Preorder + Postorder:** **NO** in general (ambiguous whenever a node has only 1 child!), **EXCEPT** if the tree is guaranteed **Strict/Full Binary** (every internal node has 2 children $\\implies$ YES Unique!)!
  - **Preorder ONLY (for a BST!):** **YES (Unique!)** because Inorder of a BST is just the **sorted sequence**!`,
        definitions: [
          'Preorder Traversal of Expression Tree = Prefix; Inorder = Infix; Postorder = Postfix.'
        ],
        diagram_svg: '',
        example_problem: 'Given Postorder `D E B F C A` and Inorder `D B E A F C`, find the Preorder traversal.',
        example_steps: 'Step 1: Last of Postorder is Root = `A`.\nStep 2: Split Inorder around `A`: Left = `D B E`, Right = `F C`.\nStep 3: Left Postorder (`D E B`) has root `B` (Left=`D`, Right=`E`).\nStep 4: Right Postorder (`F C`) has root `C` (Left=`F`, Right=empty).\nStep 5: Preorder = Root-Left-Right = `A B D E C F`.',
        common_mistakes: 'Saying Preorder + Postorder NEVER reconstructs a binary tree — it DOES uniquely determine any **Full/Strict** binary tree (and BST from Preorder alone)!',
        gate_relevance: 'Finding Postorder from Pre+In, and testing "which pairs uniquely determine a tree" appear practically every year.'
      },
      {
        title: 'Lesson 3: Binary Search Trees (BST) & Deletion Cases',
        simple_explanation: 'Every node in a BST is strictly greater than ALL nodes in its left subtree and less than ALL nodes in its right subtree — NOT just its immediate children!',
        theory: `### Essential BST Facts
• **Inorder Traversal of BST:** Always yields keys in **sorted ascending order**!
• **Valid Search Sequence Check (GATE Classic!):** A sequence of examined keys searching for $X$ can NEVER contain a key smaller than $X$ followed later by something even smaller if we already branched right! Every element examined after branching left must stay **$< \\text{ancestor}$**, and after branching right must stay **$> \\text{ancestor}$**!
• **BST Deletion (3 Cases for node $z$):**
  1. Leaf $\\to$ delete directly.
  2. One child $\\to$ bypass $z$ with its child.
  3. **Two children** $\\to$ replace $z$ with its **Inorder Successor** (min of right subtree) OR **Inorder Predecessor** (max of left subtree) — then delete that successor/predecessor (which has at most 1 child!).
• **Search/Insert Time:** $O(h)$ — $\\Theta(\\log n)$ balanced, $\\Theta(n)$ worst-case (sorted input creates skewed chain!).`,
        definitions: [
          'BST Property Violation Trap: Checking only left.val < root.val < right.val fails when a deep grandchild violates an ancestor bound!'
        ],
        diagram_svg: '',
        example_problem: 'In a BST, searching for key 363 visits: 2, 252, 401, 398, 330, 344, 397, 363. Wait — can `925, 220, 911, 244, 898, 258, 362, 363` be a valid search sequence? What about `925, 202, 911, 240, 912, 245, 363`?',
        example_steps: 'Check sequence 2 (`925, 202, 911, 240, 912, 245, 363`) searching for 363:\n• At 925: 363 < 925 ⇒ go Left (bound: all future < 925).\n• At 202: go Right (bound: 202 < future < 925).\n• At 911: go Left (new upper bound: future < 911!).\n• At 240: go Right (bound: 240 < future < 911).\n• Next value is **912 > 911**!! Violates upper bound 911! INVALID!',
        common_mistakes: 'Thinking a single inorder replacement rule works only with successor — BOTH Inorder Predecessor and Inorder Successor are valid (and distinct if subtree differs!).',
        gate_relevance: 'CLRS valid-BST-search-sequence checks and worst-case BST heights appear often.'
      },
      {
        title: 'Lesson 4: AVL Trees — Balance Factor, Rotations & Min Nodes',
        simple_explanation: 'An AVL tree self-balances so every node maintains height difference BF = |h(Left) − h(Right)| ≤ 1, guaranteeing worst-case O(log n) height even on sorted insertions!',
        theory: `### AVL Height & Minimum Node Formula ($h_{\\text{single\\_node}} = 0$)
• **Balance Factor:** $BF(v) = h(\\text{Left}) - h(\\text{Right}) \\in \\{-1, 0, +1\\}$.
• **Minimum Nodes for Height $h$:** $N(-1)=0,\\; N(0)=1,\\; N(1)=2$:
  $$N(h) = N(h - 1) + N(h - 2) + 1 = F_{h+3} - 1$$
  Sequence: $1, 2, 4, 7, 12, 20, 33, 54, \\dots$ $\\implies h < 1.44 \\log_2(n + 2) - 0.328 = \\Theta(\\log n)$!
• **Four Rotations After Insertion:**
  - **LL** $\\to$ 1 Right Rotation | **RR** $\\to$ 1 Left Rotation
  - **LR** $\\to$ Left on child, Right on ancestor (2 rotations) | **RL** $\\to$ Right on child, Left on ancestor (2 rotations).
• **Insert vs Delete Rotations:** An **Insertion** needs at most **1** (single or double) rotation total; a **Deletion** may require **$O(\\log n)$** rotations cascading back to the root!`,
        definitions: [
          'AVL Fibonacci Bound: Worst-case sparsest AVL tree places height (h−1) on one side and height (h−2) on the other.'
        ],
        diagram_svg: '',
        example_problem: 'What is the MINIMUM number of nodes in an AVL tree of height 5 (where a 1-node tree has height 0)? What is the MAXIMUM height with 20 nodes?',
        example_steps: 'Compute N(h) = N(h−1) + N(h−2) + 1:\nN(0)=1, N(1)=2, N(2)=4, N(3)=7, N(4)=12, **N(5) = 20**!\n(Check N(6) = 20 + 12 + 1 = 33.)\nSo height 5 needs min 20 nodes, and max height for 20 nodes is 5!',
        common_mistakes: 'Always verify whether the problem defines single-node height as **0** or **1**! (If root=height 1, shift index by 1: N(1)=1, N(2)=2, ..., N(6)=20!)',
        gate_relevance: 'AVL minimum-node recurrence $N(h) = N(h-1)+N(h-2)+1$ and counting rotations while inserting 6–8 keys are annual GATE favorites.'
      }
    ]
  },

  'Binary Heaps and Hashing': {
    intro_meaning: 'Covers array-backed Complete Binary Heaps (Build-Heap Θ(n), Heapify O(log n), Heap Sort) and Hash Tables (Separate Chaining, Open Addressing — Linear/Quadratic/Double Hashing, Load Factor, Universal Hashing).',
    intro_importance: 'Why `Build-Heap` takes linear $\\Theta(n)$ time (not $n\\log n$!), min/max element location in a heap, and Open Addressing probe sequences yield 2–4 guaranteed marks in GATE!',
    intro_prereqs: 'Complete binary trees and modulo arithmetic.',
    intro_basics: 'A Max-Heap stores a Complete Binary Tree flat inside an array (`parent=⌊(i-1)/2⌋`, `left=2i+1`) so NO pointers are needed; a Hash Table jumps directly to bucket `h(key)` in $O(1)$ expected time!',
    lessons: [
      {
        title: 'Lesson 1: Binary Heap Structure, Insert & Extract-Max',
        simple_explanation: 'A Max-Heap guarantees every parent ≥ its children (nothing ordered between cousins/siblings!). Top element is ALWAYS the global maximum.',
        theory: `### Array Indexing & Structural Invariants (0-indexed vs 1-indexed)
• **1-indexed:** Parent $= \\lfloor i/2 \\rfloor$, Left $= 2i$, Right $= 2i + 1$, Leaves $= \\lfloor n/2 \\rfloor + 1 \\dots n$.
• **0-indexed:** Parent $= \\lfloor (i-1)/2 \\rfloor$, Left $= 2i + 1$, Right $= 2i + 2$, Leaves $= \\lfloor n/2 \\rfloor \\dots n - 1$.
• **Where can the MINIMUM reside in a Max-Heap?** Strictly inside the **Leaves** (specifically any of the $\\lceil n/2 \\rceil$ leaf indices — takes $\\Theta(n)$ worst-case to find!).
• **Where is the 2nd largest?** Direct child of root ($2$ or $3$); **3rd largest?** Depth 1 or 2!
• **Complexities:** \`FindMax\` $O(1)$ | \`Insert\` $O(\\log n)$ | \`DeleteMax / Heapify\` $O(\\log n)$ | **\`Find arbitrary x\` / \`Delete arbitrary\` $\\Theta(n)$** unless index known!`,
        definitions: [
          'Max-Heap Property: A[Parent(i)] ≥ A[i] for every node i > root.',
          'd-ary Heap: Branching factor d ⇒ height log_d(n); Insert O(log_d n), ExtractMax O(d log_d n).'
        ],
        diagram_svg: '',
        example_problem: 'A Min-Heap contains 32 elements (indices 1..32). At which indices can the MAXIMUM element possibly reside?',
        example_steps: 'In a Min-Heap, the maximum element CANNOT have any children (otherwise its child would be strictly larger!) ⇒ MUST be a leaf!\nLeaves start at ⌊n/2⌋ + 1 = ⌊32/2⌋ + 1 = 17 through 32.\nAnswer: Indices 17 to 32 (16 possible positions).',
        common_mistakes: 'Thinking a Min-Heap is sorted left-to-right on leaves or that a Max-Heap can locate its minimum faster than Θ(n).',
        gate_relevance: 'Finding possible indices for max/min/kth element and max/min comparisons in Heapify are standard 1-mark MCQs.'
      },
      {
        title: 'Lesson 2: Build-Heap Θ(n) Proof & Heap Sort',
        simple_explanation: 'Building a heap bottom-up via Heapify from ⌊n/2⌋ down to 1 runs in Θ(n) linear time (NOT O(n log n)!) because most nodes sit near the leaves with tiny heights!',
        theory: `### Exact Bottom-Up Build-Heap Analysis
• Number of nodes at height $h$ in an $n$-node heap is at most $\\lceil n / 2^{h+1} \\rceil$.
• Total work $= \\sum_{h=0}^{\\lfloor \\log_2 n \\rfloor} \\left\\lceil \\frac{n}{2^{h+1}} \\right\\rceil O(h) = O\\!\\left(n \\sum_{h=0}^{\\infty} \\frac{h}{2^h}\\right) = \\mathbf{\\Theta(n)}$ (since $\\sum h/2^h = 2$)!
• **Top-Down Insertion Loop:** Repeatedly calling \`Insert\` $n$ times starts at root/bottom and costs $\\Theta(n \\log n)$ in worst case (e.g. sorted ascending inserted into Max-Heap!).
• **Heap Sort:** Build-Heap ($\\Theta(n)$) + $n-1$ \`ExtractMax\` ($\\Theta(n \\log n)$) = **$O(n \\log n)$ worst-case, $O(1)$ extra space (In-Place), NOT Stable!**`,
        definitions: [
          'Merging Two Binary Heaps of sizes m and n: Concatenate arrays + Build-Heap ⇒ Θ(m + n)!'
        ],
        diagram_svg: '',
        example_problem: 'Given array [4, 1, 3, 2, 16, 9, 10, 14, 8, 7] (1-indexed n=10), which index does Build-Max-Heap start calling Max-Heapify on, and what is the root at the end?',
        example_steps: 'Step 1: Start at i = ⌊n/2⌋ = ⌊10/2⌋ = 5 (value 16) down to 1.\nStep 2: Sifting down from 5→4→3→2→1 bubbles 16 cleanly to index 1 (root).\nBuild takes Θ(n) and moves 16 to root!',
        common_mistakes: 'Confusing `Build-Heap` bottom-up $\\Theta(n)$ with repeated `Insert` $n$ times $\\Theta(n \\log n)$!',
        gate_relevance: '`Build-Heap = Θ(n)` and merging two heaps in `Θ(n)` are classic GATE questions.'
      },
      {
        title: 'Lesson 3: Hash Tables, Load Factor & Separate Chaining',
        simple_explanation: 'Hashing maps a huge key universe U into a small table T[0..m−1]. Because collisions are inevitable by Pigeonhole Principle, Separate Chaining links colliding keys in per-slot buckets.',
        theory: `### Hashing & Separate Chaining Formulas ($n$ keys, table size $m$)
• **Load Factor:** $\\alpha = \\frac{n}{m}$ (can exceed $1$ in Separate Chaining; MUST satisfy $\\alpha \\le 1$ in Open Addressing!).
• **Simple Uniform Hashing Assumption (SUHA):** Every key hashes independently & uniformly to $\{0, \\dots, m-1\}$.
• **Separate Chaining Expected Times:**
  - Unsuccessful search: $\\Theta(1 + \\alpha)$
  - Successful search: $\\Theta(1 + \\alpha/2) = \\Theta(1 + \\alpha)$
  - Worst-case (all keys collide into 1 bucket!): $\\Theta(n)$
• **Birthday Paradox / Collision Probability:** Even with $m = 365$, only $n \\approx \\sqrt{2m \\ln 2} \\approx 23$ keys give $> 50\\%$ collision chance!`,
        definitions: [
          'Universal Hashing: Selecting a hash function uniformly at random from a family H where P(h(x)=h(y)) ≤ 1/m for any x≠y.'
        ],
        diagram_svg: '',
        example_problem: 'A hash table of size m = 10 uses Separate Chaining and stores n = 900 keys under uniform hashing. Approximately how long does a search take?',
        example_steps: 'Load factor α = n / m = 900 / 10 = 90 ⇒ average chain length is 90 elements!',
        common_mistakes: 'Forgetting to insert at the HEAD vs TAIL of a chain when asked Unsuccessful vs Insert time (Insert at head in chaining is O(1) without checking duplicates!).',
        gate_relevance: 'Load factor expectations and Birthday-paradox collision counts appear across PDS and Algorithms.'
      },
      {
        title: 'Lesson 4: Open Addressing — Linear, Quadratic & Double Hashing',
        simple_explanation: 'Open Addressing keeps ALL elements right inside the table array (no pointers!), resolving collisions by probing alternate slots h(k, 0), h(k, 1), ...',
        theory: `### Open Addressing Probing Schemes ($i = 0, 1, \\dots, m-1$)
1. **Linear Probing:** $h(k, i) = (h'(k) + i) \\bmod m$
   - Suffers from **Primary Clustering** (long filled runs grow even faster!).
2. **Quadratic Probing:** $h(k, i) = (h'(k) + c_1 i + c_2 i^2) \\bmod m$
   - Eliminates Primary Clustering, suffers mild **Secondary Clustering**. If $m$ is prime and table is $< 50\\%$ full, always finds empty slot!
3. **Double Hashing:** $h(k, i) = (h_1(k) + i \\cdot h_2(k)) \\bmod m$
   - Best open addressing: eliminates both clusterings! Requires **$\\gcd(h_2(k), m) = 1$** (always true if $m$ is prime and $1 \\le h_2(k) < m$!) so probe sequence visits all $m$ slots!
• **Expected Unsuccessful Search ($\\alpha < 1$):** $\\frac{1}{1 - \\alpha}$; **Expected Successful:** $\\frac{1}{\\alpha} \\ln\\frac{1}{1 - \\alpha}$.
• **Deletion Trap:** NEVER set deleted slot to \`EMPTY\` directly (breaks probe chains for later keys!) — mark it with a special **\`DELETED\` (Tombstone)** marker!`,
        definitions: [
          'Primary Clustering: Two keys hashing to DIFFERENT slots still merge into the exact same linear probe tail.',
          'Secondary Clustering: Two keys hashing to the SAME initial slot follow the exact same probe sequence.'
        ],
        diagram_svg: '',
        example_problem: 'Insert keys `12, 22, 32, 2` into table size m = 10 using h(k) = k mod 10 and Linear Probing, then trace deleting 22 incorrectly vs Tombstone.',
        example_steps: '• 12 → slot 2\n• 22 → 2 busy ⇒ slot 3\n• 32 → 2,3 busy ⇒ slot 4\n• 2 → 2,3,4 busy ⇒ slot 5.\nIf we delete 22 and put EMPTY at slot 3, searching for 32 stops at slot 3 and falsely returns NOT FOUND! Tombstone keeps probing through slot 3 to find 32 at slot 4!',
        common_mistakes: 'Returning NULL/EMPTY on deletion in Open Addressing or choosing `h₂(k)` that can evaluate to 0 (infinite loop on same slot!).',
        gate_relevance: 'Open-addressing insertion traces (Linear & Double Hashing) and Tombstone deletion traps are standard GATE favorites.'
      }
    ]
  },

  'Graphs (Representation and Properties)': {
    intro_meaning: 'Covers graph representations (Adjacency Matrix, Adjacency List, Incidence Matrix), storage space & operation time trade-offs, degree/handshaking invariants, and directed vs undirected properties.',
    intro_importance: 'Directly tested for exact time complexities of edge queries / neighbor iteration / degree lookup across Matrix vs List (1–2 marks across PDS and Algorithms).',
    intro_prereqs: '2D arrays and Linked Lists.',
    intro_basics: 'An **Adjacency Matrix** uses $O(|V|^2)$ space regardless of edge count (great for dense graphs & $O(1)$ edge check); an **Adjacency List** uses $O(|V| + |E|)$ space (great for sparse graphs & BFS/DFS!).',
    lessons: [
      {
        title: 'Lesson 1: Graph Terminology & Undirected vs Directed Degrees',
        simple_explanation: 'Graphs capture arbitrary pairwise relationships. Directed edges have a tail and head (indegree vs outdegree), while undirected edges are symmetric pairs.',
        theory: `### Graph Identities ($G = (V, E)$)
• **Undirected Handshaking:** $\\sum_{v\\in V} \\deg(v) = 2|E|$; Max simple edges $= \\frac{|V|(|V|-1)}{2}$.
• **Directed Handshaking:** $\\sum_{v\\in V} \\text{indeg}(v) = \\sum_{v\\in V} \\text{outdeg}(v) = |E|$; Max simple edges (no self-loops) $= |V|(|V|-1)$.
• **Sparse vs Dense:** Sparse when $|E| = O(|V|)$ (e.g., planar $|E| \\le 3|V|-6$); Dense when $|E| = \\Theta(|V|^2)$.`,
        definitions: [
          'Simple Graph: No self-loops and no multiple parallel edges between the same vertex pair.',
          'Complete Graph Kₙ: Every distinct pair of vertices has an edge (n(n−1)/2 edges).'
        ],
        diagram_svg: '',
        example_problem: 'A directed graph has 10 vertices and 25 edges. What is the sum of (indegree + outdegree) over all 10 vertices?',
        example_steps: 'Sum of indegrees = |E| = 25.\nSum of outdegrees = |E| = 25.\nTotal = 25 + 25 = 50.',
        common_mistakes: 'Counting each undirected edge once in adjacency lists (an undirected edge $(u,v)$ adds TWO nodes: $v$ in $Adj[u]$ AND $u$ in $Adj[v]$, so total list nodes $= 2|E|$!).',
        gate_relevance: 'Quick degree-sum checks and bipartite/complete edge counts.'
      },
      {
        title: 'Lesson 2: Adjacency Matrix vs Adjacency List Comparison',
        simple_explanation: 'Choose Adjacency Matrix when checking edge (u, v) in O(1) or when the graph is dense; choose Adjacency List for BFS/DFS/Dijkstra in O(V + E) on sparse graphs!',
        theory: `### Exact Space & Time Complexity Table ($V = |V|, E = |E|$)
| Metric / Operation | Adjacency Matrix | Adjacency List |
|---|---|---|
| **Space Required** | $\\Theta(V^2)$ bits/words | $\\Theta(V + E)$ words ($V$ heads + $2E$ undirected / $E$ directed nodes) |
| **Check if edge $(u,v)$ exists** | **$\\Theta(1)$** | $O(\\deg(u))$ |
| **List all neighbors of $u$** | **$\\Theta(V)$** | **$\\Theta(\\deg(u))$** |
| **Compute $\\text{outdeg}(u)$** | $\\Theta(V)$ | $\\Theta(\\deg(u))$ |
| **Compute $\\text{indeg}(u)$ (Directed)** | $\\Theta(V)$ | **$\\Theta(V + E)$** *(must scan ALL lists!)* |
| **BFS / DFS Total Time** | $\\Theta(V^2)$ | **$\\Theta(V + E)$** |`,
        definitions: [
          'Matrix Powers A^k: Entry (A^k)[i][j] in binary adjacency matrix counts exact walks of length k from i to j!'
        ],
        diagram_svg: '',
        example_problem: 'Why does finding the transpose G^T of a directed graph take O(V + E) in Adjacency List vs O(V²) in Adjacency Matrix — and how long to test if an undirected graph is connected?',
        example_steps: '• Testing connectivity runs BFS/DFS: takes Θ(V + E) with Adjacency List, vs Θ(V²) with Adjacency Matrix.\n• Note: Computing $A^k$ tells path existence of length $k$ in $O(V^3 \\log k)$!',
        common_mistakes: 'Saying BFS/DFS ALWAYS runs in $O(V + E)$ — if the graph is given ONLY as an Adjacency Matrix, scanning every row takes $\\Theta(V^2)$ even when $E = 0$!',
        gate_relevance: 'Matrix-vs-List BFS complexity ($\Theta(V^2)$ vs $\Theta(V+E)$) and directed indegree scan cost are classic GATE questions.'
      },
      {
        title: 'Lesson 3: Incidence Matrix, Complement & Isomorphism',
        simple_explanation: 'Incidence Matrix has |V| rows × |E| columns; two graphs are isomorphic if relabeling vertices makes them identical.',
        theory: `### Incidence Matrix & Special Graph Checks
• **Incidence Matrix $M_{V \\times E}$:** For undirected $G$, every edge column contains **exactly two $1$s**; row sum $= \\deg(v)$. Space $= \\Theta(|V||E|)$.
• **Graph Complement $\\bar{G}$:** Same vertex set, opposite edges ($|E(G)| + |E(\\bar{G})| = \\binom{n}{2}$). Either $G$ OR $\\bar{G}$ MUST be connected!
• **Self-Complementary Graph:** $G \\cong \\bar{G} \\implies \\binom{n}{2}$ must be even $\\implies n \\equiv 0 \\text{ or } 1 \\pmod 4$ (e.g., $P_4$ with $n=4$, $C_5$ with $n=5$).`,
        definitions: [
          'Self-Complementary Condition: n = 4k or 4k + 1 vertices only!'
        ],
        diagram_svg: '',
        example_problem: 'Can a simple graph on 6 vertices be isomorphic to its own complement Ḡ?',
        example_steps: 'Total possible edges = C(6, 2) = 15 (ODD!).\nIf G ≅ Ḡ, they must have equal edges: 2|E| = 15 ⇒ impossible! (Notice 6 mod 4 = 2 ≠ 0, 1.)',
        common_mistakes: 'Thinking two graphs with the exact same degree sequence MUST be isomorphic (Necessary, NOT sufficient!).',
        gate_relevance: 'Self-complementary $n \\equiv 0,1 \\pmod 4$ and "either $G$ or $\\bar{G}$ connected" appear across PDS and Discrete Math.'
      },
      {
        title: 'Lesson 4: Transitive Closure & Walk/Path Matrix Applications',
        simple_explanation: 'Powers of an Adjacency Matrix count exact walks of length k, while Floyd-Warshall / Warshall’s algorithm finds reachability between all vertex pairs in O(V³).',
        theory: `### Key Reachability Properties
• **Adjacency Matrix Power $(A^k)_{ij}$:** Exact number of **walks** (vertices/edges may repeat!) of length $k$ from $i$ to $j$. Specifically $(A^2)_{ii} = \\deg(i)$, and $\\frac{1}{6}\\text{tr}(A^3) =$ **exact number of triangles ($C_3$)** in simple undirected $G$!
• **Warshall’s Transitive Closure:** Updates reachability $R^{(k)}_{ij} = R^{(k-1)}_{ij} \\lor (R^{(k-1)}_{ik} \\land R^{(k-1)}_{kj})$ in $\\Theta(V^3)$ time and $\\Theta(V^2)$ space.`,
        definitions: [
          'Walk vs Simple Path: Walks allow repeating vertices/edges; simple paths forbid repeating any vertex.'
        ],
        diagram_svg: '',
        example_problem: 'How many edges must a connected graph on V vertices have if adding ANY single new edge guarantees creating a cycle?',
        example_steps: 'A Tree on V vertices has V − 1 edges and zero cycles; adding any edge creates a unique cycle ⇒ every connected acyclic graph has V − 1 edges!',
        common_mistakes: 'Interpreting $(A^k)_{ij}$ as number of SIMPLE paths of length $k$ — it counts ALL walks (including back-and-forth edge repetitions)!',
        gate_relevance: 'Adjacency matrix powers $A^2/A^3$ diagonal trace interpretations and connectivity bounds.'
      }
    ]
  }
};

const COA_PDS_EXTRA_FORMULAS = [
  // COA
  {
    subject: 'Computer Organization and Architecture', topic: 'ALU, Data Path and Control Unit', category: 'Control Unit Sizing', entry_type: 'Formula',
    title: 'Horizontal vs Vertical Microprogram Control Word Bits',
    expression: 'Horizontal = N bits   ·   Vertical = ∑ ⌈log₂(|Group_i| + 1)⌉   ·   ROM Size = Rows × WordWidth',
    variables: [{ sym: 'N', desc: 'Total control signals' }, { sym: '|Group_i|', desc: 'Signals in mutually exclusive group i' }],
    explanation: 'Horizontal microprogramming dedicates 1 bit per control line (wide, fast, no decoder); Vertical encodes mutually exclusive groups compactly via log2 (needs decoders).',
    when_to_use: 'Microprogrammed control unit ROM size & control-word width NATs.',
    conditions: 'Add +1 inside log2 if an explicit no-op/idle encoding is needed alongside group signals.',
    derivation: 'Mutually exclusive groups activate at most 1 signal at a time.',
    worked_example: '4 groups of 7, 15, 31, 63 signals (+ idle each): log₂(8)+log₂(16)+log₂(32)+log₂(64) = 3+4+5+6 = 18 bits.',
    common_mistakes: 'Forgetting address/branch-select fields when problem asks for TOTAL Control Word size.'
  },
  {
    subject: 'Computer Organization and Architecture', topic: 'Instruction Pipelining and Hazards', category: 'Branch & Forwarding Penalty', entry_type: 'Formula',
    title: 'Branch Misprediction CPI & Load-Use Stall',
    expression: 'CPI = 1 + (Freq_branch × MispredRate × (b − 1)) + (Freq_loaduse × 1)',
    variables: [{ sym: 'b', desc: 'Stage (1-indexed) where branch resolves' }],
    explanation: 'Resolving a branch in stage b flushes (b − 1) younger fetched instructions on misprediction; ALU-to-ALU forwarding costs 0 stalls, while immediate Load-Use costs 1 stall.',
    when_to_use: 'Computing effective CPI and throughput on realistic pipelined workloads.',
    conditions: 'Split-cycle register file with EX/MEM and MEM/WB forwarding.',
    derivation: 'Branch in stage b means b−1 following slots entered IF..stage(b−1).',
    worked_example: '20% branches, 50% taken, predict not-taken, resolved at ID (b=2): extra CPI = 0.20 × 0.50 × (2−1) = 0.10.',
    common_mistakes: 'Using b instead of (b − 1) as branch flush stall count.'
  },
  {
    subject: 'Computer Organization and Architecture', topic: 'Cache and Memory Hierarchy', category: 'VIPT & Dirty Write-Back', entry_type: 'Formula',
    title: 'VIPT Virtual Cache Bound & Dirty Eviction AMAT',
    expression: 'VIPT: (Cache Size / k) ≤ Page Size   ·   MissPenalty_WB = T_fetch + d · T_writeback',
    variables: [{ sym: 'k', desc: 'Set associativity' }, { sym: 'd', desc: 'Fraction of evicted blocks that are dirty' }],
    explanation: 'Keeping Index + Offset within Page Offset prevents cache synonyms/aliasing; dirty evictions add d × writeback time to miss penalty.',
    when_to_use: 'Checking minimum associativity for parallel TLB+L1 lookup and write-back cache AMAT.',
    conditions: 'Physical tags checked after TLB translation finishes.',
    derivation: 'Page offset bits are identical between virtual and physical addresses.',
    worked_example: 'For 4 KB pages and 32 KB L1 cache: k ≥ 32KB / 4KB = 8-way associative.',
    common_mistakes: 'Applying dirty write-back cost d · T_wb on cache HITS instead of MISSES.'
  },
  // PDS (Fills f=0 topics C Basics, Recursion + adds key Tree/Heap formulas!)
  {
    subject: 'Programming and Data Structures', topic: 'C Basics, Operators and Control Flow', category: 'C Rules & Bitwise Idioms', entry_type: 'Conceptual Rule',
    title: 'Operator Precedence Traps & Static Lifetime Rule',
    expression: 'sizeof(x++) does NOT eval x++   ·   −1 < 1U is 0 (False)   ·   x & (x−1) clears lowest 1-bit',
    variables: [{ sym: 'x', desc: 'Integer expression' }],
    explanation: 'Signed integers promote to unsigned in mixed comparisons, sizeof inspects compile-time types only, and static locals initialize exactly once with default 0.',
    when_to_use: 'Tracing tricky C output questions without falling for runtime assumptions.',
    conditions: 'ANSI C / C99 standard integer promotions.',
    derivation: 'Usual arithmetic conversions coerce signed int to unsigned int when both share width.',
    worked_example: 'sizeof(printf("hi")) prints NOTHING and returns sizeof(int) = 4.',
    common_mistakes: 'Assuming negative signed values stay < positive unsigned values, or thinking `static` re-initializes per call.'
  },
  {
    subject: 'Programming and Data Structures', topic: 'Functions and Recursion', category: 'Call Count & Scope', entry_type: 'Formula',
    title: 'Binary/Fibonacci Call Count & Static vs Dynamic Scoping',
    expression: 'Hanoi Moves = 2ⁿ − 1   ·   Fib(n) Calls = 2·F_{n+1} − 1   ·   Scoping: Static (Lexical) vs Dynamic (Call Stack)',
    variables: [{ sym: 'n', desc: 'Input recursion depth / parameter' }, { sym: 'F_k', desc: 'k-th Fibonacci number (F₁=1, F₂=1)' }],
    explanation: 'Recursive call trees count total invocations via root + child recurrences; Static scoping binds free identifiers to lexical definition blocks while Dynamic scoping walks runtime callers.',
    when_to_use: 'Counting total recursive invocations and contrasting static vs dynamic variable lookup.',
    conditions: 'Non-memoized naive recursion.',
    derivation: 'C(n) = C(n−1) + C(n−2) + 1 shifts by +1 from Fibonacci recurrence.',
    worked_example: 'fib(5) triggers 2·F₆ − 1 = 2(8) − 1 = 15 function calls total.',
    common_mistakes: 'Omitting the "+1" for the root invocation itself when counting recursive calls.'
  },
  {
    subject: 'Programming and Data Structures', topic: 'Trees, BST and AVL Trees', category: 'Strict k-ary & Height Bounds', entry_type: 'Formula',
    title: 'Strict k-ary Tree Leaf Equation & BST Search/Height Bounds',
    expression: 'L = (k − 1)I + 1   ·   BST Height ∈ [⌊log₂ n⌋, n − 1]   ·   Distinct Binary Trees = Cₙ = (1/(n+1))·C(2n, n)',
    variables: [{ sym: 'L', desc: 'Leaf count' }, { sym: 'I', desc: 'Internal node count' }, { sym: 'k', desc: 'Arity of strict tree' }],
    explanation: 'Every strict k-ary tree obeys L = (k−1)I + 1 by counting incoming edges; unlabeled structural binary trees with n nodes equal the nth Catalan number Cₙ.',
    when_to_use: 'Calculating leaves/internal nodes in k-ary trees and distinct BST shapes.',
    conditions: 'Every internal node has strictly k children for L = (k−1)I + 1.',
    derivation: 'Total nodes I + L = edges + 1 = kI + 1 ⇒ L = (k−1)I + 1.',
    worked_example: 'A strict 4-ary tree with 10 internal nodes has (4−1)(10) + 1 = 31 leaves (41 nodes total).',
    common_mistakes: 'Applying L = (k−1)I + 1 to general trees where internal nodes may have fewer than k children.'
  },
  {
    subject: 'Programming and Data Structures', topic: 'C Basics, Operators and Control Flow', category: 'Storage Classes', entry_type: 'Conceptual Rule',
    title: 'C Storage Classes Summary (`auto`, `static`, `extern`, `register`)',
    expression: 'auto/register: Garbage init, Block life   ·   static/extern: Zero init, Full program life',
    variables: [],
    explanation: 'Local `static` keeps block scope but persists across calls; global `static` restricts linkage to the single translation unit (file).',
    when_to_use: 'Determining initial value, persistence across calls, and `&` addressability.',
    conditions: 'C language storage-class specifiers.',
    derivation: 'Static/global variables reside in BSS/Data segment zeroed by OS loader; autos live on stack.',
    worked_example: '`register int x; &x;` is a compile-time error in C because register variables lack guaranteed RAM addresses.',
    common_mistakes: 'Re-initializing a `static` local variable mentally on second function entry.'
  }
];

module.exports = { COA_PDS_LESSONS, COA_PDS_EXTRA_FORMULAS };
