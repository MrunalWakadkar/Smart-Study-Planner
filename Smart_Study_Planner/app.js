// Smart Study Planner Application
class StudyPlanner {
    constructor() {
        this.tasks = [];
        this.goals = [];
        this.analytics = {
            dailyStudyTime: {},
            completionStats: {},
            streaks: { current: 7, best: 12 }
        };
        this.settings = {
            theme: 'light',
            notifications: true,
            defaultCategory: 'Assignment'
        };
        
        this.currentTab = 'dashboard';
        this.currentMonth = new Date().getMonth();
        this.currentYear = new Date().getFullYear();
        this.editingTaskId = null;
        this.editingGoalId = null;
        
        this.init();
    }
    
    init() {
        this.loadData();
        this.initializeEventListeners();
        this.updateClock();
        this.renderDashboard();
        this.generateCalendar();
        this.initializeCharts();
        
        // Update clock every minute
        setInterval(() => this.updateClock(), 60000);
    }
    
    // Data Management
    loadData() {
        const savedTasks = localStorage.getItem('studyPlannerTasks');
        const savedGoals = localStorage.getItem('studyPlannerGoals');
        const savedAnalytics = localStorage.getItem('studyPlannerAnalytics');
        const savedSettings = localStorage.getItem('studyPlannerSettings');
        
        if (savedTasks) {
            this.tasks = JSON.parse(savedTasks);
        } else {
            // Initialize with sample data
            this.tasks = [
                {
                    id: 1,
                    title: "Complete Java Assignment",
                    description: "Finish the data structures homework focusing on linked lists",
                    dueDate: "2025-10-02",
                    category: "Assignment",
                    priority: "high",
                    completed: false,
                    createdAt: "2025-09-28",
                    estimatedTime: 3
                },
                {
                    id: 2,
                    title: "Study for Calculus Exam",
                    description: "Review chapters 4-6, practice integration problems",
                    dueDate: "2025-10-05",
                    category: "Exam",
                    priority: "high",
                    completed: false,
                    createdAt: "2025-09-28",
                    estimatedTime: 5
                },
                {
                    id: 3,
                    title: "Read Database Chapter 8",
                    description: "Study normalization and ACID properties",
                    dueDate: "2025-09-30",
                    category: "Reading",
                    priority: "medium",
                    completed: true,
                    createdAt: "2025-09-25",
                    estimatedTime: 2
                }
            ];
        }
        
        if (savedGoals) {
            this.goals = JSON.parse(savedGoals);
        } else {
            // Initialize with sample data
            this.goals = [
                {
                    id: 1,
                    title: "Improve Programming Skills",
                    description: "Complete 50 LeetCode problems this semester",
                    targetDate: "2025-12-15",
                    progress: 30,
                    milestones: ["Complete 10 easy problems", "Complete 20 medium problems", "Complete 20 hard problems"],
                    createdAt: "2025-09-01"
                },
                {
                    id: 2,
                    title: "Maintain GPA Above 3.5",
                    description: "Keep semester GPA above 3.5 through consistent study",
                    targetDate: "2025-12-31",
                    progress: 65,
                    milestones: ["Complete all assignments on time", "Score above 85% on all exams", "Attend all classes"],
                    createdAt: "2025-09-01"
                }
            ];
        }
        
        if (savedAnalytics) {
            this.analytics = { ...this.analytics, ...JSON.parse(savedAnalytics) };
        }
        
        if (savedSettings) {
            this.settings = { ...this.settings, ...JSON.parse(savedSettings) };
        }
    }
    
    saveData() {
        localStorage.setItem('studyPlannerTasks', JSON.stringify(this.tasks));
        localStorage.setItem('studyPlannerGoals', JSON.stringify(this.goals));
        localStorage.setItem('studyPlannerAnalytics', JSON.stringify(this.analytics));
        localStorage.setItem('studyPlannerSettings', JSON.stringify(this.settings));
    }
    
    // Event Listeners
    initializeEventListeners() {
        // Navigation tabs
        document.querySelectorAll('.nav-tab').forEach(tab => {
            tab.addEventListener('click', (e) => {
                const tabName = e.currentTarget.dataset.tab;
                this.switchTab(tabName);
            });
        });
        
        // Quick add task form
        document.getElementById('quickAddForm').addEventListener('submit', (e) => {
            e.preventDefault();
            this.handleQuickAddTask();
        });
        
        // Task management
        document.getElementById('addTaskBtn').addEventListener('click', () => {
            this.openTaskModal();
        });
        
        document.getElementById('taskForm').addEventListener('submit', (e) => {
            e.preventDefault();
            this.handleTaskSubmit();
        });
        
        // Goal management
        document.getElementById('addGoalBtn').addEventListener('click', () => {
            this.openGoalModal();
        });
        
        document.getElementById('goalForm').addEventListener('submit', (e) => {
            e.preventDefault();
            this.handleGoalSubmit();
        });
        
        // Modal controls
        document.getElementById('closeTaskModal').addEventListener('click', () => {
            this.closeTaskModal();
        });
        
        document.getElementById('cancelTaskForm').addEventListener('click', () => {
            this.closeTaskModal();
        });
        
        document.getElementById('closeGoalModal').addEventListener('click', () => {
            this.closeGoalModal();
        });
        
        document.getElementById('cancelGoalForm').addEventListener('click', () => {
            this.closeGoalModal();
        });
        
        // Calendar navigation
        document.getElementById('prevMonth').addEventListener('click', () => {
            this.previousMonth();
        });
        
        document.getElementById('nextMonth').addEventListener('click', () => {
            this.nextMonth();
        });
        
        // Task filters
        document.getElementById('taskFilter').addEventListener('change', () => {
            this.renderTasks();
        });
        
        document.getElementById('categoryFilter').addEventListener('change', () => {
            this.renderTasks();
        });
        
        document.getElementById('taskSearch').addEventListener('input', () => {
            this.renderTasks();
        });
        
        // Timeline filters
        document.querySelectorAll('.timeline-filter').forEach(filter => {
            filter.addEventListener('click', (e) => {
                document.querySelectorAll('.timeline-filter').forEach(f => f.classList.remove('active'));
                e.target.classList.add('active');
                this.renderTimeline();
            });
        });
        
        // Modal background clicks
        document.addEventListener('click', (e) => {
            if (e.target.classList.contains('modal')) {
                if (e.target.id === 'taskModal') this.closeTaskModal();
                if (e.target.id === 'goalModal') this.closeGoalModal();
            }
        });
        
        // Keyboard shortcuts
        document.addEventListener('keydown', (e) => {
            if (e.ctrlKey || e.metaKey) {
                switch (e.key) {
                    case 'n':
                        e.preventDefault();
                        this.openTaskModal();
                        break;
                    case 'g':
                        e.preventDefault();
                        this.openGoalModal();
                        break;
                }
            }
            
            if (e.key === 'Escape') {
                this.closeTaskModal();
                this.closeGoalModal();
            }
        });
    }
    
    // Tab Management
    switchTab(tabName) {
        // Update active tab
        document.querySelectorAll('.nav-tab').forEach(tab => tab.classList.remove('active'));
        document.querySelector(`[data-tab="${tabName}"]`).classList.add('active');
        
        // Update active content
        document.querySelectorAll('.tab-content').forEach(content => content.classList.remove('active'));
        document.getElementById(tabName).classList.add('active');
        
        this.currentTab = tabName;
        
        // Render content based on tab
        switch (tabName) {
            case 'dashboard':
                this.renderDashboard();
                break;
            case 'tasks':
                this.renderTasks();
                break;
            case 'calendar':
                this.generateCalendar();
                break;
            case 'goals':
                this.renderGoals();
                break;
            case 'timeline':
                this.renderTimeline();
                break;
            case 'analytics':
                this.renderAnalytics();
                break;
        }
    }
    
    // Clock Updates
    updateClock() {
        const now = new Date();
        const timeString = now.toLocaleTimeString('en-US', {
            hour: '2-digit',
            minute: '2-digit',
            hour12: true
        });
        const dateString = now.toLocaleDateString('en-US', {
            weekday: 'long',
            month: 'short',
            day: 'numeric'
        });
        
        document.getElementById('currentTime').textContent = `${dateString} • ${timeString}`;
    }
    
    // Dashboard Rendering
    renderDashboard() {
        this.updateDashboardStats();
        this.renderUpcomingDeadlines();
        this.renderRecentActivity();
        this.updateStreakDisplay();
    }
    
    updateDashboardStats() {
        const today = new Date().toISOString().split('T')[0];
        const todayTasks = this.tasks.filter(task => task.dueDate === today);
        const completedToday = todayTasks.filter(task => task.completed);
        
        const completionRate = todayTasks.length > 0 ? 
            Math.round((completedToday.length / todayTasks.length) * 100) : 0;
        
        document.getElementById('tasksToday').textContent = todayTasks.length;
        document.getElementById('completionRate').textContent = `${completionRate}%`;
        document.getElementById('todayTaskCount').textContent = todayTasks.length;
        
        // Update progress circle
        const progressCircle = document.querySelector('[data-progress]');
        const progressText = document.querySelector('.progress-text');
        if (progressCircle && progressText) {
            progressCircle.style.background = `conic-gradient(var(--color-primary) 0deg, var(--color-primary) ${completionRate * 3.6}deg, var(--color-border) ${completionRate * 3.6}deg)`;
            progressText.textContent = `${completionRate}%`;
        }
    }
    
    renderUpcomingDeadlines() {
        const container = document.getElementById('upcomingDeadlines');
        const today = new Date();
        const nextWeek = new Date(today.getTime() + 7 * 24 * 60 * 60 * 1000);
        
        const upcomingTasks = this.tasks
            .filter(task => {
                if (task.completed) return false;
                const dueDate = new Date(task.dueDate);
                return dueDate >= today && dueDate <= nextWeek;
            })
            .sort((a, b) => new Date(a.dueDate) - new Date(b.dueDate))
            .slice(0, 5);
        
        if (upcomingTasks.length === 0) {
            container.innerHTML = '<p class="text-muted">No upcoming deadlines</p>';
            return;
        }
        
        container.innerHTML = upcomingTasks.map(task => `
            <div class="deadline-item">
                <div>
                    <div class="deadline-title">${this.escapeHtml(task.title)}</div>
                    <div class="deadline-date">${this.formatDate(task.dueDate)}</div>
                </div>
                <div class="priority-badge priority-${task.priority}">${task.priority}</div>
            </div>
        `).join('');
    }
    
    renderRecentActivity() {
        const container = document.getElementById('recentActivity');
        
        // Get recent completed tasks and created tasks
        const recentActivities = [];
        
        // Add completed tasks
        this.tasks
            .filter(task => task.completed)
            .slice(-3)
            .forEach(task => {
                recentActivities.push({
                    type: 'completed',
                    text: `Completed "${task.title}"`,
                    time: 'Today',
                    icon: '✅'
                });
            });
        
        // Add recent goals progress
        this.goals.slice(-2).forEach(goal => {
            recentActivities.push({
                type: 'progress',
                text: `Made progress on "${goal.title}"`,
                time: 'Yesterday',
                icon: '📈'
            });
        });
        
        if (recentActivities.length === 0) {
            container.innerHTML = '<p class="text-muted">No recent activity</p>';
            return;
        }
        
        container.innerHTML = recentActivities.map(activity => `
            <div class="activity-item">
                <div class="activity-icon">${activity.icon}</div>
                <div class="activity-text">${this.escapeHtml(activity.text)}</div>
                <div class="activity-time">${activity.time}</div>
            </div>
        `).join('');
    }
    
    updateStreakDisplay() {
        document.getElementById('currentStreak').textContent = this.analytics.streaks.current;
        document.getElementById('bestStreak').textContent = this.analytics.streaks.best;
    }
    
    // Task Management
    handleQuickAddTask() {
        const title = document.getElementById('quickTaskTitle').value.trim();
        const category = document.getElementById('quickTaskCategory').value;
        
        if (!title) return;
        
        const task = {
            id: Date.now(),
            title,
            description: '',
            dueDate: new Date(Date.now() + 24 * 60 * 60 * 1000).toISOString().split('T')[0], // Tomorrow
            category,
            priority: 'medium',
            completed: false,
            createdAt: new Date().toISOString().split('T')[0],
            estimatedTime: 1
        };
        
        this.tasks.unshift(task);
        this.saveData();
        
        // Clear form
        document.getElementById('quickTaskTitle').value = '';
        
        // Update displays
        this.renderDashboard();
        if (this.currentTab === 'tasks') {
            this.renderTasks();
        }
        
        this.showNotification('Task added successfully!', 'success');
    }
    
    openTaskModal(taskId = null) {
        const modal = document.getElementById('taskModal');
        const title = document.getElementById('taskModalTitle');
        const form = document.getElementById('taskForm');
        
        this.editingTaskId = taskId;
        
        if (taskId) {
            const task = this.tasks.find(t => t.id === taskId);
            if (task) {
                title.textContent = 'Edit Task';
                document.getElementById('taskTitle').value = task.title;
                document.getElementById('taskDescription').value = task.description;
                document.getElementById('taskDueDate').value = task.dueDate;
                document.getElementById('taskCategory').value = task.category;
                document.getElementById('taskPriority').value = task.priority;
                document.getElementById('taskEstimatedTime').value = task.estimatedTime;
            }
        } else {
            title.textContent = 'Add New Task';
            form.reset();
            // Set default due date to tomorrow
            document.getElementById('taskDueDate').value = new Date(Date.now() + 24 * 60 * 60 * 1000).toISOString().split('T')[0];
        }
        
        modal.classList.add('active');
        document.getElementById('taskTitle').focus();
    }
    
    closeTaskModal() {
        document.getElementById('taskModal').classList.remove('active');
        this.editingTaskId = null;
    }
    
    handleTaskSubmit() {
        const title = document.getElementById('taskTitle').value.trim();
        const description = document.getElementById('taskDescription').value.trim();
        const dueDate = document.getElementById('taskDueDate').value;
        const category = document.getElementById('taskCategory').value;
        const priority = document.getElementById('taskPriority').value;
        const estimatedTime = parseFloat(document.getElementById('taskEstimatedTime').value) || 1;
        
        if (!title || !dueDate) {
            this.showNotification('Please fill in all required fields', 'error');
            return;
        }
        
        if (this.editingTaskId) {
            // Update existing task
            const taskIndex = this.tasks.findIndex(t => t.id === this.editingTaskId);
            if (taskIndex !== -1) {
                this.tasks[taskIndex] = {
                    ...this.tasks[taskIndex],
                    title,
                    description,
                    dueDate,
                    category,
                    priority,
                    estimatedTime
                };
                this.showNotification('Task updated successfully!', 'success');
            }
        } else {
            // Create new task
            const task = {
                id: Date.now(),
                title,
                description,
                dueDate,
                category,
                priority,
                completed: false,
                createdAt: new Date().toISOString().split('T')[0],
                estimatedTime
            };
            this.tasks.unshift(task);
            this.showNotification('Task added successfully!', 'success');
        }
        
        this.saveData();
        this.closeTaskModal();
        this.renderTasks();
        this.renderDashboard();
    }
    
    toggleTask(taskId) {
        const task = this.tasks.find(t => t.id === taskId);
        if (task) {
            task.completed = !task.completed;
            this.saveData();
            this.renderTasks();
            this.renderDashboard();
            
            if (task.completed) {
                this.showNotification('Task completed! 🎉', 'success');
            }
        }
    }
    
    deleteTask(taskId) {
        if (confirm('Are you sure you want to delete this task?')) {
            this.tasks = this.tasks.filter(t => t.id !== taskId);
            this.saveData();
            this.renderTasks();
            this.renderDashboard();
            this.showNotification('Task deleted', 'info');
        }
    }
    
    renderTasks() {
        const container = document.getElementById('tasksList');
        let filteredTasks = [...this.tasks];
        
        // Apply filters
        const statusFilter = document.getElementById('taskFilter').value;
        const categoryFilter = document.getElementById('categoryFilter').value;
        const searchQuery = document.getElementById('taskSearch').value.toLowerCase().trim();
        
        if (statusFilter !== 'all') {
            if (statusFilter === 'completed') {
                filteredTasks = filteredTasks.filter(task => task.completed);
            } else if (statusFilter === 'pending') {
                filteredTasks = filteredTasks.filter(task => !task.completed);
            } else if (statusFilter === 'overdue') {
                const today = new Date().toISOString().split('T')[0];
                filteredTasks = filteredTasks.filter(task => !task.completed && task.dueDate < today);
            }
        }
        
        if (categoryFilter !== 'all') {
            filteredTasks = filteredTasks.filter(task => task.category === categoryFilter);
        }
        
        if (searchQuery) {
            filteredTasks = filteredTasks.filter(task => 
                task.title.toLowerCase().includes(searchQuery) ||
                task.description.toLowerCase().includes(searchQuery)
            );
        }
        
        // Sort tasks
        filteredTasks.sort((a, b) => {
            if (a.completed !== b.completed) {
                return a.completed ? 1 : -1;
            }
            return new Date(a.dueDate) - new Date(b.dueDate);
        });
        
        if (filteredTasks.length === 0) {
            container.innerHTML = '<div class="no-tasks">No tasks found matching your criteria.</div>';
            return;
        }
        
        container.innerHTML = filteredTasks.map(task => {
            const isOverdue = !task.completed && new Date(task.dueDate) < new Date();
            const taskClass = task.completed ? 'completed' : (isOverdue ? 'overdue' : '');
            
            return `
                <div class="task-item ${taskClass}">
                    <div class="task-header">
                        <div>
                            <h4 class="task-title">${this.escapeHtml(task.title)}</h4>
                            <div class="task-meta">
                                <span class="task-meta-item">
                                    📅 ${this.formatDate(task.dueDate)}
                                </span>
                                <span class="task-meta-item">
                                    📁 ${task.category}
                                </span>
                                <span class="task-meta-item">
                                    ⏱️ ${task.estimatedTime}h
                                </span>
                            </div>
                        </div>
                        <div class="task-actions">
                            <button class="task-action edit-btn" onclick="studyPlanner.openTaskModal(${task.id})">
                                Edit
                            </button>
                            <button class="task-action delete-btn" onclick="studyPlanner.deleteTask(${task.id})">
                                Delete
                            </button>
                        </div>
                    </div>
                    
                    ${task.description ? `
                        <div class="task-description">
                            ${this.escapeHtml(task.description)}
                        </div>
                    ` : ''}
                    
                    <div class="task-footer">
                        <label class="task-checkbox">
                            <input type="checkbox" ${task.completed ? 'checked' : ''} 
                                   onchange="studyPlanner.toggleTask(${task.id})">
                            <span>${task.completed ? 'Completed' : 'Mark as complete'}</span>
                        </label>
                        <div class="priority-badge priority-${task.priority}">
                            ${task.priority}
                        </div>
                    </div>
                </div>
            `;
        }).join('');
    }
    
    // Calendar Management
    generateCalendar() {
        const container = document.getElementById('calendarGrid');
        const titleElement = document.getElementById('calendarTitle');
        
        const firstDay = new Date(this.currentYear, this.currentMonth, 1);
        const lastDay = new Date(this.currentYear, this.currentMonth + 1, 0);
        const startDate = new Date(firstDay);
        startDate.setDate(startDate.getDate() - firstDay.getDay());
        
        const monthName = firstDay.toLocaleString('default', { month: 'long', year: 'numeric' });
        titleElement.textContent = monthName;
        
        // Generate calendar header
        const daysOfWeek = ['Sun', 'Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat'];
        let calendarHTML = daysOfWeek.map(day => 
            `<div class="calendar-header-cell">${day}</div>`
        ).join('');
        
        // Generate calendar days
        const currentDate = new Date(startDate);
        for (let week = 0; week < 6; week++) {
            for (let day = 0; day < 7; day++) {
                const isCurrentMonth = currentDate.getMonth() === this.currentMonth;
                const isToday = this.isToday(currentDate);
                const dateString = currentDate.toISOString().split('T')[0];
                
                const dayTasks = this.tasks.filter(task => task.dueDate === dateString && !task.completed);
                
                const cellClass = `calendar-cell ${!isCurrentMonth ? 'other-month' : ''} ${isToday ? 'today' : ''}`;
                
                calendarHTML += `
                    <div class="${cellClass}" data-date="${dateString}">
                        <div class="calendar-date">${currentDate.getDate()}</div>
                        <div class="calendar-tasks">
                            ${dayTasks.slice(0, 2).map(task => 
                                `<div class="calendar-task" title="${this.escapeHtml(task.title)}">${this.escapeHtml(task.title)}</div>`
                            ).join('')}
                            ${dayTasks.length > 2 ? `<div class="calendar-task">+${dayTasks.length - 2} more</div>` : ''}
                        </div>
                    </div>
                `;
                
                currentDate.setDate(currentDate.getDate() + 1);
            }
        }
        
        container.innerHTML = calendarHTML;
    }
    
    previousMonth() {
        this.currentMonth--;
        if (this.currentMonth < 0) {
            this.currentMonth = 11;
            this.currentYear--;
        }
        this.generateCalendar();
    }
    
    nextMonth() {
        this.currentMonth++;
        if (this.currentMonth > 11) {
            this.currentMonth = 0;
            this.currentYear++;
        }
        this.generateCalendar();
    }
    
    // Goal Management
    openGoalModal(goalId = null) {
        const modal = document.getElementById('goalModal');
        const title = document.getElementById('goalModalTitle');
        const form = document.getElementById('goalForm');
        
        this.editingGoalId = goalId;
        
        if (goalId) {
            const goal = this.goals.find(g => g.id === goalId);
            if (goal) {
                title.textContent = 'Edit Goal';
                document.getElementById('goalTitle').value = goal.title;
                document.getElementById('goalDescription').value = goal.description;
                document.getElementById('goalTargetDate').value = goal.targetDate;
                document.getElementById('goalMilestones').value = goal.milestones.join('\n');
            }
        } else {
            title.textContent = 'Add New Goal';
            form.reset();
        }
        
        modal.classList.add('active');
        document.getElementById('goalTitle').focus();
    }
    
    closeGoalModal() {
        document.getElementById('goalModal').classList.remove('active');
        this.editingGoalId = null;
    }
    
    handleGoalSubmit() {
        const title = document.getElementById('goalTitle').value.trim();
        const description = document.getElementById('goalDescription').value.trim();
        const targetDate = document.getElementById('goalTargetDate').value;
        const milestonesText = document.getElementById('goalMilestones').value.trim();
        
        if (!title || !targetDate) {
            this.showNotification('Please fill in all required fields', 'error');
            return;
        }
        
        const milestones = milestonesText ? milestonesText.split('\n').filter(m => m.trim()) : [];
        
        if (this.editingGoalId) {
            // Update existing goal
            const goalIndex = this.goals.findIndex(g => g.id === this.editingGoalId);
            if (goalIndex !== -1) {
                this.goals[goalIndex] = {
                    ...this.goals[goalIndex],
                    title,
                    description,
                    targetDate,
                    milestones
                };
                this.showNotification('Goal updated successfully!', 'success');
            }
        } else {
            // Create new goal
            const goal = {
                id: Date.now(),
                title,
                description,
                targetDate,
                progress: 0,
                milestones,
                createdAt: new Date().toISOString().split('T')[0]
            };
            this.goals.unshift(goal);
            this.showNotification('Goal added successfully!', 'success');
        }
        
        this.saveData();
        this.closeGoalModal();
        this.renderGoals();
    }
    
    updateGoalProgress(goalId, progress) {
        const goal = this.goals.find(g => g.id === goalId);
        if (goal) {
            goal.progress = Math.max(0, Math.min(100, progress));
            this.saveData();
            this.renderGoals();
        }
    }
    
    deleteGoal(goalId) {
        if (confirm('Are you sure you want to delete this goal?')) {
            this.goals = this.goals.filter(g => g.id !== goalId);
            this.saveData();
            this.renderGoals();
            this.showNotification('Goal deleted', 'info');
        }
    }
    
    renderGoals() {
        const container = document.getElementById('goalsList');
        
        if (this.goals.length === 0) {
            container.innerHTML = '<div class="no-goals">No goals yet. Create your first study goal!</div>';
            return;
        }
        
        container.innerHTML = this.goals.map(goal => {
            const daysLeft = Math.ceil((new Date(goal.targetDate) - new Date()) / (1000 * 60 * 60 * 24));
            const isOverdue = daysLeft < 0;
            
            return `
                <div class="goal-item">
                    <div class="goal-header">
                        <div>
                            <h4 class="goal-title">${this.escapeHtml(goal.title)}</h4>
                            <div class="goal-target-date">
                                Target: ${this.formatDate(goal.targetDate)} 
                                ${isOverdue ? `(${Math.abs(daysLeft)} days overdue)` : `(${daysLeft} days left)`}
                            </div>
                        </div>
                        <div class="task-actions">
                            <button class="task-action edit-btn" onclick="studyPlanner.openGoalModal(${goal.id})">
                                Edit
                            </button>
                            <button class="task-action delete-btn" onclick="studyPlanner.deleteGoal(${goal.id})">
                                Delete
                            </button>
                        </div>
                    </div>
                    
                    <div class="goal-progress">
                        <div class="goal-progress-bar">
                            <div class="goal-progress-fill" style="width: ${goal.progress}%"></div>
                        </div>
                        <div class="goal-progress-text">${goal.progress}% Complete</div>
                    </div>
                    
                    ${goal.description ? `
                        <div class="goal-description">
                            ${this.escapeHtml(goal.description)}
                        </div>
                    ` : ''}
                    
                    ${goal.milestones.length > 0 ? `
                        <div class="goal-milestones">
                            <h4>Milestones:</h4>
                            <div class="milestone-list">
                                ${goal.milestones.map((milestone, index) => {
                                    const completed = (index / goal.milestones.length) * 100 <= goal.progress;
                                    return `
                                        <div class="milestone-item">
                                            <div class="milestone-check ${completed ? 'completed' : ''}">
                                                ${completed ? '✓' : ''}
                                            </div>
                                            <span>${this.escapeHtml(milestone)}</span>
                                        </div>
                                    `;
                                }).join('')}
                            </div>
                        </div>
                    ` : ''}
                    
                    <div style="margin-top: 1rem;">
                        <input type="range" min="0" max="100" value="${goal.progress}" 
                               onchange="studyPlanner.updateGoalProgress(${goal.id}, this.value)"
                               style="width: 100%;">
                        <small>Drag to update progress</small>
                    </div>
                </div>
            `;
        }).join('');
    }
    
    // Timeline
    renderTimeline() {
        const container = document.getElementById('timelineContainer');
        const activeFilter = document.querySelector('.timeline-filter.active').dataset.period;
        
        let timelineItems = [];
        const today = new Date();
        
        // Add tasks as timeline items
        this.tasks.forEach(task => {
            if (!task.completed) {
                const dueDate = new Date(task.dueDate);
                let includeTask = false;
                
                switch (activeFilter) {
                    case 'week':
                        includeTask = dueDate <= new Date(today.getTime() + 7 * 24 * 60 * 60 * 1000);
                        break;
                    case 'month':
                        includeTask = dueDate <= new Date(today.getTime() + 30 * 24 * 60 * 60 * 1000);
                        break;
                    case 'semester':
                        includeTask = dueDate <= new Date(today.getTime() + 120 * 24 * 60 * 60 * 1000);
                        break;
                }
                
                if (includeTask) {
                    timelineItems.push({
                        type: 'task',
                        date: task.dueDate,
                        title: task.title,
                        description: `${task.category} - ${task.priority} priority`,
                        priority: task.priority
                    });
                }
            }
        });
        
        // Add goals as timeline items
        this.goals.forEach(goal => {
            const targetDate = new Date(goal.targetDate);
            let includeGoal = false;
            
            switch (activeFilter) {
                case 'week':
                    includeGoal = targetDate <= new Date(today.getTime() + 7 * 24 * 60 * 60 * 1000);
                    break;
                case 'month':
                    includeGoal = targetDate <= new Date(today.getTime() + 30 * 24 * 60 * 60 * 1000);
                    break;
                case 'semester':
                    includeGoal = targetDate <= new Date(today.getTime() + 120 * 24 * 60 * 60 * 1000);
                    break;
            }
            
            if (includeGoal) {
                timelineItems.push({
                    type: 'goal',
                    date: goal.targetDate,
                    title: goal.title,
                    description: `Goal completion target - ${goal.progress}% complete`,
                    priority: 'medium'
                });
            }
        });
        
        // Sort by date
        timelineItems.sort((a, b) => new Date(a.date) - new Date(b.date));
        
        if (timelineItems.length === 0) {
            container.innerHTML = '<div class="no-timeline-items">No items in the selected timeframe.</div>';
            return;
        }
        
        container.innerHTML = `
            <div class="timeline-line"></div>
            ${timelineItems.map(item => `
                <div class="timeline-item">
                    <div class="timeline-date">${this.formatDate(item.date)}</div>
                    <div class="timeline-title">${this.escapeHtml(item.title)}</div>
                    <div class="timeline-description">${this.escapeHtml(item.description)}</div>
                </div>
            `).join('')}
        `;
    }
    
    // Analytics
    initializeCharts() {
        // Initialize Chart.js charts
        setTimeout(() => {
            this.renderAnalytics();
        }, 100);
    }
    
    renderAnalytics() {
        this.renderWeeklyChart();
        this.renderCategoryChart();
        this.renderHoursChart();
        this.updateAnalyticsMetrics();
    }
    
    renderWeeklyChart() {
        const ctx = document.getElementById('weeklyChart');
        if (!ctx) return;
        
        // Generate sample weekly data
        const weeklyData = {
            labels: ['Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat', 'Sun'],
            datasets: [{
                label: 'Tasks Completed',
                data: [3, 5, 2, 6, 4, 1, 2],
                backgroundColor: 'rgba(29, 116, 128, 0.6)',
                borderColor: 'rgba(29, 116, 128, 1)',
                borderWidth: 2,
                tension: 0.4
            }]
        };
        
        new Chart(ctx, {
            type: 'line',
            data: weeklyData,
            options: {
                responsive: true,
                maintainAspectRatio: false,
                scales: {
                    y: {
                        beginAtZero: true
                    }
                }
            }
        });
    }
    
    renderCategoryChart() {
        const ctx = document.getElementById('categoryChart');
        if (!ctx) return;
        
        // Count tasks by category
        const categoryCounts = {};
        this.tasks.forEach(task => {
            categoryCounts[task.category] = (categoryCounts[task.category] || 0) + 1;
        });
        
        const categoryData = {
            labels: Object.keys(categoryCounts),
            datasets: [{
                data: Object.values(categoryCounts),
                backgroundColor: [
                    'rgba(29, 116, 128, 0.8)',
                    'rgba(50, 184, 198, 0.8)',
                    'rgba(245, 158, 11, 0.8)',
                    'rgba(34, 197, 94, 0.8)',
                    'rgba(239, 68, 68, 0.8)',
                    'rgba(147, 51, 234, 0.8)'
                ]
            }]
        };
        
        new Chart(ctx, {
            type: 'doughnut',
            data: categoryData,
            options: {
                responsive: true,
                maintainAspectRatio: false
            }
        });
    }
    
    renderHoursChart() {
        const ctx = document.getElementById('hoursChart');
        if (!ctx) return;
        
        // Generate sample hours data
        const hoursData = {
            labels: ['Week 1', 'Week 2', 'Week 3', 'Week 4'],
            datasets: [{
                label: 'Study Hours',
                data: [25, 28, 22, 30],
                backgroundColor: 'rgba(34, 197, 94, 0.6)',
                borderColor: 'rgba(34, 197, 94, 1)',
                borderWidth: 2
            }]
        };
        
        new Chart(ctx, {
            type: 'bar',
            data: hoursData,
            options: {
                responsive: true,
                maintainAspectRatio: false,
                scales: {
                    y: {
                        beginAtZero: true
                    }
                }
            }
        });
    }
    
    updateAnalyticsMetrics() {
        const completedTasks = this.tasks.filter(task => task.completed).length;
        const totalTasks = this.tasks.length;
        const successRate = totalTasks > 0 ? Math.round((completedTasks / totalTasks) * 100) : 0;
        
        // Update metric displays
        document.getElementById('avgDailyStudy').textContent = '3.2 hours';
        document.getElementById('tasksCompleted').textContent = completedTasks.toString();
        document.getElementById('successRate').textContent = `${successRate}%`;
        document.getElementById('currentStreakAnalytics').textContent = `${this.analytics.streaks.current} days`;
    }
    
    // Utility Functions
    formatDate(dateString) {
        const date = new Date(dateString);
        return date.toLocaleDateString('en-US', {
            month: 'short',
            day: 'numeric',
            year: 'numeric'
        });
    }
    
    isToday(date) {
        const today = new Date();
        return date.toDateString() === today.toDateString();
    }
    
    escapeHtml(text) {
        const div = document.createElement('div');
        div.textContent = text;
        return div.innerHTML;
    }
    
    showNotification(message, type = 'info') {
        // Create notification element
        const notification = document.createElement('div');
        notification.className = `notification notification-${type}`;
        notification.textContent = message;
        
        // Style the notification
        notification.style.cssText = `
            position: fixed;
            top: 20px;
            right: 20px;
            padding: 12px 20px;
            border-radius: 6px;
            color: white;
            font-weight: 500;
            z-index: 10000;
            transform: translateX(100%);
            transition: transform 0.3s ease;
            max-width: 300px;
            word-wrap: break-word;
        `;
        
        // Set background color based on type
        switch (type) {
            case 'success':
                notification.style.backgroundColor = '#7ED321';
                break;
            case 'error':
                notification.style.backgroundColor = '#D0021B';
                break;
            case 'warning':
                notification.style.backgroundColor = '#F5A623';
                break;
            default:
                notification.style.backgroundColor = '#4A90E2';
        }
        
        // Add to page
        document.body.appendChild(notification);
        
        // Animate in
        setTimeout(() => {
            notification.style.transform = 'translateX(0)';
        }, 10);
        
        // Remove after 3 seconds
        setTimeout(() => {
            notification.style.transform = 'translateX(100%)';
            setTimeout(() => {
                if (notification.parentNode) {
                    notification.parentNode.removeChild(notification);
                }
            }, 300);
        }, 3000);
    }
}

// Initialize the application
const studyPlanner = new StudyPlanner();
