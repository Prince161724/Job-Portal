const InterviewQuestion = require("../Model/InterviewQuestionModel");
const InterviewSession = require("../Model/InterviewSessionModel");
const UserAnswer = require("../Model/UserAnswerModel");
const InterviewProgress = require("../Model/InterviewProgressModel");

// Built-in question bank — used when DB has no questions for a category
const QUESTION_BANK = {
    default: {
        Easy: [
            { question: "Tell me about yourself and your background.", tips: ["Keep it brief and professional", "Focus on relevant experience"], sampleAnswer: "I have a background in software development with experience building web applications." },
            { question: "What are your greatest strengths?", tips: ["Pick strengths relevant to the role", "Give a specific example"], sampleAnswer: "I am a strong problem-solver with excellent attention to detail, which allows me to identify and fix issues quickly." },
            { question: "Why do you want this job?", tips: ["Research the company beforehand", "Align your goals with the role"], sampleAnswer: "I am excited by the opportunity to contribute my skills in a dynamic environment and grow within the organization." },
            { question: "Where do you see yourself in 5 years?", tips: ["Show ambition without being unrealistic", "Tie it to the company's growth"], sampleAnswer: "I see myself in a senior leadership position, having made meaningful contributions to the team and organization." },
            { question: "Why are you leaving your current job?", tips: ["Stay positive", "Focus on growth rather than negativity"], sampleAnswer: "I am looking for new challenges and opportunities to expand my skill set in a more dynamic environment." },
            { question: "What do you know about our company?", tips: ["Do thorough research", "Mention recent news or products"], sampleAnswer: "I know your company is a leader in the industry, recently launching innovative products and fostering a culture of continuous improvement." },
            { question: "How would your previous colleagues describe you?", tips: ["Be honest", "Use qualities relevant to the role"], sampleAnswer: "They would describe me as reliable, collaborative, and always willing to help others solve problems." },
            { question: "What is your greatest weakness?", tips: ["Be genuine but show self-awareness", "Mention steps you are taking to improve"], sampleAnswer: "I sometimes over-commit to tasks. I have been working on better time estimation and learning to delegate when needed." },
            { question: "What motivates you at work?", tips: ["Connect to the role", "Be authentic"], sampleAnswer: "I am motivated by solving complex problems and seeing the tangible impact of my work on users and the business." },
            { question: "Do you prefer working independently or in a team?", tips: ["Show flexibility", "Give examples of both"], sampleAnswer: "I enjoy both. I work well independently on focused tasks and thrive in collaborative settings where ideas are shared freely." }
        ],
        Medium: [
            { question: "Describe a time you faced a major challenge at work and how you overcame it.", tips: ["Use the STAR method", "Be specific about your actions"], sampleAnswer: "In my previous role, we had a critical system failure before a product launch. I coordinated with the team to identify the root cause and implemented a fix within 4 hours, allowing us to launch on time." },
            { question: "How do you handle conflicts with teammates?", tips: ["Show empathy and communication skills", "Give a real example"], sampleAnswer: "I address conflicts directly but diplomatically — I schedule a private conversation, listen to the other person's perspective, and work together to find a mutually agreeable solution." },
            { question: "Describe your leadership style.", tips: ["Match the style to the company culture", "Give examples"], sampleAnswer: "I lead by example and prefer a collaborative style where everyone's opinion is valued. I delegate based on team members' strengths while providing clear direction and support." },
            { question: "How do you prioritize tasks when everything seems urgent?", tips: ["Mention any systems or frameworks you use", "Show structured thinking"], sampleAnswer: "I use a priority matrix, categorizing tasks by urgency and importance. I communicate transparently with stakeholders when timelines need to shift." },
            { question: "Tell me about a time you had to learn something new quickly.", tips: ["Show adaptability", "Describe your learning process"], sampleAnswer: "When our team adopted a new framework, I dedicated extra hours to tutorials, built a small project, and became the go-to resource within two weeks." },
            { question: "How do you handle tight deadlines?", tips: ["Show planning skills", "Mention communication"], sampleAnswer: "I break the work into smaller milestones, focus on high-impact items first, and communicate early if the timeline is at risk." },
            { question: "Describe a situation where you went above and beyond.", tips: ["Be specific", "Show initiative"], sampleAnswer: "I noticed our onboarding docs were outdated, so I volunteered to rewrite them over a weekend, reducing new-hire ramp-up time by 40%." },
            { question: "How do you give constructive feedback to a peer?", tips: ["Show empathy", "Use a framework like SBI"], sampleAnswer: "I use the Situation-Behavior-Impact model: describe the situation, the specific behavior, and its impact, then suggest alternatives." }
        ],
        Hard: [
            { question: "Tell me about a time you failed. What did you learn?", tips: ["Be honest but constructive", "Focus on the lessons learned"], sampleAnswer: "I once underestimated a project's complexity and missed a deadline. I took responsibility, communicated proactively with stakeholders, and implemented better estimation processes going forward." },
            { question: "How would you handle a situation where your manager is wrong?", tips: ["Show assertiveness with respect", "Frame it diplomatically"], sampleAnswer: "I would respectfully request a private meeting, present the facts and my concerns clearly, and offer an alternative solution. Ultimately, I respect the final decision while ensuring my view is heard." },
            { question: "Describe a time when you had to make a decision with incomplete information.", tips: ["Show decisive thinking", "Explain your risk assessment process"], sampleAnswer: "During a product crisis, I had to choose between two solutions with limited data. I gathered as much information as possible, consulted key team members, made the best decision I could, and monitored the outcome closely." },
            { question: "How do you handle ethical dilemmas at work?", tips: ["Show integrity", "Reference company values"], sampleAnswer: "I evaluate the situation against company policy and my own ethical standards, consult with leadership if needed, and always choose transparency over short-term convenience." },
            { question: "Describe a time you had to influence without authority.", tips: ["Show persuasion skills", "Give a concrete outcome"], sampleAnswer: "I convinced a cross-functional team to adopt automated testing by presenting data on bug rates and demonstrating a prototype, which led to a 30% reduction in production issues." },
            { question: "Tell me about a time you managed a project that was at risk of failing.", tips: ["Show problem-solving", "Mention stakeholder management"], sampleAnswer: "I identified the root causes early, re-prioritized deliverables, brought in additional resources, and communicated a revised plan to stakeholders, ultimately delivering on time." },
            { question: "How do you handle ambiguity in a fast-paced environment?", tips: ["Show comfort with uncertainty", "Mention iterative approaches"], sampleAnswer: "I start with the best available information, make incremental decisions, gather feedback quickly, and adjust course as new data emerges." },
            { question: "What would you do if you disagreed with a company policy?", tips: ["Show professionalism", "Mention constructive channels"], sampleAnswer: "I would follow the policy while voicing my concerns through appropriate channels, providing data to support a potential change." }
        ]
    },
    JavaScript: {
        Easy: [
            { question: "What is the difference between var, let, and const in JavaScript?", tips: ["Mention scope differences", "Talk about hoisting"], sampleAnswer: "var is function-scoped and hoisted. let and const are block-scoped. const cannot be reassigned, while let can. Prefer let/const over var for cleaner, more predictable code." },
            { question: "What is a closure in JavaScript?", tips: ["Give a code example", "Explain scope chain"], sampleAnswer: "A closure is a function that has access to variables from its outer scope, even after that outer function has returned. This enables patterns like data privacy and function factories." },
            { question: "Explain event bubbling and event capturing.", tips: ["Mention stopPropagation", "Give a DOM hierarchy example"], sampleAnswer: "Event bubbling means an event starts at the target element and bubbles up to the root. Event capturing is the reverse. You can control this with addEventListener's third argument and stopPropagation()." },
            { question: "What is the difference between == and === in JavaScript?", tips: ["Mention type coercion", "Always recommend ==="], sampleAnswer: "== performs type coercion before comparison, while === checks both value and type without coercion. Best practice is to always use === to avoid unexpected type conversion bugs." },
            { question: "What is the this keyword in JavaScript?", tips: ["Mention arrow functions behavior", "Explain binding"], sampleAnswer: "this refers to the object that is executing the current function. In regular functions, this depends on how the function is called. In arrow functions, this is lexically inherited from the surrounding scope." }
        ],
        Medium: [
            { question: "Explain the event loop and how asynchronous JavaScript works.", tips: ["Mention call stack, task queue, microtask queue", "Explain Promises vs callbacks"], sampleAnswer: "JavaScript is single-threaded. The event loop continuously checks the call stack; when empty, it processes tasks from the task queue. Promises use the microtask queue which has higher priority than the task queue." },
            { question: "What are Promises and how do they differ from callbacks?", tips: ["Mention chaining", "Talk about error handling"], sampleAnswer: "Promises represent eventual completion or failure of an async operation. Unlike callbacks, they allow chaining with .then() and .catch(), making asynchronous code more readable and avoiding 'callback hell'." },
            { question: "What is prototype-based inheritance in JavaScript?", tips: ["Explain prototype chain", "Compare with class-based inheritance"], sampleAnswer: "JavaScript objects have an internal [[Prototype]] link to another object. Property lookups traverse this chain. ES6 classes are syntactic sugar over this prototype-based system." },
            { question: "Explain async/await and how it improves over raw Promises.", tips: ["Show a code example", "Mention error handling with try/catch"], sampleAnswer: "async/await is syntactic sugar over Promises, making async code look synchronous. It improves readability and allows using try/catch for error handling instead of .catch() chains." }
        ],
        Hard: [
            { question: "Explain memory management and garbage collection in JavaScript.", tips: ["Talk about reference counting", "Mention circular references"], sampleAnswer: "JavaScript uses automatic garbage collection with a mark-and-sweep algorithm. Objects not reachable from the root are collected. Common memory leak patterns include uncleared intervals, detached DOM nodes, and circular closures." },
            { question: "What are WeakMap and WeakSet and when would you use them?", tips: ["Emphasize weak references", "Use case: caches, metadata"], sampleAnswer: "WeakMap and WeakSet hold weak references to objects, meaning their entries can be garbage collected when all other references are gone. They're useful for caches and storing metadata without preventing GC." },
            { question: "Explain the difference between microtasks and macrotasks in the event loop.", tips: ["Promise callbacks are microtasks", "setTimeout is a macrotask"], sampleAnswer: "Microtasks (Promise callbacks, queueMicrotask) are processed immediately after the current task before the browser renders. Macrotasks (setTimeout, setInterval, I/O) are scheduled for future event loop iterations." }
        ]
    },
    React: {
        Easy: [
            { question: "What is the virtual DOM and how does React use it?", tips: ["Explain diffing algorithm", "Compare with real DOM updates"], sampleAnswer: "The virtual DOM is an in-memory representation of the real DOM. React diffs the virtual DOM trees on state changes and only updates the real DOM with the minimal necessary changes, improving performance." },
            { question: "What is the difference between state and props in React?", tips: ["State is internal, props are external", "Mention immutability of props"], sampleAnswer: "Props are read-only inputs passed from parent to child components. State is internal, mutable data managed within a component. State changes trigger re-renders." },
            { question: "What are React hooks? Name the most common ones.", tips: ["Mention useState, useEffect, useContext", "Explain rules of hooks"], sampleAnswer: "Hooks are functions that let you use React features in functional components. The most common are useState (local state), useEffect (side effects), useContext (context API), useMemo, and useCallback." },
            { question: "What is JSX and why is it used in React?", tips: ["Mention it's syntactic sugar", "Explain transpilation"], sampleAnswer: "JSX is JavaScript XML — a syntax extension that lets you write HTML-like code in JavaScript. Babel transpiles it to React.createElement() calls. It makes component templates more readable and intuitive." }
        ],
        Medium: [
            { question: "Explain the React component lifecycle (functional and class).", tips: ["Focus on hooks in functional components", "Map lifecycle methods to hooks"], sampleAnswer: "In class components, lifecycle includes mounting (constructor, render, componentDidMount), updating (shouldComponentUpdate, componentDidUpdate), and unmounting (componentWillUnmount). In functional components, useEffect covers all these phases." },
            { question: "What is the Context API and when would you use it over Redux?", tips: ["Mention prop-drilling problems", "When Redux is overkill"], sampleAnswer: "Context API provides a way to share data across the component tree without prop drilling. Use it for simple global state like themes or auth. For complex state management with many actions, Redux or Zustand is preferable." },
            { question: "Explain useMemo and useCallback. When would you use each?", tips: ["Both are optimizations", "Don't overuse them"], sampleAnswer: "useMemo memoizes the result of a computation; useCallback memoizes a function reference. Use them to prevent unnecessary re-renders in child components or expensive recalculations, but only when you've identified a performance issue." }
        ],
        Hard: [
            { question: "Explain React Server Components and how they differ from Client Components.", tips: ["Mention no JS bundle for server components", "Use cases for each"], sampleAnswer: "React Server Components run on the server and don't ship JavaScript to the client, reducing bundle size. Client Components are interactive and run in the browser. You opt into client rendering with 'use client' directive." },
            { question: "How would you optimize a React application that has performance issues?", tips: ["Mention profiler, memoization, code splitting", "Lazy loading"], sampleAnswer: "I'd start by profiling with React DevTools to identify bottlenecks. Common fixes include React.memo/useMemo/useCallback for memoization, code splitting with React.lazy, virtualization for long lists, and optimizing re-renders." }
        ]
    },
    "Node.js": {
        Easy: [
            { question: "What is Node.js and what is it mainly used for?", tips: ["Mention non-blocking I/O", "Use cases like APIs and real-time apps"], sampleAnswer: "Node.js is a JavaScript runtime built on Chrome's V8 engine. It uses non-blocking, event-driven I/O, making it ideal for scalable network applications, REST APIs, and real-time apps like chats." },
            { question: "What is the difference between synchronous and asynchronous code in Node.js?", tips: ["Mention the event loop", "Give a file reading example"], sampleAnswer: "Synchronous code blocks the event loop — nothing else can run until it completes. Asynchronous code (callbacks, Promises, async/await) allows Node to handle other requests while waiting for I/O operations." },
            { question: "What is npm and what is it used for?", tips: ["Mention package.json", "Talk about scripts and dependencies"], sampleAnswer: "npm is Node Package Manager. It's used to install, share, and manage JavaScript packages and their dependencies. package.json defines the project's dependencies and scripts." }
        ],
        Medium: [
            { question: "Explain the Node.js event loop in detail.", tips: ["Mention phases: timers, I/O, idle, poll, check, close", "Compare with browser event loop"], sampleAnswer: "The Node.js event loop has multiple phases: timers (setTimeout/setInterval), I/O callbacks, idle/prepare, poll (retrieve new I/O events), check (setImmediate), and close callbacks. It processes these phases in order." },
            { question: "What are streams in Node.js and why are they useful?", tips: ["Mention 4 types of streams", "Use case: large file processing"], sampleAnswer: "Streams are objects for handling data flow piece by piece. The 4 types are Readable, Writable, Duplex (both), and Transform. They're useful for processing large files without loading everything into memory." },
            { question: "How does error handling work in async Node.js code?", tips: ["Try/catch with async/await", "Error-first callback pattern"], sampleAnswer: "In callbacks, the error-first pattern passes errors as the first argument. With Promises, use .catch(). With async/await, wrap code in try/catch blocks. Always handle promise rejections with process.on('unhandledRejection')." }
        ],
        Hard: [
            { question: "How would you scale a Node.js application to handle millions of requests?", tips: ["Mention clustering, load balancing, caching", "Horizontal vs vertical scaling"], sampleAnswer: "I'd use the cluster module or PM2 to use all CPU cores. Deploy behind a load balancer (Nginx). Implement caching (Redis) for frequent queries. Use a message queue for async jobs. Consider microservices for specific bottlenecks." },
            { question: "Explain the Node.js cluster module and worker threads.", tips: ["Differentiate between the two", "Mention use cases"], sampleAnswer: "The cluster module forks multiple processes sharing the same port for handling concurrent connections. Worker threads run JS in parallel threads sharing memory via SharedArrayBuffer, ideal for CPU-intensive work." },
            { question: "How do you prevent memory leaks in a long-running Node.js application?", tips: ["Mention profiling tools", "Common leak patterns"], sampleAnswer: "Use heap snapshots and profiling tools like clinic.js. Common leaks include unclosed event listeners, growing caches without eviction, global variable accumulation, and unreferenced timers." }
        ]
    },
    TypeScript: {
        Easy: [
            { question: "What is TypeScript and how does it differ from JavaScript?", tips: ["Mention static typing", "Compilation step"], sampleAnswer: "TypeScript is a typed superset of JavaScript that compiles to plain JS. It adds static type checking, interfaces, and advanced tooling support, catching errors at compile time rather than runtime." },
            { question: "What are interfaces in TypeScript?", tips: ["Compare with types", "Show an example"], sampleAnswer: "Interfaces define the shape of an object — the properties and methods it must have. They enable type checking without runtime overhead and support extension via inheritance." },
            { question: "Explain the difference between type and interface.", tips: ["Mention union types", "Declaration merging"], sampleAnswer: "Both define object shapes, but type can represent unions, intersections, and primitives. Interface supports declaration merging and is generally preferred for object shapes and class contracts." },
            { question: "What are generics in TypeScript?", tips: ["Give a function example", "Mention reusability"], sampleAnswer: "Generics allow writing reusable, type-safe code that works with multiple types. For example, a function can accept and return any type T while maintaining type information throughout." },
            { question: "What is the any type and why should you avoid it?", tips: ["Mention type safety loss", "Alternatives like unknown"], sampleAnswer: "any disables type checking for a variable, defeating TypeScript's purpose. Prefer unknown for truly unknown types, as it requires type narrowing before use, maintaining safety." }
        ],
        Medium: [
            { question: "Explain utility types like Partial, Required, Pick, and Omit.", tips: ["Give use cases for each", "Show examples"], sampleAnswer: "Partial makes all properties optional. Required makes them all required. Pick selects specific properties. Omit excludes specific properties. They enable flexible type transformations without duplicating definitions." },
            { question: "What are discriminated unions in TypeScript?", tips: ["Mention exhaustive checking", "Use a common discriminant property"], sampleAnswer: "Discriminated unions use a shared literal property (discriminant) to narrow types. Combined with switch statements, TypeScript can ensure exhaustive handling of all variants." },
            { question: "How does TypeScript's type narrowing work?", tips: ["Mention type guards", "typeof, instanceof, in"], sampleAnswer: "Type narrowing refines a broader type to a more specific one within a code block using type guards like typeof, instanceof, in operator, or custom type predicate functions." },
            { question: "What are mapped types in TypeScript?", tips: ["Show syntax with keyof", "Mention readonly/optional modifiers"], sampleAnswer: "Mapped types create new types by transforming properties of existing types. Using keyof and template syntax, you can make properties optional, readonly, or change their types systematically." }
        ],
        Hard: [
            { question: "Explain conditional types and the infer keyword.", tips: ["Show ReturnType as an example", "Mention distributive behavior"], sampleAnswer: "Conditional types use T extends U ? X : Y syntax for type-level logic. The infer keyword extracts types within the condition. ReturnType<T> is a built-in example that infers a function's return type." },
            { question: "How would you type a higher-order function that preserves generic parameters?", tips: ["Mention generic constraints", "Show wrapper pattern"], sampleAnswer: "Use generic type parameters on the outer function that flow into the inner function. Constrain with extends to maintain type relationships while allowing the wrapped function's generics to propagate." },
            { question: "What are template literal types and how are they useful?", tips: ["Mention string manipulation at type level", "Use cases like event names"], sampleAnswer: "Template literal types combine string literals with type expressions to create pattern-based string types. They're useful for typing event names, CSS properties, and API routes at the type level." }
        ]
    },
    Python: {
        Easy: [
            { question: "What are Python's main data types?", tips: ["Cover built-in types", "Mention mutability"], sampleAnswer: "Python's main types include int, float, str (immutable), list (mutable), tuple (immutable), dict (mutable), set (mutable), and bool. Understanding mutability is key to avoiding bugs." },
            { question: "What is the difference between a list and a tuple?", tips: ["Mention mutability", "Performance implications"], sampleAnswer: "Lists are mutable (can be changed) and use square brackets. Tuples are immutable and use parentheses. Tuples are faster and can be used as dictionary keys due to their immutability." },
            { question: "What are list comprehensions?", tips: ["Show syntax", "Compare with loops"], sampleAnswer: "List comprehensions are concise one-line expressions for creating lists: [x*2 for x in range(10) if x > 3]. They're more Pythonic and often faster than equivalent for loops." },
            { question: "Explain Python's indentation rules.", tips: ["Mention it replaces braces", "Consistency is key"], sampleAnswer: "Python uses indentation (typically 4 spaces) to define code blocks instead of braces. Inconsistent indentation causes IndentationError. This enforces readable, consistent code structure." },
            { question: "What are *args and **kwargs?", tips: ["Explain variable arguments", "Show examples"], sampleAnswer: "*args collects positional arguments into a tuple. **kwargs collects keyword arguments into a dictionary. They allow functions to accept any number of arguments flexibly." }
        ],
        Medium: [
            { question: "Explain Python decorators and give an example.", tips: ["Mention wrapping functions", "Use cases like logging"], sampleAnswer: "Decorators are functions that modify other functions using @syntax. They wrap the target function, adding behavior before/after execution. Common uses include logging, authentication, and caching." },
            { question: "What is the Global Interpreter Lock (GIL)?", tips: ["Mention threading limitations", "Multiprocessing alternative"], sampleAnswer: "The GIL is a mutex in CPython that allows only one thread to execute Python bytecode at a time. It limits true parallelism for CPU-bound tasks. Use multiprocessing or async I/O to work around it." },
            { question: "Explain generators and the yield keyword.", tips: ["Mention lazy evaluation", "Memory efficiency"], sampleAnswer: "Generators are functions that use yield to return values one at a time, pausing execution between yields. They're memory-efficient for large datasets since values are generated lazily on demand." },
            { question: "What are context managers and the with statement?", tips: ["Mention __enter__ and __exit__", "Resource management"], sampleAnswer: "Context managers handle resource setup and cleanup automatically. The with statement calls __enter__ on entry and __exit__ on exit, ensuring resources like files and connections are properly closed." }
        ],
        Hard: [
            { question: "Explain Python's metaclasses and when you would use them.", tips: ["Classes of classes", "Use cases like ORMs"], sampleAnswer: "Metaclasses are classes whose instances are classes. They control class creation, allowing you to modify class attributes, validate definitions, or register classes automatically. ORMs like Django use them extensively." },
            { question: "How does Python's garbage collection work beyond reference counting?", tips: ["Mention generational GC", "Circular references"], sampleAnswer: "Python uses reference counting as its primary GC mechanism, plus a generational garbage collector for detecting circular references. Objects are divided into 3 generations; younger generations are collected more frequently." },
            { question: "Explain async/await in Python and how it differs from threading.", tips: ["Mention asyncio event loop", "I/O-bound vs CPU-bound"], sampleAnswer: "Python's async/await uses cooperative multitasking on a single thread via asyncio's event loop. Unlike threading, there's no context switching overhead or race conditions. Best for I/O-bound work; use multiprocessing for CPU-bound tasks." }
        ]
    },
    SQL: {
        Easy: [
            { question: "What is the difference between WHERE and HAVING?", tips: ["Mention aggregation", "Order of execution"], sampleAnswer: "WHERE filters rows before grouping. HAVING filters groups after GROUP BY aggregation. WHERE cannot use aggregate functions, but HAVING can." },
            { question: "Explain the different types of JOINs.", tips: ["Cover INNER, LEFT, RIGHT, FULL"], sampleAnswer: "INNER JOIN returns matching rows from both tables. LEFT JOIN returns all rows from the left table plus matches. RIGHT JOIN is the opposite. FULL OUTER JOIN returns all rows from both tables." },
            { question: "What is a primary key vs a foreign key?", tips: ["Mention uniqueness", "Referential integrity"], sampleAnswer: "A primary key uniquely identifies each row in a table. A foreign key references a primary key in another table, establishing relationships and enforcing referential integrity." },
            { question: "What is the difference between DELETE, TRUNCATE, and DROP?", tips: ["Mention rollback capability", "DDL vs DML"], sampleAnswer: "DELETE removes specific rows (DML, can rollback). TRUNCATE removes all rows quickly (DDL, usually cannot rollback). DROP removes the entire table structure and data permanently." }
        ],
        Medium: [
            { question: "Explain database normalization and its forms.", tips: ["Cover 1NF through 3NF", "Trade-offs"], sampleAnswer: "Normalization reduces data redundancy. 1NF eliminates repeating groups. 2NF removes partial dependencies. 3NF removes transitive dependencies. Higher forms exist but 3NF is usually sufficient for most applications." },
            { question: "What are indexes and how do they improve performance?", tips: ["Mention B-tree", "Write vs read trade-off"], sampleAnswer: "Indexes are data structures (usually B-trees) that speed up data retrieval by creating sorted pointers to rows. They improve read performance but slow down writes due to index maintenance overhead." },
            { question: "Explain ACID properties in databases.", tips: ["Define each property", "Give examples"], sampleAnswer: "Atomicity: transactions are all-or-nothing. Consistency: data remains valid after transactions. Isolation: concurrent transactions don't interfere. Durability: committed data persists through failures." },
            { question: "What are window functions? Give examples.", tips: ["Mention ROW_NUMBER, RANK, LAG", "OVER clause"], sampleAnswer: "Window functions perform calculations across related rows without collapsing them. ROW_NUMBER assigns sequential numbers, RANK handles ties, LAG accesses previous rows. They use OVER(PARTITION BY... ORDER BY...)." }
        ],
        Hard: [
            { question: "How would you optimize a slow SQL query?", tips: ["Mention EXPLAIN plan", "Indexing strategy"], sampleAnswer: "Analyze with EXPLAIN to find full table scans. Add appropriate indexes, avoid SELECT *, reduce subqueries to JOINs, use query caching, partition large tables, and consider denormalization for read-heavy workloads." },
            { question: "Explain transaction isolation levels and their trade-offs.", tips: ["Cover all four levels", "Mention phantom reads"], sampleAnswer: "READ UNCOMMITTED allows dirty reads. READ COMMITTED prevents them. REPEATABLE READ prevents non-repeatable reads. SERIALIZABLE prevents phantom reads but has the worst concurrency. Higher isolation means lower concurrency." },
            { question: "What is database sharding and when would you use it?", tips: ["Horizontal partitioning", "Mention challenges"], sampleAnswer: "Sharding splits data across multiple database instances by a shard key. Use it when a single database can't handle the load. Challenges include cross-shard queries, rebalancing, and maintaining consistency." }
        ]
    },
    "Data Structures": {
        Easy: [
            { question: "What is the difference between an array and a linked list?", tips: ["Mention access time", "Memory allocation"], sampleAnswer: "Arrays have O(1) random access but O(n) insertion/deletion. Linked lists have O(n) access but O(1) insertion/deletion at known positions. Arrays use contiguous memory; linked lists use scattered nodes with pointers." },
            { question: "Explain stacks and queues with real-world examples.", tips: ["LIFO vs FIFO", "Use cases"], sampleAnswer: "Stacks follow LIFO (Last In, First Out) — like a stack of plates or browser back button. Queues follow FIFO (First In, First Out) — like a printer queue or customer service line." },
            { question: "What is a hash table and how does it work?", tips: ["Mention hash functions", "Collision handling"], sampleAnswer: "A hash table maps keys to values using a hash function that converts keys to array indices. Collisions are handled via chaining (linked lists) or open addressing. Average O(1) lookup time." },
            { question: "What is a binary tree? What are its types?", tips: ["Mention BST, balanced trees", "Traversal methods"], sampleAnswer: "A binary tree has nodes with at most two children. Types include BST (left < parent < right), AVL (self-balancing), and complete/full binary trees. Common traversals are in-order, pre-order, and post-order." }
        ],
        Medium: [
            { question: "Explain the difference between BFS and DFS.", tips: ["Mention queue vs stack", "Use cases for each"], sampleAnswer: "BFS explores level by level using a queue — good for shortest path. DFS explores depth-first using a stack/recursion — good for topological sorting and detecting cycles. BFS uses more memory for wide graphs." },
            { question: "What is a heap and where is it used?", tips: ["Min-heap vs max-heap", "Priority queues"], sampleAnswer: "A heap is a complete binary tree where each parent is smaller (min-heap) or larger (max-heap) than its children. Used in priority queues, heap sort, and finding kth largest/smallest elements. O(log n) insert/extract." },
            { question: "Explain the trie data structure.", tips: ["Use cases like autocomplete", "Space vs time trade-offs"], sampleAnswer: "A trie is a tree for storing strings where each node represents a character. It enables O(m) search/insert (m = key length). Used in autocomplete, spell checkers, and IP routing tables." }
        ],
        Hard: [
            { question: "Explain B-trees and their use in databases.", tips: ["Mention disk-based storage", "Compare with BST"], sampleAnswer: "B-trees are self-balancing trees optimized for disk access. Each node can have many children, minimizing tree height and disk reads. Databases use them for indexes because they keep data sorted and allow efficient range queries." },
            { question: "What are skip lists and how do they compare to balanced BSTs?", tips: ["Mention probabilistic balancing", "Simpler implementation"], sampleAnswer: "Skip lists are layered linked lists with express lanes for faster traversal. They offer O(log n) average operations like balanced BSTs but are simpler to implement. Used in Redis and LevelDB." },
            { question: "Explain the union-find (disjoint set) data structure.", tips: ["Path compression", "Union by rank"], sampleAnswer: "Union-Find tracks elements in disjoint sets with two operations: Find (which set an element belongs to) and Union (merge two sets). With path compression and union by rank, operations are nearly O(1) amortized." }
        ]
    },
    Algorithms: {
        Easy: [
            { question: "What is Big O notation and why is it important?", tips: ["Explain asymptotic analysis", "Common complexities"], sampleAnswer: "Big O describes the upper bound of an algorithm's time/space complexity as input grows. Common complexities: O(1) constant, O(log n) logarithmic, O(n) linear, O(n log n) linearithmic, O(n²) quadratic." },
            { question: "Explain bubble sort and its time complexity.", tips: ["Mention best/worst case", "Why it's rarely used"], sampleAnswer: "Bubble sort repeatedly compares adjacent elements and swaps them if out of order. Best case O(n) if already sorted, worst case O(n²). It's simple but inefficient for large datasets." },
            { question: "What is binary search and when can you use it?", tips: ["Sorted array requirement", "O(log n)"], sampleAnswer: "Binary search finds an element in a sorted array by repeatedly halving the search space. Compare the target with the middle element and eliminate half. O(log n) time, requires sorted input." },
            { question: "What is the difference between recursion and iteration?", tips: ["Stack usage", "When to use each"], sampleAnswer: "Recursion calls itself with smaller inputs using the call stack. Iteration uses loops. Recursion is elegant for tree/graph problems but risks stack overflow. Iteration is generally more memory-efficient." }
        ],
        Medium: [
            { question: "Explain merge sort and quick sort. Compare them.", tips: ["Mention stability", "Average vs worst case"], sampleAnswer: "Merge sort divides and merges — O(n log n) always, stable, but uses O(n) extra space. Quick sort partitions around a pivot — O(n log n) average, O(n²) worst case, in-place but unstable." },
            { question: "What is dynamic programming? Give an example.", tips: ["Overlapping subproblems", "Memoization vs tabulation"], sampleAnswer: "Dynamic programming solves complex problems by breaking them into overlapping subproblems, storing results to avoid recomputation. Example: Fibonacci with memoization reduces from O(2^n) to O(n)." },
            { question: "Explain Dijkstra's algorithm for shortest path.", tips: ["Mention priority queue", "Non-negative weights"], sampleAnswer: "Dijkstra's finds the shortest path from a source to all vertices in a weighted graph with non-negative edges. It uses a priority queue, greedily selecting the nearest unvisited vertex. O((V+E) log V) with a min-heap." }
        ],
        Hard: [
            { question: "Explain the concept of NP-completeness.", tips: ["P vs NP", "Reduction"], sampleAnswer: "NP-complete problems are the hardest problems in NP — verifiable in polynomial time but no known polynomial-time solution. If any NP-complete problem is solved in P time, then P = NP. Examples: traveling salesman, SAT." },
            { question: "How do you detect a cycle in a directed graph?", tips: ["DFS coloring", "Topological sort"], sampleAnswer: "Use DFS with three colors: white (unvisited), gray (in progress), black (done). A back edge to a gray node indicates a cycle. Alternatively, if topological sort doesn't include all nodes, a cycle exists." },
            { question: "Explain the A* search algorithm.", tips: ["Compare with Dijkstra", "Heuristic function"], sampleAnswer: "A* combines Dijkstra's actual cost with a heuristic estimating remaining cost: f(n) = g(n) + h(n). With an admissible heuristic (never overestimates), it finds the optimal path more efficiently than Dijkstra by prioritizing promising directions." }
        ]
    },
    "HR Interview": {
        Easy: [
            { question: "Tell me about yourself.", tips: ["Keep it under 2 minutes", "Focus on professional background"], sampleAnswer: "I'm a software developer with 3 years of experience in web development. I've worked on full-stack projects using React and Node.js, and I'm passionate about building user-friendly applications." },
            { question: "What are your salary expectations?", tips: ["Research market rates", "Give a range"], sampleAnswer: "Based on my experience and market research, I'm looking for a range of X to Y. However, I'm open to discussion based on the total compensation package and growth opportunities." },
            { question: "Why should we hire you?", tips: ["Match skills to job description", "Show enthusiasm"], sampleAnswer: "My technical skills align with your requirements, I have proven experience delivering projects on time, and I'm genuinely excited about your company's mission and the problems you're solving." },
            { question: "How do you handle stress and pressure?", tips: ["Give specific strategies", "Mention a real example"], sampleAnswer: "I prioritize tasks, break work into manageable chunks, and maintain open communication about timelines. During a recent crunch, I created a daily checklist that kept the team organized and on track." },
            { question: "What are your hobbies and interests?", tips: ["Show personality", "Connect to transferable skills"], sampleAnswer: "I enjoy open-source contributions and tech blogging, which keep me current. I also play chess, which sharpens my strategic thinking and patience." }
        ],
        Medium: [
            { question: "Describe a situation where you demonstrated leadership.", tips: ["Use STAR method", "Show impact"], sampleAnswer: "When our tech lead was on leave, I stepped up to coordinate sprint planning and daily standups. I helped the team resolve blockers proactively, and we delivered the sprint with 95% completion." },
            { question: "How do you handle criticism?", tips: ["Show growth mindset", "Give an example"], sampleAnswer: "I view criticism as an opportunity to improve. When a code review highlighted my lack of error handling, I studied best practices and now consistently write more robust code." },
            { question: "Where do you see yourself in 10 years?", tips: ["Show long-term thinking", "Align with the company"], sampleAnswer: "I see myself as a technical leader, possibly a CTO or VP of Engineering, having built and mentored high-performing teams. I want to contribute to innovative products that impact millions of users." },
            { question: "Tell me about a time you worked with a difficult colleague.", tips: ["Show empathy", "Focus on resolution"], sampleAnswer: "A teammate was consistently missing deadlines affecting my work. I had a private, empathetic conversation to understand their challenges, and we agreed on a communication system that improved collaboration." }
        ],
        Hard: [
            { question: "Tell me about your biggest professional regret.", tips: ["Be honest but constructive", "Show self-reflection"], sampleAnswer: "I regret not speaking up earlier about a flawed architecture decision. The team spent months on a rewrite. It taught me the importance of voicing concerns early, even as a junior team member." },
            { question: "How would you handle a situation where you caught a colleague being dishonest?", tips: ["Show integrity", "Mention proper channels"], sampleAnswer: "I would first verify my understanding of the situation. If confirmed, I'd speak with the colleague privately to give them a chance to correct it. If the issue persisted or was serious, I'd escalate through proper channels." },
            { question: "What would you do if you were asked to do something unethical by your manager?", tips: ["Show strong moral compass", "Mention documentation"], sampleAnswer: "I would respectfully decline and explain my concerns. I'd document the interaction and escalate to HR or higher management if needed. Ethical standards are non-negotiable for me." }
        ]
    },
    Management: {
        Easy: [
            { question: "What is your management philosophy?", tips: ["Be authentic", "Cover people and process"], sampleAnswer: "I believe in servant leadership — removing obstacles for my team, providing clear direction, and trusting people to do their best work. I focus on outcomes over micromanagement." },
            { question: "How do you onboard new team members?", tips: ["Mention structure", "Buddy system"], sampleAnswer: "I pair new hires with a buddy, provide a structured 30-60-90 day plan, schedule introductions with key stakeholders, and have regular check-ins to address questions and gauge comfort level." },
            { question: "How do you motivate your team?", tips: ["Mention intrinsic motivation", "Recognition"], sampleAnswer: "I focus on providing meaningful work, growth opportunities, and public recognition. I learn what drives each individual and create an environment where people feel valued and challenged." },
            { question: "How do you run effective meetings?", tips: ["Mention agendas", "Action items"], sampleAnswer: "Every meeting has a clear agenda shared in advance, a designated facilitator, and documented action items with owners and deadlines. I also ask whether a meeting is truly necessary or if async communication suffices." }
        ],
        Medium: [
            { question: "How do you handle underperforming team members?", tips: ["Show empathy first", "Mention PIP process"], sampleAnswer: "I start with a private, empathetic conversation to understand root causes. We set clear expectations and a support plan. If improvement doesn't happen after reasonable time and support, I follow the formal performance process." },
            { question: "How do you balance technical debt with feature development?", tips: ["Mention allocation strategy", "Business impact"], sampleAnswer: "I allocate a consistent percentage (usually 20%) of each sprint to tech debt. I prioritize debt that impacts reliability or developer velocity, and I frame it in business terms for stakeholders." },
            { question: "How do you make decisions when your team disagrees?", tips: ["Mention disagree-and-commit", "Data-driven"], sampleAnswer: "I gather input from all perspectives, evaluate options with data when possible, make a clear decision with reasoning, and expect the team to commit fully. I also revisit decisions when new data emerges." }
        ],
        Hard: [
            { question: "How would you handle a reorganization that affects your team?", tips: ["Show change management skills", "Communication plan"], sampleAnswer: "I'd be transparent about the changes and rationale as early as allowed. I'd address concerns individually, provide a clear transition plan, and maintain team morale by focusing on new opportunities and stability." },
            { question: "How do you build a culture of innovation in your team?", tips: ["Mention psychological safety", "Dedicated time"], sampleAnswer: "I create psychological safety where failure is a learning opportunity. I allocate time for experimentation, celebrate creative problem-solving, bring in external perspectives, and remove bureaucratic barriers to trying new approaches." },
            { question: "Describe how you would turn around a failing project.", tips: ["Show structured approach", "Stakeholder management"], sampleAnswer: "I'd assess the situation honestly, identify root causes, reset expectations with stakeholders, re-scope to an achievable MVP, rally the team around clear milestones, and implement daily progress tracking." }
        ]
    }
};

// Get questions for a given category and difficulty from the built-in bank.
// Guarantees exactly `count` questions by filling from the default bank and
// adjacent difficulties when the primary bucket is too small.
function getBuiltInQuestions(category, difficulty, count) {
    const categoryBank = QUESTION_BANK[category] || QUESTION_BANK.default;
    const defaultBank = QUESTION_BANK.default;

    // Collect candidate questions, tagging each with its actual difficulty
    const collected = new Map(); // question text -> question object (deduplication)

    // Helper to add questions from a specific bank + difficulty
    const addFrom = (bank, diff) => {
        const bucket = bank[diff];
        if (!bucket) return;
        for (const q of bucket) {
            if (!collected.has(q.question)) {
                collected.set(q.question, { ...q, difficulty: diff });
            }
        }
    };

    // Priority order for filling:
    // 1. Requested difficulty from category bank
    // 2. Requested difficulty from default bank
    // 3. Adjacent difficulties from category bank
    // 4. Adjacent difficulties from default bank
    const difficultyOrder = {
        Easy:   ["Easy", "Medium", "Hard"],
        Medium: ["Medium", "Easy", "Hard"],
        Hard:   ["Hard", "Medium", "Easy"]
    };
    const orderedDiffs = difficultyOrder[difficulty] || ["Easy", "Medium", "Hard"];

    for (const diff of orderedDiffs) {
        addFrom(categoryBank, diff);
        if (categoryBank !== defaultBank) {
            addFrom(defaultBank, diff);
        }
    }

    const allQuestions = Array.from(collected.values());
    // Shuffle
    for (let i = allQuestions.length - 1; i > 0; i--) {
        const j = Math.floor(Math.random() * (i + 1));
        [allQuestions[i], allQuestions[j]] = [allQuestions[j], allQuestions[i]];
    }

    // Sort so that questions matching the requested difficulty come first
    allQuestions.sort((a, b) => {
        const aMatch = a.difficulty === difficulty ? 0 : 1;
        const bMatch = b.difficulty === difficulty ? 0 : 1;
        return aMatch - bMatch;
    });

    return allQuestions.slice(0, count);
}

// Start a new interview session
exports.startInterview = async (req, res, next) => {
    try {
        const { category, jobRole, difficulty, totalQuestions = 5 } = req.body;
        const userId = req.user._id;

        // --- Gather questions: DB first, then built-in bank to fill gaps ---
        const difficultyPriority = {
            Easy:   ["Easy", "Medium", "Hard"],
            Medium: ["Medium", "Easy", "Hard"],
            Hard:   ["Hard", "Medium", "Easy"]
        };
        const orderedDiffs = difficultyPriority[difficulty] || ["Easy", "Medium", "Hard"];

        let questions = [];
        const seenIds = new Set();

        // 1. Try to fill from DB, starting with the requested difficulty
        for (const diff of orderedDiffs) {
            if (questions.length >= totalQuestions) break;
            const remaining = totalQuestions - questions.length;
            const dbQs = await InterviewQuestion.find({
                category,
                difficulty: diff,
                _id: { $nin: Array.from(seenIds) }
            })
                .limit(remaining)
                .select("_id question estimatedTime difficulty tips sampleAnswer");
            for (const q of dbQs) {
                seenIds.add(q._id.toString());
                questions.push(q);
            }
        }

        // 2. If DB didn't have enough, fill from built-in bank
        if (questions.length < totalQuestions) {
            const remaining = totalQuestions - questions.length;
            const existingTexts = new Set(questions.map(q => q.question));
            const builtInQs = getBuiltInQuestions(category, difficulty, remaining + existingTexts.size)
                .filter(q => !existingTexts.has(q.question))
                .slice(0, remaining);

            if (builtInQs.length === 0 && questions.length === 0) {
                return res.status(404).json({
                    status: false,
                    message: "No questions found for this category and difficulty level"
                });
            }

            // Save built-in questions to DB with their actual difficulty
            for (const q of builtInQs) {
                const newQ = new InterviewQuestion({
                    category,
                    jobRole: jobRole || category,
                    difficulty: q.difficulty || difficulty,
                    question: q.question,
                    sampleAnswer: q.sampleAnswer,
                    tips: q.tips,
                    estimatedTime: 120
                });
                await newQ.save();
                questions.push(newQ);
            }
        }

        // Final trim to exactly totalQuestions
        questions = questions.slice(0, totalQuestions);

        // Create new interview session
        const session = new InterviewSession({
            userId,
            category,
            jobRole: jobRole || category,
            difficulty,
            totalQuestions: questions.length,
            questions: questions.map((q) => q._id),
            status: "InProgress",
            startedAt: new Date()
        });

        await session.save();

        // Format questions for the response
        const formattedQuestions = questions.map((q) => ({
            _id: q._id,
            question: q.question,
            difficulty: q.difficulty,
            estimatedTime: q.estimatedTime || 120,
            tips: q.tips || []
        }));

        res.status(201).json({
            status: true,
            message: "Interview session started",
            result: {
                sessionId: session._id,
                questions: formattedQuestions,
                totalQuestions: formattedQuestions.length,
                duration: session.duration
            }
        });
    } catch (error) {
        next(error);
    }
};

// Get questions for an interview
exports.getQuestions = async (req, res, next) => {
    try {
        const { sessionId } = req.params;

        const session = await InterviewSession.findById(sessionId).populate("questions");

        if (!session) {
            return res.status(404).json({
                status: false,
                message: "Interview session not found"
            });
        }

        const questions = session.questions.map((q) => ({
            _id: q._id,
            question: q.question,
            difficulty: q.difficulty,
            estimatedTime: q.estimatedTime,
            tips: q.tips
        }));

        res.status(200).json({
            status: true,
            message: "Questions retrieved",
            result: {
                sessionId: session._id,
                questions,
                totalQuestions: questions.length
            }
        });
    } catch (error) {
        next(error);
    }
};

// Submit answers for interview questions
exports.submitAnswers = async (req, res, next) => {
    try {
        const { sessionId, answers } = req.body;
        const userId = req.user._id;

        // Validate session exists
        const session = await InterviewSession.findById(sessionId);
        if (!session) {
            return res.status(404).json({
                status: false,
                message: "Interview session not found"
            });
        }

        let totalScore = 0;
        const savedAnswers = [];

        // Save each answer
        for (const answer of answers) {
            const question = await InterviewQuestion.findById(answer.questionId);

            if (!question) {
                continue;
            }

            // Simple scoring logic based on answer length and relevance
            let score = 10;
            let quality = "Average";

            if (answer.userAnswer.length > 200) {
                score = 18;
                quality = "Excellent";
            } else if (answer.userAnswer.length > 100) {
                score = 15;
                quality = "Good";
            } else if (answer.userAnswer.length > 50) {
                score = 12;
                quality = "Average";
            } else {
                score = 8;
                quality = "Poor";
            }

            const userAnswer = new UserAnswer({
                sessionId,
                userId,
                questionId: answer.questionId,
                userAnswer: answer.userAnswer,
                timeSpent: answer.timeSpent || 120,
                answerQuality: quality,
                score,
                feedback: `Your answer shows ${quality.toLowerCase()} understanding. ${question.tips && question.tips[0] ? question.tips[0] : "Keep practicing!"}`
            });

            await userAnswer.save();
            savedAnswers.push(userAnswer);
            totalScore += score;
        }

        // Calculate final score
        const finalScore = answers.length > 0 ? Math.round((totalScore / (answers.length * 20)) * 100) : 0;

        // Update session
        session.status = "Completed";
        session.completedAt = new Date();
        session.score = finalScore;
        session.answerQuality =
            finalScore >= 80 ? "Excellent" : finalScore >= 60 ? "Good" : finalScore >= 40 ? "Average" : "Poor";

        await session.save();

        // Update user progress
        let progress = await InterviewProgress.findOne({ userId });

        if (!progress) {
            progress = new InterviewProgress({
                userId,
                totalInterviews: 1,
                totalQuestions: answers.length,
                overallAverageScore: finalScore
            });
        } else {
            progress.totalInterviews += 1;
            progress.totalQuestions += answers.length;
            progress.overallAverageScore =
                (progress.overallAverageScore * (progress.totalInterviews - 1) + finalScore) /
                progress.totalInterviews;
        }

        progress.lastAttempted = new Date();
        await progress.save();

        res.status(200).json({
            status: true,
            message: "Answers submitted successfully",
            result: {
                sessionId: session._id,
                finalScore,
                quality: session.answerQuality,
                answers: savedAnswers.map((a) => ({
                    questionId: a.questionId,
                    score: a.score,
                    quality: a.answerQuality,
                    feedback: a.feedback
                }))
            }
        });
    } catch (error) {
        next(error);
    }
};

// Get interview results
exports.getResults = async (req, res, next) => {
    try {
        const { sessionId } = req.params;

        const session = await InterviewSession.findById(sessionId)
            .populate("userId", "name email")
            .populate("questions");

        if (!session) {
            return res.status(404).json({
                status: false,
                message: "Interview session not found"
            });
        }

        const answers = await UserAnswer.find({ sessionId }).populate("questionId");

        const detailedResults = answers.map((answer) => ({
            question: answer.questionId.question,
            sampleAnswer: answer.questionId.sampleAnswer,
            userAnswer: answer.userAnswer,
            score: answer.score,
            quality: answer.answerQuality,
            feedback: answer.feedback,
            timeSpent: answer.timeSpent,
            tips: answer.questionId.tips
        }));

        res.status(200).json({
            status: true,
            message: "Interview results retrieved",
            result: {
                sessionId: session._id,
                category: session.category,
                jobRole: session.jobRole,
                difficulty: session.difficulty,
                finalScore: session.score,
                quality: session.answerQuality,
                completedAt: session.completedAt,
                totalQuestions: session.totalQuestions,
                answers: detailedResults
            }
        });
    } catch (error) {
        next(error);
    }
};

// Get user's interview progress
exports.getUserProgress = async (req, res, next) => {
    try {
        const userId = req.user._id;

        let progress = await InterviewProgress.findOne({ userId });

        if (!progress) {
            progress = new InterviewProgress({ userId });
            await progress.save();
        }

        const recentSessions = await InterviewSession.find({ userId, status: "Completed" })
            .sort({ completedAt: -1 })
            .limit(5);

        res.status(200).json({
            status: true,
            message: "User progress retrieved",
            result: {
                totalInterviews: progress.totalInterviews,
                overallAverageScore: progress.overallAverageScore,
                totalQuestions: progress.totalQuestions,
                lastAttempted: progress.lastAttempted,
                recentSessions: recentSessions.map((s) => ({
                    sessionId: s._id,
                    category: s.category,
                    jobRole: s.jobRole,
                    score: s.score,
                    completedAt: s.completedAt
                }))
            }
        });
    } catch (error) {
        next(error);
    }
};

// Get all interview categories
exports.getCategories = async (req, res, next) => {
    try {
        const categories = [
            { name: "JavaScript", questionsCount: 12, roles: ["Frontend Developer", "Full-Stack Developer"] },
            { name: "React", questionsCount: 11, roles: ["Frontend Developer", "React Developer"] },
            { name: "Node.js", questionsCount: 9, roles: ["Backend Developer", "Full-Stack Developer"] },
            { name: "TypeScript", questionsCount: 8, roles: ["Frontend Developer", "Full-Stack Developer"] },
            { name: "Python", questionsCount: 8, roles: ["Data Scientist", "Backend Developer"] },
            { name: "SQL", questionsCount: 7, roles: ["Database Admin", "Backend Developer"] },
            { name: "Data Structures", questionsCount: 6, roles: ["Software Engineer", "Algorithm Engineer"] },
            { name: "Algorithms", questionsCount: 6, roles: ["Software Engineer", "Algorithm Engineer"] },
            { name: "HR Interview", questionsCount: 12, roles: ["All Roles"] },
            { name: "Management", questionsCount: 8, roles: ["Project Manager", "Team Lead"] }
        ];

        res.status(200).json({
            status: true,
            message: "Categories retrieved",
            result: categories
        });
    } catch (error) {
        next(error);
    }
};

// Get questions by category (for practice)
exports.getQuestionsByCategory = async (req, res, next) => {
    try {
        const { category, difficulty } = req.query;

        let filter = { category };
        if (difficulty) {
            filter.difficulty = difficulty;
        }

        const questions = await InterviewQuestion.find(filter).select(
            "question difficulty jobRole category"
        );

        res.status(200).json({
            status: true,
            message: "Questions retrieved",
            result: {
                category,
                questionsCount: questions.length,
                questions
            }
        });
    } catch (error) {
        next(error);
    }
};

// Add new interview question (Admin only)
exports.addQuestion = async (req, res, next) => {
    try {
        const { category, jobRole, difficulty, question, sampleAnswer, tips, keyPoints } = req.body;

        const newQuestion = new InterviewQuestion({
            category,
            jobRole,
            difficulty,
            question,
            sampleAnswer,
            tips: tips || [],
            keyPoints: keyPoints || []
        });

        await newQuestion.save();

        res.status(201).json({
            status: true,
            message: "Question added successfully",
            result: newQuestion
        });
    } catch (error) {
        next(error);
    }
};
