/**
 * 高考英语3100词学习检测网站 - 主应用
 */

// 全局状态
const App = {
    currentPage: 'home',
    currentPractice: null,
    searchQuery: '',
    viewMode: 'grid', // 'grid' | 'list'
    
    /**
     * 初始化应用
     */
    init() {
        this.bindEvents();
        this.loadPage(this.getHash() || 'home');
        this.preloadVoices();
    },

    /**
     * 预加载语音
     */
    preloadVoices() {
        if (window.speechSynthesis) {
            window.speechSynthesis.getVoices();
        }
    },

    /**
     * 获取当前 hash
     */
    getHash() {
        return window.location.hash.slice(1) || 'home';
    },

    /**
     * 绑定事件
     */
    bindEvents() {
        // 路由变化
        window.addEventListener('hashchange', () => {
            this.loadPage(this.getHash());
        });

        // 导航菜单切换
        const navToggle = document.getElementById('navToggle');
        const navMenu = document.getElementById('navMenu');
        if (navToggle && navMenu) {
            navToggle.addEventListener('click', () => {
                navMenu.classList.toggle('active');
            });

            // 点击导航链接后关闭菜单
            navMenu.querySelectorAll('.nav-link').forEach(link => {
                link.addEventListener('click', () => {
                    navMenu.classList.remove('active');
                });
            });
        }
    },

    /**
     * 加载页面
     */
    loadPage(page) {
        this.currentPage = page;
        this.updateNavActive();

        const mainContent = document.getElementById('mainContent');
        mainContent.innerHTML = '';

        switch (page) {
            case 'home':
                this.renderHome(mainContent);
                break;
            case 'library':
                this.renderLibrary(mainContent);
                break;
            case 'spelling':
                this.renderSpelling(mainContent);
                break;
            case 'pronunciation':
                this.renderPronunciation(mainContent);
                break;
            case 'pos':
                this.renderPos(mainContent);
                break;
            case 'errors':
                this.renderErrors(mainContent);
                break;
            default:
                this.renderHome(mainContent);
        }

        // 添加淡入动画
        mainContent.classList.add('fade-in');
        setTimeout(() => mainContent.classList.remove('fade-in'), 300);
    },

    /**
     * 更新导航栏激活状态
     */
    updateNavActive() {
        document.querySelectorAll('.nav-link').forEach(link => {
            link.classList.remove('active');
            if (link.getAttribute('href') === `#${this.currentPage}`) {
                link.classList.add('active');
            }
        });
    },

    // ==================== 首页 ====================
    renderHome(container) {
        const stats = Storage.getStats();
        const errors = Storage.getErrors();

        container.innerHTML = `
            <div class="page-container">
                <section class="hero-section">
                    <h1 class="hero-title">高考英语核心词汇</h1>
                    <p class="hero-subtitle">高效学习 · 科学检测 · 轻松记忆</p>
                    
                    <div class="stats-overview">
                        <div class="stat-card">
                            <div class="stat-number">${vocabData.length}</div>
                            <div class="stat-label">总词汇量</div>
                        </div>
                        <div class="stat-card">
                            <div class="stat-number">${stats.totalPracticed}</div>
                            <div class="stat-label">已练习</div>
                        </div>
                        <div class="stat-card">
                            <div class="stat-number">${stats.accuracy}%</div>
                            <div class="stat-label">正确率</div>
                        </div>
                        <div class="stat-card">
                            <div class="stat-number">${errors.length}</div>
                            <div class="stat-label">错题数</div>
                        </div>
                    </div>

                    <div class="quick-actions">
                        <a href="#library" class="action-card">
                            <div class="action-icon">📖</div>
                            <div class="action-title">单词库</div>
                            <div class="action-desc">浏览全部3100词</div>
                        </a>
                        <a href="#spelling" class="action-card">
                            <div class="action-icon">✏️</div>
                            <div class="action-title">拼写检测</div>
                            <div class="action-desc">根据释义拼写单词</div>
                        </a>
                        <a href="#pronunciation" class="action-card">
                            <div class="action-icon">🎧</div>
                            <div class="action-title">发音检测</div>
                            <div class="action-desc">听发音写单词</div>
                        </a>
                        <a href="#pos" class="action-card">
                            <div class="action-icon">🏷️</div>
                            <div class="action-title">词性检测</div>
                            <div class="action-desc">选择正确词性</div>
                        </a>
                    </div>
                </section>
            </div>
        `;
    },

    // ==================== 单词库 ====================
    renderLibrary(container) {
        container.innerHTML = `
            <div class="page-container">
                <div class="page-header">
                    <h2 class="page-title">单词库</h2>
                    <div class="search-box">
                        <span class="search-icon">🔍</span>
                        <input type="text" class="search-input" id="searchInput" 
                            placeholder="搜索单词或中文释义..." value="${this.searchQuery}">
                    </div>
                    <div class="view-toggle">
                        <button class="view-btn ${this.viewMode === 'grid' ? 'active' : ''}" data-mode="grid">
                            ⊞
                        </button>
                        <button class="view-btn ${this.viewMode === 'list' ? 'active' : ''}" data-mode="list">
                            ☰
                        </button>
                    </div>
                </div>
                <div class="vocab-${this.viewMode}" id="vocabList"></div>
            </div>
        `;

        this.renderVocabList();
        this.bindLibraryEvents();
    },

    renderVocabList() {
        const vocabList = document.getElementById('vocabList');
        if (!vocabList) return;

        let filtered = vocabData;
        if (this.searchQuery) {
            const query = this.searchQuery.toLowerCase();
            filtered = vocabData.filter(item => 
                item.word.toLowerCase().includes(query) ||
                item.cnDef.toLowerCase().includes(query)
            );
        }

        if (filtered.length === 0) {
            vocabList.innerHTML = `
                <div class="no-results">
                    <p>没有找到匹配的单词</p>
                </div>
            `;
            return;
        }

        vocabList.innerHTML = filtered.map(item => `
            <div class="vocab-card">
                <div class="vocab-header">
                    <span class="vocab-word">${item.word}</span>
                    <span class="vocab-phonetic">${item.phonetic}</span>
                    <button class="speak-btn" data-word="${item.word}" title="播放发音">
                        🔊
                    </button>
                </div>
                <span class="vocab-pos">${item.pos}</span>
                <div class="vocab-def">
                    <div class="vocab-def-label">中文释义</div>
                    <div class="vocab-def-content">${item.cnDef}</div>
                </div>
                <div class="vocab-def">
                    <div class="vocab-def-label">英文释义</div>
                    <div class="vocab-def-content">${item.enDef}</div>
                </div>
                ${item.enExample ? `
                <div class="vocab-example">
                    <div class="vocab-example-text">${item.enExample}</div>
                    <div class="vocab-example-translation">${item.cnExample}</div>
                </div>
                ` : ''}
            </div>
        `).join('');

        // 绑定播放按钮
        vocabList.querySelectorAll('.speak-btn').forEach(btn => {
            btn.addEventListener('click', () => {
                const word = btn.dataset.word;
                speakWord(word);
                
                // 添加动画效果
                btn.classList.add('speaking');
                setTimeout(() => btn.classList.remove('speaking'), 1000);
            });
        });
    },

    bindLibraryEvents() {
        // 搜索输入
        const searchInput = document.getElementById('searchInput');
        if (searchInput) {
            let debounceTimer;
            searchInput.addEventListener('input', (e) => {
                clearTimeout(debounceTimer);
                debounceTimer = setTimeout(() => {
                    this.searchQuery = e.target.value;
                    this.renderVocabList();
                }, 300);
            });
        }

        // 视图切换
        document.querySelectorAll('.view-btn').forEach(btn => {
            btn.addEventListener('click', () => {
                this.viewMode = btn.dataset.mode;
                document.querySelectorAll('.view-btn').forEach(b => b.classList.remove('active'));
                btn.classList.add('active');
                this.renderVocabList();
            });
        });
    },

    // ==================== 拼写检测 ====================
    renderSpelling(container) {
        const settings = Storage.getSettings().spelling;

        container.innerHTML = `
            <div class="page-container">
                <div class="practice-container">
                    <div class="settings-bar">
                        <div class="settings-title">显示选项</div>
                        <div class="settings-options">
                            <label class="setting-item">
                                <input type="checkbox" id="showEnDef" ${settings.showEnDef ? 'checked' : ''}>
                                <span>英文释义</span>
                            </label>
                            <label class="setting-item">
                                <input type="checkbox" id="showEnExample" ${settings.showEnExample ? 'checked' : ''}>
                                <span>英文例句</span>
                            </label>
                            <label class="setting-item">
                                <input type="checkbox" id="showCnExample" ${settings.showCnExample ? 'checked' : ''}>
                                <span>中文例句</span>
                            </label>
                        </div>
                    </div>
                    <div id="practiceArea"></div>
                </div>
            </div>
        `;

        this.startPractice('spelling');
        this.bindSettingsEvents('spelling');
    },

    // ==================== 发音检测 ====================
    renderPronunciation(container) {
        const settings = Storage.getSettings().pronunciation;

        container.innerHTML = `
            <div class="page-container">
                <div class="practice-container">
                    <div class="settings-bar">
                        <div class="settings-title">显示选项</div>
                        <div class="settings-options">
                            <label class="setting-item">
                                <input type="checkbox" id="showEnDef" ${settings.showEnDef ? 'checked' : ''}>
                                <span>英文释义</span>
                            </label>
                            <label class="setting-item">
                                <input type="checkbox" id="showEnExample" ${settings.showEnExample ? 'checked' : ''}>
                                <span>英文例句</span>
                            </label>
                            <label class="setting-item">
                                <input type="checkbox" id="showCnExample" ${settings.showCnExample ? 'checked' : ''}>
                                <span>中文例句</span>
                            </label>
                        </div>
                    </div>
                    <div id="practiceArea"></div>
                </div>
            </div>
        `;

        this.startPractice('pronunciation');
        this.bindSettingsEvents('pronunciation');
    },

    // ==================== 词性检测 ====================
    renderPos(container) {
        const settings = Storage.getSettings().pos;

        container.innerHTML = `
            <div class="page-container">
                <div class="practice-container">
                    <div class="settings-bar">
                        <div class="settings-title">显示选项</div>
                        <div class="settings-options">
                            <label class="setting-item">
                                <input type="checkbox" id="showEnDef" ${settings.showEnDef ? 'checked' : ''}>
                                <span>英文释义</span>
                            </label>
                            <label class="setting-item">
                                <input type="checkbox" id="showEnExample" ${settings.showEnExample ? 'checked' : ''}>
                                <span>英文例句</span>
                            </label>
                            <label class="setting-item">
                                <input type="checkbox" id="showCnExample" ${settings.showCnExample ? 'checked' : ''}>
                                <span>中文例句</span>
                            </label>
                        </div>
                    </div>
                    <div id="practiceArea"></div>
                </div>
            </div>
        `;

        this.startPractice('pos');
        this.bindSettingsEvents('pos');
    },

    /**
     * 绑定设置事件
     */
    bindSettingsEvents(practiceType) {
        const checkboxes = ['showEnDef', 'showEnExample', 'showCnExample'];
        checkboxes.forEach(id => {
            const checkbox = document.getElementById(id);
            if (checkbox) {
                checkbox.addEventListener('change', () => {
                    const settings = Storage.getSettings();
                    settings[practiceType][id] = checkbox.checked;
                    Storage.saveSettings(settings);
                    this.renderPracticeQuestion();
                });
            }
        });
    },

    /**
     * 开始练习
     */
    startPractice(type) {
        const options = { questionCount: 20 };
        
        switch (type) {
            case 'spelling':
                this.currentPractice = new SpellingPractice(vocabData, options);
                break;
            case 'pronunciation':
                this.currentPractice = new PronunciationPractice(vocabData, options);
                break;
            case 'pos':
                this.currentPractice = new PosPractice(vocabData, options);
                break;
        }

        this.renderPracticeQuestion();
    },

    /**
     * 渲染练习题
     */
    renderPracticeQuestion() {
        const practiceArea = document.getElementById('practiceArea');
        if (!practiceArea || !this.currentPractice) return;

        const question = this.currentPractice.getCurrentQuestion();
        if (!question) {
            this.renderPracticeResult(practiceArea);
            return;
        }

        const progress = this.currentPractice.getProgress();
        const settings = Storage.getSettings()[this.currentPractice.type];

        let content = `
            <div class="progress-bar">
                <div class="progress-fill" style="width: ${progress.percentage}%"></div>
            </div>
            <div class="progress-text">${progress.current} / ${progress.total}</div>
            
            <div class="question-card">
        `;

        // 根据练习类型渲染不同内容
        switch (this.currentPractice.type) {
            case 'spelling':
                content += `
                    <div class="question-main">
                        <div class="question-type-label">根据中文释义拼写单词</div>
                        <div class="question-content">${question.cnDef}</div>
                    </div>
                `;
                break;

            case 'pronunciation':
                content += `
                    <div class="pronunciation-play">
                        <button class="play-btn" id="playBtn">🔊</button>
                        <div class="play-hint">点击播放发音</div>
                    </div>
                `;
                break;

            case 'pos':
                content += `
                    <div class="question-main">
                        <div class="question-type-label">选择正确词性</div>
                        <div class="question-content">${question.word}</div>
                        <div class="question-hint">${question.cnDef}</div>
                    </div>
                `;
                break;
        }

        // 显示额外信息（根据设置）
        if (settings.showEnDef) {
            content += `<div class="question-extra">${question.enDef}</div>`;
        }
        if (settings.showEnExample && question.enExample) {
            content += `<div class="question-extra">${question.enExample}</div>`;
        }
        if (settings.showCnExample && question.cnExample) {
            content += `<div class="question-extra">${question.cnExample}</div>`;
        }

        content += `</div>`; // 结束 question-card

        // 答题区域
        content += `<div class="answer-section" id="answerSection">`;
        
        if (this.currentPractice.type === 'pos') {
            // 词性选择按钮
            const options = this.currentPractice.getOptions();
            content += `<div class="answer-options">`;
            options.forEach(opt => {
                content += `<button class="option-btn" data-value="${opt.value}">${opt.label} ${opt.fullName}</button>`;
            });
            content += `</div>`;
        } else {
            // 输入框
            content += `
                <input type="text" class="answer-input" id="answerInput" 
                    placeholder="输入英文单词..." autocomplete="off">
            `;
        }

        content += `</div>`; // 结束 answer-section

        // 反馈区域
        content += `<div class="feedback-section" id="feedbackSection" style="display: none;"></div>`;

        // 按钮组
        content += `
            <div class="btn-group">
                <button class="btn btn-primary" id="submitBtn">提交</button>
                <button class="btn btn-secondary" id="skipBtn">跳过</button>
            </div>
        `;

        practiceArea.innerHTML = content;

        // 绑定事件
        this.bindPracticeEvents();

        // 发音检测自动播放
        if (this.currentPractice.type === 'pronunciation') {
            setTimeout(() => {
                this.currentPractice.speak();
            }, 500);
        }
    },

    /**
     * 绑定练习事件
     */
    bindPracticeEvents() {
        // 播放按钮
        const playBtn = document.getElementById('playBtn');
        if (playBtn && this.currentPractice.type === 'pronunciation') {
            playBtn.addEventListener('click', () => {
                this.currentPractice.speak();
                playBtn.classList.add('playing');
                setTimeout(() => playBtn.classList.remove('playing'), 1000);
            });
        }

        // 提交按钮
        const submitBtn = document.getElementById('submitBtn');
        if (submitBtn) {
            submitBtn.addEventListener('click', () => this.handleSubmit());
        }

        // 跳过按钮
        const skipBtn = document.getElementById('skipBtn');
        if (skipBtn) {
            skipBtn.addEventListener('click', () => this.handleSkip());
        }

        // 输入框回车提交
        const answerInput = document.getElementById('answerInput');
        if (answerInput) {
            answerInput.addEventListener('keypress', (e) => {
                if (e.key === 'Enter') {
                    this.handleSubmit();
                }
            });
            answerInput.focus();
        }

        // 词性选项按钮
        document.querySelectorAll('.option-btn').forEach(btn => {
            btn.addEventListener('click', () => {
                document.querySelectorAll('.option-btn').forEach(b => b.classList.remove('selected'));
                btn.classList.add('selected');
                this.handleSubmit(btn.dataset.value);
            });
        });
    },

    /**
     * 处理提交
     */
    handleSubmit(selectedValue) {
        if (!this.currentPractice || this.currentPractice.answered) return;

        let answer;
        if (this.currentPractice.type === 'pos') {
            answer = selectedValue;
            if (!answer) return;
        } else {
            const answerInput = document.getElementById('answerInput');
            answer = answerInput ? answerInput.value.trim() : '';
            if (!answer) return;
        }

        const result = this.currentPractice.checkAnswer(answer);
        if (result) {
            this.showFeedback(result);
        }
    },

    /**
     * 处理跳过
     */
    handleSkip() {
        if (!this.currentPractice || this.currentPractice.answered) return;

        // 标记为错误
        const result = {
            isCorrect: false,
            correctAnswer: this.currentPractice.currentQuestion.word,
            userAnswer: '(跳过)'
        };

        this.currentPractice.answered = true;
        Storage.updateStats(false);
        Storage.addError(this.currentPractice.currentQuestion, this.currentPractice.type);

        this.showFeedback(result);
    },

    /**
     * 显示反馈
     */
    showFeedback(result) {
        const feedbackSection = document.getElementById('feedbackSection');
        const submitBtn = document.getElementById('submitBtn');
        const skipBtn = document.getElementById('skipBtn');

        feedbackSection.className = `feedback-section ${result.isCorrect ? 'correct' : 'wrong'}`;
        feedbackSection.innerHTML = `
            <div class="feedback-icon">${result.isCorrect ? '✅' : '❌'}</div>
            <div class="feedback-text">${result.isCorrect ? '回答正确！' : '回答错误'}</div>
            <div class="feedback-answer">
                正确答案：<span class="correct-answer">${result.correctAnswer}</span>
            </div>
        `;
        feedbackSection.style.display = 'block';

        // 更新按钮
        if (submitBtn) {
            submitBtn.textContent = '下一题';
            submitBtn.onclick = () => this.nextQuestion();
        }
        if (skipBtn) {
            skipBtn.style.display = 'none';
        }

        // 高亮选项
        if (this.currentPractice.type === 'pos') {
            document.querySelectorAll('.option-btn').forEach(btn => {
                btn.disabled = true;
                if (btn.dataset.value === result.correctAnswer) {
                    btn.classList.add('correct');
                } else if (btn.classList.contains('selected') && !result.isCorrect) {
                    btn.classList.add('wrong');
                }
            });
        }
    },

    /**
     * 下一题
     */
    nextQuestion() {
        this.currentPractice.nextQuestion();
        this.renderPracticeQuestion();
    },

    /**
     * 渲染练习结果
     */
    renderPracticeResult(container) {
        const score = this.currentPractice.getScore();

        container.innerHTML = `
            <div class="question-card" style="text-align: center;">
                <div class="feedback-icon" style="font-size: 64px;">🎉</div>
                <div class="feedback-text" style="font-size: 24px; margin-bottom: var(--spacing-lg);">
                    练习完成！
                </div>
                <div style="font-size: 48px; font-weight: 700; color: var(--primary-color); margin-bottom: var(--spacing-md);">
                    ${score.correct} / ${score.total}
                </div>
                <div style="font-size: 18px; color: var(--text-secondary); margin-bottom: var(--spacing-xl);">
                    正确率：${score.percentage}%
                </div>
                <div class="btn-group">
                    <button class="btn btn-primary" id="restartBtn">再练一次</button>
                    <a href="#home" class="btn btn-secondary">返回首页</a>
                </div>
            </div>
        `;

        document.getElementById('restartBtn').addEventListener('click', () => {
            this.startPractice(this.currentPractice.type);
        });
    },

    // ==================== 错题本 ====================
    renderErrors(container) {
        const errors = Storage.getErrors();
        const stats = Storage.getStats();

        container.innerHTML = `
            <div class="page-container">
                <div class="errors-header">
                    <h2 class="page-title">错题本</h2>
                    <div class="errors-actions">
                        <button class="btn btn-primary" id="practiceErrorsBtn">练习错题</button>
                        <button class="btn btn-secondary" id="clearErrorsBtn">清空错题</button>
                    </div>
                </div>
                
                ${errors.length === 0 ? `
                    <div class="empty-state">
                        <div class="empty-icon">📖</div>
                        <div class="empty-title">暂无错题</div>
                        <div class="empty-desc">开始练习，错题会自动记录在这里</div>
                    </div>
                ` : `
                    <div id="errorsList"></div>
                `}
            </div>
        `;

        if (errors.length > 0) {
            this.renderErrorsList(errors);
        }

        this.bindErrorsEvents();
    },

    renderErrorsList(errors) {
        const errorsList = document.getElementById('errorsList');
        if (!errorsList) return;

        errorsList.innerHTML = errors.map(error => {
            const errorTypeText = {
                'spelling': '拼写错误',
                'pronunciation': '发音错误',
                'pos': '词性错误'
            }[error.errorType] || '错误';

            return `
                <div class="error-item" data-word="${error.word}">
                    <div class="error-info">
                        <div class="error-word">${error.word} <span style="color: var(--text-secondary); font-size: 14px;">${error.phonetic}</span></div>
                        <div class="error-meta">
                            ${error.pos} · ${error.cnDef.substring(0, 50)}${error.cnDef.length > 50 ? '...' : ''} · 
                            <span style="color: var(--error-color);">${errorTypeText}</span> · 
                            错误 ${error.errorCount} 次
                        </div>
                    </div>
                    <div class="error-actions">
                        <button class="icon-btn speak-error-btn" data-word="${error.word}" title="播放发音">
                            🔊
                        </button>
                        <button class="icon-btn delete delete-error-btn" data-word="${error.word}" title="删除">
                            🗑️
                        </button>
                    </div>
                </div>
            `;
        }).join('');

        // 绑定播放按钮
        errorsList.querySelectorAll('.speak-error-btn').forEach(btn => {
            btn.addEventListener('click', () => {
                speakWord(btn.dataset.word);
            });
        });

        // 绑定删除按钮
        errorsList.querySelectorAll('.delete-error-btn').forEach(btn => {
            btn.addEventListener('click', () => {
                const word = btn.dataset.word;
                Storage.removeError(word);
                this.renderErrors(document.getElementById('mainContent'));
            });
        });
    },

    bindErrorsEvents() {
        // 练习错题
        const practiceBtn = document.getElementById('practiceErrorsBtn');
        if (practiceBtn) {
            practiceBtn.addEventListener('click', () => {
                const errors = Storage.getErrors();
                if (errors.length === 0) {
                    alert('暂无错题可练习');
                    return;
                }

                // 从错题创建练习
                const errorWords = errors.map(e => vocabData.find(v => v.word === e.word)).filter(Boolean);
                if (errorWords.length > 0) {
                    this.currentPractice = new SpellingPractice(errorWords, { questionCount: errorWords.length });
                    
                    // 切换到练习界面
                    const practiceArea = document.createElement('div');
                    practiceArea.className = 'practice-container';
                    practiceArea.innerHTML = `
                        <div class="progress-bar">
                            <div class="progress-fill" style="width: 0%"></div>
                        </div>
                        <div class="progress-text">1 / ${errorWords.length}</div>
                        <div id="practiceArea"></div>
                    `;
                    
                    const mainContent = document.getElementById('mainContent');
                    mainContent.innerHTML = '<div class="page-container"></div>';
                    mainContent.querySelector('.page-container').appendChild(practiceArea);
                    
                    this.renderPracticeQuestion();
                }
            });
        }

        // 清空错题
        const clearBtn = document.getElementById('clearErrorsBtn');
        if (clearBtn) {
            clearBtn.addEventListener('click', () => {
                if (confirm('确定要清空所有错题吗？')) {
                    Storage.clearErrors();
                    this.renderErrors(document.getElementById('mainContent'));
                }
            });
        }
    }
};

// 初始化应用
document.addEventListener('DOMContentLoaded', () => {
    App.init();
});
