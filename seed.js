const crypto = require('node:crypto');
const { hashPassword } = require('./auth');
const { COMPLETE_FORMULAS } = require('./curriculum/formulas_data');
const { TOPIC_LESSONS, generateDefaultLessonForTopic } = require('./curriculum/lessons_data');
const { EXTRA_PRACTICE_QUESTIONS } = require('./curriculum/practice_questions_data');
const { TOPIC_VIDEOS } = require('./curriculum/topic_videos_data');

const SYLLABUS_DATA = [
  {
    code: 'EM',
    name: 'Engineering Mathematics',
    description: 'Discrete Mathematics, Linear Algebra, Calculus, and Probability & Statistics required for GATE CS.',
    units: [
      {
        name: 'Discrete Mathematics: Logic and Set Theory',
        topics: [
          {
            name: 'Propositional and First-Order Logic',
            description: 'Logical connectives, truth tables, equivalences, quantifiers, and rules of inference.',
            objectives: ['Translate English statements into predicate logic', 'Test validity and satisfiability'],
            subtopics: ['Propositional equivalences', 'Tautologies and contradictions', 'Universal and existential quantifiers', 'Nested quantifiers'],
            book_ref: 'Kenneth Rosen',
            channel_ref: 'NPTEL'
          },
          {
            name: 'Sets, Relations, Functions and Lattices',
            description: 'Equivalence relations, partial orders, Hasse diagrams, functions, and algebraic structures.',
            objectives: ['Count relations and functions on finite sets', 'Identify posets, lattices, and groups'],
            subtopics: ['Sets and identities', 'Relations and equivalence classes', 'Partial orders and lattices', 'Monoids and groups', 'Injective, surjective, bijective functions'],
            book_ref: 'Kenneth Rosen',
            channel_ref: 'NPTEL'
          }
        ]
      },
      {
        name: 'Discrete Mathematics: Combinatorics and Graph Theory',
        topics: [
          {
            name: 'Counting, Recurrences and Generating Functions',
            description: 'Permutations, combinations, inclusion-exclusion, pigeonhole principle, and recurrence relations.',
            objectives: ['Solve linear recurrence relations', 'Apply inclusion-exclusion and pigeonhole principle'],
            subtopics: ['Counting principles, permutations and combinations', 'Pigeonhole principle', 'Inclusion-exclusion', 'Recurrence relations and generating functions'],
            book_ref: 'Kenneth Rosen',
            channel_ref: 'NPTEL'
          },
          {
            name: 'Graph Theory, Matching and Colouring',
            description: 'Connectivity, Euler/Hamiltonian paths, planarity, matching, independent sets, and chromatic number.',
            objectives: ['Apply handshaking lemma and Euler formula', 'Determine chromatic numbers and matchings'],
            subtopics: ['Graph connectivity and trees', 'Planar graphs', 'Matching and vertex cover', 'Graph colouring'],
            book_ref: 'Douglas West / Rosen',
            channel_ref: 'NPTEL'
          }
        ]
      },
      {
        name: 'Linear Algebra',
        topics: [
          {
            name: 'Matrices and Determinants',
            description: 'Matrix algebra, special matrices, determinants, and systems of linear equations.',
            objectives: ['Compute determinants and inverses cleanly', 'Solve Ax = b and test consistency using rank'],
            subtopics: ['Matrix operations and inverses', 'Determinants and cofactors', 'Rank and system of linear equations', 'LU decomposition'],
            book_ref: 'Gilbert Strang / BS Grewal',
            channel_ref: 'NPTEL'
          },
          {
            name: 'Eigenvalues and Eigenvectors',
            description: 'Characteristic polynomial, trace/determinant properties, diagonalisation, and Cayley-Hamilton theorem.',
            objectives: ['Find eigenvalues and eigenvectors', 'Use trace and determinant shortcuts in MCQs/NATs'],
            subtopics: ['Characteristic equation', 'Algebraic & geometric multiplicity', 'Diagonalisation', 'Cayley-Hamilton theorem'],
            book_ref: 'Gilbert Strang',
            channel_ref: 'NPTEL'
          }
        ]
      },
      {
        name: 'Calculus',
        topics: [
          {
            name: 'Limits, Continuity and Differentiability',
            description: 'Single-variable limits, L’Hôpital’s rule, continuity, mean value theorems, and Taylor series.',
            objectives: ['Evaluate indeterminate forms quickly', 'Locate local/global extrema using derivatives'],
            subtopics: ['Limits and continuity', 'Differentiability, product/quotient/chain rules', 'Mean value theorem', 'Maxima and minima'],
            book_ref: 'Thomas Calculus / BS Grewal',
            channel_ref: 'NPTEL'
          },
          {
            name: 'Integration and Definite Integrals',
            description: 'Fundamental theorem of calculus, integration techniques, and improper integrals.',
            objectives: ['Apply symmetry properties of definite integrals', 'Evaluate area and standard definite integrals'],
            subtopics: ['Indefinite integrals', 'Properties of definite integrals', 'Newton-Leibniz rule'],
            book_ref: 'BS Grewal',
            channel_ref: 'NPTEL'
          }
        ]
      },
      {
        name: 'Probability and Statistics',
        topics: [
          {
            name: 'Probability and Conditional Probability',
            description: 'Sample spaces, axioms of probability, independence, conditional probability, and Bayes’ theorem.',
            objectives: ['Model counting-based probability problems', 'Apply Bayes’ theorem accurately'],
            subtopics: ['Axioms, addition and multiplication rules', 'Conditional probability and total probability', 'Independent events', 'Bayes theorem'],
            book_ref: 'Sheldon Ross',
            channel_ref: 'NPTEL'
          },
          {
            name: 'Random Variables and Distributions',
            description: 'Discrete and continuous distributions, expectation, variance, covariance, and standard distributions.',
            objectives: ['Compute mean and variance', 'Apply Uniform, Normal, Exponential, Poisson, and Binomial models'],
            subtopics: ['PMF, PDF, CDF, expectation, variance, covariance', 'Mean, median, mode, standard deviation', 'Uniform, Normal, Exponential', 'Poisson and Binomial'],
            book_ref: 'Sheldon Ross',
            channel_ref: 'NPTEL'
          }
        ]
      }
    ]
  },
  {
    code: 'DL',
    name: 'Digital Logic',
    description: 'Number representations, Boolean algebra, K-maps, combinational and sequential circuits.',
    units: [
      {
        name: 'Boolean Algebra and Number Systems',
        topics: [
          {
            name: 'Number Systems and Complements',
            description: 'Radix conversions, signed magnitude, 1s/2s complement, and IEEE-754 floating-point representation.',
            objectives: ['Convert rapidly between binary, octal, hex, and decimal', 'Compute 2s complement ranges and overflow'],
            subtopics: ['Base conversions', '2s complement arithmetic', 'Fixed-point representation', 'IEEE-754 single/double precision'],
            book_ref: 'Morris Mano',
            channel_ref: 'Gate Smashers'
          },
          {
            name: 'Boolean Algebra and K-Maps',
            description: 'Logic gates, canonical SOP/POS forms, minterms, maxterms, and Karnaugh map minimisation.',
            objectives: ['Minimise Boolean functions with up to 4 variables', 'Realise circuits using universal NAND/NOR gates'],
            subtopics: ['Boolean laws and De Morgan', 'SOP and POS forms', 'K-maps and prime implicants', 'NAND/NOR universal implementation'],
            book_ref: 'Morris Mano',
            channel_ref: 'Gate Smashers'
          }
        ]
      },
      {
        name: 'Combinational and Sequential Circuits',
        topics: [
          {
            name: 'Combinational Circuits',
            description: 'Adders, subtractors, multiplexers, decoders, encoders, and comparators.',
            objectives: ['Implement arbitrary Boolean functions with MUX/decoders', 'Compute propagation delay of adders'],
            subtopics: ['Half and full adders', 'Carry look-ahead adder', 'Multiplexers and demultiplexers', 'Decoders and encoders'],
            book_ref: 'Morris Mano',
            channel_ref: 'Gate Smashers'
          },
          {
            name: 'Sequential Circuits, Flip-Flops and Counters',
            description: 'Latches, SR/JK/D/T flip-flops, excitation tables, registers, and synchronous/asynchronous counters.',
            objectives: ['Determine flip-flop count for mod-N counters', 'Analyse state diagrams and timing'],
            subtopics: ['SR, JK, D, T flip-flops', 'Excitation tables', 'Shift registers', 'Ripple and synchronous counters'],
            book_ref: 'Morris Mano',
            channel_ref: 'Gate Smashers'
          }
        ]
      }
    ]
  },
  {
    code: 'COA',
    name: 'Computer Organization and Architecture',
    description: 'Machine instructions, addressing modes, ALU, control unit, pipelining, memory hierarchy, and I/O.',
    units: [
      {
        name: 'Processor Design and Pipelining',
        topics: [
          {
            name: 'Instruction Formats and Addressing Modes',
            description: 'ISA design, instruction encoding, effective address calculation, and RISC vs CISC concepts.',
            objectives: ['Decode instruction bit-fields', 'Compute effective addresses for each addressing mode'],
            subtopics: ['0/1/2/3-address instructions', 'Immediate, direct, indirect, indexed, PC-relative', 'Instruction cycle'],
            book_ref: 'Carl Hamacher / Patterson & Hennessy',
            channel_ref: 'NPTEL'
          },
          {
            name: 'ALU, Data Path and Control Unit',
            description: 'Hardwired vs microprogrammed control units, CPU execution time, and CPI analysis.',
            objectives: ['Calculate CPU execution time and speedup', 'Compare hardwired and microprogrammed control'],
            subtopics: ['Single-cycle and multi-cycle datapaths', 'Hardwired control', 'Microprogrammed control', 'CPU performance equation'],
            book_ref: 'Patterson & Hennessy',
            channel_ref: 'NPTEL'
          },
          {
            name: 'Instruction Pipelining and Hazards',
            description: 'Pipeline stages, speedup, structural/data/control hazards, forwarding, and branch prediction.',
            objectives: ['Compute pipeline throughput, stalls, and speedup', 'Identify RAW/WAR/WAW hazards and forwarding paths'],
            subtopics: ['5-stage RISC pipeline', 'Structural, data, control hazards', 'Operand forwarding', 'Stall cycles and CPI'],
            book_ref: 'Patterson & Hennessy',
            channel_ref: 'NPTEL'
          }
        ]
      },
      {
        name: 'Memory Hierarchy and I/O',
        topics: [
          {
            name: 'Cache and Memory Hierarchy',
            description: 'Locality, direct-mapped/associative/set-associative caches, tag bits, write policies, and AMAT.',
            objectives: ['Calculate tag, index, and offset bit splits', 'Compute Average Memory Access Time (AMAT)'],
            subtopics: ['Direct mapped cache', 'Set-associative and fully associative cache', 'Main memory and secondary storage', 'Replacement policies (LRU, FIFO)', 'Write-through vs write-back'],
            book_ref: 'Patterson & Hennessy',
            channel_ref: 'NPTEL'
          },
          {
            name: 'I/O Interface, Interrupts and DMA',
            description: 'Programmed I/O, interrupt-driven I/O, DMA transfer modes, and secondary storage.',
            objectives: ['Calculate CPU overhead in interrupt vs DMA transfers', 'Compare cycle stealing and burst mode'],
            subtopics: ['Memory-mapped vs isolated I/O', 'Interrupt handling', 'DMA controller', 'Disk access time'],
            book_ref: 'Carl Hamacher',
            channel_ref: 'NPTEL'
          }
        ]
      }
    ]
  },
  {
    code: 'PDS',
    name: 'Programming and Data Structures',
    description: 'C programming, recursion, pointers, linear data structures, trees, heaps, and hashing.',
    units: [
      {
        name: 'Programming in C',
        topics: [
          {
            name: 'C Basics, Operators and Control Flow',
            description: 'Data types, storage classes, operator precedence, loops, and conditional branching.',
            objectives: ['Trace C expressions with side effects and short-circuiting', 'Predict loop outputs reliably'],
            subtopics: ['Data types and type promotion', 'Operators and precedence', 'Loops and switch', 'Storage classes (auto, static, extern, register)'],
            book_ref: 'Kernighan & Ritchie',
            channel_ref: 'Knowledge Gate'
          },
          {
            name: 'Functions and Recursion',
            description: 'Call by value/reference, activation records, recursion trees, and tail recursion.',
            objectives: ['Trace recursive call stacks', 'Count function calls and stack space'],
            subtopics: ['Parameter passing', 'Static vs dynamic scoping', 'Recursion tracing', 'Call stack frames'],
            book_ref: 'Kernighan & Ritchie',
            channel_ref: 'Knowledge Gate'
          },
          {
            name: 'Pointers, Arrays, Strings and Structures',
            description: 'Pointer arithmetic, multidimensional arrays, function pointers, structs, unions, and dynamic memory.',
            objectives: ['Evaluate complex pointer expressions like *p++, (*p)[i]', 'Understand struct padding and memory layout'],
            subtopics: ['Pointer arithmetic', '1D and 2D array decay', 'String library nuances', 'malloc, calloc, free, dangling pointers'],
            book_ref: 'Kernighan & Ritchie',
            channel_ref: 'Knowledge Gate'
          }
        ]
      },
      {
        name: 'Data Structures',
        topics: [
          {
            name: 'Linked Lists, Stacks and Queues',
            description: 'Singly/doubly/circular linked lists, stack applications, infix-postfix conversion, and circular queues.',
            objectives: ['Trace pointer manipulations in linked lists', 'Evaluate postfix expressions and stack permutations'],
            subtopics: ['Singly and doubly linked lists', 'Stack permutations', 'Infix to postfix evaluation', 'Circular and priority queues'],
            book_ref: 'Narasimha Karumanchi',
            channel_ref: 'Knowledge Gate'
          },
          {
            name: 'Trees, BST and AVL Trees',
            description: 'Binary tree properties, traversals, expression trees, binary search trees, and AVL rotations.',
            objectives: ['Reconstruct trees from inorder + preorder/postorder', 'Perform BST deletions and AVL balancing'],
            subtopics: ['Preorder, inorder, postorder, level order', 'Strict and complete binary trees', 'BST operations', 'AVL rotations'],
            book_ref: 'Narasimha Karumanchi / CLRS',
            channel_ref: 'Knowledge Gate'
          },
          {
            name: 'Binary Heaps and Hashing',
            description: 'Min/max heaps, Build-Heap O(n) analysis, collision resolution, and load factor.',
            objectives: ['Trace heapify and extract-max operations', 'Analyse chaining and open addressing probes'],
            subtopics: ['Heapify and heap sort', 'Build-Heap complexity', 'Separate chaining', 'Linear/quadratic probing and double hashing'],
            book_ref: 'CLRS',
            channel_ref: 'Knowledge Gate'
          },
          {
            name: 'Graphs (Representation and Properties)',
            description: 'Adjacency matrix, adjacency list, degree properties, and storage trade-offs.',
            objectives: ['Choose optimal graph representation for sparse vs dense graphs'],
            subtopics: ['Adjacency matrix storage', 'Adjacency list storage', 'Degree sum and handshaking'],
            book_ref: 'CLRS',
            channel_ref: 'Knowledge Gate'
          }
        ]
      }
    ]
  },
  {
    code: 'ALG',
    name: 'Algorithms',
    description: 'Algorithm foundations, asymptotic analysis, searching, sorting, hashing, greedy, DP, and graph algorithms.',
    units: [
      {
        name: 'Beginner Foundations',
        topics: [
          {
            name: 'Algorithm Foundations: Pseudocode, Flowcharts, Loops and Recursion',
            description: 'What an algorithm is (input, output, processing), pseudocode, flowcharts, and revising loops, nested loops, functions, and recursion before asymptotic analysis.',
            objectives: ['Design clear pseudocode and flowcharts for step-by-step problems', 'Trace single loops, nested loops, functions, and recursive call trees'],
            subtopics: ['What is an algorithm? (Input, output, processing)', 'Pseudocode and flowcharts', 'Basic programming revision: loops and nested loops', 'Functions and recursion basics'],
            book_ref: 'CLRS / Cormen Algorithms Unlocked',
            channel_ref: 'NPTEL'
          }
        ]
      },
      {
        name: 'Analysis and Paradigms',
        topics: [
          {
            name: 'Asymptotic Analysis and Recurrences',
            description: 'Big-O, Omega, Theta notations, Master Theorem, and recursion tree methods.',
            objectives: ['Compare growth rates of functions', 'Solve recurrences with Master Theorem'],
            subtopics: ['O, Ω, Θ, o, ω notations', 'Worst-case time and space complexity', 'Recursion trees', 'Master Theorem', 'Substitution method'],
            book_ref: 'CLRS',
            channel_ref: 'NPTEL'
          },
          {
            name: 'Searching and Sorting Algorithms',
            description: 'Linear/binary search, sorting algorithms, hashing, and comparison lower bounds.',
            objectives: ['Analyse best/average/worst cases and space complexity', 'Identify stable/in-place sorts and hashing complexities'],
            subtopics: ['Binary search', 'Merge sort, quicksort, heapsort', 'Hashing and load factor', 'Lower bound Ω(n log n)'],
            book_ref: 'CLRS',
            channel_ref: 'NPTEL'
          },
          {
            name: 'Divide and Conquer & Greedy Algorithms',
            description: 'Closest pair, matrix multiplication, Huffman coding, fractional knapsack, and activity selection.',
            objectives: ['Prove greedy choice property', 'Construct optimal Huffman prefix codes'],
            subtopics: ['Strassen multiplication', 'Activity selection', 'Huffman coding', 'Job sequencing'],
            book_ref: 'CLRS',
            channel_ref: 'NPTEL'
          }
        ]
      },
      {
        name: 'DP and Graph Algorithms',
        topics: [
          {
            name: 'Dynamic Programming',
            description: 'Optimal substructure, overlapping subproblems, LCS, 0/1 knapsack, MCM, and Bellman-Ford DP.',
            objectives: ['Formulate state transitions and base cases', 'Compute DP table entries accurately'],
            subtopics: ['Matrix chain multiplication', 'Longest common subsequence', '0/1 Knapsack', 'Subset sum & coin change'],
            book_ref: 'CLRS',
            channel_ref: 'NPTEL'
          },
          {
            name: 'Graph Algorithms (BFS, DFS, MST, Shortest Paths)',
            description: 'Graph traversals, topological sort, SCCs, Kruskal, Prim, Dijkstra, Bellman-Ford, and Floyd-Warshall.',
            objectives: ['Trace BFS/DFS edge classifications', 'Compute MST weights and shortest path trees'],
            subtopics: ['BFS and DFS timestamps', 'Topological sort & SCC', 'Kruskal & Prim MST', 'Dijkstra, Bellman-Ford, Floyd-Warshall'],
            book_ref: 'CLRS',
            channel_ref: 'NPTEL'
          }
        ]
      }
    ]
  },
  {
    code: 'TOC',
    name: 'Theory of Computation',
    description: 'Regular languages, finite automata, CFGs, pushdown automata, Turing machines, and decidability.',
    units: [
      {
        name: 'Regular and Context-Free Languages',
        topics: [
          {
            name: 'Regular Expressions and Finite Automata (DFA/NFA)',
            description: 'DFA, NFA, epsilon-NFA, subset construction, Myhill-Nerode theorem, and DFA minimisation.',
            objectives: ['Find minimum DFA states using equivalence classes', 'Convert between RE and FA'],
            subtopics: ['DFA and NFA equivalence', 'Regular expressions & Arden’s theorem', 'DFA minimisation', 'Closure & pumping lemma for regular languages'],
            book_ref: 'Hopcroft, Motwani & Ullman',
            channel_ref: 'Gate Smashers'
          },
          {
            name: 'Context-Free Grammars and Pushdown Automata',
            description: 'CFGs, parse trees, ambiguity, CNF, GNF, DPDA vs NPDA, and closure properties of CFLs.',
            objectives: ['Distinguish DCFL from CFL', 'Apply closure properties for regular and CF languages'],
            subtopics: ['Ambiguous grammars', 'Chomsky Normal Form', 'Pushdown automata', 'Pumping lemma for CFLs'],
            book_ref: 'Hopcroft, Motwani & Ullman',
            channel_ref: 'Gate Smashers'
          }
        ]
      },
      {
        name: 'Computability and Decidability',
        topics: [
          {
            name: 'Turing Machines and Decidability',
            description: 'Turing machines, recursive vs recursively enumerable languages, Rice’s theorem, and undecidability.',
            objectives: ['Classify problems as Decidable, RE, or Non-RE', 'Apply Rice’s theorem and reductions'],
            subtopics: ['TM variants', 'Recursive and RE languages', 'Halting problem', 'Rice theorem and PCP'],
            book_ref: 'Michael Sipser',
            channel_ref: 'Gate Smashers'
          }
        ]
      }
    ]
  },
  {
    code: 'CD',
    name: 'Compiler Design',
    description: 'Lexical analysis, parsing (LL/LR), syntax-directed translation, intermediate code, and optimisation.',
    units: [
      {
        name: 'Front-End Compilation',
        topics: [
          {
            name: 'Lexical Analysis',
            description: 'Tokenisation, regular definitions, input buffering, and lexeme recognition.',
            objectives: ['Count tokens in a C snippet', 'Understand longest-match rule'],
            subtopics: ['Tokens, patterns, lexemes', 'Lexical errors', 'Longest match rule'],
            book_ref: 'Aho, Lam, Sethi & Ullman (Dragon Book)',
            channel_ref: 'NPTEL'
          },
          {
            name: 'Syntax Analysis (LL and LR Parsing)',
            description: 'Top-down LL(1), FIRST/FOLLOW sets, left recursion elimination, and bottom-up LR(0), SLR(1), LALR(1), CLR(1).',
            objectives: ['Compute FIRST and FOLLOW sets', 'Detect shift-reduce and reduce-reduce conflicts'],
            subtopics: ['Left recursion & left factoring', 'FIRST and FOLLOW', 'LL(1) parsing table', 'LR(0), SLR(1), LALR(1), LR(1)'],
            book_ref: 'Dragon Book',
            channel_ref: 'NPTEL'
          }
        ]
      },
      {
        name: 'Translation and Code Optimisation',
        topics: [
          {
            name: 'Syntax-Directed Translation',
            description: 'Synthesized and inherited attributes, S-attributed and L-attributed definitions.',
            objectives: ['Evaluate semantic actions along parse trees', 'Classify S-attributed vs L-attributed SDTs'],
            subtopics: ['Synthesized attributes', 'Inherited attributes', 'Dependency graphs', 'S-attributed and L-attributed SDT'],
            book_ref: 'Dragon Book',
            channel_ref: 'NPTEL'
          },
          {
            name: 'Intermediate Code, Runtime and Optimisation',
            description: 'Three-address code, SSA, basic blocks, control-flow graphs, liveness analysis, and activation records.',
            objectives: ['Count minimum registers/temporaries via DAG', 'Perform dead-code and constant-propagation analysis'],
            subtopics: ['Three-address code & quadruples', 'DAG representation', 'Basic blocks and loops', 'Data-flow analysis (live variables, reaching definitions)'],
            book_ref: 'Dragon Book',
            channel_ref: 'NPTEL'
          }
        ]
      }
    ]
  },
  {
    code: 'OS',
    name: 'Operating Systems',
    description: 'Processes, threads, CPU scheduling, synchronisation, deadlocks, virtual memory, and file systems.',
    units: [
      {
        name: 'Process Management and Concurrency',
        topics: [
          {
            name: 'Processes, Threads and System Calls',
            description: 'Process states, PCB, context switching, fork() trees, user vs kernel threads, and IPC.',
            objectives: ['Count processes created by nested fork() calls', 'Compare user-level and kernel-level threads'],
            subtopics: ['Process states & PCB', 'fork() and exec()', 'User vs kernel threads', 'Pipes and shared memory'],
            book_ref: 'Silberschatz, Galvin & Gagne',
            channel_ref: 'Gate Smashers'
          },
          {
            name: 'CPU Scheduling',
            description: 'FCFS, SJF, SRTF, Round Robin, priority scheduling, turnaround time, and waiting time.',
            objectives: ['Draw Gantt charts for preemptive/non-preemptive algorithms', 'Compute average waiting and turnaround time'],
            subtopics: ['FCFS and convoy effect', 'SJF and SRTF', 'Round Robin with context switch', 'Multilevel queues'],
            book_ref: 'Galvin',
            channel_ref: 'Gate Smashers'
          },
          {
            name: 'Process Synchronisation',
            description: 'Race conditions, critical section requirements, Peterson’s solution, mutexes, semaphores, and classical problems.',
            objectives: ['Verify mutual exclusion, progress, and bounded waiting', 'Trace binary and counting semaphores'],
            subtopics: ['Critical section problem', 'Test-and-set / CAS', 'Counting & binary semaphores', 'Producer-consumer, readers-writers, dining philosophers'],
            book_ref: 'Galvin',
            channel_ref: 'Gate Smashers'
          },
          {
            name: 'Deadlocks',
            description: 'Coffman conditions, resource allocation graphs, Banker’s algorithm, and recovery.',
            objectives: ['Determine safe sequences with Banker’s algorithm', 'Compute minimum resources to avoid deadlock'],
            subtopics: ['4 Coffman conditions', 'Resource allocation graphs', 'Banker’s safety algorithm', 'Deadlock prevention and avoidance'],
            book_ref: 'Galvin',
            channel_ref: 'Gate Smashers'
          }
        ]
      },
      {
        name: 'Memory and Storage Management',
        topics: [
          {
            name: 'Memory Management and Virtual Memory',
            description: 'Paging, multi-level page tables, TLB, effective access time, page replacement (FIFO, Optimal, LRU), and thrashing.',
            objectives: ['Compute page table size and offset bits', 'Calculate page faults and TLB effective access time'],
            subtopics: ['Contiguous allocation', 'Paging and TLB', 'Page replacement algorithms', 'Belady’s anomaly and working set'],
            book_ref: 'Galvin',
            channel_ref: 'Gate Smashers'
          },
          {
            name: 'File Systems and Disk Scheduling',
            description: 'Inodes, indexed/linked allocation, free-space management, and disk scheduling (SSTF, SCAN, C-SCAN).',
            objectives: ['Compute maximum file size in Unix inode structures', 'Calculate total seek head movement'],
            subtopics: ['Contiguous, linked, indexed allocation', 'Unix inode calculations', 'Disk scheduling algorithms'],
            book_ref: 'Galvin',
            channel_ref: 'Gate Smashers'
          }
        ]
      }
    ]
  },
  {
    code: 'DB',
    name: 'Databases',
    description: 'ER modeling, relational algebra, SQL, functional dependencies, normalisation, transactions, and B+ trees.',
    units: [
      {
        name: 'Data Modeling and Querying',
        topics: [
          {
            name: 'ER Model and Relational Model',
            description: 'Entities, relationships, cardinality constraints, weak entities, keys, and ER-to-table conversion.',
            objectives: ['Determine minimum tables from an ER diagram', 'Identify superkeys, candidate keys, and foreign keys'],
            subtopics: ['Cardinality & participation constraints', 'Weak entity sets', 'ER to relational mapping', 'Referential integrity'],
            book_ref: 'Navathe / Korth',
            channel_ref: 'Gate Smashers'
          },
          {
            name: 'Relational Algebra, Tuple Calculus and SQL',
            description: 'Selection, projection, joins, division, TRC, SQL queries, GROUP BY, HAVING, and correlated subqueries.',
            objectives: ['Translate relational algebra to SQL and vice versa', 'Trace nested EXISTS/ALL/ANY SQL queries'],
            subtopics: ['Relational algebra operators', 'Natural and outer joins', 'SQL aggregation & HAVING', 'Correlated subqueries'],
            book_ref: 'Raghu Ramakrishnan / Korth',
            channel_ref: 'Gate Smashers'
          }
        ]
      },
      {
        name: 'Design Theory, Indexing and Transactions',
        topics: [
          {
            name: 'Functional Dependencies and Normalisation',
            description: 'Attribute closure, Armstrong’s axioms, canonical cover, 1NF/2NF/3NF/BCNF, and lossless/dependency-preserving decompositions.',
            objectives: ['Find all candidate keys of a relation', 'Check highest normal form and lossless join property'],
            subtopics: ['Attribute closure & candidate keys', 'Minimal cover', '2NF, 3NF, BCNF', 'Lossless join & dependency preservation'],
            book_ref: 'Korth / Navathe',
            channel_ref: 'Gate Smashers'
          },
          {
            name: 'Transactions and Concurrency Control',
            description: 'ACID properties, conflict serializability, view serializability, 2PL, strict 2PL, and timestamp ordering.',
            objectives: ['Test conflict serializability via precedence graph', 'Check recoverability and cascadelessness'],
            subtopics: ['ACID properties', 'Conflict & view serializability', 'Two-Phase Locking (2PL)', 'Deadlock in DBMS'],
            book_ref: 'Korth',
            channel_ref: 'Gate Smashers'
          },
          {
            name: 'File Organisation, Indexing and B+ Trees',
            description: 'Primary/clustering/secondary indexes, B-trees, and B+ tree order calculations.',
            objectives: ['Calculate order of B/B+ tree nodes from block size', 'Count block accesses in indexed lookups'],
            subtopics: ['Dense and sparse indexes', 'B-tree vs B+ tree', 'Node order calculation'],
            book_ref: 'Navathe / Ramakrishnan',
            channel_ref: 'Gate Smashers'
          }
        ]
      }
    ]
  },
  {
    code: 'CN',
    name: 'Computer Networks',
    description: 'OSI/TCP-IP models, data link protocols, IP addressing, routing, TCP/UDP congestion control, and application protocols.',
    units: [
      {
        name: 'Physical, Link and Network Layers',
        topics: [
          {
            name: 'OSI, TCP/IP and Switching',
            description: 'Protocol layering, circuit vs packet switching, transmission delay, propagation delay, and queuing.',
            objectives: ['Compute end-to-end packet delay', 'Compare datagram and virtual-circuit switching'],
            subtopics: ['OSI vs TCP/IP layers', 'Transmission vs propagation delay', 'Circuit vs packet switching'],
            book_ref: 'Kurose & Ross / Forouzan',
            channel_ref: 'Gate Smashers'
          },
          {
            name: 'Data Link Layer, Framing, Error Control and MAC',
            description: 'CRC, Hamming distance, Stop-and-Wait, Go-Back-N, Selective Repeat, ALOHA, and CSMA/CD.',
            objectives: ['Compute flow control efficiency 1/(1+2a)', 'Calculate minimum frame size in CSMA/CD'],
            subtopics: ['CRC and Hamming code', 'Stop-and-Wait, GBN, SR', 'Pure/Slotted ALOHA', 'CSMA/CD & Ethernet'],
            book_ref: 'Tanenbaum / Forouzan',
            channel_ref: 'Gate Smashers'
          },
          {
            name: 'IP Addressing, Subnetting and Routing',
            description: 'IPv4 header, fragmentation, CIDR, subnetting, ARP, NAT, RIP, OSPF, and BGP.',
            objectives: ['Perform CIDR subnetting and route aggregation', 'Trace distance-vector vs link-state routing'],
            subtopics: ['CIDR and subnetting', 'IPv4 fragmentation', 'ARP, DHCP, ICMP', 'Distance vector & link state routing'],
            book_ref: 'Kurose & Ross',
            channel_ref: 'Gate Smashers'
          }
        ]
      },
      {
        name: 'Transport and Application Layers',
        topics: [
          {
            name: 'TCP, UDP and Congestion Control',
            description: 'UDP vs TCP headers, 3-way handshake, sequence/ack numbers, AIMD, slow start, and congestion avoidance.',
            objectives: ['Trace TCP cwnd across RTTs with timeouts/triple dup ACKs', 'Compute wrap-around time and throughput'],
            subtopics: ['TCP 3-way handshake', 'Flow control (rwnd)', 'Congestion control (cwnd, slow start, AIMD)', 'TCP timers'],
            book_ref: 'Kurose & Ross',
            channel_ref: 'Gate Smashers'
          },
          {
            name: 'Application Layer Protocols',
            description: 'DNS hierarchy, HTTP persistent/non-persistent, SMTP, FTP, and POP3/IMAP.',
            objectives: ['Compute HTTP object fetch time', 'Understand iterative vs recursive DNS queries'],
            subtopics: ['DNS resolution', 'HTTP/1.1 persistent vs non-persistent', 'SMTP, POP3, IMAP'],
            book_ref: 'Kurose & Ross',
            channel_ref: 'Gate Smashers'
          }
        ]
      }
    ]
  },
  {
    code: 'GA',
    name: 'General Aptitude',
    description: 'Verbal aptitude, quantitative aptitude, analytical aptitude, and spatial aptitude (15 marks in GATE).',
    units: [
      {
        name: 'A. Numerical Computation',
        topics: [
          {
            name: 'Percentages, Ratios and Averages',
            description: 'Fractions, decimals, direct and inverse proportion, successive percentages, averages, weighted averages, and mixtures.',
            objectives: ['Convert fractions/ratios/percentages fluently', 'Compute weighted averages and alligation ratios'],
            subtopics: ['Fractions and decimals', 'Ratio, direct & inverse proportion', 'Percentage increase, decrease & successive change', 'Averages, weighted mean & mixtures'],
            book_ref: 'RS Aggarwal / Standard Aptitude',
            channel_ref: 'NPTEL / GATE Aptitude'
          },
          {
            name: 'Profit, Loss, Discount and Interest',
            description: 'Cost price, selling price, marked price discounts, simple interest, and compound interest growth.',
            objectives: ['Relate markup, discount, and profit percentage', 'Compute simple and compound interest accurately'],
            subtopics: ['Profit, loss and discount', 'Simple interest', 'Compound interest and CI−SI difference'],
            book_ref: 'RS Aggarwal / Standard Aptitude',
            channel_ref: 'GATE Aptitude'
          },
          {
            name: 'Time, Work, Speed and Data Interpretation',
            description: 'Combined work rates, pipes and cisterns, speed-distance-time, relative speed, trains, and boats.',
            objectives: ['Use work-rate reciprocals for workers and pipes', 'Solve relative speed problems for trains and streams'],
            subtopics: ['Time, work and pipes/cisterns', 'Speed, distance, time & average speed', 'Relative speed, trains and boats'],
            book_ref: 'Standard Aptitude',
            channel_ref: 'GATE Aptitude'
          },
          {
            name: 'Powers, Logarithms and Number Properties',
            description: 'Laws of exponents, logarithm identities, divisibility rules, remainders, and arithmetic/geometric series.',
            objectives: ['Simplify exponential and logarithmic expressions', 'Find modular remainders and series sums'],
            subtopics: ['Powers and exponents', 'Laws of logarithms', 'Divisibility and remainders', 'Number, AP & GP series'],
            book_ref: 'Standard Quantitative Aptitude',
            channel_ref: 'GATE Aptitude'
          }
        ]
      },
      {
        name: 'B & E. Permutations, Combinations & Elementary Probability',
        topics: [
          {
            name: 'Permutations, Combinations and Binomial Basics',
            description: 'Fundamental counting principle, factorials, nPr, nCr, repeated-item arrangements, circular arrangements, and binomial expansion.',
            objectives: ['Distinguish ordered arrangements from unordered selections', 'Count multiset and circular permutations'],
            subtopics: ['Counting principle and factorials', 'Permutations and combinations', 'Arrangements with repetition & circular order', 'Basic binomial expansion'],
            book_ref: 'Standard Quantitative Aptitude',
            channel_ref: 'GATE Aptitude'
          },
          {
            name: 'Elementary Probability Rules',
            description: 'Sample space, basic probability, complementary events, addition/multiplication laws, conditional probability, and independence.',
            objectives: ['Compute event probabilities via counting', 'Apply conditional probability and independence rules'],
            subtopics: ['Sample space, events & complements', 'Addition and multiplication rules', 'Conditional probability & independence', 'Counting-based probability'],
            book_ref: 'Standard Quantitative Aptitude',
            channel_ref: 'GATE Aptitude'
          }
        ]
      },
      {
        name: 'C. Geometry and Mensuration',
        topics: [
          {
            name: '2D Geometry: Lines, Triangles, Polygons and Circles',
            description: 'Lines and angles, triangle properties, Pythagoras theorem, similarity, congruence, quadrilaterals, polygons, circles, and 2D perimeter/area.',
            objectives: ['Apply angle sum, similarity, and Pythagoras theorem', 'Calculate circle, sector, and polygon areas'],
            subtopics: ['Lines, angles and triangles (Pythagoras, similarity)', 'Quadrilaterals and regular polygons', 'Circles, sectors, perimeter and area'],
            book_ref: 'Standard Geometry & Mensuration',
            channel_ref: 'GATE Aptitude'
          },
          {
            name: '3D Mensuration: Area, Surface Area and Volume',
            description: 'Surface area, lateral area, and volumes of cubes, cuboids, cylinders, cones, spheres, and 2D-to-3D geometric relationships.',
            objectives: ['Compute TSA, CSA, and volumes of standard 3D solids', 'Solve solid-recasting and 2D/3D slicing problems'],
            subtopics: ['Cubes and cuboids', 'Cylinders and cones', 'Spheres, hemispheres and 2D/3D relationships'],
            book_ref: 'Standard Mensuration',
            channel_ref: 'GATE Aptitude'
          }
        ]
      },
      {
        name: 'D & F. Elementary Statistics & Data Interpretation',
        topics: [
          {
            name: 'Elementary Statistics: Mean, Median, Mode and Standard Deviation',
            description: 'Arithmetic mean, weighted mean, median, mode, range, variance, standard deviation, and frequency distributions.',
            objectives: ['Compute central tendency and spread measures', 'Analyze effect of linear scaling/shifting on mean and SD'],
            subtopics: ['Arithmetic & weighted mean, median, mode', 'Range, variance and standard deviation', 'Basic frequency distribution'],
            book_ref: 'Standard Statistics & Aptitude',
            channel_ref: 'GATE Aptitude'
          },
          {
            name: 'Data Interpretation: Tables, Bar, Pie and Line Charts',
            description: 'Percentage change, ratio comparisons, table averages, bar graphs, pie charts, line graphs, and multi-chart DI calculations.',
            objectives: ['Extract ratios, growth rates, and sector angles accurately', 'Solve combined multi-chart GATE DI problems'],
            subtopics: ['Tabular data & percentage change', 'Bar graphs & line graphs', 'Pie charts & combined data interpretation'],
            book_ref: 'Standard DI Practice',
            channel_ref: 'GATE Aptitude'
          }
        ]
      },
      {
        name: 'Analytical, Spatial & Verbal Aptitude (Conceptual)',
        topics: [
          {
            name: 'Logical Reasoning and Spatial Aptitude',
            description: 'Conceptual analytical & spatial reasoning: deduction, induction, analogies, numerical reasoning, spatial transformations, paper folding/cutting, and 2D/3D patterns.',
            objectives: ['Apply deductive rules without logical fallacies', 'Visualize 2D/3D rotations, reflections, and paper folds'],
            subtopics: ['Deduction, induction and analogies', 'Numerical reasoning & sequences', 'Spatial transformations & paper folding/cutting', '2D and 3D visual patterns'],
            book_ref: 'Standard Analytical & Spatial Aptitude',
            channel_ref: 'GATE Aptitude'
          },
          {
            name: 'English Grammar, Vocabulary and Reading',
            description: 'Conceptual verbal aptitude: English grammar, vocabulary in context, analogies, narrative sequencing, and reading comprehension.',
            objectives: ['Identify grammar/usage errors accurately', 'Order narrative paragraphs and infer RC arguments'],
            subtopics: ['English grammar and usage', 'Vocabulary and verbal analogies', 'Narrative sequencing', 'Reading comprehension'],
            book_ref: 'Wren & Martin / Standard Verbal',
            channel_ref: 'GATE Aptitude'
          }
        ]
      }
    ]
  }
];

// Preserved & expanded practice questions from existing app (clearly labeled Independently Prepared)
const EXISTING_QUESTIONS = [
  ['Programming and Data Structures', 'Pointers, Arrays, Strings and Structures', 'MCQ', 1, 'Easy', 'int x=10; int *p=&x; *p+=5; printf("%d",x); prints:', ['10', '15', '5', 'Address'], 1, 'p holds the address of x, so *p += 5 dereferences p and adds 5 directly to x (10 + 5 = 15).', ['Option 0 (10) ignores pointer modification.', 'Option 2 (5) is only the increment.', 'Option 3 prints address only if %p and p are passed.'], 'Track where pointer p points before evaluating *p.', 'Confusing p with *p.', 'Pointers, dereferencing'],
  ['Programming and Data Structures', 'Linked Lists, Stacks and Queues', 'MCQ', 1, 'Easy', 'Push 1,2,3; pop; push 4; pop; pop. Which element remains in the stack?', ['1', '2', '3', '4'], 0, 'Stack evolves as: [1] -> [1,2] -> [1,2,3] -> pop 3 -> [1,2] -> push 4 -> [1,2,4] -> pop 4 -> [1,2] -> pop 2 -> [1].', ['3, 4, and 2 were popped in LIFO order.'], 'Trace stack top from right to left.', 'Using FIFO instead of LIFO.', 'Stack LIFO operations'],
  ['Algorithms', 'Searching and Sorting Algorithms', 'MCQ', 1, 'Easy', 'Worst-case time complexity of binary search on n sorted items:', ['O(n)', 'O(log n)', 'O(n log n)', 'O(1)'], 1, 'Each comparison halves the search space from n to n/2, n/4, ..., 1, taking at most floor(log2 n) + 1 steps.', ['O(n) is linear search.', 'O(n log n) is comparison sorting.', 'O(1) only occurs in best case when middle element matches.'], 'Halving search space => O(log n).', 'Mixing best case with worst case.', 'Binary search recurrence'],
  ['Algorithms', 'Asymptotic Analysis and Recurrences', 'MCQ', 2, 'Medium', 'T(n) = 2T(n/2) + n has solution:', ['Θ(n)', 'Θ(n²)', 'Θ(n log n)', 'Θ(log n)'], 2, 'Here a = 2, b = 2, so n^(log_b a) = n^1 = n. Since f(n) = n = Θ(n^(log_b a)), Master Theorem Case 2 gives T(n) = Θ(n log n).', ['Θ(n) misses the log n levels.', 'Θ(n²) overestimates the branching factor.', 'Θ(log n) ignores linear work per level.'], 'Compare f(n) with n^(log_b a).', 'Forgetting the log n factor in Case 2.', 'Master Theorem'],
  ['Algorithms', 'Graph Algorithms (BFS, DFS, MST, Shortest Paths)', 'NAT', 1, 'Easy', 'A connected graph has 12 vertices. Number of edges in its spanning tree:', [], 11, 'Every tree on V vertices has exactly V − 1 edges. With V = 12, edges = 12 − 1 = 11.', [], 'Edges in spanning tree = V − 1.', 'Using V or V + 1.', 'Trees and spanning trees'],
  ['Engineering Mathematics', 'Counting, Recurrences and Generating Functions', 'NAT', 1, 'Easy', 'Number of distinct arrangements of the letters in LEVEL:', [], 30, 'LEVEL has 5 letters: L appears 2 times, E appears 2 times, V appears 1 time. Permutations = 5! / (2! × 2!) = 120 / 4 = 30.', [], 'Multinomial permutation formula: n! / (n1! n2! ...).', 'Forgetting to divide by repeated letter factorials.', 'Multiset permutations'],
  ['Engineering Mathematics', 'Matrices and Determinants', 'NAT', 1, 'Easy', 'Determinant of the matrix [[2,1],[4,3]]:', [], 2, 'For a 2×2 matrix [[a,b],[c,d]], det = ad − bc = (2)(3) − (1)(4) = 6 − 4 = 2.', [], 'ad − bc.', 'Swapping signs on off-diagonal product.', '2×2 determinants'],
  ['Engineering Mathematics', 'Probability and Conditional Probability', 'MCQ', 1, 'Easy', 'Probability that two fair dice sum to 7:', ['1/12', '1/6', '1/9', '5/36'], 1, 'Total outcomes = 6 × 6 = 36. Favourable pairs summing to 7: (1,6),(2,5),(3,4),(4,3),(5,2),(6,1) = 6 outcomes. 6/36 = 1/6.', ['1/12 = 3/36.', '1/9 = 4/36.', '5/36 is for sum 6 or 8.'], 'Count pairs (i, 7−i) for i = 1..6.', 'Treating (1,6) and (6,1) as identical.', 'Sample space of dice'],
  ['Digital Logic', 'Number Systems and Complements', 'MCQ', 1, 'Easy', '8-bit two’s complement of −5:', ['11111011', '10000101', '11111010', '00000101'], 0, '+5 in 8-bit binary is 00000101. Inverting bits gives 11111010 (1s complement), and adding 1 yields 11111011.', ['10000101 is sign-magnitude.', '11111010 is 1s complement.', '00000101 is +5.'], 'Copy bits from right up to first 1, invert remaining bits.', 'Stopping at 1s complement.', '2s complement representation'],
  ['Digital Logic', 'Sequential Circuits, Flip-Flops and Counters', 'NAT', 1, 'Easy', 'Minimum flip-flops needed for a mod-10 counter:', [], 4, 'k flip-flops can represent up to 2^k states. We need 2^k ≥ 10. Since 2^3 = 8 < 10 and 2^4 = 16 ≥ 10, minimum k = 4.', [], 'ceil(log2 N).', 'Using floor(log2 10) = 3.', 'Mod-N counters'],
  ['Computer Organization and Architecture', 'Cache and Memory Hierarchy', 'NAT', 2, 'Medium', 'A cache has 64 lines and is 2-way set associative. Number of sets:', [], 32, 'Number of sets = (Total cache lines) / (Associativity) = 64 / 2 = 32 sets.', [], 'Sets = Lines / k.', 'Multiplying 64 × 2 instead of dividing.', 'Set-associative cache mapping'],
  ['Theory of Computation', 'Context-Free Grammars and Pushdown Automata', 'MCQ', 1, 'Easy', 'The language {aⁿbⁿ | n ≥ 0} is:', ['Regular', 'Context-free but not regular', 'Not context-free', 'Finite'], 1, 'A finite automaton cannot match an unbounded count of a’s with b’s (violates Pumping Lemma for regular languages), whereas a PDA can push a’s and pop on b’s, making it DCFL/CFL.', ['Not regular because unbounded memory is needed.', 'Not finite because n ≥ 0 is infinite.'], 'Matching two unbounded counts => CFL (not regular).', 'Confusing {a^n b^n} with {a^n b^n c^n}.', 'Chomsky hierarchy'],
  ['Theory of Computation', 'Regular Expressions and Finite Automata (DFA/NFA)', 'NAT', 2, 'Medium', 'Minimum DFA states for binary strings ending in 01:', [], 3, 'States represent longest matched suffix of "01": q0 (initial / ended in 1 not preceded by 0), q1 (last symbol was 0), q2 (last two symbols were 01, accepting). Minimum = 3.', [], 'States = length of pattern + 1 when no overlap needed.', 'Adding an extra redundant initial state (4 instead of 3).', 'DFA state minimisation'],
  ['Compiler Design', 'Syntax Analysis (LL and LR Parsing)', 'MCQ', 1, 'Easy', 'Which one is a bottom-up parser?', ['LL(1)', 'Recursive descent', 'SLR(1)', 'Predictive parser'], 2, 'SLR(1) stands for Simple LR(1), a shift-reduce bottom-up parser. LL(1), recursive descent, and predictive parsers are all top-down.', ['LL(1), recursive descent, and predictive parsers are top-down.'], 'LR family = Bottom-up; LL family = Top-down.', 'Mixing LR and LL.', 'Parser classification'],
  ['Operating Systems', 'CPU Scheduling', 'MCQ', 2, 'Medium', 'P1, P2, P3 arrive at 0 with bursts 5, 3, 2. Average waiting time under SJF:', ['2.33', '3.33', '4.33', '5.33'], 0, 'Non-preemptive SJF orders by shortest burst: P3 (2), P2 (3), P1 (5). Waiting times: P3 = 0, P2 = 2, P1 = 2 + 3 = 5. Average = (0 + 2 + 5)/3 = 7/3 ≈ 2.33.', ['3.33, 4.33, 5.33 correspond to non-optimal orderings.'], 'Sort burst times ascending when all arrive at t=0.', 'Including burst time in waiting time.', 'SJF scheduling'],
  ['Operating Systems', 'Deadlocks', 'MCQ', 1, 'Easy', 'Which is NOT a necessary condition for deadlock?', ['Mutual exclusion', 'Hold and wait', 'Circular wait', 'Preemption'], 3, 'The four Coffman conditions necessary for deadlock are Mutual Exclusion, Hold and Wait, No Preemption, and Circular Wait. Allowing preemption prevents deadlock.', ['Mutual exclusion, Hold and wait, and Circular wait are all necessary.'], 'Remember: NO preemption is required for deadlock.', 'Misreading "Preemption" as "No preemption".', 'Coffman conditions'],
  ['Operating Systems', 'Memory Management and Virtual Memory', 'NAT', 1, 'Easy', 'Page size 4 KB: bits used for the page offset:', [], 12, '4 KB = 4 × 1024 bytes = 2^2 × 2^10 = 2^12 bytes. Addressing 2^12 bytes within a page requires 12 offset bits.', [], 'Offset bits = log2(page size in bytes).', 'Using log2(4) = 2 instead of 4096.', 'Paging address translation'],
  ['Databases', 'Functional Dependencies and Normalisation', 'MCQ', 2, 'Medium', 'R(A,B,C) with A→B and B→C, key A. Highest normal form:', ['1NF', '2NF', '3NF', 'BCNF'], 1, 'Candidate key is A. Prime attribute is A; non-prime attributes are B and C. B→C is a transitive dependency between non-prime attributes, violating 3NF. Since A is single-attribute key, no partial dependency exists, so it is in 2NF.', ['Not 3NF/BCNF because B is not a superkey and C is non-prime.'], 'Check 2NF (partial), 3NF (transitive), BCNF (LHS superkey).', 'Assuming single-attribute key implies 3NF.', 'Normalisation forms'],
  ['Databases', 'Relational Algebra, Tuple Calculus and SQL', 'MCQ', 1, 'Easy', 'Which SQL clause filters groups after GROUP BY?', ['WHERE', 'HAVING', 'ORDER BY', 'DISTINCT'], 1, 'WHERE filters individual rows before grouping; HAVING filters grouped rows after GROUP BY and aggregation.', ['WHERE acts before GROUP BY.', 'ORDER BY sorts output.', 'DISTINCT removes duplicates.'], 'WHERE = rows; HAVING = groups.', 'Using aggregate conditions in WHERE.', 'SQL execution order'],
  ['Computer Networks', 'IP Addressing, Subnetting and Routing', 'NAT', 1, 'Easy', 'Usable host addresses in a /26 subnet:', [], 62, 'Host bits = 32 − 26 = 6. Total addresses = 2^6 = 64. Subtracting network and broadcast addresses gives 64 − 2 = 62 usable hosts.', [], '2^(32−n) − 2.', 'Forgetting to subtract 2.', 'CIDR subnetting'],
  ['Computer Networks', 'TCP, UDP and Congestion Control', 'MCQ', 1, 'Easy', 'Which protocol is connectionless?', ['TCP', 'UDP', 'FTP', 'SMTP'], 1, 'UDP sends datagrams without establishing a connection handshake. TCP (and FTP/SMTP running over TCP) are connection-oriented.', ['TCP, FTP, and SMTP rely on connection-oriented TCP.'], 'UDP = User Datagram Protocol (connectionless).', 'Confusing application protocols with UDP.', 'Transport protocols'],
  ['General Aptitude', 'Percentages, Ratios and Averages', 'MCQ', 1, 'Easy', 'A price rises 20% then falls 20%. Net change:', ['No change', '4% decrease', '4% increase', '2% decrease'], 1, 'Let initial price be 100. After +20%: 120. After −20%: 120 × 0.8 = 96. Net change = −4% (4% decrease).', ['Equal % rise and fall always yields a net decrease of (x²/100)%.'], 'Formula: a + b + ab/100 = 20 − 20 − 400/100 = −4%.', 'Assuming +20% and −20% cancel out.', 'Successive percentage change'],
  ['Programming and Data Structures', 'Binary Heaps and Hashing', 'NAT', 1, 'Easy', 'Height (in edges) of a complete binary max-heap with 15 nodes:', [], 3, 'Height in edges of a complete binary tree with n nodes is floor(log2 n). floor(log2 15) = 3.', [], 'floor(log2 n) for edges; ceil(log2(n+1)) for levels.', 'Counting nodes on root-to-leaf path (4) instead of edges (3).', 'Complete binary trees'],
  ['Programming and Data Structures', 'Trees, BST and AVL Trees', 'MCQ', 1, 'Easy', 'Inorder traversal of a BST gives keys in:', ['Descending order', 'Ascending order', 'Level order', 'Random order'], 1, 'BST property guarantees Left ≤ Root < Right, so Left → Root → Right (inorder) outputs keys in non-decreasing (ascending) order.', ['Reverse inorder gives descending order.'], 'L-N-R visits smaller keys first.', 'Confusing preorder with inorder.', 'BST traversals'],
  ['Algorithms', 'Searching and Sorting Algorithms', 'MCQ', 1, 'Easy', 'Worst-case time of quicksort (first element pivot) on already sorted input:', ['O(n)', 'O(n log n)', 'O(n²)', 'O(log n)'], 2, 'Choosing the first element on sorted input creates partitions of size 0 and n−1 at every step: T(n) = T(n−1) + Θ(n) = Θ(n²).', ['O(n log n) is average/best case with balanced partitions.'], 'Unbalanced partition => O(n²).', 'Assuming sorted input is best case for quicksort.', 'Quicksort worst case'],
  ['Engineering Mathematics', 'Sets, Relations, Functions and Lattices', 'NAT', 1, 'Easy', 'Number of relations on a set with 3 elements:', [], 512, 'A binary relation on A is a subset of A × A. Since |A × A| = 3 × 3 = 9, there are 2^9 = 512 subsets (relations).', [], '2^(n²).', 'Computing 2^3 = 8 instead of 2^(3×3).', 'Counting relations'],
  ['Digital Logic', 'Combinational Circuits', 'NAT', 1, 'Easy', 'Full adder with A=1, B=1, Cin=1. Sum bit:', [], 1, 'Full adder Sum = A ⊕ B ⊕ Cin = 1 ⊕ 1 ⊕ 1 = 1 (Carry-out is also 1).', [], 'Sum = XOR of 3 inputs.', 'Confusing Sum with 0 (which happens when two inputs are 1).', 'Full adder truth table'],
  ['Computer Organization and Architecture', 'ALU, Data Path and Control Unit', 'NAT', 2, 'Medium', 'CPI = 2, clock 1 GHz, 10⁹ instructions. Execution time in seconds:', [], 2, 'CPU time = (IC × CPI) / Clock Rate = (10^9 × 2) / (10^9 Hz) = 2 seconds.', [], 'IC × CPI × cycle time.', 'Misconverting GHz (10^9) vs MHz (10^6).', 'CPU performance equation'],
  ['Operating Systems', 'Memory Management and Virtual Memory', 'NAT', 2, 'Medium', 'FIFO page replacement, 3 frames, reference string 1,2,3,4,1,2. Page faults:', [], 6, 'Frames over time: [1](F), [1,2](F), [1,2,3](F), [4,2,3](F, evicts 1), [4,1,3](F, evicts 2), [4,1,2](F, evicts 3). Total faults = 6.', [], 'Evict the oldest resident page.', 'Evicting most recently used instead of oldest.', 'FIFO page replacement'],
  ['Databases', 'Functional Dependencies and Normalisation', 'MCQ', 1, 'Easy', 'BCNF requires that for every non-trivial FD X→Y, X is a:', ['Prime attribute', 'Superkey', 'Foreign key', 'Candidate attribute'], 1, 'By definition, a relation is in Boyce-Codd Normal Form iff for every non-trivial FD X → Y, the determinant X is a superkey.', ['3NF allows Y to be prime; BCNF requires LHS X to be a superkey.'], 'BCNF: LHS of every non-trivial FD must be a superkey.', 'Relaxing superkey requirement to prime attribute.', 'BCNF definition'],
  ['Computer Networks', 'Data Link Layer, Framing, Error Control and MAC', 'NAT', 2, 'Medium', 'Stop-and-wait with a = Tp/Tt = 1. Efficiency (2 decimals):', [], 0.33, 'Stop-and-wait link utilization η = 1 / (1 + 2a). For a = 1, η = 1 / (1 + 2) = 1/3 ≈ 0.33.', [], 'η = 1 / (1 + 2a).', 'Using 1 / (1 + a) and getting 0.50.', 'Stop-and-wait ARQ efficiency'],
  // Additional verified MSQ & GA practice questions (Independently Prepared)
  ['Operating Systems', 'Deadlocks', 'MSQ', 2, 'Medium', 'Which of the following statements about deadlocks are TRUE? (Select all that apply)', ['A resource allocation graph with a cycle always indicates a deadlock.', 'Banker’s algorithm is a deadlock avoidance technique.', 'Preempting resources violates one of the Coffman conditions.', 'Starvation and deadlock are identical concepts.'], [1, 2], 'Banker’s algorithm avoids deadlock by checking safe states; preemption prevents the No Preemption Coffman condition. A cycle in a multi-instance RAG is necessary but not sufficient for deadlock, and starvation differs from deadlock.', ['Option 0 is false for multi-instance resources.', 'Option 3 is false: starvation can occur without deadlock.'], 'Check single vs multi-instance RAG carefully.', 'Assuming every cycle in RAG guarantees deadlock.', 'Deadlock avoidance vs detection'],
  ['Databases', 'Transactions and Concurrency Control', 'MSQ', 2, 'Medium', 'Which of the following statements regarding schedules and 2PL are TRUE?', ['Every conflict-serializable schedule is view-serializable.', 'Strict 2PL guarantees conflict serializability and avoids cascading aborts.', 'Every view-serializable schedule is conflict-serializable.', 'A precedence graph with a cycle can still be conflict-serializable.'], [0, 1], 'Conflict serializability implies view serializability (but not vice versa when blind writes exist). Strict 2PL holds exclusive locks until commit, guaranteeing conflict serializability and cascadelessness.', ['Option 2 fails with blind writes.', 'Option 3 is false by definition of precedence graph.'], 'CS ⊂ VS; Strict 2PL => CS + Cascadeless.', 'Assuming CS == VS.', 'Serializability hierarchy'],
  ['General Aptitude', 'Time, Work, Speed and Data Interpretation', 'NAT', 1, 'Easy', 'A car travels from A to B at 40 km/h and returns from B to A at 60 km/h. Average speed (in km/h) for the whole trip:', [], 48, 'For equal distances at speeds x and y, average speed = 2xy / (x + y) = (2 × 40 × 60) / (40 + 60) = 4800 / 100 = 48 km/h.', [], 'Harmonic mean 2xy/(x+y) for equal distances.', 'Taking arithmetic mean (40+60)/2 = 50.', 'Average speed']
];

const FORMULAS_SEED = [
  ['Engineering Mathematics', 'Eigenvalues and Eigenvectors', 'Trace and Determinant Eigenvalue Identities', '∑λᵢ = trace(A),  ∏λᵢ = det(A)', 'Sum of eigenvalues equals the diagonal trace; product of eigenvalues equals the determinant.'],
  ['Engineering Mathematics', 'Probability and Random Variables', 'Bayes’ Theorem', 'P(A|B) = P(B|A)·P(A) / P(B)', 'Computes posterior probability from prior and likelihood.'],
  ['Engineering Mathematics', 'Random Variables and Distributions', 'Binomial Distribution', 'E[X] = np,  Var(X) = np(1−p)', 'Mean and variance for n independent Bernoulli trials with success probability p.'],
  ['Discrete Mathematics', 'Sets, Relations, Functions and Lattices', 'Total Relations on Finite Set', '2^(n²)', 'Number of binary relations on an n-element set A (subsets of A × A).'],
  ['Discrete Mathematics', 'Graph Theory, Matching and Colouring', 'Euler’s Planar Graph Formula', 'V − E + F = 2 (connected planar graph)', 'Relates vertices V, edges E, and faces F; implies E ≤ 3V − 6 for simple planar graphs (V ≥ 3).'],
  ['Digital Logic', 'Number Systems and Complements', 'n-bit 2’s Complement Range', '[−2^(n−1),  2^(n−1) − 1]', 'Signed integer range representable in n bits using two’s complement.'],
  ['Computer Organization and Architecture', 'ALU, Data Path and Control Unit', 'CPU Execution Time', 'CPU Time = IC × CPI × Clock Cycle Time', 'Core processor performance equation relating instruction count, CPI, and clock rate.'],
  ['Computer Organization and Architecture', 'Cache and Memory Hierarchy', 'Average Memory Access Time (AMAT)', 'AMAT = Hit Time + Miss Rate × Miss Penalty', 'Expected memory access latency across cache hierarchy.'],
  ['Programming and Data Structures', 'Binary Heaps and Hashing', 'Complete Binary Heap Height', 'h = ⌊log₂ n⌋ (in edges)', 'Height of a complete binary heap with n nodes; Build-Heap runs in Θ(n).'],
  ['Algorithms', 'Asymptotic Analysis and Recurrences', 'Master Theorem Summary', 'Compare f(n) with n^(log_b a)', 'Case 1: f(n) smaller -> Θ(n^(log_b a)); Case 2: equal -> Θ(n^(log_b a) log n); Case 3: larger -> Θ(f(n)).'],
  ['Operating Systems', 'Memory Management and Virtual Memory', 'Effective Access Time (Paging + TLB)', 'EAT = h(t_TLB + t_mem) + (1−h)(t_TLB + 2·t_mem)', 'Single-level page table effective memory access time with TLB hit ratio h.'],
  ['Computer Networks', 'Data Link Layer, Framing, Error Control and MAC', 'Stop-and-Wait Utilization', 'η = 1 / (1 + 2a),  where a = Tp / Tt', 'Channel efficiency where Tp is propagation delay and Tt is transmission time.'],
  ['Computer Networks', 'IP Addressing, Subnetting and Routing', 'Usable Hosts in /n Subnet', '2^(32 − n) − 2', 'Number of assignable host IPs excluding network and broadcast addresses (for n ≤ 30).'],
  ['General Aptitude', 'Percentages, Ratios and Averages', 'Successive Percentage Change', 'Net % = a + b + (ab / 100)', 'Combined effect of two successive percentage changes a% and b%.']
];

const CONCEPTS_SEED = [
  ['Programming and Data Structures', 'Pointers, Arrays, Strings and Structures', 'Array-Pointer Equivalence', 'a[i] is identically *(a + i); an array name decays to a pointer to its first element in most expressions (except sizeof and &).'],
  ['Algorithms', 'Graph Algorithms (BFS, DFS, MST, Shortest Paths)', 'Dijkstra vs Bellman-Ford', 'Dijkstra requires non-negative edge weights and runs in O((V+E) log V) with a binary heap; Bellman-Ford supports negative weights and detects negative cycles in O(VE).'],
  ['Theory of Computation', 'Turing Machines and Decidability', 'Chomsky Language Containment', 'Regular ⊂ DCFL ⊂ CFL ⊂ Decidable (Recursive) ⊂ Recursively Enumerable (RE).'],
  ['Compiler Design', 'Syntax Analysis (LL and LR Parsing)', 'LR Parser Hierarchy', 'LR(0) ⊂ SLR(1) ⊂ LALR(1) ⊂ LR(1) in terms of grammar recognition power; all are deterministic bottom-up parsers.'],
  ['Operating Systems', 'Deadlocks', 'Coffman Deadlock Conditions', 'All four must hold simultaneously for deadlock: Mutual Exclusion, Hold and Wait, No Preemption, and Circular Wait.'],
  ['Databases', 'Functional Dependencies and Normalisation', 'BCNF vs 3NF', 'Every BCNF relation is in 3NF, and BCNF is always lossless-join decomposable, though not always dependency-preserving (unlike 3NF).'],
  ['Computer Networks', 'TCP, UDP and Congestion Control', 'TCP Congestion Window', 'Slow Start increases cwnd exponentially per RTT until ssthresh; Congestion Avoidance increases cwnd linearly (AIMD).']
];

// Verified top YouTube GATE CS playlists & lectures per subject (all fetched & verified)
const OFFICIAL_RESOURCES_VIDEOS = [
  ['Engineering Mathematics', 'GO Classes — Discrete Mathematics GATE CSE Revision & PYQs', 'Deepak Poonia & Sachin Mittal', 'GO Classes (YouTube)', 'https://www.youtube.com/playlist?list=PLIPZ2_p3RNHgjPQN2GtCVOCgrkH2zCkSU', 'Verified YouTube Playlist'],
  ['Engineering Mathematics', 'Dr. Gajendra Purohit — Discrete Mathematics Full Lectures', 'Dr. Gajendra Purohit', 'Dr. Gajendra Purohit (YouTube)', 'https://www.youtube.com/playlist?list=PLU6SqdYcYsfJ27O0dvuMwafS3X8CecqUg', 'Verified YouTube Playlist'],
  ['Engineering Mathematics', 'Dr. Gajendra Purohit — GATE Engineering Mathematics Complete Playlist', 'Dr. Gajendra Purohit', 'Dr. Gajendra Purohit (YouTube)', 'https://www.youtube.com/playlist?list=PLIU86IV5HmhTa-f_lO2s6_CfDuDOZuQmr', 'Verified YouTube Playlist'],
  ['Digital Logic', 'Neso Academy — Digital Electronics & Logic Design Complete Playlist', 'Neso Academy Faculty', 'Neso Academy (YouTube)', 'https://www.youtube.com/playlist?list=PLwjK_iyK4LLBC_so3odA64E2MLgIRKafl', 'Verified YouTube Playlist'],
  ['Computer Organization and Architecture', 'Vishwadeep Gothi — GATE COA 2.0 Complete Course Playlist', 'Prof. Vishwadeep Gothi', 'Unacademy CS / Vishwadeep Gothi (YouTube)', 'https://www.youtube.com/playlist?list=PLG9aCp4uE-s0xddCBjwMDnEVyc523WbA2', 'Verified YouTube Playlist'],
  ['Computer Organization and Architecture', 'Gate Smashers — Computer Organization & Architecture Playlist', 'Varun Singla', 'Gate Smashers (YouTube)', 'https://www.youtube.com/playlist?list=PLxCzCOWd7aiHqU4HKL7-SITyuSIcD93id', 'Verified YouTube Playlist'],
  ['Computer Organization and Architecture', 'Neso Academy — Computer Organization & Architecture Full Course', 'Neso Academy Faculty', 'Neso Academy (YouTube)', 'https://www.youtube.com/playlist?list=PLBlnK6fEyqRgxGYoYOCoF3Fmivsqd5ZCm', 'Verified YouTube Playlist'],
  ['Programming and Data Structures', 'Gate Smashers — C Programming Complete GATE Playlist', 'Varun Singla', 'Gate Smashers (YouTube)', 'https://www.youtube.com/playlist?list=PLxCzCOWd7aiGmiGl_DOuRMJYG8tOVuapB', 'Verified YouTube Playlist'],
  ['Programming and Data Structures', 'Gate Smashers — Data Structures Complete GATE Playlist', 'Varun Singla', 'Gate Smashers (YouTube)', 'https://www.youtube.com/playlist?list=PLxCzCOWd7aiEwaANNt3OqJPVIxwp2ebiT', 'Verified YouTube Playlist'],
  ['Algorithms', 'Abdul Bari — Algorithms Complete Master Playlist', 'Prof. Abdul Bari', 'Abdul Bari (YouTube)', 'https://www.youtube.com/watch?v=0IAPZzGSbME&list=PLDN4rrl48XKpZkf03iYFl-O29szjTrs_O', 'Verified YouTube Playlist'],
  ['Algorithms', 'Gate Smashers — Design & Analysis of Algorithms (DAA) Playlist', 'Varun Singla', 'Gate Smashers (YouTube)', 'https://www.youtube.com/playlist?list=PLxCzCOWd7aiHcmS4i14bI0VrMbZTUvlTa', 'Verified YouTube Playlist'],
  ['Theory of Computation', 'Amit Khurana — Theory of Computation (TOC) Complete GATE CSE Playlist', 'Amit Khurana', 'Amit Khurana (YouTube)', 'https://www.youtube.com/playlist?list=PLC36xJgs4dxGvebewU4z2CZYo-8nB93E7', 'Verified YouTube Playlist'],
  ['Compiler Design', 'Gate Smashers — Compiler Design Complete GATE Playlist', 'Varun Singla', 'Gate Smashers (YouTube)', 'https://www.youtube.com/playlist?list=PLxCzCOWd7aiEKtKSIHYusizkESC42diyc', 'Verified YouTube Playlist'],
  ['Compiler Design', 'Neso Academy — Compiler Design Complete Course', 'Neso Academy Faculty', 'Neso Academy (YouTube)', 'https://www.youtube.com/playlist?list=PLBlnK6fEyqRdfcdCHyXWJkZ_bB46d5c64', 'Verified YouTube Playlist'],
  ['Operating Systems', 'Gate Smashers — Operating System Complete GATE Playlist', 'Varun Singla', 'Gate Smashers (YouTube)', 'https://www.youtube.com/playlist?list=PLxCzCOWd7aiGz9donHRrE9I3Mwn6XdP8p', 'Verified YouTube Playlist'],
  ['Operating Systems', 'Neso Academy — Operating Systems Complete Playlist', 'Neso Academy Faculty', 'Neso Academy (YouTube)', 'https://www.youtube.com/playlist?list=PLBlnK6fEyqRDnDgmTwkMRvShumJPx5kfn', 'Verified YouTube Playlist'],
  ['Databases', 'Amit Khurana — DBMS Complete GATE CSE Playlist', 'Amit Khurana', 'Amit Khurana (YouTube)', 'https://www.youtube.com/playlist?list=PLC36xJgs4dxGcz7nZaxGxxmbJrcgDXhFk', 'Verified YouTube Playlist'],
  ['Computer Networks', 'Amit Khurana — Computer Networks Complete GATE CSE Playlist', 'Amit Khurana', 'Amit Khurana (YouTube)', 'https://www.youtube.com/playlist?list=PLC36xJgs4dxHT-TxTy3U1slr5RaBJGaLd', 'Verified YouTube Playlist'],
  ['General Aptitude', 'Amit Khurana — General Aptitude Complete GATE Playlist', 'Amit Khurana', 'Amit Khurana (YouTube)', 'https://www.youtube.com/playlist?list=PLC36xJgs4dxE43Au1FGRQvwHTr7NbgDCS', 'Verified YouTube Playlist']
];

function seedDatabase(db) {
  // Seed default configurable syllabus metadata (GATE 2026 baseline, configurable for GATE 2028)
  const insSetting = db.prepare("INSERT OR IGNORE INTO app_settings (key, value) VALUES (?, ?)");
  insSetting.run('syllabus_version', 'GATE 2026 Official CS Syllabus Reference (Configurable for GATE 2028)');
  insSetting.run('syllabus_year', '2026');
  insSetting.run('target_exam_year', '2028');

  // 1. Create initial admin account only when users table is empty
  const userCount = db.prepare('SELECT COUNT(*) AS c FROM users').get().c;
  let adminId = null;
  if (userCount === 0) {
    const res = db.prepare(`
      INSERT INTO users (username, email, password_hash, role, full_name)
      VALUES (?, ?, ?, 'admin', ?)
    `).run('admin', 'admin@gateprep.local', hashPassword('Admin@2028'), 'Platform Administrator');
    adminId = Number(res.lastInsertRowid);
    db.prepare('INSERT OR IGNORE INTO study_plans (user_id) VALUES (?)').run(adminId);
  } else {
    const adm = db.prepare("SELECT id FROM users WHERE role = 'admin' ORDER BY id LIMIT 1").get();
    adminId = adm ? adm.id : null;
  }

  // 2. Safe migration: unify legacy 'Discrete Mathematics' subject into 'Engineering Mathematics'
  const emRow = db.prepare("SELECT id FROM subjects WHERE code = 'EM'").get();
  const dmRow = db.prepare("SELECT id FROM subjects WHERE code = 'DM'").get();
  if (emRow && dmRow) {
    db.exec('BEGIN');
    try {
      const dmUnits = db.prepare('SELECT id, name FROM units WHERE subject_id = ?').all(dmRow.id);
      for (const u of dmUnits) {
        const newUName = u.name.startsWith('Discrete Mathematics:') ? u.name : `Discrete Mathematics: ${u.name}`;
        db.prepare('UPDATE units SET subject_id = ?, name = ? WHERE id = ?').run(emRow.id, newUName, u.id);
      }
      ['topics', 'questions', 'formulas', 'concepts', 'videos', 'notes', 'uploaded_resources', 'pyq_topic_mappings', 'error_notebook', 'study_resources'].forEach(tbl => {
        db.prepare(`UPDATE ${tbl} SET subject_id = ? WHERE subject_id = ?`).run(emRow.id, dmRow.id);
      });
      db.prepare('DELETE FROM subjects WHERE id = ?').run(dmRow.id);
      db.exec('COMMIT');
    } catch (e) {
      db.exec('ROLLBACK');
      throw e;
    }
  }

  // Seed/Update Subjects, Units, Topics, Subtopics
  const insSubj = db.prepare('INSERT OR IGNORE INTO subjects (code, name, description, is_provisional, syllabus_label, order_idx) VALUES (?, ?, ?, 1, ?, ?)');
  const updSubjOrder = db.prepare('UPDATE subjects SET order_idx = ?, description = ? WHERE id = ?');
  const getSubj = db.prepare('SELECT id FROM subjects WHERE name = ?');
  const insUnit = db.prepare('INSERT OR IGNORE INTO units (subject_id, name, order_idx) VALUES (?, ?, ?)');
  const updUnitOrder = db.prepare('UPDATE units SET order_idx = ? WHERE id = ?');
  const getUnit = db.prepare('SELECT id FROM units WHERE subject_id = ? AND name = ?');
  const insTopic = db.prepare('INSERT OR IGNORE INTO topics (unit_id, subject_id, name, description, objectives_json, subtopics_json, book_ref, channel_ref, order_idx) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?)');
  const updTopicSub = db.prepare('UPDATE topics SET unit_id = ?, subtopics_json = ?, order_idx = ? WHERE id = ?');
  const getTopic = db.prepare('SELECT id FROM topics WHERE subject_id = ? AND name = ?');
  const insSubtopic = db.prepare('INSERT OR IGNORE INTO subtopics (topic_id, name, order_idx) VALUES (?, ?, ?)');

  const subjectIds = {};
  const topicIds = {};

  SYLLABUS_DATA.forEach((subj, sIdx) => {
    insSubj.run(subj.code, subj.name, subj.description, 'Provisional (GATE 2027 Official CS Syllabus)', sIdx);
    const sId = getSubj.get(subj.name).id;
    updSubjOrder.run(sIdx, subj.description, sId);
    subjectIds[subj.name] = sId;

    let tOrder = 0;
    subj.units.forEach((unit, uIdx) => {
      insUnit.run(sId, unit.name, uIdx);
      const uId = getUnit.get(sId, unit.name).id;
      updUnitOrder.run(uIdx, uId);

      unit.topics.forEach(topic => {
        insTopic.run(
          uId, sId, topic.name, topic.description,
          JSON.stringify(topic.objectives), JSON.stringify(topic.subtopics),
          topic.book_ref, topic.channel_ref, tOrder
        );
        const tId = getTopic.get(sId, topic.name).id;
        updTopicSub.run(uId, JSON.stringify(topic.subtopics), tOrder++, tId);
        topicIds[`${subj.name}|${topic.name}`] = { id: tId, unitId: uId, subjectId: sId };

        topic.subtopics.forEach((st, stIdx) => {
          insSubtopic.run(tId, st, stIdx);
        });
      });
    });
  });

  // 3. Seed Practice Questions (idempotent by unique_hash)
  const insQ = db.prepare(`
    INSERT OR IGNORE INTO questions (
      subject_id, unit_id, topic_id, q_type, marks, difficulty, stem, options_json,
      answer_key_json, answer_source, verification_status, source_ref, is_pyq, unique_hash, created_by
    ) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, 'Independently Prepared', 'Independently Prepared', 'GATEPrep Built-in Practice Bank', 0, ?, ?)
  `);
  const getQByHash = db.prepare('SELECT id FROM questions WHERE unique_hash = ?');
  const insOpt = db.prepare('INSERT INTO options (question_id, opt_index, label, text_val, is_correct) VALUES (?, ?, ?, ?, ?)');
  const cntOpt = db.prepare('SELECT COUNT(*) AS c FROM options WHERE question_id = ?');
  const insSol = db.prepare(`
    INSERT OR IGNORE INTO solutions (
      question_id, steps_md, why_correct, why_incorrect_json, shortcut_method,
      common_mistakes, related_concepts, source_type, author_id
    ) VALUES (?, ?, ?, ?, ?, ?, ?, 'Independently Prepared', ?)
  `);

  [...EXISTING_QUESTIONS, ...EXTRA_PRACTICE_QUESTIONS].forEach(item => {
    const [subjName, topicName, qType, marks, diff, stem, opts, ans, whyCorrect, whyIncorrect, shortcut, mistakes, related] = item;
    const ref = topicIds[`${subjName}|${topicName}`];
    if (!ref) return;
    const hash = crypto.createHash('sha256').update(`${subjName}|${qType}|${stem}`).digest('hex').slice(0, 24);
    insQ.run(
      ref.subjectId, ref.unitId, ref.id, qType, marks, diff, stem,
      JSON.stringify(opts), JSON.stringify(ans), hash, adminId
    );
    const qRow = getQByHash.get(hash);
    if (!qRow) return;

    if (opts.length && cntOpt.get(qRow.id).c === 0) {
      const labels = ['A', 'B', 'C', 'D', 'E'];
      opts.forEach((text, idx) => {
        const isCorr = Array.isArray(ans) ? ans.includes(idx) : ans === idx;
        insOpt.run(qRow.id, idx, labels[idx] || String(idx + 1), text, isCorr ? 1 : 0);
      });
    }
    insSol.run(
      qRow.id, whyCorrect, whyCorrect, JSON.stringify(whyIncorrect || []),
      shortcut || '', mistakes || '', related || '', adminId
    );
  });

  // 4. Seed / Upgrade Complete Verified Formula Library (keep built-in formulas strictly in sync with COMPLETE_FORMULAS)
  const validTitles = [...new Set(COMPLETE_FORMULAS.map(f => f.title))];
  if (validTitles.length) {
    const placeholders = validTitles.map(() => '?').join(',');
    db.prepare(`DELETE FROM formulas WHERE is_custom = 0 AND title NOT IN (${placeholders})`).run(...validTitles);
  }
  const findFormula = db.prepare('SELECT id FROM formulas WHERE subject_id = ? AND title = ? AND is_custom = 0');
  const insFullF = db.prepare(`
    INSERT INTO formulas (
      subject_id, topic_id, category, entry_type, title, expression,
      variables_json, units, explanation, when_to_use, when_not_to_use, conditions, derivation,
      worked_example, common_mistakes, verification_status, is_custom, user_id
    ) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, 0, ?)
  `);
  const updFullF = db.prepare(`
    UPDATE formulas SET
      topic_id = ?, category = ?, entry_type = ?, expression = ?,
      variables_json = ?, units = ?, explanation = ?, when_to_use = ?, when_not_to_use = ?, conditions = ?,
      derivation = ?, worked_example = ?, common_mistakes = ?, verification_status = ?
    WHERE id = ?
  `);

  COMPLETE_FORMULAS.forEach(f => {
    const sId = subjectIds[f.subject];
    if (!sId) return;
    const ref = topicIds[`${f.subject}|${f.topic}`];
    const tId = ref ? ref.id : null;
    const existing = findFormula.get(sId, f.title);
    const verStatus = f.verification_status || 'Verified';
    if (existing) {
      updFullF.run(
        tId, f.category, f.entry_type, f.expression,
        JSON.stringify(f.variables || []), f.units || 'Dimensionless / as specified',
        f.explanation, f.when_to_use, f.when_not_to_use || '',
        f.conditions, f.derivation, f.worked_example, f.common_mistakes, verStatus, existing.id
      );
    } else {
      insFullF.run(
        sId, tId, f.category, f.entry_type, f.title, f.expression,
        JSON.stringify(f.variables || []), f.units || 'Dimensionless / as specified',
        f.explanation, f.when_to_use, f.when_not_to_use || '',
        f.conditions, f.derivation, f.worked_example, f.common_mistakes, verStatus, adminId
      );
    }
  });

  // Update Formula Coverage Matrix status for every topic
  db.exec(`
    UPDATE topics SET
      formula_checked = 1,
      formula_coverage_status = CASE
        WHEN id IN (SELECT DISTINCT topic_id FROM formulas WHERE topic_id IS NOT NULL AND verification_status = 'Verified') THEN 'Verified'
        WHEN id IN (SELECT DISTINCT topic_id FROM formulas WHERE topic_id IS NOT NULL AND verification_status = 'Needs review') THEN 'Needs review'
        ELSE 'Not applicable'
      END;
  `);

  // 4b. Seed Online Teacher structured lessons for all 57 syllabus topics
  const allTopicsRows = db.prepare(`
    SELECT t.*, s.name AS subject_name FROM topics t JOIN subjects s ON s.id = t.subject_id
  `).all();
  const insLesson = db.prepare(`
    INSERT INTO topic_lessons (topic_id, intro_meaning, intro_importance, intro_prereqs, intro_basics, lessons_json, updated_at)
    VALUES (?, ?, ?, ?, ?, ?, datetime('now'))
    ON CONFLICT(topic_id) DO UPDATE SET
      intro_meaning = excluded.intro_meaning,
      intro_importance = excluded.intro_importance,
      intro_prereqs = excluded.intro_prereqs,
      intro_basics = excluded.intro_basics,
      lessons_json = excluded.lessons_json,
      updated_at = datetime('now')
  `);
  for (const tRow of allTopicsRows) {
    const fForTopic = COMPLETE_FORMULAS.filter(f => f.subject === tRow.subject_name && f.topic === tRow.name);
    const custom = TOPIC_LESSONS[tRow.name] || generateDefaultLessonForTopic(tRow, tRow.subject_name, fForTopic);
    insLesson.run(
      tRow.id,
      custom.intro_meaning,
      custom.intro_importance,
      custom.intro_prereqs,
      custom.intro_basics,
      JSON.stringify(custom.lessons || [])
    );
  }

  // 5. Seed Concepts (if empty)
  if (db.prepare('SELECT COUNT(*) AS c FROM concepts WHERE is_shared = 1').get().c === 0) {
    const insC = db.prepare('INSERT INTO concepts (subject_id, topic_id, title, summary, is_shared, user_id) VALUES (?, ?, ?, ?, 1, ?)');
    CONCEPTS_SEED.forEach(([sName, tName, title, summary]) => {
      const ref = topicIds[`${sName}|${tName}`];
      const sId = subjectIds[sName];
      if (sId) insC.run(sId, ref ? ref.id : null, title, summary, adminId);
    });
  }

  // 6. Seed Topic-Specific & Subtopic-Specific Verified YouTube Lecture Videos (Individual clean watch?v=... URLs, no playlist mixing)
  db.exec(`
    DELETE FROM videos
    WHERE (
      topic_id IS NULL
      OR title IN ('NPTEL Engineering Mathematics Portal', 'GATE NPTEL CS & IT Preparation Portal')
      OR url IN ('https://nptel.ac.in/courses', 'https://gate.nptel.ac.in')
      OR url LIKE '%ERzKug9_9tg%'
      OR url LIKE '%BJ13GsC0_os%'
      OR url LIKE '%oNOVfVcWBXc%'
    )
      AND is_shared = 1
      AND id NOT IN (SELECT DISTINCT video_id FROM user_video_progress);
  `);
  // Upgrade existing shared topic-linked rows from older '&list=...' playlist URLs to pure single-video watch URLs & populate subtopic_label
  const sharedTopicRows = db.prepare('SELECT id, topic_id, url FROM videos WHERE is_shared = 1 AND topic_id IS NOT NULL').all();
  const updVideoUrl = db.prepare('UPDATE videos SET url = ?, subtopic_label = ? WHERE id = ?');
  const tvByKey = new Map();
  TOPIC_VIDEOS.forEach(tv => {
    const sId = subjectIds[tv.subject];
    const tRef = topicIds[`${tv.subject}|${tv.topic}`];
    if (sId && tRef) {
      const vidMatch = /v=([A-Za-z0-9_-]{11})/.exec(tv.url);
      if (vidMatch) tvByKey.set(`${tRef.id}|${vidMatch[1]}`, tv);
    }
  });
  for (const row of sharedTopicRows) {
    const vidMatch = /v=([A-Za-z0-9_-]{11})/.exec(row.url || '');
    if (vidMatch) {
      const matchedTv = tvByKey.get(`${row.topic_id}|${vidMatch[1]}`);
      const subLbl = matchedTv ? (matchedTv.subtopic_label || matchedTv.subtopic || '') : '';
      const cleanU = `https://www.youtube.com/watch?v=${vidMatch[1]}`;
      updVideoUrl.run(cleanU, subLbl, row.id);
    }
  }

  const findTopicV = db.prepare('SELECT id FROM videos WHERE subject_id = ? AND topic_id = ? AND url = ? AND is_shared = 1');
  const updTopicV = db.prepare('UPDATE videos SET subtopic_label = ?, duration_text = ?, title = ?, sort_order = ? WHERE id = ?');
  const insTopicV = db.prepare('INSERT INTO videos (subject_id, topic_id, title, instructor, channel, url, duration_text, verification_status, subtopic_label, sort_order, is_shared, added_by) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, 1, ?)');
  TOPIC_VIDEOS.forEach((tv, idx) => {
    const sId = subjectIds[tv.subject];
    const tRef = topicIds[`${tv.subject}|${tv.topic}`];
    if (!sId || !tRef) return;
    const subLbl = tv.subtopic_label || tv.subtopic || tv.topic;
    const existing = findTopicV.get(sId, tRef.id, tv.url);
    if (existing) {
      updTopicV.run(subLbl, `Subtopic: ${subLbl}`, tv.title, idx + 1, existing.id);
    } else {
      insTopicV.run(sId, tRef.id, tv.title, tv.instructor, tv.channel, tv.url, `Subtopic: ${subLbl}`, tv.status || 'Verified Official Source', subLbl, idx + 1, adminId);
    }
  });

  // 7. Seed Verified Platform Resource Catalogue (6 requested GATE CS hubs/portals + textbook references) cleanly without overwriting existing records
  const checkedDate = '2026-12-07';
  const RESOURCE_CATALOGUE = [
    {
      repo: 'manishtiwari2/GATE-CSE-2027-Resource-Hub',
      path: 'README.md',
      title: 'GATE CSE Resource Hub (Community Repository)',
      author: 'manishtiwari2 & Contributors',
      category: 'Resource Hub',
      rtype: 'Revision Guide',
      url: 'https://github.com/manishtiwari2/GATE-CSE-2027-Resource-Hub',
      access: 'External Link',
      licence: 'GitHub Public Repository (Respect repository & author licences)',
      status: 'Verified and Accessible',
      verLegacy: 'Independently Prepared',
      coverage: 'External link collection across CS subjects — verify individual items against syllabus before completion.',
      desc: 'Community-curated GATE CSE roadmap, notes links, and reference index hosted on GitHub.'
    },
    {
      repo: 'tahagatecsehub.vercel.app',
      path: 'portal-home',
      title: 'Taha GATE CSE Resource Hub',
      author: 'Taha (Community GATE CSE Hub)',
      category: 'Resource Hub',
      rtype: 'Note',
      url: 'https://tahagatecsehub.vercel.app/',
      access: 'External Link',
      licence: 'External Web Portal (Personal/Educational use only; no redistribution)',
      status: 'Verified and Accessible',
      verLegacy: 'Independently Prepared',
      coverage: 'External study hub linking notes & PYQs — does not guarantee single-source 100% topic completion.',
      desc: 'Web hub organizing subject-wise GATE CSE notes and preparation resources.'
    },
    {
      repo: 'pw.live/gate-cse-notes',
      path: 'gate-cse-notes',
      title: 'PW GATE CSE Notes Portal',
      author: 'Physics Wallah (GATE Wallah)',
      category: 'Notes PDF',
      rtype: 'External PDF Reference',
      url: 'https://www.pw.live/gate/exams/gate-cse-notes',
      access: 'External Link (Browser Portal)',
      licence: 'Physics Wallah Proprietary Terms (External portal link only; no local redistribution)',
      status: 'External Resource',
      verLegacy: 'Pending Verification',
      coverage: 'External subject short notes portal — open in browser and verify chapter coverage manually.',
      desc: 'Official Physics Wallah landing page for subject-wise GATE CSE notes and exam guides.'
    },
    {
      repo: 'gateoverflow.in',
      path: 'gateoverflow-portal',
      title: 'GATE Overflow (PYQs, Discussions & Community Notes)',
      author: 'GATE Overflow Community',
      category: 'Practice & PYQs',
      rtype: 'Revision Guide',
      url: 'https://gateoverflow.in/',
      access: 'External Link (Browser Portal)',
      licence: 'CC BY-SA Community Q&A / GATE Overflow Terms',
      status: 'External Resource',
      verLegacy: 'Verified Official Source',
      coverage: 'Authoritative archive of GATE CSE PYQs and community explanations.',
      desc: 'Community-verified repository of historical GATE CS papers, solutions, and conceptual discussions.'
    },
    {
      repo: 'nptel.ac.in',
      path: 'nptel-official',
      title: 'NPTEL Official IIT/IISc CS Courses & Lecture Notes',
      author: 'IIT & IISc Faculty (NPTEL)',
      category: 'Official Course',
      rtype: 'Revision Guide',
      url: 'https://nptel.ac.in/',
      access: 'External Link',
      licence: 'CC BY-SA (NPTEL / Ministry of Education)',
      status: 'Verified and Accessible',
      verLegacy: 'Verified Official Source',
      coverage: 'Full university-level IIT lectures covering core GATE CS syllabus subjects.',
      desc: 'Official IIT/IISc courseware portal offering lecture videos, transcripts, and verified subject courses.'
    },
    {
      repo: 'gate2026.iitg.ac.in',
      path: 'official-syllabus-2026',
      title: 'Official GATE 2026 Paper & Syllabus Reference (IIT Guwahati)',
      author: 'IIT Guwahati / GATE Committee',
      category: 'Official Syllabus',
      rtype: 'Study Plan',
      url: 'https://gate2026.iitg.ac.in/',
      access: 'External Link',
      licence: 'Official GATE Organizing Institute Portal',
      status: 'Verified and Accessible',
      verLegacy: 'Verified Official Source',
      coverage: 'Authoritative GATE 2026 official CS syllabus and examination guidelines.',
      desc: 'Official GATE 2026 portal hosted by IIT Guwahati for syllabus, question papers, and official notices.'
    }
  ];

  const insSR = db.prepare(`
    INSERT OR IGNORE INTO study_resources (
      subject_id, topic_id, resource_type, title, content_md, original_repo, original_file_path,
      author_publisher, licence, original_url, redistribution_allowed, verification_status, is_approved,
      resource_category, access_type, resource_status, last_checked_at, download_allowed, pdf_url, syllabus_coverage_note
    ) VALUES (?, NULL, ?, ?, ?, ?, ?, ?, ?, ?, 0, ?, 1, ?, ?, ?, ?, 0, '', ?)
  `);
  for (const sName of Object.keys(subjectIds)) {
    const sId = subjectIds[sName];
    for (const rc of RESOURCE_CATALOGUE) {
      insSR.run(
        sId,
        rc.rtype,
        `${sName} — ${rc.title}`,
        `${rc.desc} (${rc.syllabus_coverage_note || rc.coverage})`,
        rc.repo,
        `${sName.toLowerCase().replace(/[^a-z0-9]+/g, '-')}/${rc.path}`,
        rc.author,
        rc.licence,
        rc.url,
        rc.verLegacy,
        rc.category,
        rc.access,
        rc.status,
        checkedDate,
        rc.coverage
      );
    }
  }

  // Seed verified standard textbook references per subject (metadata only — never fabricating pirated PDF URLs)
  const bookSeen = new Set();
  for (const sName of Object.keys(subjectIds)) {
    const sId = subjectIds[sName];
    const tRows = db.prepare('SELECT id, name, book_ref FROM topics WHERE subject_id = ?').all(sId);
    for (const t of tRows) {
      if (!t.book_ref) continue;
      const bKey = `${sId}|${t.book_ref}`;
      if (bookSeen.has(bKey)) continue;
      bookSeen.add(bKey);
      insSR.run(
        sId,
        'Revision Guide',
        `Standard Textbook: ${t.book_ref}`,
        `Recommended university textbook for ${t.name} and related ${sName} topics. Consult library or publisher copy (external PDF not redistributed).`,
        'gateprep-textbooks',
        `textbook/${sId}/${t.book_ref.toLowerCase().replace(/[^a-z0-9]+/g, '-').slice(0, 60)}`,
        t.book_ref,
        'Publisher Copyright (Reference Metadata Only)',
        '',
        'Verified Official Source',
        'Textbook Reference',
        'Reference Metadata',
        'External Resource',
        checkedDate,
        `Standard reference for ${t.name}`
      );
    }
  }

  // Backfill last_checked_at & clean status labels on any earlier imported rows without clobbering user data
  db.prepare(`
    UPDATE study_resources
    SET resource_status = CASE
      WHEN original_url = '' AND access_type = 'Reference Metadata' THEN 'External Resource'
      WHEN verification_status = 'Verified Official Source' THEN 'Verified and Accessible'
      WHEN verification_status = 'Pending Verification' THEN 'Pending Verification'
      ELSE 'External Resource'
    END
    WHERE last_checked_at = ''
  `).run();

  // Ensure solution_available & answer_status reflect existing solutions/answers
  db.exec(`
    UPDATE questions SET solution_available = 1
    WHERE solution_available = 0 AND id IN (SELECT question_id FROM solutions WHERE steps_md != '' OR why_correct != '');
    UPDATE questions SET answer_status = 'community_verified'
    WHERE answer_status = 'missing' AND answer_key_json IS NOT NULL AND answer_key_json != 'null' AND answer_key_json != '""';
  `);
}

module.exports = { seedDatabase, SYLLABUS_DATA };
