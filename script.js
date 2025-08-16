class TaskManagerBefore {
    constructor(containerId) {
        this.container = document.getElementById(containerId);
        this.tasks = [];
        this.filter = 'all';
        this.searchTerm = '';
        this.renderCount = 0;
        this.initializeTasks();
        this.render();
        this.attachEvents();
    }
    initializeTasks() {
        this.tasks = [
            { id: Math.random(), text: 'Complete project proposal', completed: false, priority: 'high', createdAt: new Date() },
            { id: Math.random(), text: 'Review code changes', completed: true, priority: 'medium', createdAt: new Date() },
            { id: Math.random(), text: 'Update documentation', completed: false, priority: 'low', createdAt: new Date() }
        ];
    }
    render() {
        const startTime = performance.now();
        this.renderCount++;
        let filteredTasks = this.tasks;
        if (this.filter === 'completed') filteredTasks = this.tasks.filter(t => t.completed);
        if (this.filter === 'pending') filteredTasks = this.tasks.filter(t => !t.completed);
        if (this.searchTerm) {
            filteredTasks = filteredTasks.filter(t => 
                t.text.toLowerCase().includes(this.searchTerm.toLowerCase())
            );
        }
        filteredTasks.sort((a, b) => {
            const priorityOrder = { high: 3, medium: 2, low: 1 };
            return priorityOrder[b.priority] - priorityOrder[a.priority];
        });
        this.container.innerHTML = `
            <div class="task-controls">
                <div class="add-task-section">
                    <input type="text" id="newTaskInput" class="task-input" placeholder="Add a new task..." />
                    <select id="prioritySelect" class="priority-select">
                        <option value="low">Low Priority</option>
                        <option value="medium">Medium Priority</option>
                        <option value="high">High Priority</option>
                    </select>
                    <button id="addTaskBtn" class="add-btn">➕ Add Task</button>
                </div>
                <div class="filter-section">
                    <div class="search-container">
                        <span class="search-icon">🔍</span>
                        <input type="text" id="searchInput" class="search-input" placeholder="Search tasks..." value="${this.searchTerm}" />
                    </div>
                    <select id="filterSelect" class="filter-select">
                        <option value="all" ${this.filter === 'all' ? 'selected' : ''}>All Tasks</option>
                        <option value="pending" ${this.filter === 'pending' ? 'selected' : ''}>Pending</option>
                        <option value="completed" ${this.filter === 'completed' ? 'selected' : ''}>Completed</option>
                    </select>
                </div>
            </div>
            <div class="task-list">
                ${filteredTasks.length === 0 ? `
                    <div class="empty-state">
                        <div class="empty-icon">📝</div>
                        <div class="empty-title">No tasks found</div>
                        <div class="empty-message">Get started by adding your first task, or try adjusting your search and filter criteria.</div>
                    </div>
                ` : filteredTasks.map(task => `
                    <div class="task-item ${task.completed ? 'completed' : ''}">
                        <input type="checkbox" class="task-checkbox" ${task.completed ? 'checked' : ''} data-id="${task.id}" />
                        <div class="task-content">
                            <div class="task-text ${task.completed ? 'completed' : ''}">${task.text}</div>
                            <div class="task-meta">
                                <span class="priority-badge priority-${task.priority}">${task.priority.toUpperCase()}</span>
                                <span>Created: ${task.createdAt.toLocaleDateString()}</span>
                            </div>
                        </div>
                        <div class="task-actions">
                            <button class="action-btn edit-btn" data-id="${task.id}">✏️</button>
                            <button class="action-btn delete-btn" data-id="${task.id}">🗑️</button>
                        </div>
                    </div>
                `).join('')}
            </div>
            <div class="task-stats">
                <div class="stats-title">Task Statistics</div>
                <div class="stats-grid">
                    <div class="stat-item">
                        <div class="stat-icon">📊</div>
                        <div class="stat-value">${this.tasks.length}</div>
                        <div class="stat-label">Total Tasks</div>
                    </div>
                    <div class="stat-item">
                        <div class="stat-icon">✅</div>
                        <div class="stat-value">${this.tasks.filter(t => t.completed).length}</div>
                        <div class="stat-label">Completed</div>
                    </div>
                    <div class="stat-item">
                        <div class="stat-icon">⏳</div>
                        <div class="stat-value">${this.tasks.filter(t => !t.completed).length}</div>
                        <div class="stat-label">Pending</div>
                    </div>
                    <div class="stat-item">
                        <div class="stat-icon">🔥</div>
                        <div class="stat-value">${this.tasks.filter(t => t.priority === 'high').length}</div>
                        <div class="stat-label">High Priority</div>
                    </div>
                </div>
            </div>
        `;
        this.attachEvents();
        const endTime = performance.now();
        this.updatePerformanceMetrics(endTime - startTime);
    }
    attachEvents() {
        const addBtn = document.getElementById('addTaskBtn');
        const searchInput = document.getElementById('searchInput');
        const filterSelect = document.getElementById('filterSelect');
        const newTaskInput = document.getElementById('newTaskInput');
        if (addBtn) addBtn.onclick = () => this.addTask();
        if (newTaskInput) newTaskInput.onkeypress = (e) => e.key === 'Enter' && this.addTask();
        if (searchInput) searchInput.oninput = (e) => this.setSearchTerm(e.target.value);
        if (filterSelect) filterSelect.onchange = (e) => this.setFilter(e.target.value);
        document.querySelectorAll('.task-checkbox').forEach(checkbox => {
            checkbox.onchange = (e) => this.toggleTask(parseFloat(e.target.dataset.id));
        });  
        document.querySelectorAll('.delete-btn').forEach(btn => {
            btn.onclick = (e) => this.deleteTask(parseFloat(e.target.dataset.id));
        });
    }
    addTask() {
        const input = document.getElementById('newTaskInput');
        const prioritySelect = document.getElementById('prioritySelect');
        if (input && input.value.trim()) {
            const task = {
                id: Math.random(),
                text: input.value.trim(),
                completed: false,
                priority: prioritySelect ? prioritySelect.value : 'medium',
                createdAt: new Date()
            };
            this.tasks.push(task);
            input.value = '';
            this.render();
        }
    }
    toggleTask(id) {
        this.tasks = this.tasks.map(task => 
            task.id === id ? { ...task, completed: !task.completed } : task
        );
        this.render(); 
    }
    deleteTask(id) {
        this.tasks = this.tasks.filter(task => task.id !== id);
        this.render();
    }
    setFilter(filter) {
        this.filter = filter;
        this.render();
    }
    setSearchTerm(term) {
        this.searchTerm = term;
        this.render();
    } 
    updatePerformanceMetrics(renderTime) {
        const renderCountEl = document.getElementById('renderCount');
        const renderTimeEl = document.getElementById('renderTime');
        const domNodesEl = document.getElementById('domNodes');      
        if (renderCountEl) renderCountEl.textContent = this.renderCount;
        if (renderTimeEl) renderTimeEl.textContent = `${renderTime.toFixed(2)}ms`;
        if (domNodesEl) domNodesEl.textContent = document.querySelectorAll('*').length;
    }
}
class Utils {
    static generateId() {
        return `task-${Date.now()}-${Math.random().toString(36).substr(2, 9)}`;
    }
    static formatDate(date) {
        return date.toLocaleDateString('en-US', {
            year: 'numeric',
            month: 'short',
            day: 'numeric'
        });
    }
    static debounce(func, wait) {
        let timeout;
        return function executedFunction(...args) {
            const later = () => {
                clearTimeout(timeout);
                func(...args);
            };
            clearTimeout(timeout);
            timeout = setTimeout(later, wait);
        };
    }
    static getPriorityColor(priority) {
        const colors = {
            high: 'priority-high',
            medium: 'priority-medium',
            low: 'priority-low'
        };
        return colors[priority] || 'priority-medium';
    }
}
class TaskState {
    constructor() {
        this.tasks = this.loadFromStorage() || this.getInitialTasks();
        this.filter = 'all';
        this.searchTerm = '';
        this.listeners = [];
    }
    getInitialTasks() {
        return [
            {
                id: 'task-1',
                text: 'Complete project proposal',
                completed: false,
                priority: 'high',
                createdAt: new Date('2024-01-15')
            },
            {
                id: 'task-2',
                text: 'Review code changes',
                completed: true,
                priority: 'medium',
                createdAt: new Date('2024-01-14')
            },
            {
                id: 'task-3',
                text: 'Update documentation',
                completed: false,
                priority: 'low',
                createdAt: new Date('2024-01-13')
            }
        ];
    }
    subscribe(listener) {
        this.listeners.push(listener);
        return () => {
            this.listeners = this.listeners.filter(l => l !== listener);
        };
    }
    notify() {
        this.listeners.forEach(listener => listener(this.getState()));
        this.saveToStorage();
    }
    getState() {
        return {
            tasks: this.tasks,
            filter: this.filter,
            searchTerm: this.searchTerm,
            filteredTasks: this.getFilteredTasks()
        };
    }
    getFilteredTasks() {
        let filtered = [...this.tasks];
        if (this.filter === 'completed') {
            filtered = filtered.filter(task => task.completed);
        } else if (this.filter === 'pending') {
            filtered = filtered.filter(task => !task.completed);
        }
        if (this.searchTerm) {
            const searchLower = this.searchTerm.toLowerCase();
            filtered = filtered.filter(task =>
                task.text.toLowerCase().includes(searchLower)
            );
        }
        return filtered.sort((a, b) => {
            if (a.completed !== b.completed) {
                return a.completed ? 1 : -1;
            }
            const priorityOrder = { high: 3, medium: 2, low: 1 };
            return priorityOrder[b.priority] - priorityOrder[a.priority];
        });
    }
    addTask(text, priority = 'medium') {
        const newTask = {
            id: Utils.generateId(),
            text: text.trim(),
            completed: false,
            priority,
            createdAt: new Date()
        };  
        this.tasks.push(newTask);
        this.notify();
    }
    toggleTask(id) {
        this.tasks = this.tasks.map(task =>
            task.id === id
                ? { ...task, completed: !task.completed, updatedAt: new Date() }
                : task
        );
        this.notify();
    }
    deleteTask(id) {
        this.tasks = this.tasks.filter(task => task.id !== id);
        this.notify();
    }
    updateTask(id, updates) {
        this.tasks = this.tasks.map(task =>
            task.id === id
                ? { ...task, ...updates, updatedAt: new Date() }
                : task
        );
        this.notify();
    }
    setFilter(filter) {
        this.filter = filter;
        this.notify();
    }
    setSearchTerm(term) {
        this.searchTerm = term;
        this.notify();
    }
    getStats() {
        const total = this.tasks.length;
        const completed = this.tasks.filter(task => task.completed).length;
        const pending = total - completed;
        const highPriority = this.tasks.filter(task => task.priority === 'high').length;
        
        return { total, completed, pending, highPriority };
    }
    saveToStorage() {
        try {
            localStorage.setItem('taskManager', JSON.stringify({
                tasks: this.tasks,
                filter: this.filter,
                searchTerm: this.searchTerm
            }));
        } catch (error) {
            console.warn('Could not save to localStorage:', error);
        }
    }
    loadFromStorage() {
        try {
            const data = localStorage.getItem('taskManager');
            if (data) {
                const parsed = JSON.parse(data);
                parsed.tasks = parsed.tasks.map(task => ({
                    ...task,
                    createdAt: new Date(task.createdAt),
                    updatedAt: task.updatedAt ? new Date(task.updatedAt) : undefined
                }));
                this.filter = parsed.filter || 'all';
                this.searchTerm = parsed.searchTerm || '';
                return parsed.tasks;
            }
        } catch (error) {
            console.warn('Could not load from localStorage:', error);
        }
        return null;
    }
}
class TaskHeader {
    render() {
        return `
            <div class="app-header success">
                <h2>✅ Task Manager - After Refactoring</h2>
                <p>✅ Optimized for performance, readability, and maintainability</p>
            </div>
        `;
    }
}
class TaskControls {
    constructor(state) {
        this.state = state;
        this.debouncedSearch = Utils.debounce((term) => {
            this.state.setSearchTerm(term);
        }, 300);
    }
    render(currentState) {
        return `
            <div class="task-controls">
                <div class="add-task-section">
                    <input type="text" id="newTaskInput" class="task-input" placeholder="Add a new task..." />
                    <select id="prioritySelect" class="priority-select">
                        <option value="low">Low Priority</option>
                        <option value="medium" selected>Medium Priority</option>
                        <option value="high">High Priority</option>
                    </select>
                    <button id="addTaskBtn" class="add-btn">➕ Add Task</button>
                </div>
                <div class="filter-section">
                    <div class="search-container">
                        <span class="search-icon">🔍</span>
                        <input type="text" id="searchInput" class="search-input" placeholder="Search tasks..." value="${currentState.searchTerm}" />
                    </div>
                    <select id="filterSelect" class="filter-select">
                        <option value="all" ${currentState.filter === 'all' ? 'selected' : ''}>All Tasks</option>
                        <option value="pending" ${currentState.filter === 'pending' ? 'selected' : ''}>Pending</option>
                        <option value="completed" ${currentState.filter === 'completed' ? 'selected' : ''}>Completed</option>
                    </select>
                </div>
            </div>
        `;
    }  
    attachEvents() {
        document.addEventListener('click', this.handleClick.bind(this));
        document.addEventListener('change', this.handleChange.bind(this));
        document.addEventListener('input', this.handleInput.bind(this));
        document.addEventListener('keypress', this.handleKeypress.bind(this));
    }
    handleClick(e) {
        if (e.target.id === 'addTaskBtn') {
            this.addTask();
        }
    }
    handleChange(e) {
        if (e.target.id === 'filterSelect') {
            this.state.setFilter(e.target.value);
        }
    } 
    handleInput(e) {
        if (e.target.id === 'searchInput') {
            this.debouncedSearch(e.target.value);
        }
    }
    handleKeypress(e) {
        if (e.target.id === 'newTaskInput' && e.key === 'Enter') {
            this.addTask();
        }
    }
    addTask() {
        const input = document.getElementById('newTaskInput');
        const prioritySelect = document.getElementById('prioritySelect'); 
        if (input && input.value.trim()) {
            this.state.addTask(input.value.trim(), prioritySelect.value);
            input.value = '';
            prioritySelect.value = 'medium';
        }
    }
}
class TaskList {
    constructor(state) {
        this.state = state;
        this.editingTaskId = null;
    }
    render(currentState) {
        if (currentState.filteredTasks.length === 0) {
            return this.renderEmptyState();
        }
        return `
            <div class="task-list">
                ${currentState.filteredTasks.map(task => this.renderTaskItem(task)).join('')}
            </div>
        `;
    }
    renderEmptyState() {
        return `
            <div class="task-list">
                <div class="empty-state">
                    <div class="empty-icon">📝</div>
                    <div class="empty-title">No tasks found</div>
                    <div class="empty-message">Get started by adding your first task, or try adjusting your search and filter criteria.</div>
                </div>
            </div>
        `;
    }
    renderTaskItem(task) {
        if (this.editingTaskId === task.id) {
            return this.renderEditingTask(task);
        } 
        return `
            <div class="task-item ${task.completed ? 'completed' : ''}" data-task-id="${task.id}">
                <input type="checkbox" class="task-checkbox" ${task.completed ? 'checked' : ''} data-action="toggle" data-id="${task.id}" />
                <div class="task-content">
                    <div class="task-text ${task.completed ? 'completed' : ''}">${task.text}</div>
                    <div class="task-meta">
                        <span class="priority-badge ${Utils.getPriorityColor(task.priority)}">${task.priority.toUpperCase()}</span>
                        <span>Created: ${Utils.formatDate(task.createdAt)}</span>
                        ${task.updatedAt ? `<span>Updated: ${Utils.formatDate(task.updatedAt)}</span>` : ''}
                    </div>
                </div>
                <div class="task-actions">
                    <button class="action-btn edit-btn" data-action="edit" data-id="${task.id}" title="Edit task">✏️</button>
                    <button class="action-btn delete-btn" data-action="delete" data-id="${task.id}" title="Delete task">🗑️</button>
                </div>
            </div>
        `;
    }
    renderEditingTask(task) {
        return `
            <div class="task-item" data-task-id="${task.id}">
                <input type="checkbox" class="task-checkbox" ${task.completed ? 'checked' : ''} data-action="toggle" data-id="${task.id}" />
                <div class="task-content">
                    <input type="text" id="editTaskInput-${task.id}" class="task-input" value="${task.text}" />
                    <select id="editPrioritySelect-${task.id}" class="priority-select">
                        <option value="low" ${task.priority === 'low' ? 'selected' : ''}>Low</option>
                        <option value="medium" ${task.priority === 'medium' ? 'selected' : ''}>Medium</option>
                        <option value="high" ${task.priority === 'high' ? 'selected' : ''}>High</option>
                    </select>
                </div>
                <div class="task-actions">
                    <button class="action-btn save-btn" data-action="save" data-id="${task.id}" title="Save changes">💾</button>
                    <button class="action-btn cancel-btn" data-action="cancel" data-id="${task.id}" title="Cancel editing">❌</button>
                </div>
            </div>
        `;
    }
    attachEvents() {
        document.addEventListener('click', this.handleClick.bind(this));
        document.addEventListener('change', this.handleChange.bind(this));
    }
    handleClick(e) {
        const action = e.target.dataset.action;
        const id = e.target.dataset.id;
        if (!action || !id) return;
        switch (action) {
            case 'edit':
                this.editTask(id);
                break;
            case 'delete':
                this.deleteTask(id);
                break;
            case 'save':
                this.saveTask(id);
                break;
            case 'cancel':
                this.cancelEdit();
                break;
        }
    }
    handleChange(e) {
        if (e.target.dataset.action === 'toggle') {
            this.state.toggleTask(e.target.dataset.id);
        }
    }
    editTask(id) {
        this.editingTaskId = id;
        this.state.notify(); 
    }
    saveTask(id) {
        const textInput = document.getElementById(`editTaskInput-${id}`);
        const prioritySelect = document.getElementById(`editPrioritySelect-${id}`);
        if (textInput && textInput.value.trim()) {
            this.state.updateTask(id, {
                text: textInput.value.trim(),
                priority: prioritySelect.value
            });
        }
        this.editingTaskId = null;
    }
    cancelEdit() {
        this.editingTaskId = null;
        this.state.notify();
    }
    deleteTask(id) {
        if (confirm('Are you sure you want to delete this task?')) {
            this.state.deleteTask(id);
        }
    }
}
class TaskStats {
    render(currentState) {
        const stats = this.state.getStats();
        return `
            <div class="task-stats">
                <div class="stats-title">Task Statistics</div>
                <div class="stats-grid">
                    <div class="stat-item">
                        <div class="stat-icon">📊</div>
                        <div class="stat-value">${stats.total}</div>
                        <div class="stat-label">Total Tasks</div>
                    </div>
                    <div class="stat-item">
                        <div class="stat-icon">✅</div>
                        <div class="stat-value">${stats.completed}</div>
                        <div class="stat-label">Completed</div>
                    </div>
                    <div class="stat-item">
                        <div class="stat-icon">⏳</div>
                        <div class="stat-value">${stats.pending}</div>
                        <div class="stat-label">Pending</div>
                    </div>
                    <div class="stat-item">
                        <div class="stat-icon">🔥</div>
                        <div class="stat-value">${stats.highPriority}</div>
                        <div class="stat-label">High Priority</div>
                    </div>
                </div>
            </div>
        `;
    }
    constructor(state) {
        this.state = state;
    }
}
class TaskManagerAfter {
    constructor(containerId) {
        this.container = document.getElementById(containerId);
        this.state = new TaskState();
        this.renderCount = 0;
        this.header = new TaskHeader();
        this.controls = new TaskControls(this.state);
        this.taskList = new TaskList(this.state);
        this.stats = new TaskStats(this.state);
        this.state.subscribe(this.handleStateChange.bind(this));
        this.render();
        this.attachEvents();
    }
    handleStateChange(newState) {
        this.render(newState);
    }
    render(currentState = this.state.getState()) {
        const startTime = performance.now();
        this.renderCount++;
        this.container.innerHTML = `
            ${this.controls.render(currentState)}
            ${this.taskList.render(currentState)}
            ${this.stats.render(currentState)}
        `;
        const endTime = performance.now();
        this.updatePerformanceMetrics(endTime - startTime);
    }
    attachEvents() {
        this.controls.attachEvents();
        this.taskList.attachEvents();
    }
    updatePerformanceMetrics(renderTime) {
        const renderCountEl = document.getElementById('renderCount');
        const renderTimeEl = document.getElementById('renderTime');
        const domNodesEl = document.getElementById('domNodes');  
        if (renderCountEl) renderCountEl.textContent = this.renderCount;
        if (renderTimeEl) renderTimeEl.textContent = `${renderTime.toFixed(2)}ms`;
        if (domNodesEl) domNodesEl.textContent = document.querySelectorAll('*').length;
    }
}
class App {
    constructor() {
        this.currentVersion = 'before';
        this.beforeManager = null;
        this.afterManager = null;
        this.init();
    }
    init() {
        this.attachMainControls();
        this.showVersion('before');
    }
    attachMainControls() {
        const showBeforeBtn = document.getElementById('showBefore');
        const showAfterBtn = document.getElementById('showAfter');  
        showBeforeBtn.addEventListener('click', () => this.showVersion('before'));
        showAfterBtn.addEventListener('click', () => this.showVersion('after'));
    }
    showVersion(version) {
        const beforeApp = document.getElementById('beforeApp');
        const afterApp = document.getElementById('afterApp');
        const showBeforeBtn = document.getElementById('showBefore');
        const showAfterBtn = document.getElementById('showAfter');
        showBeforeBtn.classList.toggle('active', version === 'before');
        showAfterBtn.classList.toggle('active', version === 'after');
        if (version === 'before') {
            beforeApp.style.display = 'block';
            afterApp.style.display = 'none';
            if (!this.beforeManager) {
                this.beforeManager = new TaskManagerBefore('beforeContent');
            }
        } else {
            beforeApp.style.display = 'none';
            afterApp.style.display = 'block';
            if (!this.afterManager) {
                this.afterManager = new TaskManagerAfter('afterContent');
            }
        }
        this.currentVersion = version;
    }
}
document.addEventListener('DOMContentLoaded', () => {
    new App();
});