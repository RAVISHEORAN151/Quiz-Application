
import 'dotenv/config';
import { pool } from '../config/db.js';

const questions = [
    {
        topic: 'JavaScript',
        question: 'Which keyword is used to declare a variable that cannot be reassigned?',
        options: ['var', 'let', 'const', 'static'],
        correct_answer: 'const'
    },
    {
        topic: 'JavaScript',
        question: 'Which method converts a JSON string into a JavaScript object?',
        options: ['JSON.stringify()', 'JSON.parse()', 'JSON.convert()', 'JSON.object()'],
        correct_answer: 'JSON.parse()'
    },
    {
        topic: 'JavaScript',
        question: 'Which symbol is used for strict equality?',
        options: ['=', '==', '===', '!='],
        correct_answer: '==='
    },
    {
        topic: 'Programming',
        question: 'Which data structure follows LIFO?',
        options: ['Queue', 'Stack', 'Array', 'Linked List'],
        correct_answer: 'Stack'
    },
    {
        topic: 'Programming',
        question: 'Which loop executes its body at least once?',
        options: ['for', 'while', 'do-while', 'for...of'],
        correct_answer: 'do-while'
    },
    {
        topic: 'C Programming',
        question: 'Which function is the entry point of a C program?',
        options: ['start()', 'main()', 'printf()', 'run()'],
        correct_answer: 'main()'
    },
    {
        topic: 'C Programming',
        question: 'Which operator is used to get the address of a variable in C?',
        options: ['*', '&', '%', '#'],
        correct_answer: '&'
    },
    {
        topic: 'Data Structures',
        question: 'Which data structure follows FIFO?',
        options: ['Stack', 'Tree', 'Queue', 'Graph'],
        correct_answer: 'Queue'
    },
    {
        topic: 'Data Structures',
        question: 'What is the average time complexity of binary search?',
        options: ['O(n)', 'O(log n)', 'O(n²)', 'O(1)'],
        correct_answer: 'O(log n)'
    },
    {
        topic: 'Database',
        question: 'Which SQL command retrieves data from a table?',
        options: ['INSERT', 'UPDATE', 'SELECT', 'DELETE'],
        correct_answer: 'SELECT'
    },
    {
        topic: 'Database',
        question: 'Which key uniquely identifies each row in a table?',
        options: ['Foreign Key', 'Primary Key', 'Candidate Value', 'Default Key'],
        correct_answer: 'Primary Key'
    },
    {
        topic: 'Computer Networks',
        question: 'What does HTTP stand for?',
        options: [
            'Hypertext Transfer Protocol',
            'High Transfer Text Program',
            'Hyper Transfer Technical Protocol',
            'Host Transfer Text Protocol'
        ],
        correct_answer: 'Hypertext Transfer Protocol'
    },
    {
        topic: 'Computer Networks',
        question: 'Which protocol is used to send emails?',
        options: ['HTTP', 'FTP', 'SMTP', 'DNS'],
        correct_answer: 'SMTP'
    },
    {
        topic: 'Operating Systems',
        question: 'Which of the following is an operating system?',
        options: ['MySQL', 'Linux', 'JavaScript', 'HTML'],
        correct_answer: 'Linux'
    },
    {
        topic: 'Operating Systems',
        question: 'Which scheduling algorithm executes processes in arrival order?',
        options: ['Round Robin', 'Shortest Job First', 'FCFS', 'Priority Scheduling'],
        correct_answer: 'FCFS'
    }
];

const seedQuestions = async () => {
    try {
        const [rows] = await pool.execute(
            'SELECT COUNT(*) AS total FROM questions'
        );

        if (rows[0].total > 0) {
            console.log('Questions already exist. Seeding skipped.');
            return;
        }

        for (const question of questions) {
            await pool.execute(
                `INSERT INTO questions
                (topic, question, options, correct_answer)
                VALUES (?, ?, ?, ?)`,
                [
                    question.topic,
                    question.question,
                    JSON.stringify(question.options),
                    question.correct_answer
                ]
            );
        }

        console.log(`${questions.length} questions inserted successfully!`);

    } catch (error) {
        console.error('Seeding failed:', error.message);
        process.exitCode = 1;

    } finally {
        await pool.end();
    }
};

seedQuestions();
