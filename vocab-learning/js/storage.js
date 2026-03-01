/**
 * 本地存储管理模块
 * 使用 localStorage 存储错题、学习进度和设置
 */

const Storage = {
    // 存储键名
    KEYS: {
        ERRORS: 'vocab_errors',
        STATS: 'vocab_stats',
        SETTINGS: 'vocab_settings',
        PROGRESS: 'vocab_progress'
    },

    /**
     * 获取错题列表
     * @returns {Array} 错题列表
     */
    getErrors() {
        try {
            const data = localStorage.getItem(this.KEYS.ERRORS);
            return data ? JSON.parse(data) : [];
        } catch (e) {
            console.error('获取错题失败:', e);
            return [];
        }
    },

    /**
     * 添加错题
     * @param {Object} wordData 单词数据
     * @param {string} errorType 错误类型: spelling | pronunciation | pos
     */
    addError(wordData, errorType) {
        try {
            const errors = this.getErrors();
            const existingIndex = errors.findIndex(e => e.word === wordData.word);
            
            const errorRecord = {
                word: wordData.word,
                phonetic: wordData.phonetic,
                pos: wordData.pos,
                cnDef: wordData.cnDef,
                errorType: errorType,
                timestamp: Date.now(),
                errorCount: 1
            };

            if (existingIndex >= 0) {
                // 更新已有错题
                errors[existingIndex].errorCount++;
                errors[existingIndex].timestamp = Date.now();
                errors[existingIndex].errorType = errorType;
            } else {
                // 添加新错题
                errors.push(errorRecord);
            }

            localStorage.setItem(this.KEYS.ERRORS, JSON.stringify(errors));
        } catch (e) {
            console.error('添加错题失败:', e);
        }
    },

    /**
     * 删除错题
     * @param {string} word 单词
     */
    removeError(word) {
        try {
            const errors = this.getErrors().filter(e => e.word !== word);
            localStorage.setItem(this.KEYS.ERRORS, JSON.stringify(errors));
        } catch (e) {
            console.error('删除错题失败:', e);
        }
    },

    /**
     * 清空所有错题
     */
    clearErrors() {
        try {
            localStorage.removeItem(this.KEYS.ERRORS);
        } catch (e) {
            console.error('清空错题失败:', e);
        }
    },

    /**
     * 获取统计数据
     * @returns {Object} 统计数据
     */
    getStats() {
        try {
            const data = localStorage.getItem(this.KEYS.STATS);
            const defaultStats = {
                totalPracticed: 0,
                totalCorrect: 0,
                accuracy: 0,
                streak: 0,
                lastPracticeDate: null
            };
            return data ? { ...defaultStats, ...JSON.parse(data) } : defaultStats;
        } catch (e) {
            console.error('获取统计失败:', e);
            return {
                totalPracticed: 0,
                totalCorrect: 0,
                accuracy: 0,
                streak: 0,
                lastPracticeDate: null
            };
        }
    },

    /**
     * 更新统计数据
     * @param {boolean} isCorrect 是否答对
     */
    updateStats(isCorrect) {
        try {
            const stats = this.getStats();
            stats.totalPracticed++;
            
            if (isCorrect) {
                stats.totalCorrect++;
                stats.streak++;
            } else {
                stats.streak = 0;
            }

            stats.accuracy = Math.round((stats.totalCorrect / stats.totalPracticed) * 100);
            stats.lastPracticeDate = new Date().toISOString();

            localStorage.setItem(this.KEYS.STATS, JSON.stringify(stats));
            return stats;
        } catch (e) {
            console.error('更新统计失败:', e);
            return null;
        }
    },

    /**
     * 重置统计数据
     */
    resetStats() {
        try {
            const defaultStats = {
                totalPracticed: 0,
                totalCorrect: 0,
                accuracy: 0,
                streak: 0,
                lastPracticeDate: null
            };
            localStorage.setItem(this.KEYS.STATS, JSON.stringify(defaultStats));
        } catch (e) {
            console.error('重置统计失败:', e);
        }
    },

    /**
     * 获取用户设置
     * @returns {Object} 用户设置
     */
    getSettings() {
        try {
            const data = localStorage.getItem(this.KEYS.SETTINGS);
            const defaultSettings = {
                spelling: {
                    showEnDef: false,
                    showEnExample: false,
                    showCnExample: false
                },
                pronunciation: {
                    showEnDef: false,
                    showEnExample: false,
                    showCnExample: false
                },
                pos: {
                    showEnDef: false,
                    showEnExample: false,
                    showCnExample: false
                }
            };
            return data ? { ...defaultSettings, ...JSON.parse(data) } : defaultSettings;
        } catch (e) {
            console.error('获取设置失败:', e);
            return {
                spelling: { showEnDef: false, showEnExample: false, showCnExample: false },
                pronunciation: { showEnDef: false, showEnExample: false, showCnExample: false },
                pos: { showEnDef: false, showEnExample: false, showCnExample: false }
            };
        }
    },

    /**
     * 保存用户设置
     * @param {Object} settings 设置对象
     */
    saveSettings(settings) {
        try {
            localStorage.setItem(this.KEYS.SETTINGS, JSON.stringify(settings));
        } catch (e) {
            console.error('保存设置失败:', e);
        }
    },

    /**
     * 更新特定练习类型的设置
     * @param {string} practiceType 练习类型
     * @param {Object} options 选项
     */
    updatePracticeSettings(practiceType, options) {
        try {
            const settings = this.getSettings();
            settings[practiceType] = { ...settings[practiceType], ...options };
            this.saveSettings(settings);
        } catch (e) {
            console.error('更新练习设置失败:', e);
        }
    },

    /**
     * 获取学习进度
     * @returns {Object} 学习进度
     */
    getProgress() {
        try {
            const data = localStorage.getItem(this.KEYS.PROGRESS);
            const defaultProgress = {
                studiedWords: [],
                masteredWords: [],
                lastStudyDate: null
            };
            return data ? { ...defaultProgress, ...JSON.parse(data) } : defaultProgress;
        } catch (e) {
            console.error('获取进度失败:', e);
            return { studiedWords: [], masteredWords: [], lastStudyDate: null };
        }
    },

    /**
     * 更新学习进度
     * @param {string} word 单词
     * @param {boolean} mastered 是否掌握
     */
    updateProgress(word, mastered = false) {
        try {
            const progress = this.getProgress();
            
            if (!progress.studiedWords.includes(word)) {
                progress.studiedWords.push(word);
            }

            if (mastered && !progress.masteredWords.includes(word)) {
                progress.masteredWords.push(word);
            }

            progress.lastStudyDate = new Date().toISOString();
            localStorage.setItem(this.KEYS.PROGRESS, JSON.stringify(progress));
        } catch (e) {
            console.error('更新进度失败:', e);
        }
    },

    /**
     * 清除所有数据
     */
    clearAll() {
        try {
            Object.values(this.KEYS).forEach(key => {
                localStorage.removeItem(key);
            });
        } catch (e) {
            console.error('清除数据失败:', e);
        }
    }
};

// 导出模块
if (typeof module !== 'undefined' && module.exports) {
    module.exports = Storage;
}
