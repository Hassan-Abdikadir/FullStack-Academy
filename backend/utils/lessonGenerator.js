import { courseSyllabuses } from "../data/courseSyllabuses.js";

export const generateProfessionalLessons = (courseId, courseTitle, department) => {
    const syllabus = courseSyllabuses[courseTitle];
    const lessons = [];

    if (syllabus) {
        syllabus.forEach((module, index) => {
            lessons.push({
                courseId: courseId,
                title: `Module ${index + 1}: ${module.title}`,
                description: module.description,
                videoUrl: "https://storage.googleapis.com/gtv-videos-bucket/sample/BigBuckBunny.mp4",
                duration: Math.floor(Math.random() * 20) + 10,
                order: index + 1,
                isPublished: true
            });
        });
        return lessons;
    }
    
    // Fallback if course not found (shouldn't happen with the exact 40 courses)
    const totalLessons = 10;
    
    // Extract keywords to tailor the lessons
    const isIntro = courseTitle.toLowerCase().includes('fundamental') || courseTitle.toLowerCase().includes('introduction') || courseTitle.toLowerCase().includes('basic') || courseTitle.toLowerCase().includes('crash course');
    const isAdvanced = courseTitle.toLowerCase().includes('advanced') || courseTitle.toLowerCase().includes('mastery') || courseTitle.toLowerCase().includes('performance') || courseTitle.toLowerCase().includes('security') || courseTitle.toLowerCase().includes('architecture');
    
    const subject = courseTitle.replace(/(Fundamentals|Programming|Development|Framework|Mastery|Crash Course|Advanced Queries|Introduction to|Architecture|Engineering)/gi, '').trim() || courseTitle;

    for (let i = 1; i <= totalLessons; i++) {
        let title = '';
        let description = '';
        
        // Define learning curve
        if (i === 1) {
            title = `Introduction to ${subject}`;
            description = `Welcome to the course! In this lesson, we will cover the core concepts, prerequisites, and what you will learn about ${subject}.`;
        } else if (i === 2) {
            title = `Setting Up the Environment for ${subject}`;
            description = `Learn how to configure your development environment, install necessary tools, and get ready to build with ${subject}.`;
        } else if (i === totalLessons - 1) {
            title = `Real-World Project: Building with ${subject}`;
            description = `Apply everything you've learned to build a complete, real-world project from scratch using ${subject}.`;
        } else if (i === totalLessons) {
            title = `Next Steps & Best Practices in ${subject}`;
            description = `Wrap up the course with industry best practices, performance optimization tips, and how to continue your journey in ${department}.`;
        } else {
            // Middle modules (Core concepts)
            const coreConcepts = [
                `Core Syntax and Structure`,
                `Advanced Data Handling`,
                `Routing and Navigation`,
                `State Management Patterns`,
                `Working with APIs and Data Fetching`,
                `Authentication & Security Basics`,
                `Database Integration & Modeling`,
                `Testing & Debugging Techniques`,
                `Deployment & CI/CD Pipelines`,
                `Error Handling & Edge Cases`,
                `Performance Optimization`,
                `Microservices & Scaling`,
                `Real-Time Communication`
            ];
            
            // Pick a core concept based on the index and department to make it look realistic
            let conceptIndex = (i - 3) % coreConcepts.length;
            
            // Adjust concept based on department for more realism
            if (department === 'Frontend' && i === 3) title = `Components & UI Layouts in ${subject}`;
            else if (department === 'Frontend' && i === 4) title = `State Management in ${subject}`;
            else if (department === 'Backend' && i === 3) title = `RESTful Routing with ${subject}`;
            else if (department === 'Backend' && i === 4) title = `Connecting Database to ${subject}`;
            else if (department === 'Databases' && i === 3) title = `CRUD Operations in ${subject}`;
            else if (department === 'Databases' && i === 4) title = `Advanced Querying in ${subject}`;
            else if (department === 'APIs' && i === 3) title = `Endpoint Design & Architecture`;
            else if (department === 'APIs' && i === 4) title = `Securing the API (OAuth & JWT)`;
            else title = `${coreConcepts[conceptIndex]} in ${subject}`;

            description = `Deep dive into ${title.toLowerCase()}. You will learn the theoretical foundations and practical implementations required for professional development.`;
        }

        lessons.push({
            courseId: courseId,
            title: title,
            description: description,
            videoUrl: "https://storage.googleapis.com/gtv-videos-bucket/sample/BigBuckBunny.mp4",
            duration: Math.floor(Math.random() * 20) + 10, // 10 to 30 mins
            order: i,
            isPublished: true
        });
    }

    return lessons;
};
