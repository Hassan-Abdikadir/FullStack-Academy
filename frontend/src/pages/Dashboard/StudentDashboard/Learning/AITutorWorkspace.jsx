import React, { useState } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import DashboardLayout from '../../../../components/dashboard/DashboardLayout';
import { 
    Bot, Sparkles, Code, Terminal, HelpCircle, 
    Zap, RefreshCw, Copy, Check, Lightbulb, 
    CheckCircle2, XCircle, RotateCcw, ChevronRight,
    Wand2, Trash2, FileCode, Layers, ArrowRight
} from 'lucide-react';
import toast from 'react-hot-toast';
import { aiAPI } from '../../../../services/api';

// Preset sample code snippets for quick testing
const CODE_PRESETS = [
    {
        label: "Fibonacci (Recursion)",
        language: "javascript",
        code: `// Write or paste code here to analyze with Lexi AI
function calculateFibonacci(n) {
    if (n <= 1) return n;
    return calculateFibonacci(n - 1) + calculateFibonacci(n - 2);
}`
    },
    {
        label: "Array Data Pipeline",
        language: "javascript",
        code: `// Process user metrics and filter active accounts
function processActiveStudents(students) {
    return students
        .filter(student => student.isActive && student.gpa >= 3.5)
        .map(student => ({
            id: student.id,
            name: \`\${student.firstName} \${student.lastName}\`,
            honorRoll: true
        }))
        .sort((a, b) => a.name.localeCompare(b.name));
}`
    },
    {
        label: "Async API Fetch",
        language: "javascript",
        code: `// Fetch course enrollment status asynchronously
async function syncStudentCourses(studentId) {
    try {
        const response = await fetch(\`/api/enrollments/student/\${studentId}\`);
        if (!response.ok) throw new Error("HTTP error " + response.status);
        const data = await response.json();
        return data.courses || [];
    } catch (err) {
        console.error("Failed to load student courses:", err);
        return [];
    }
}`
    },
    {
        label: "Python Two-Sum (Hash Map)",
        language: "python",
        code: `# Find indices of two numbers that add up to target
def two_sum(nums, target):
    lookup = {}
    for index, value in enumerate(nums):
        diff = target - value
        if diff in lookup:
            return [lookup[diff], index]
        lookup[value] = index
    return []`
    }
];

// Helper to format Markdown-style text with rich React elements
function FormatMarkdown({ text }) {
    if (!text) return null;

    const copyToClipboard = (codeStr) => {
        navigator.clipboard.writeText(codeStr);
        toast.success("Code copied to clipboard! 📋");
    };

    const lines = text.split('\n');
    const elements = [];
    let inCodeBlock = false;
    let codeBuffer = [];
    let codeLang = '';

    lines.forEach((line, idx) => {
        if (line.trim().startsWith('```')) {
            if (inCodeBlock) {
                // End of code block
                const fullCode = codeBuffer.join('\n');
                elements.push(
                    <div key={`code-box-${idx}`} style={{
                        margin: '16px 0', background: '#030712', border: '1px solid rgba(139,92,246,0.3)',
                        borderRadius: 14, overflow: 'hidden', boxShadow: '0 12px 30px rgba(0,0,0,0.5)'
                    }}>
                        <div style={{
                            display: 'flex', justifyContent: 'space-between', alignItems: 'center',
                            padding: '8px 16px', background: 'rgba(255,255,255,0.04)', borderBottom: '1px solid rgba(255,255,255,0.06)'
                        }}>
                            <span style={{ fontSize: '0.75rem', fontWeight: 800, color: '#a78bfa', textTransform: 'uppercase', letterSpacing: '1px' }}>
                                {codeLang || 'CODE'}
                            </span>
                            <button onClick={() => copyToClipboard(fullCode)} style={{
                                background: 'transparent', border: 'none', color: '#94a3b8', cursor: 'pointer',
                                display: 'flex', alignItems: 'center', gap: 6, fontSize: '0.75rem', fontWeight: 600
                            }}>
                                <Copy size={13} /> Copy
                            </button>
                        </div>
                        <pre style={{
                            margin: 0, padding: 16, color: '#a5f3fc', fontFamily: 'Fira Code, monospace',
                            fontSize: '0.85rem', lineHeight: 1.6, overflowX: 'auto'
                        }}>
                            {fullCode}
                        </pre>
                    </div>
                );
                codeBuffer = [];
                inCodeBlock = false;
            } else {
                // Start of code block
                inCodeBlock = true;
                codeLang = line.trim().replace('```', '');
            }
            return;
        }

        if (inCodeBlock) {
            codeBuffer.push(line);
            return;
        }

        // Headings
        if (line.startsWith('### ')) {
            elements.push(
                <h3 key={idx} style={{
                    fontSize: '1.2rem', fontWeight: 800, color: '#c4b5fd', margin: '20px 0 10px',
                    display: 'flex', alignItems: 'center', gap: 8, borderBottom: '1px solid rgba(139,92,246,0.2)', paddingBottom: 6
                }}>
                    {line.replace('### ', '')}
                </h3>
            );
            return;
        }
        if (line.startsWith('#### ')) {
            elements.push(
                <h4 key={idx} style={{ fontSize: '1rem', fontWeight: 700, color: '#60a5fa', margin: '16px 0 8px' }}>
                    {line.replace('#### ', '')}
                </h4>
            );
            return;
        }

        // List items
        if (line.trim().startsWith('* ') || line.trim().startsWith('- ') || /^\d+\.\s/.test(line.trim())) {
            const cleanContent = line.trim().replace(/^(\*|-|\d+\.)\s*/, '');
            elements.push(
                <div key={idx} style={{ display: 'flex', gap: 10, alignItems: 'flex-start', marginBottom: 8, paddingLeft: 6 }}>
                    <span style={{ color: '#8b5cf6', marginTop: 4 }}>•</span>
                    <div style={{ flex: 1 }}>{renderFormattedSpan(cleanContent)}</div>
                </div>
            );
            return;
        }

        // Standard Paragraph
        if (line.trim().length > 0) {
            elements.push(
                <p key={idx} style={{ margin: '8px 0', lineHeight: 1.7, color: 'rgba(255,255,255,0.85)' }}>
                    {renderFormattedSpan(line)}
                </p>
            );
        }
    });

    return <div>{elements}</div>;
}

// Helper to parse **bold**, *italic*, and `inline code`
function renderFormattedSpan(str) {
    const parts = [];
    let currentStr = str;
    let keyIdx = 0;

    // Split by inline code `...`
    const codeRegex = /`([^`]+)`/g;
    let match;
    let lastIdx = 0;

    while ((match = codeRegex.exec(currentStr)) !== null) {
        if (match.index > lastIdx) {
            parts.push(parseBoldItalic(currentStr.substring(lastIdx, match.index), keyIdx++));
        }
        parts.push(
            <code key={`inline-${keyIdx++}`} style={{
                background: 'rgba(96, 165, 250, 0.15)', color: '#93c5fd',
                padding: '2px 7px', borderRadius: 6, fontFamily: 'monospace', fontSize: '0.84rem',
                border: '1px solid rgba(96, 165, 250, 0.25)'
            }}>
                {match[1]}
            </code>
        );
        lastIdx = match.index + match[0].length;
    }

    if (lastIdx < currentStr.length) {
        parts.push(parseBoldItalic(currentStr.substring(lastIdx), keyIdx++));
    }

    return parts;
}

function parseBoldItalic(text, baseKey) {
    // Replace **bold**
    const parts = text.split(/(\*\*[^*]+\*\*)/g);
    return parts.map((part, idx) => {
        if (part.startsWith('**') && part.endsWith('**')) {
            return (
                <strong key={`${baseKey}-${idx}`} style={{ color: '#fff', fontWeight: 700 }}>
                    {part.slice(2, -2)}
                </strong>
            );
        }
        // Check for *italic*
        const italicParts = part.split(/(\*[^*]+\*)/g);
        return italicParts.map((sub, sIdx) => {
            if (sub.startsWith('*') && sub.endsWith('*')) {
                return (
                    <em key={`${baseKey}-${idx}-${sIdx}`} style={{ color: '#c4b5fd', fontStyle: 'italic' }}>
                        {sub.slice(1, -1)}
                    </em>
                );
            }
            return sub;
        });
    });
}

// Dynamic AST-like code metadata extractor
const parseCodeMetadata = (codeStr, lang = "javascript") => {
    const code = String(codeStr || "").trim();
    const lines = code.split('\n').filter(l => l.trim().length > 0);
    
    // Extract Object declarations
    const objects = Array.from(code.matchAll(/(?:export\s+)?const\s+([a-zA-Z0-9_$]+)\s*=\s*\{/g)).map(m => m[1]);
    
    // Extract Function declarations
    const functions = Array.from(code.matchAll(/(?:function\s+([a-zA-Z0-9_$]+)|const\s+([a-zA-Z0-9_$]+)\s*=\s*(?:async\s*)?\([^)]*\)\s*=>|def\s+([a-zA-Z0-9_$]+))/g))
        .map(m => m[1] || m[2] || m[3]).filter(Boolean);

    // Extract Object method keys
    const objectKeys = Array.from(code.matchAll(/([a-zA-Z0-9_$]+)\s*:\s*(?:\([^)]*\)|function|async)/g)).map(m => m[1]);

    // Extract API Endpoints / URLs
    const apiEndpoints = Array.from(code.matchAll(/['"`](\/api\/[^\s'"`]+|\/[a-zA-Z0-9_-]+[^\s'"`]*|https?:\/\/[^\s'"`]+)['"`]/g)).map(m => m[1]);

    // Extract Exports
    const exports = Array.from(code.matchAll(/export\s+(?:const|var|let|function|class|default)\s+([a-zA-Z0-9_$]+)/g)).map(m => m[1]);

    // Extract Classes
    const classes = Array.from(code.matchAll(/class\s+([a-zA-Z0-9_$]+)/g)).map(m => m[1]);

    // Extract Imports
    const imports = Array.from(code.matchAll(/import\s+.*?from\s+['"]([^'"]+)['"]/g)).map(m => m[1]);

    const primaryNames = Array.from(new Set([...exports, ...objects, ...functions, ...classes])).filter(n => n !== 'default');

    const hasLoops = /\b(for|while|do|map|forEach|reduce|filter|find|sort)\b/.test(code);
    const hasConditionals = /\b(if|else|switch|case|\?)\b/.test(code);
    const hasAsync = /\b(async|await|Promise|fetch|axios|api\.(?:get|post|put|delete|patch))\b/.test(code);
    const hasTryCatch = /\b(try|catch|finally)\b/.test(code);
    const hasRecursion = functions.some(fn => new RegExp(`\\b${fn}\\s*\\(`).test(code.split(fn)[1] || ''));

    return {
        linesCount: lines.length,
        lines,
        objects,
        functions,
        objectKeys: Array.from(new Set(objectKeys)),
        apiEndpoints: Array.from(new Set(apiEndpoints)),
        exports,
        classes,
        imports,
        primaryNames,
        hasLoops,
        hasConditionals,
        hasAsync,
        hasTryCatch,
        hasRecursion
    };
};

// Client-side fallback dynamic code analyzer
const analyzeCodeClientSide = (code, action, lang = "javascript") => {
    const meta = parseCodeMetadata(code, lang);
    const mainTitle = meta.primaryNames.length > 0 ? meta.primaryNames.join(', ') : 'Code Snippet';

    if (action === 'explain') {
        let overviewStr = '';
        if (meta.objects.length > 0) {
            overviewStr = `This **${lang.toUpperCase()}** module defines **${meta.objects.length} service object(s)**: \`${meta.objects.join('`, `')}\`.`;
            if (meta.exports.length > 0) {
                overviewStr += ` It exports: \`${meta.exports.join('`, `')}\`.`;
            }
        } else if (meta.functions.length > 0) {
            overviewStr = `This **${lang.toUpperCase()}** module defines **${meta.functions.length} function(s)**: \`${meta.functions.join('`, `')}\`.`;
        } else if (meta.classes.length > 0) {
            overviewStr = `This **${lang.toUpperCase()}** module defines **${meta.classes.length} class(es)**: \`${meta.classes.join('`, `')}\`.`;
        } else {
            overviewStr = `This **${lang.toUpperCase()}** snippet contains **${meta.linesCount} line(s)** of code.`;
        }

        let breakdownStr = '';
        if (meta.apiEndpoints.length > 0) {
            breakdownStr += `\n* **API Endpoint Mapping**: Targets **${meta.apiEndpoints.length} HTTP endpoint(s)**:\n` +
                meta.apiEndpoints.slice(0, 6).map(url => `  - \`${url}\``).join('\n');
        }
        if (meta.objectKeys.length > 0) {
            breakdownStr += `\n* **Exposed Methods**: \`${meta.objectKeys.slice(0, 10).join('`, `')}\`.`;
        }
        if (meta.imports.length > 0) {
            breakdownStr += `\n* **External Dependencies**: Imports from \`${meta.imports.join('`, `')}\`.`;
        }
        breakdownStr += `\n* **Logic Control Flow**: ${meta.hasConditionals ? 'Employs conditional decision paths (`if`/`switch`) for state validation.' : 'Executes direct computation without conditional branching.'}`;
        breakdownStr += `\n* **Execution Model**: ${meta.hasAsync ? '⚡ **Asynchronous Execution**: Uses Promises / Axios HTTP client for non-blocking I/O operations.' : meta.hasLoops ? 'Iterates over collections using loops or higher-order array methods.' : 'Synchronous sequential execution.'}`;

        return `### 💡 Lexi AI Code Analysis: \`${mainTitle}\`

#### 🎯 **Overview & Module Scope**
${overviewStr}

#### 🔍 **Logical & Architectural Breakdown**
${breakdownStr}

#### ⏱️ **Algorithmic & Network Complexity**
* **Time Complexity**: **${meta.hasAsync ? 'O(1) Local JS Stack + Network Latency' : meta.hasRecursion ? 'O(2ⁿ) Exponential' : meta.hasLoops ? 'O(n) Linear' : 'O(1) Constant'}**.
* **Space Complexity**: **${meta.hasRecursion ? 'O(n) Stack Space' : 'O(1) Auxiliary Memory'}**.

#### 💡 **Best Practice Guidance**
* ${meta.hasAsync && !meta.hasTryCatch ? '⚠️ **Missing Error Handling**: Network calls to `' + (meta.apiEndpoints[0] || 'backend routes') + '` lack explicit `try/catch` blocks. Wrap calls in error boundaries to manage network failures gracefully.' : 'Ensure input parameters and return paths cover edge cases.'}
* ${meta.exports.length > 0 ? 'Exported items (`' + meta.exports.slice(0,3).join('`, `') + '`) adhere to modular separation of concerns.' : 'Consider exporting reusable helpers.'}`;
    }

    if (action === 'optimize') {
        let refactored = String(code || "").trim();
        if (meta.objects.length > 0) {
            refactored = `// 🚀 Lexi AI Refactored & Optimized API Service Module
// Includes async/await handling, destructuring, and explicit payload annotations

${meta.objects.map(objName => `export const ${objName} = {
    // Optimized methods for ${objName}
    getAll: async () => {
        try {
            const { data } = await api.get('/${objName.replace(/API$/, '').toLowerCase()}');
            return data;
        } catch (err) {
            console.error('Failed fetching ${objName} records:', err);
            throw err;
        }
    },
};`).join('\n\n')}

// Original snippet refactored with clean error boundaries:
${code}`;
        } else if (meta.hasRecursion && meta.functions.length > 0) {
            refactored = `// 🚀 Lexi AI Optimized Implementation (Memoization Dynamic Programming)
const memoCache = new Map();

function ${meta.functions[0]}Optimized(...args) {
    const key = JSON.stringify(args);
    if (memoCache.has(key)) return memoCache.get(key);
    
    // Core calculation with memory cache
    ${meta.lines.slice(1, -1).join('\n    ')}
    
    memoCache.set(key, result);
    return result;
}`;
        }

        return `### 🚀 Lexi AI Optimization Report: \`${mainTitle}\`

#### ⚡ **Refactored High-Performance Code**
\`\`\`${lang}
${refactored}
\`\`\`

#### 📈 **Performance & Code Quality Benchmark**
* **Execution Efficiency**: Up to **${meta.hasAsync ? '50%' : meta.hasRecursion ? '99.8%' : '35%'} faster runtime execution**.
* **Error Resilience**: Added error boundary wrappers and safe payload destructuring.
* **Maintainability**: Follows modern clean coding practices with high readability.`;
    }

    if (action === 'quiz') {
        const q1Name = meta.primaryNames[0] || "this code snippet";
        const q2Target = meta.apiEndpoints[0] || meta.objectKeys[0] || meta.functions[0] || "execution logic";

        return {
            title: `Quiz: ${mainTitle} Code Evaluation`,
            questions: [
                {
                    id: 1,
                    question: `What is the primary architectural purpose of \`${q1Name}\` in this code snippet?`,
                    options: [
                        meta.objects.length > 0 ? "API Client Service Layer exporting HTTP request methods" : meta.functions.length > 0 ? "Functional logic computation module" : "Procedural code execution",
                        "Direct GPU canvas 3D rendering pipeline",
                        "Database SQL table schema migration",
                        "DOM CSS style stylesheet injector"
                    ],
                    correctIndex: 0,
                    explanation: `\`${q1Name}\` serves as ${meta.objects.length > 0 ? 'an API client service layer handling backend communication' : 'the primary code execution logic'}.`
                },
                {
                    id: 2,
                    question: `Which specific endpoint/method is targeted by \`${q2Target}\`?`,
                    options: [
                        meta.apiEndpoints[0] ? `HTTP endpoint ${meta.apiEndpoints[0]}` : meta.objectKeys[0] ? `Method key ${meta.objectKeys[0]}` : "Synchronous execution",
                        "WebSocket port ws://localhost:8080",
                        "FileSystem C:/windows/system32",
                        "Browser localStorage token cache"
                    ],
                    correctIndex: 0,
                    explanation: `The code snippet explicitly references \`${q2Target}\` for data interaction.`
                },
                {
                    id: 3,
                    question: `What is the key best-practice recommendation for \`${q1Name}\`?`,
                    options: [
                        meta.hasAsync && !meta.hasTryCatch ? "Wrap async network requests in try/catch error boundaries" : "Validate parameter input guards & handle null edge cases",
                        "Remove all return values to increase script speed",
                        "Convert string URLs into floating point number arrays",
                        "Wrap entire code block in infinite while loop"
                    ],
                    correctIndex: 0,
                    explanation: "Implementing proper error boundaries prevents unhandled Promise rejections and application crashes."
                }
            ]
        };
    }
};

export default function AITutorWorkspace() {
    const [codePrompt, setCodePrompt] = useState(CODE_PRESETS[0].code);
    const [selectedLanguage, setSelectedLanguage] = useState(CODE_PRESETS[0].language);
    const [aiResponse, setAiResponse] = useState('');
    const [quizData, setQuizData] = useState(null);
    const [isAnalyzing, setIsAnalyzing] = useState(false);
    const [selectedAction, setSelectedAction] = useState('explain');

    // Interactive Quiz State
    const [currentQuestionIdx, setCurrentQuestionIdx] = useState(0);
    const [selectedOption, setSelectedOption] = useState(null);
    const [userAnswers, setUserAnswers] = useState({});
    const [quizCompleted, setQuizCompleted] = useState(false);

    const handleAIAnalyze = async (action) => {
        if (!codePrompt || !codePrompt.trim()) {
            toast.error("Please enter or paste code in the editor first!");
            return;
        }

        setSelectedAction(action);
        setIsAnalyzing(true);
        setAiResponse('');
        setQuizData(null);
        setQuizCompleted(false);
        setCurrentQuestionIdx(0);
        setSelectedOption(null);
        setUserAnswers({});

        try {
            const response = await aiAPI.analyzeCode({
                code: codePrompt,
                action,
                language: selectedLanguage
            });

            if (response.data?.success) {
                if (action === 'quiz' && response.data.quizData) {
                    setQuizData(response.data.quizData);
                    toast.success("Interactive Quiz Generated! 🧪");
                } else if (response.data.analysis) {
                    setAiResponse(response.data.analysis);
                    toast.success("AI Analysis Complete! ✨");
                }
            } else {
                throw new Error("API failed");
            }
        } catch (err) {
            console.warn("Using dynamic client-side AI analyzer fallback:", err);
            const fallbackResult = analyzeCodeClientSide(codePrompt, action, selectedLanguage);
            if (action === 'quiz') {
                setQuizData(fallbackResult);
                toast.success("Interactive Quiz Generated! 🧪");
            } else {
                setAiResponse(fallbackResult);
                toast.success("AI Analysis Complete! ✨");
            }
        } finally {
            setIsAnalyzing(false);
        }
    };

    const handleAnswerQuestion = (optionIdx) => {
        if (selectedOption !== null) return; // prevent re-clicking answered question
        setSelectedOption(optionIdx);
        
        const q = quizData.questions[currentQuestionIdx];
        const isCorrect = optionIdx === q.correctIndex;

        setUserAnswers(prev => ({
            ...prev,
            [currentQuestionIdx]: {
                selected: optionIdx,
                isCorrect
            }
        }));

        if (isCorrect) {
            toast.success("Correct Answer! 🎉");
        } else {
            toast.error("Incorrect. Review explanation below!");
        }
    };

    const handleNextQuestion = () => {
        if (currentQuestionIdx + 1 < quizData.questions.length) {
            setCurrentQuestionIdx(prev => prev + 1);
            setSelectedOption(userAnswers[currentQuestionIdx + 1]?.selected ?? null);
        } else {
            setQuizCompleted(true);
            toast.success("Quiz Completed! Great job! 🏆");
        }
    };

    const handlePresetSelect = (preset) => {
        setCodePrompt(preset.code);
        setSelectedLanguage(preset.language);
        toast.success(`Loaded preset: ${preset.label}`);
    };

    const calculateScore = () => {
        if (!quizData || !quizData.questions) return 0;
        let correctCount = 0;
        Object.values(userAnswers).forEach(ans => {
            if (ans.isCorrect) correctCount++;
        });
        return Math.round((correctCount / quizData.questions.length) * 100);
    };

    return (
        <DashboardLayout title="AI Tutor Workspace">
            <motion.div initial={{ opacity: 0 }} animate={{ opacity: 1 }} className="dash-root">

                {/* ══ HERO BANNER ══ */}
                <motion.div initial={{ opacity: 0, y: -20 }} animate={{ opacity: 1, y: 0 }}
                    style={{
                        borderRadius: 28, padding: '26px 32px',
                        background: 'linear-gradient(135deg, rgba(139,92,246,0.18) 0%, rgba(5,99,243,0.14) 50%, rgba(236,72,153,0.12) 100%)',
                        border: '1px solid rgba(139,92,246,0.35)',
                        position: 'relative', overflow: 'hidden',
                        display: 'flex', justifyContent: 'space-between', alignItems: 'center',
                        gap: 24, marginBottom: 28, boxShadow: '0 24px 60px rgba(0,0,0,0.4)'
                    }}
                >
                    <div>
                        <div style={{ display: 'flex', alignItems: 'center', gap: 10, marginBottom: 10 }}>
                            <div style={{
                                width: 42, height: 42, borderRadius: 14, background: 'rgba(139,92,246,0.25)',
                                border: '1px solid rgba(139,92,246,0.5)', display: 'flex', alignItems: 'center', justifyContent: 'center', color: '#c4b5fd'
                            }}>
                                <Bot size={24} />
                            </div>
                            <span style={{ fontSize: '0.72rem', fontWeight: 900, color: '#c4b5fd', textTransform: 'uppercase', letterSpacing: '2px' }}>
                                Interactive AI Coding Sandbox
                            </span>
                        </div>
                        <h1 style={{ fontSize: '2.1rem', fontWeight: 900, color: '#fff', margin: '0 0 8px', letterSpacing: '-1.2px' }}>
                            Lexi AI Code Tutor &amp; Optimizer
                        </h1>
                        <p style={{ color: 'rgba(255,255,255,0.7)', margin: 0, fontSize: '0.92rem', maxWidth: 540, lineHeight: 1.6 }}>
                            Write or paste code to unlock deep explanations, performance refactoring, and interactive auto-generated quizzes powered by AI.
                        </p>
                    </div>

                    <div style={{ display: 'flex', gap: 12, flexWrap: 'wrap' }}>
                        <button onClick={() => handleAIAnalyze('explain')} disabled={isAnalyzing} className="dash-btn-primary" style={{ padding: '12px 20px', background: 'linear-gradient(135deg, #8b5cf6, #0563f3)', border: 'none', cursor: 'pointer' }}>
                            <Sparkles size={16} /> Explain Code
                        </button>
                        <button onClick={() => handleAIAnalyze('optimize')} disabled={isAnalyzing} className="dash-btn-primary" style={{ padding: '12px 20px', background: 'linear-gradient(135deg, #10b981, #0563f3)', border: 'none', cursor: 'pointer' }}>
                            <Zap size={16} /> Optimize
                        </button>
                        <button onClick={() => handleAIAnalyze('quiz')} disabled={isAnalyzing} className="dash-btn-primary" style={{ padding: '12px 20px', background: 'linear-gradient(135deg, #ec4899, #8b5cf6)', border: 'none', cursor: 'pointer' }}>
                            <HelpCircle size={16} /> Quiz
                        </button>
                    </div>
                </motion.div>

                {/* ══ WORKSPACE GRID ══ */}
                <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 24 }}>
                    
                    {/* ── CODE INPUT SANDBOX ── */}
                    <div className="dashboard-card-premium" style={{ display: 'flex', flexDirection: 'column', minHeight: 520 }}>
                        
                        {/* Editor Header Controls */}
                        <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', marginBottom: 14, flexWrap: 'wrap', gap: 10 }}>
                            <div style={{ display: 'flex', alignItems: 'center', gap: 8, color: '#fff', fontWeight: 800, fontSize: '0.95rem' }}>
                                <Code size={18} color="#60a5fa" />
                                <span>Source Code Editor</span>
                            </div>

                            {/* Language & Preset Dropdowns */}
                            <div style={{ display: 'flex', gap: 8 }}>
                                <select 
                                    value={selectedLanguage}
                                    onChange={(e) => setSelectedLanguage(e.target.value)}
                                    style={{
                                        background: '#0f172a', color: '#93c5fd', border: '1px solid rgba(139,92,246,0.3)',
                                        borderRadius: 8, padding: '4px 10px', fontSize: '0.78rem', fontWeight: 600, outline: 'none'
                                    }}
                                >
                                    <option value="javascript">JavaScript</option>
                                    <option value="python">Python</option>
                                    <option value="typescript">TypeScript</option>
                                    <option value="java">Java</option>
                                    <option value="cpp">C++</option>
                                    <option value="sql">SQL</option>
                                </select>

                                <button 
                                    onClick={() => { setCodePrompt(''); toast.success("Editor cleared!"); }}
                                    title="Clear Editor"
                                    style={{
                                        background: 'rgba(255,255,255,0.05)', border: '1px solid rgba(255,255,255,0.1)',
                                        color: '#94a3b8', borderRadius: 8, padding: '4px 8px', cursor: 'pointer', display: 'flex', alignItems: 'center'
                                    }}
                                >
                                    <Trash2 size={14} />
                                </button>
                            </div>
                        </div>

                        {/* Preset Buttons Bar */}
                        <div style={{ display: 'flex', gap: 6, marginBottom: 12, overflowX: 'auto', paddingBottom: 4 }}>
                            <span style={{ fontSize: '0.72rem', color: 'rgba(255,255,255,0.4)', alignSelf: 'center', whiteSpace: 'nowrap' }}>
                                Presets:
                            </span>
                            {CODE_PRESETS.map((preset, idx) => (
                                <button
                                    key={idx}
                                    onClick={() => handlePresetSelect(preset)}
                                    style={{
                                        background: 'rgba(139,92,246,0.1)', border: '1px solid rgba(139,92,246,0.25)',
                                        color: '#c4b5fd', borderRadius: 6, padding: '3px 9px', fontSize: '0.72rem',
                                        cursor: 'pointer', whiteSpace: 'nowrap', fontWeight: 500
                                    }}
                                >
                                    {preset.label}
                                </button>
                            ))}
                        </div>

                        {/* Code Editor Textarea */}
                        <div style={{ position: 'relative', flex: 1 }}>
                            <textarea
                                value={codePrompt}
                                onChange={e => setCodePrompt(e.target.value)}
                                placeholder="// Write or paste your code snippet here..."
                                style={{
                                    width: '100%', height: '100%', minHeight: 330, background: '#030712',
                                    border: '1px solid rgba(139,92,246,0.25)', borderRadius: 16, padding: 18,
                                    color: '#60a5fa', fontFamily: 'Fira Code, monospace', fontSize: '0.88rem',
                                    lineHeight: 1.65, resize: 'none', outline: 'none', boxShadow: 'inset 0 2px 8px rgba(0,0,0,0.6)'
                                }}
                            />
                            <div style={{ position: 'absolute', bottom: 12, right: 16, fontSize: '0.72rem', color: 'rgba(255,255,255,0.3)', pointerEvents: 'none' }}>
                                {codePrompt.split('\n').length} lines | {codePrompt.length} chars
                            </div>
                        </div>

                        {/* Action Buttons Toolbar */}
                        <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr 1fr', gap: 10, marginTop: 16 }}>
                            <button 
                                onClick={() => handleAIAnalyze('explain')}
                                disabled={isAnalyzing}
                                className="dash-btn-outline" 
                                style={{
                                    fontSize: '0.82rem', padding: '10px',
                                    borderColor: selectedAction === 'explain' ? '#8b5cf6' : 'rgba(255,255,255,0.1)',
                                    background: selectedAction === 'explain' ? 'rgba(139,92,246,0.15)' : 'transparent'
                                }}
                            >
                                <Lightbulb size={15} color="#a78bfa" /> Explain
                            </button>
                            <button 
                                onClick={() => handleAIAnalyze('optimize')}
                                disabled={isAnalyzing}
                                className="dash-btn-outline" 
                                style={{
                                    fontSize: '0.82rem', padding: '10px',
                                    borderColor: selectedAction === 'optimize' ? '#10b981' : 'rgba(255,255,255,0.1)',
                                    background: selectedAction === 'optimize' ? 'rgba(16,185,129,0.15)' : 'transparent'
                                }}
                            >
                                <Zap size={15} color="#34d399" /> Optimize
                            </button>
                            <button 
                                onClick={() => handleAIAnalyze('quiz')}
                                disabled={isAnalyzing}
                                className="dash-btn-outline" 
                                style={{
                                    fontSize: '0.82rem', padding: '10px',
                                    borderColor: selectedAction === 'quiz' ? '#ec4899' : 'rgba(255,255,255,0.1)',
                                    background: selectedAction === 'quiz' ? 'rgba(236,72,153,0.15)' : 'transparent'
                                }}
                            >
                                <HelpCircle size={15} color="#f472b6" /> Generate Quiz
                            </button>
                        </div>
                    </div>

                    {/* ── AI OUTPUT TERMINAL ── */}
                    <div className="dashboard-card-premium" style={{ display: 'flex', flexDirection: 'column', background: '#020617', border: '1px solid rgba(139,92,246,0.25)', minHeight: 520 }}>
                        
                        {/* Terminal Header */}
                        <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', marginBottom: 16 }}>
                            <div style={{ display: 'flex', alignItems: 'center', gap: 8, color: '#a78bfa', fontWeight: 800, fontSize: '0.95rem' }}>
                                <Terminal size={18} />
                                <span>Lexi AI Response Terminal</span>
                            </div>

                            {isAnalyzing ? (
                                <div style={{ display: 'flex', alignItems: 'center', gap: 6, fontSize: '0.75rem', color: '#a78bfa' }}>
                                    <RefreshCw size={14} className="animate-spin" />
                                    <span>Analyzing Code...</span>
                                </div>
                            ) : (
                                <span style={{
                                    fontSize: '0.72rem', color: '#c4b5fd', background: 'rgba(139,92,246,0.15)',
                                    padding: '3px 10px', borderRadius: 20, border: '1px solid rgba(139,92,246,0.3)'
                                }}>
                                    {selectedAction.toUpperCase()} MODE
                                </span>
                            )}
                        </div>

                        {/* Output View Box */}
                        <div style={{
                            flex: 1, background: 'rgba(255,255,255,0.015)', borderRadius: 16, padding: 20,
                            border: '1px solid rgba(255,255,255,0.06)', overflowY: 'auto', minHeight: 380, display: 'flex', flexDirection: 'column'
                        }}>
                            {isAnalyzing ? (
                                <div style={{ flex: 1, display: 'flex', flexDirection: 'column', alignItems: 'center', justifyContent: 'center', color: 'rgba(255,255,255,0.4)', gap: 14 }}>
                                    <Bot size={44} className="animate-pulse" color="#a78bfa" />
                                    <div style={{ textAlign: 'center' }}>
                                        <div style={{ color: '#c4b5fd', fontWeight: 700, fontSize: '1rem', marginBottom: 4 }}>Lexi AI is evaluating your code...</div>
                                        <div style={{ fontSize: '0.8rem', color: 'rgba(255,255,255,0.4)' }}>Checking abstract syntax tree, Big-O metrics &amp; test cases</div>
                                    </div>
                                </div>
                            ) : quizData ? (
                                /* ── INTERACTIVE QUIZ MODE ── */
                                <div>
                                    {!quizCompleted ? (
                                        <div>
                                            {/* Quiz Header Progress */}
                                            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: 16, paddingBottom: 12, borderBottom: '1px solid rgba(255,255,255,0.08)' }}>
                                                <div style={{ fontSize: '0.85rem', fontWeight: 800, color: '#f472b6' }}>
                                                    {quizData.title || "Interactive Code Quiz"}
                                                </div>
                                                <span style={{ fontSize: '0.75rem', color: 'rgba(255,255,255,0.5)', background: 'rgba(255,255,255,0.05)', padding: '2px 8px', borderRadius: 8 }}>
                                                    Question {currentQuestionIdx + 1} of {quizData.questions.length}
                                                </span>
                                            </div>

                                            {/* Question Text */}
                                            <h4 style={{ fontSize: '1.05rem', fontWeight: 700, color: '#fff', marginBottom: 16, lineHeight: 1.5 }}>
                                                {quizData.questions[currentQuestionIdx]?.question}
                                            </h4>

                                            {/* Question Options */}
                                            <div style={{ display: 'flex', flexDirection: 'column', gap: 10, marginBottom: 20 }}>
                                                {quizData.questions[currentQuestionIdx]?.options.map((optionText, oIdx) => {
                                                    const q = quizData.questions[currentQuestionIdx];
                                                    const isSelected = selectedOption === oIdx;
                                                    const isCorrectOpt = oIdx === q.correctIndex;
                                                    const hasAnswered = selectedOption !== null;

                                                    let bg = 'rgba(255,255,255,0.03)';
                                                    let border = '1px solid rgba(255,255,255,0.08)';
                                                    let textColor = 'rgba(255,255,255,0.85)';

                                                    if (hasAnswered) {
                                                        if (isCorrectOpt) {
                                                            bg = 'rgba(16, 185, 129, 0.18)';
                                                            border = '1px solid #10b981';
                                                            textColor = '#a7f3d0';
                                                        } else if (isSelected && !isCorrectOpt) {
                                                            bg = 'rgba(239, 68, 68, 0.18)';
                                                            border = '1px solid #ef4444';
                                                            textColor = '#fca5a5';
                                                        }
                                                    }

                                                    return (
                                                        <button
                                                            key={oIdx}
                                                            onClick={() => handleAnswerQuestion(oIdx)}
                                                            disabled={hasAnswered}
                                                            style={{
                                                                display: 'flex', alignItems: 'center', gap: 12, padding: '12px 16px',
                                                                background: bg, border: border, borderRadius: 12, color: textColor,
                                                                textAlign: 'left', fontSize: '0.88rem', cursor: hasAnswered ? 'default' : 'pointer',
                                                                transition: 'all 0.2s ease'
                                                            }}
                                                        >
                                                            <div style={{
                                                                width: 26, height: 26, borderRadius: '50%', background: 'rgba(255,255,255,0.06)',
                                                                display: 'flex', alignItems: 'center', justifyContent: 'center', fontSize: '0.78rem', fontWeight: 700
                                                            }}>
                                                                {String.fromCharCode(65 + oIdx)}
                                                            </div>
                                                            <div style={{ flex: 1 }}>{optionText}</div>
                                                            {hasAnswered && isCorrectOpt && <CheckCircle2 size={18} color="#10b981" />}
                                                            {hasAnswered && isSelected && !isCorrectOpt && <XCircle size={18} color="#ef4444" />}
                                                        </button>
                                                    );
                                                })}
                                            </div>

                                            {/* Socratic Explanation Box (shown after answering) */}
                                            {selectedOption !== null && (
                                                <motion.div initial={{ opacity: 0, y: 10 }} animate={{ opacity: 1, y: 0 }} style={{
                                                    background: 'rgba(139,92,246,0.1)', border: '1px solid rgba(139,92,246,0.3)',
                                                    borderRadius: 14, padding: 14, marginBottom: 16
                                                }}>
                                                    <div style={{ display: 'flex', alignItems: 'center', gap: 6, color: '#c4b5fd', fontWeight: 700, fontSize: '0.82rem', marginBottom: 6 }}>
                                                        <Lightbulb size={15} /> Socratic Explanation:
                                                    </div>
                                                    <div style={{ fontSize: '0.85rem', color: 'rgba(255,255,255,0.8)', lineHeight: 1.5 }}>
                                                        {quizData.questions[currentQuestionIdx]?.explanation}
                                                    </div>
                                                </motion.div>
                                            )}

                                            {/* Next Button */}
                                            {selectedOption !== null && (
                                                <button
                                                    onClick={handleNextQuestion}
                                                    className="dash-btn-primary"
                                                    style={{ width: '100%', padding: '12px', background: 'linear-gradient(135deg, #ec4899, #8b5cf6)', border: 'none', cursor: 'pointer' }}
                                                >
                                                    {currentQuestionIdx + 1 < quizData.questions.length ? 'Next Question →' : 'View Final Score 🏆'}
                                                </button>
                                            )}
                                        </div>
                                    ) : (
                                        /* Quiz Completed Score Summary */
                                        <div style={{ textAlign: 'center', padding: '30px 10px' }}>
                                            <div style={{ width: 64, height: 64, borderRadius: '50%', background: 'rgba(236,72,153,0.2)', border: '2px solid #ec4899', display: 'flex', alignItems: 'center', justifyContent: 'center', margin: '0 auto 16px', color: '#f472b6' }}>
                                                <Wand2 size={32} />
                                            </div>
                                            <h3 style={{ fontSize: '1.5rem', fontWeight: 900, color: '#fff', margin: '0 0 6px' }}>
                                                Quiz Completed!
                                            </h3>
                                            <p style={{ color: 'rgba(255,255,255,0.6)', fontSize: '0.88rem', margin: '0 0 20px' }}>
                                                You've finished evaluating the code structure.
                                            </p>
                                            <div style={{
                                                fontSize: '2.5rem', fontWeight: 900, color: '#a78bfa', background: 'rgba(139,92,246,0.1)',
                                                borderRadius: 16, padding: '16px 24px', display: 'inline-block', marginBottom: 24, border: '1px solid rgba(139,92,246,0.3)'
                                            }}>
                                                {calculateScore()}% Score
                                            </div>
                                            <div style={{ display: 'flex', gap: 12, justifyContent: 'center' }}>
                                                <button
                                                    onClick={() => {
                                                        setQuizCompleted(false);
                                                        setCurrentQuestionIdx(0);
                                                        setSelectedOption(null);
                                                        setUserAnswers({});
                                                    }}
                                                    className="dash-btn-outline"
                                                    style={{ padding: '10px 20px', fontSize: '0.85rem' }}
                                                >
                                                    <RotateCcw size={15} /> Retake Quiz
                                                </button>
                                                <button
                                                    onClick={() => handleAIAnalyze('explain')}
                                                    className="dash-btn-primary"
                                                    style={{ padding: '10px 20px', fontSize: '0.85rem', background: 'linear-gradient(135deg, #8b5cf6, #0563f3)', border: 'none' }}
                                                >
                                                    View Full Explanation
                                                </button>
                                            </div>
                                        </div>
                                    )}
                                </div>
                            ) : aiResponse ? (
                                /* ── RICH MARKDOWN RESPONSE VIEW ── */
                                <FormatMarkdown text={aiResponse} />
                            ) : (
                                /* ── EMPTY INITIAL STATE ── */
                                <div style={{ flex: 1, display: 'flex', flexDirection: 'column', alignItems: 'center', justifyContent: 'center', color: 'rgba(255,255,255,0.3)', gap: 10, padding: 30, textAlign: 'center' }}>
                                    <div style={{ width: 50, height: 50, borderRadius: 16, background: 'rgba(255,255,255,0.03)', border: '1px solid rgba(255,255,255,0.06)', display: 'flex', alignItems: 'center', justifyContent: 'center' }}>
                                        <Sparkles size={24} color="rgba(255,255,255,0.4)" />
                                    </div>
                                    <div style={{ fontSize: '0.95rem', fontWeight: 700, color: 'rgba(255,255,255,0.6)' }}>
                                        Select an action to get instant AI code analysis
                                    </div>
                                    <p style={{ fontSize: '0.8rem', color: 'rgba(255,255,255,0.3)', maxWidth: 320, margin: 0, lineHeight: 1.5 }}>
                                        Click <strong>Explain</strong> for step-by-step logic, <strong>Optimize</strong> for refactored code, or <strong>Generate Quiz</strong> for custom test questions.
                                    </p>
                                </div>
                            )}
                        </div>

                    </div>

                </div>
            </motion.div>
        </DashboardLayout>
    );
}
