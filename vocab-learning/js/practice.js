/**
 * 练习检测模块
 * 包含拼写检测、发音检测、词性检测三种模式
 */

// 词性标准化映射
const POS_MAP = {
    'noun': 'n.',
    'n.': 'n.',
    'verb': 'v.',
    'v.': 'v.',
    'adjective': 'adj.',
    'adj.': 'adj.',
    'adverb': 'adv.',
    'adv.': 'adv.',
    'preposition': 'prep.',
    'prep.': 'prep.',
    'conjunction': 'conj.',
    'conj.': 'conj.',
    'pronoun': 'pron.',
    'pron.': 'pron.',
    'interjection': 'interj.',
    'interj.': 'interj.',
    'article': 'art.',
    'art.': 'art.',
    'modal verb': 'modal.',
    'modal.': 'modal.',
    'auxiliary verb': 'aux.v.',
    'aux.v.': 'aux.v.',
    'phrasal verb': 'phr.v.',
    'phr.v.': 'phr.v.',
    'determiner': 'det.',
    'det.': 'det.',
    'abbreviation': 'abbr.',
    'abbr.': 'abbr.',
    'number': 'num.',
    'num.': 'num.',
    'exclamation': 'excl.',
    'excl.': 'excl.'
};

// 词性选项
const POS_OPTIONS = [
    { value: 'n.', label: 'n.', fullName: '名词' },
    { value: 'v.', label: 'v.', fullName: '动词' },
    { value: 'adj.', label: 'adj.', fullName: '形容词' },
    { value: 'adv.', label: 'adv.', fullName: '副词' },
    { value: 'prep.', label: 'prep.', fullName: '介词' },
    { value: 'conj.', label: 'conj.', fullName: '连词' },
    { value: 'pron.', label: 'pron.', fullName: '代词' },
    { value: 'other', label: '其他', fullName: '其他' }
];

/**
 * 基础练习类
 */
class Practice {
    constructor(words, options = {}) {
        this.allWords = words;
        this.options = options;
        this.currentIndex = 0;
        this.score = 0;
        this.questions = this.generateQuestions();
        this.currentQuestion = null;
        this.answered = false;
    }

    /**
     * 生成题目列表
     */
    generateQuestions() {
        // 随机打乱单词顺序
        const shuffled = [...this.allWords].sort(() => Math.random() - 0.5);
        // 根据选项限制数量
        const count = this.options.questionCount || 20;
        return shuffled.slice(0, count);
    }

    /**
     * 获取当前题目
     */
    getCurrentQuestion() {
        if (this.currentIndex >= this.questions.length) {
            return null;
        }
        this.currentQuestion = this.questions[this.currentIndex];
        return this.currentQuestion;
    }

    /**
     * 进入下一题
     */
    nextQuestion() {
        this.currentIndex++;
        this.answered = false;
        return this.getCurrentQuestion();
    }

    /**
     * 获取进度
     */
    getProgress() {
        return {
            current: this.currentIndex + 1,
            total: this.questions.length,
            percentage: ((this.currentIndex + 1) / this.questions.length) * 100
        };
    }

    /**
     * 获取得分
     */
    getScore() {
        return {
            correct: this.score,
            total: this.questions.length,
            percentage: Math.round((this.score / this.questions.length) * 100)
        };
    }

    /**
     * 判断是否完成
     */
    isComplete() {
        return this.currentIndex >= this.questions.length;
    }

    /**
     * 重置练习
     */
    reset() {
        this.currentIndex = 0;
        this.score = 0;
        this.questions = this.generateQuestions();
        this.currentQuestion = null;
        this.answered = false;
    }
}

/**
 * 拼写检测类
 */
class SpellingPractice extends Practice {
    constructor(words, options = {}) {
        super(words, options);
        this.type = 'spelling';
    }

    /**
     * 检查答案
     * @param {string} answer 用户输入的答案
     * @returns {Object} 检查结果
     */
    checkAnswer(answer) {
        if (!this.currentQuestion || this.answered) {
            return null;
        }

        const correct = this.currentQuestion.word.toLowerCase().trim();
        const userAnswer = answer.toLowerCase().trim();
        const isCorrect = correct === userAnswer;

        this.answered = true;
        if (isCorrect) {
            this.score++;
        }

        // 更新统计
        Storage.updateStats(isCorrect);

        // 记录错题
        if (!isCorrect) {
            Storage.addError(this.currentQuestion, 'spelling');
        }

        return {
            isCorrect,
            correctAnswer: this.currentQuestion.word,
            userAnswer: answer
        };
    }
}

/**
 * 发音检测类
 */
class PronunciationPractice extends Practice {
    constructor(words, options = {}) {
        super(words, options);
        this.type = 'pronunciation';
    }

    /**
     * 播放单词发音
     */
    speak() {
        if (this.currentQuestion) {
            speakWord(this.currentQuestion.word);
        }
    }

    /**
     * 检查答案
     * @param {string} answer 用户输入的答案
     * @returns {Object} 检查结果
     */
    checkAnswer(answer) {
        if (!this.currentQuestion || this.answered) {
            return null;
        }

        const correct = this.currentQuestion.word.toLowerCase().trim();
        const userAnswer = answer.toLowerCase().trim();
        const isCorrect = correct === userAnswer;

        this.answered = true;
        if (isCorrect) {
            this.score++;
        }

        // 更新统计
        Storage.updateStats(isCorrect);

        // 记录错题
        if (!isCorrect) {
            Storage.addError(this.currentQuestion, 'pronunciation');
        }

        return {
            isCorrect,
            correctAnswer: this.currentQuestion.word,
            userAnswer: answer
        };
    }
}

/**
 * 词性检测类
 */
class PosPractice extends Practice {
    constructor(words, options = {}) {
        super(words, options);
        this.type = 'pos';
    }

    /**
     * 标准化词性
     * @param {string} pos 原始词性
     * @returns {string} 标准化后的词性
     */
    normalizePos(pos) {
        if (!pos) return 'other';
        
        // 处理复合词性（如 "noun/verb"）
        const posList = pos.toLowerCase().split(/[\/,.;，。；]/).map(p => p.trim());
        const normalizedList = posList.map(p => POS_MAP[p] || p);
        
        // 返回第一个主要词性
        return normalizedList[0] || 'other';
    }

    /**
     * 获取词性选项
     * @returns {Array} 选项列表
     */
    getOptions() {
        return POS_OPTIONS;
    }

    /**
     * 检查答案
     * @param {string} answer 用户选择的词性
     * @returns {Object} 检查结果
     */
    checkAnswer(answer) {
        if (!this.currentQuestion || this.answered) {
            return null;
        }

        const correctPos = this.normalizePos(this.currentQuestion.pos);
        const userAnswer = answer.toLowerCase().trim();
        
        // 判断是否正确
        let isCorrect = false;
        
        if (userAnswer === 'other') {
            // 如果用户选择"其他"，检查正确答案是否在前7个选项中
            const mainOptions = ['n.', 'v.', 'adj.', 'adv.', 'prep.', 'conj.', 'pron.'];
            isCorrect = !mainOptions.includes(correctPos);
        } else {
            // 检查是否匹配（支持复合词性）
            const questionPos = this.currentQuestion.pos.toLowerCase();
            const posList = questionPos.split(/[\/,.;，。；]/).map(p => POS_MAP[p.trim()] || p.trim());
            isCorrect = posList.includes(userAnswer);
        }

        this.answered = true;
        if (isCorrect) {
            this.score++;
        }

        // 更新统计
        Storage.updateStats(isCorrect);

        // 记录错题
        if (!isCorrect) {
            Storage.addError(this.currentQuestion, 'pos');
        }

        return {
            isCorrect,
            correctAnswer: this.currentQuestion.pos,
            userAnswer: answer,
            normalizedAnswer: correctPos
        };
    }
}

/**
 * 语音播放函数
 * @param {string} text 要播放的文本
 */
function speakWord(text) {
    if (!window.speechSynthesis) {
        console.warn('浏览器不支持语音合成');
        return;
    }

    // 取消之前的播放
    window.speechSynthesis.cancel();

    const utterance = new SpeechSynthesisUtterance(text);
    utterance.lang = 'en-US';
    utterance.rate = 0.9;
    utterance.pitch = 1;

    // 尝试使用英语语音
    const voices = window.speechSynthesis.getVoices();
    const englishVoice = voices.find(v => v.lang.startsWith('en'));
    if (englishVoice) {
        utterance.voice = englishVoice;
    }

    window.speechSynthesis.speak(utterance);
}

/**
 * 获取语音列表（用于预加载）
 */
function loadVoices() {
    return new Promise((resolve) => {
        const voices = window.speechSynthesis.getVoices();
        if (voices.length > 0) {
            resolve(voices);
        } else {
            window.speechSynthesis.onvoiceschanged = () => {
                resolve(window.speechSynthesis.getVoices());
            };
        }
    });
}

// 预加载语音
if (typeof window !== 'undefined') {
    loadVoices();
}

// 导出模块
if (typeof module !== 'undefined' && module.exports) {
    module.exports = {
        Practice,
        SpellingPractice,
        PronunciationPractice,
        PosPractice,
        POS_OPTIONS,
        speakWord,
        loadVoices
    };
}
