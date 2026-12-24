import QuestionBank from '../models/QuestionBank.js';

// @desc    Get instructor questions
// @route   GET /api/instructors/question-bank
// @access  Private (Instructor)
export const getQuestions = async (req, res) => {
    try {
        let questions = await QuestionBank.find({ instructorId: req.user._id }).sort({ createdAt: -1 });

        // Seed default questions if empty
        if (questions.length === 0) {
            const seedQuestions = [
                {
                    instructorId: req.user._id,
                    questionText: 'What is the purpose of React.useMemo hook?',
                    category: 'React & Frontend',
                    difficulty: 'Medium',
                    type: 'Multiple Choice',
                    options: ['Memoizes expensive calculation results', 'Executes side effects', 'Triggers component remount', 'Manages state'],
                    correctIndex: 0,
                    course: 'Full-Stack MERN Architecture'
                },
                {
                    instructorId: req.user._id,
                    questionText: 'Which HTTP method should be used for idempotent updates?',
                    category: 'Backend APIs',
                    difficulty: 'Easy',
                    type: 'Multiple Choice',
                    options: ['POST', 'PUT', 'PATCH', 'DELETE'],
                    correctIndex: 1,
                    course: 'Backend Systems Engineering'
                }
            ];
            questions = await QuestionBank.insertMany(seedQuestions);
        }

        res.status(200).json({ success: true, data: questions });
    } catch (error) {
        res.status(500).json({ success: false, message: error.message });
    }
};

// @desc    Add question to bank
// @route   POST /api/instructors/question-bank
// @access  Private (Instructor)
export const createQuestion = async (req, res) => {
    try {
        const { questionText, category, difficulty, type, options, correctIndex, course } = req.body;
        const question = await QuestionBank.create({
            instructorId: req.user._id,
            questionText,
            category: category || 'General',
            difficulty: difficulty || 'Medium',
            type: type || 'Multiple Choice',
            options: options || ['Option A', 'Option B', 'Option C', 'Option D'],
            correctIndex: correctIndex || 0,
            course: course || 'General'
        });

        res.status(201).json({ success: true, data: question });
    } catch (error) {
        res.status(500).json({ success: false, message: error.message });
    }
};

// @desc    Delete question from bank
// @route   DELETE /api/instructors/question-bank/:id
// @access  Private (Instructor)
export const deleteQuestion = async (req, res) => {
    try {
        const question = await QuestionBank.findOneAndDelete({ _id: req.params.id, instructorId: req.user._id });
        if (!question) {
            return res.status(404).json({ success: false, message: 'Question not found' });
        }
        res.status(200).json({ success: true, message: 'Question deleted' });
    } catch (error) {
        res.status(500).json({ success: false, message: error.message });
    }
};
