class GradeCalculator {
    constructor() {
        this.subjects = [];
        this.grades = {};
        this.results = {};
    }

    initializeSubjects(subjectList) {
        if (!Array.isArray(subjectList) || subjectList.length !== 3) {
            console.error('Error: Must provide exactly 3 subjects');
            return false;
        }

        if (!subjectList.every(s => typeof s === 'string' && s.trim().length > 0)) {
            console.error('Error: All subjects must be non-empty strings');
            return false;
        }

        this.subjects = subjectList.map(s => s.trim());
        this.grades = {};
        this.results = {};

        this.subjects.forEach(subject => {
            this.grades[subject] = {
                activities: [0, 0, 0],
                midterm: 0,
                final: 0
            };
            this.results[subject] = {
                activityScore: 0,
                midtermScore: 0,
                finalScore: 0,
                overallGrade: 0,
                status: 'PENDING'
            };
        });

        return true;
    }

    setActivityGrades(subject, activities) {
        if (!this.grades[subject]) {
            console.error(`Error: Subject "${subject}" not found`);
            return false;
        }

        if (!Array.isArray(activities) || activities.length !== 3) {
            console.error('Error: Must provide exactly 3 activity grades');
            return false;
        }

        if (!activities.every(grade => {
            const num = Number(grade);
            return !isNaN(num) && num >= 0 && num <= 100;
        })) {
            console.error('Error: All activity grades must be numbers between 0-100');
            return false;
        }

        this.grades[subject].activities = activities.map(Number);
        return true;
    }

    setMidtermGrade(subject, grade) {
        if (!this.grades[subject]) {
            console.error(`Error: Subject "${subject}" not found`);
            return false;
        }

        const numGrade = Number(grade);
        if (isNaN(numGrade) || numGrade < 0 || numGrade > 80) {
            console.error('Error: Midterm grade must be a number between 0-80');
            return false;
        }

        this.grades[subject].midterm = numGrade;
        return true;
    }

    setFinalGrade(subject, grade) {
        if (!this.grades[subject]) {
            console.error(`Error: Subject "${subject}" not found`);
            return false;
        }

        const numGrade = Number(grade);
        if (isNaN(numGrade) || numGrade < 0 || numGrade > 80) {
            console.error('Error: Final grade must be a number between 0-80');
            return false;
        }

        this.grades[subject].final = numGrade;
        return true;
    }

    getStatus(percentage) {
        if (percentage < 75) return 'FAILED';
        if (percentage < 90) return 'ACCEPTABLE';
        return 'EXCELLENT';
    }

    calculateGrade(subject) {
        if (!this.grades[subject]) {
            console.error(`Error: Subject "${subject}" not found`);
            return false;
        }

        const grade = this.grades[subject];

        const activitySum = grade.activities.reduce((a, b) => a + b, 0);
        const activityScore = (activitySum / 300) * 70;

        const midtermScore = (grade.midterm / 80) * 30;

        const finalScore = (grade.final / 80) * 30;

        const termGrade = ((midtermScore + finalScore) / 2);
        const overallGrade = activityScore + termGrade;

        this.results[subject] = {
            activityScore: parseFloat(activityScore.toFixed(2)),
            midtermScore: parseFloat(midtermScore.toFixed(2)),
            finalScore: parseFloat(finalScore.toFixed(2)),
            overallGrade: parseFloat(overallGrade.toFixed(2)),
            status: this.getStatus(overallGrade)
        };

        return true;
    }

    calculateAllGrades() {
        return this.subjects.every(subject => this.calculateGrade(subject));
    }

    getResults(subject) {
        if (!this.results[subject]) {
            console.error(`Error: Subject "${subject}" not found`);
            return null;
        }
        return this.results[subject];
    }

    getAllResults() {
        return this.results;
    }

    validateAllData() {
        return this.subjects.every(subject => {
            const grade = this.grades[subject];
            return (
                grade.activities.length === 3 &&
                grade.activities.every(a => a > 0) &&
                grade.midterm > 0 &&
                grade.final > 0
            );
        });
    }
}

class GradeUIManager {
    constructor() {
        this.calculator = new GradeCalculator();
        this.init();
    }

    init() {
        this.setupEventListeners();
        this.loadSavedData();
    }

    setupEventListeners() {
        const addSubjectBtn = document.getElementById('addSubjectBtn');
        const calculateBtn = document.getElementById('calculateGradesBtn');
        const resetBtn = document.getElementById('resetGradesBtn');
        const clearStorageBtn = document.getElementById('clearStorageBtn');

        if (addSubjectBtn) addSubjectBtn.addEventListener('click', () => this.handleAddSubjects());
        if (calculateBtn) calculateBtn.addEventListener('click', () => this.handleCalculateGrades());
        if (resetBtn) resetBtn.addEventListener('click', () => this.handleResetForm());
        if (clearStorageBtn) clearStorageBtn.addEventListener('click', () => this.handleClearStorage());
    }

    handleAddSubjects() {
        const input = document.getElementById('subjectsInput');
        if (!input || !input.value.trim()) {
            this.showMessage('Please enter subjects separated by commas', 'error');
            return;
        }

        const subjects = input.value.split(',').map(s => s.trim()).filter(s => s.length > 0);

        if (subjects.length !== 3) {
            this.showMessage('Please enter exactly 3 subjects separated by commas', 'error');
            return;
        }

        if (this.calculator.initializeSubjects(subjects)) {
            this.showMessage('Subjects added successfully!', 'success');
            this.renderGradeInputForm();
            this.saveData();
        } else {
            this.showMessage('Error initializing subjects', 'error');
        }
    }

    renderGradeInputForm() {
        const container = document.getElementById('gradeInputContainer');
        const buttonGroup = document.getElementById('gradeButtonGroup');
        if (!container) return;

        container.innerHTML = '';

        this.calculator.subjects.forEach((subject, subjectIndex) => {
            const section = document.createElement('div');
            section.className = 'grade-subject-section';
            section.id = `subject-${subjectIndex}`;

            section.innerHTML = `
                <div class="grade-subject-header">
                    <h3 class="grade-subject-title">${subject}</h3>
                </div>
                <div class="grade-form-grid">
                    <div class="grade-input-group">
                        <label class="grade-label">Activity 1 (0-100)</label>
                        <input type="number" class="grade-input" 
                               min="0" max="100" 
                               data-subject="${subject}" 
                               data-type="activity" 
                               data-index="0" 
                               placeholder="Enter grade">
                    </div>
                    <div class="grade-input-group">
                        <label class="grade-label">Activity 2 (0-100)</label>
                        <input type="number" class="grade-input" 
                               min="0" max="100" 
                               data-subject="${subject}" 
                               data-type="activity" 
                               data-index="1" 
                               placeholder="Enter grade">
                    </div>
                    <div class="grade-input-group">
                        <label class="grade-label">Activity 3 (0-100)</label>
                        <input type="number" class="grade-input" 
                               min="0" max="100" 
                               data-subject="${subject}" 
                               data-type="activity" 
                               data-index="2" 
                               placeholder="Enter grade">
                    </div>
                    <div class="grade-input-group">
                        <label class="grade-label">Midterm Exam (0-80)</label>
                        <input type="number" class="grade-input" 
                               min="0" max="80" 
                               data-subject="${subject}" 
                               data-type="midterm" 
                               placeholder="Enter grade">
                    </div>
                    <div class="grade-input-group">
                        <label class="grade-label">Final Exam (0-80)</label>
                        <input type="number" class="grade-input" 
                               min="0" max="80" 
                               data-subject="${subject}" 
                               data-type="final" 
                               placeholder="Enter grade">
                    </div>
                </div>
            `;

            container.appendChild(section);
        });

        if (buttonGroup) {
            buttonGroup.style.display = 'flex';
        }

        document.querySelectorAll('.grade-input').forEach(input => {
            input.addEventListener('change', () => this.handleInputChange(input));
            input.addEventListener('blur', () => this.validateInput(input));
        });
    }

    handleInputChange(input) {
        const subject = input.dataset.subject;
        const type = input.dataset.type;
        const value = input.value;

        if (!value) return;

        const numValue = Number(value);

        if (type === 'activity') {
            const index = Number(input.dataset.index);
            const activities = [...this.calculator.grades[subject].activities];
            activities[index] = numValue;
            this.calculator.setActivityGrades(subject, activities);
        } else if (type === 'midterm') {
            this.calculator.setMidtermGrade(subject, numValue);
        } else if (type === 'final') {
            this.calculator.setFinalGrade(subject, numValue);
        }

        this.saveData();
    }

    validateInput(input) {
        const value = Number(input.value);
        const max = Number(input.max);

        if (value > max) {
            input.value = max;
            this.showMessage(`Maximum value is ${max}`, 'warning');
            this.handleInputChange(input);
        }
    }

    handleCalculateGrades() {
        const inputContainer = document.getElementById('gradeInputContainer');
        if (!inputContainer || inputContainer.innerHTML.trim() === '') {
            this.showMessage('Please add subjects first', 'error');
            return;
        }

        document.querySelectorAll('.grade-input').forEach(input => {
            this.handleInputChange(input);
        });

        if (!this.calculator.validateAllData()) {
            this.showMessage('Please fill in all grade fields with values greater than 0', 'error');
            return;
        }

        if (this.calculator.calculateAllGrades()) {
            this.showMessage('Grades calculated successfully!', 'success');
            this.displayResults();
            this.saveData();
        } else {
            this.showMessage('Error calculating grades', 'error');
        }
    }

    displayResults() {
        const resultsContainer = document.getElementById('gradeResultsContainer');
        if (!resultsContainer) return;

        resultsContainer.innerHTML = '';
        const results = this.calculator.getAllResults();

        const resultsTable = document.createElement('table');
        resultsTable.className = 'grade-results-table';

        const headerRow = document.createElement('tr');
        headerRow.className = 'grade-results-header-row';
        headerRow.innerHTML = `
            <th>Subject</th>
            <th>Activity Score</th>
            <th>Midterm Score</th>
            <th>Final Score</th>
            <th>Overall Grade</th>
            <th>Status</th>
        `;
        resultsTable.appendChild(headerRow);

        this.calculator.subjects.forEach(subject => {
            const result = results[subject];
            const row = document.createElement('tr');
            row.className = `grade-results-row grade-status-${result.status.toLowerCase()}`;

            row.innerHTML = `
                <td class="grade-subject-name">${subject}</td>
                <td class="grade-score">${result.activityScore.toFixed(2)}</td>
                <td class="grade-score">${result.midtermScore.toFixed(2)}</td>
                <td class="grade-score">${result.finalScore.toFixed(2)}</td>
                <td class="grade-overall">${result.overallGrade.toFixed(2)}</td>
                <td class="grade-status-badge grade-${result.status.toLowerCase()}">${result.status}</td>
            `;

            resultsTable.appendChild(row);
        });

        resultsContainer.appendChild(resultsTable);
        resultsContainer.scrollIntoView({ behavior: 'smooth' });
    }

    handleResetForm() {
        document.getElementById('subjectsInput').value = '';
        document.getElementById('gradeInputContainer').innerHTML = '';
        document.getElementById('gradeResultsContainer').innerHTML = '';
        const buttonGroup = document.getElementById('gradeButtonGroup');
        if (buttonGroup) {
            buttonGroup.style.display = 'none';
        }
        this.calculator = new GradeCalculator();
        this.showMessage('Form reset successfully', 'info');
    }

    handleClearStorage() {
        if (confirm('Are you sure you want to clear all saved data?')) {
            localStorage.removeItem('gradeCalculatorData');
            this.handleResetForm();
            this.showMessage('All saved data cleared', 'info');
        }
    }

    showMessage(message, type = 'info') {
        const messageContainer = document.getElementById('gradeMessage');
        if (!messageContainer) return;

        messageContainer.textContent = message;
        messageContainer.className = `grade-message grade-message-${type}`;
        messageContainer.style.display = 'block';

        setTimeout(() => {
            messageContainer.style.display = 'none';
        }, 4000);
    }

    saveData() {
        const data = {
            subjects: this.calculator.subjects,
            grades: this.calculator.grades
        };
        localStorage.setItem('gradeCalculatorData', JSON.stringify(data));
    }

    loadSavedData() {
        const saved = localStorage.getItem('gradeCalculatorData');
        if (saved) {
            try {
                const data = JSON.parse(saved);
                if (data.subjects && data.subjects.length === 3) {
                    this.calculator.initializeSubjects(data.subjects);
                    this.calculator.grades = data.grades;
                    this.renderGradeInputForm();
                    this.showMessage('Previous data loaded', 'info');
                }
            } catch (error) {
                console.error('Error loading saved data:', error);
            }
        }
    }
}

document.addEventListener('DOMContentLoaded', () => {
    if (document.getElementById('gradesSection')) {
        window.gradeUIManager = new GradeUIManager();
    }
});
