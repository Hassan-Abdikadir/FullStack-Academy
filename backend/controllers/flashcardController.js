import Flashcard from "../models/Flashcard.js";

// @desc    Get all flashcards for authenticated user
// @route   GET /api/flashcards
// @access  Private
export const getMyFlashcards = async (req, res) => {
    try {
        let flashcards = await Flashcard.find({ studentId: req.user._id }).sort({ createdAt: -1 });
        
        // Seed default cards if user has none
        if (flashcards.length === 0) {
            const defaults = [
                {
                    studentId: req.user._id,
                    category: 'JavaScript Core',
                    question: 'What is a Closure in JavaScript?',
                    answer: 'A closure is the combination of a function bundled together with references to its surrounding state (the lexical environment). Closures give inner functions access to outer scope variables.'
                },
                {
                    studentId: req.user._id,
                    category: 'React Architecture',
                    question: 'What is the Virtual DOM and how does reconciliation work?',
                    answer: 'The Virtual DOM is a lightweight copy of the real DOM. When state updates, React diffs the new VDOM with the previous tree (Reconciliation algorithm) and selectively updates changed DOM nodes.'
                },
                {
                    studentId: req.user._id,
                    category: 'Backend & Databases',
                    question: 'What is the difference between SQL and NoSQL databases?',
                    answer: 'SQL databases are relational, structured with fixed schemas (tables, foreign keys). NoSQL databases are non-relational, flexible schema (JSON documents, key-value), designed for horizontal scaling.'
                }
            ];
            flashcards = await Flashcard.insertMany(defaults);
        }

        res.status(200).json({ success: true, data: flashcards });
    } catch (error) {
        res.status(500).json({ message: error.message });
    }
};

// @desc    Create a flashcard
// @route   POST /api/flashcards
// @access  Private
export const createFlashcard = async (req, res) => {
    try {
        const { category, question, answer } = req.body;
        const flashcard = await Flashcard.create({
            studentId: req.user._id,
            category: category || "General",
            question,
            answer,
        });
        res.status(201).json({ success: true, data: flashcard });
    } catch (error) {
        res.status(500).json({ message: error.message });
    }
};

// @desc    Toggle card mastered status
// @route   PUT /api/flashcards/:id/master
// @access  Private
export const toggleMastered = async (req, res) => {
    try {
        const flashcard = await Flashcard.findOne({ _id: req.params.id, studentId: req.user._id });
        if (!flashcard) return res.status(404).json({ message: "Flashcard not found" });

        flashcard.isMastered = !flashcard.isMastered;
        flashcard.lastReviewedAt = new Date();
        await flashcard.save();

        res.status(200).json({ success: true, data: flashcard });
    } catch (error) {
        res.status(500).json({ message: error.message });
    }
};

// @desc    Delete a flashcard
// @route   DELETE /api/flashcards/:id
// @access  Private
export const deleteFlashcard = async (req, res) => {
    try {
        const flashcard = await Flashcard.findOneAndDelete({ _id: req.params.id, studentId: req.user._id });
        if (!flashcard) return res.status(404).json({ message: "Flashcard not found" });
        res.status(200).json({ success: true, message: "Flashcard deleted" });
    } catch (error) {
        res.status(500).json({ message: error.message });
    }
};
