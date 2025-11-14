class AnimatedBackground {
    constructor(container) {
        this.container = container;
        this.gridLines = 8;
        this.floatingChars = '01>█▓▒░';
        this.charCount = 20;
        this.init();
    }

    init() {
        this.createGrid();
        this.createFloatingChars();
    }

    createGrid() {
        for (let i = 0; i < this.gridLines; i++) {
            this.createLine('horizontal', i);
            this.createLine('vertical', i);
        }
    }

    createLine(orientation, index) {
        const line = document.createElement('div');
        line.className = `grid-line ${orientation}`;
        const position = (index / this.gridLines) * 100;
        line.style[orientation === 'horizontal' ? 'top' : 'left'] = `${position}%`;
        line.style.animationDelay = `${index * 0.3}s`;
        this.container.appendChild(line);
    }

    createFloatingChars() {
        for (let i = 0; i < this.charCount; i++) {
            const char = this.createChar();
            this.container.appendChild(char);
        }
    }

    createChar() {
        const char = document.createElement('div');
        char.className = 'floating-char';
        char.textContent = this.floatingChars[Math.floor(Math.random() * this.floatingChars.length)];
        char.style.left = `${Math.random() * 100}%`;
        char.style.fontSize = `${Math.random() * 20 + 10}px`;
        char.style.animationDelay = `${Math.random() * 5}s`;
        char.style.animationDuration = `${Math.random() * 5 + 8}s`;
        return char;
    }
}

class Calculator {
    constructor() {
        this.display = document.getElementById('display');
        this.operationDisplay = document.getElementById('operation-display');
        this.currentValue = '0';
        this.previousValue = null;
        this.operation = null;
        this.waitingForOperand = false;
        this.keyMap = this.createKeyMap();
        this.init();
    }

    init() {
        this.initEventListeners();
        this.initKeyboard();
    }

    createKeyMap() {
        return {
            '0': '[data-number="0"]', '1': '[data-number="1"]', '2': '[data-number="2"]',
            '3': '[data-number="3"]', '4': '[data-number="4"]', '5': '[data-number="5"]',
            '6': '[data-number="6"]', '7': '[data-number="7"]', '8': '[data-number="8"]',
            '9': '[data-number="9"]', '+': '[data-operation="+"]', '-': '[data-operation="-"]',
            '*': '[data-operation="*"]', '/': '[data-operation="/"]',
            'Enter': '[data-action="equals"]', '=': '[data-action="equals"]',
            '.': '[data-action="decimal"]', 'Escape': '[data-action="clear"]'
        };
    }

    initEventListeners() {
        document.querySelectorAll('[data-number]').forEach(btn => {
            btn.addEventListener('click', () => this.handleNumber(btn.dataset.number));
        });

        document.querySelectorAll('[data-operation]').forEach(btn => {
            btn.addEventListener('click', () => this.handleOperation(btn.dataset.operation));
        });

        document.querySelectorAll('[data-action]').forEach(btn => {
            btn.addEventListener('click', () => this.handleAction(btn.dataset.action));
        });
    }

    initKeyboard() {
        document.addEventListener('keydown', (e) => {
            if (e.key === 'Backspace') {
                e.preventDefault();
                this.backspace();
                return;
            }

            const selector = this.keyMap[e.key];
            if (selector) {
                e.preventDefault();
                const button = document.querySelector(selector);
                if (button) {
                    this.animateButton(button);
                    button.click();
                }
            }
        });
    }

    animateButton(button) {
        button.classList.add('active');
        setTimeout(() => button.classList.remove('active'), 150);
    }

    handleNumber(num) {
        if (this.waitingForOperand) {
            this.currentValue = num;
            this.waitingForOperand = false;
        } else {
            this.currentValue = this.currentValue === '0' ? num : this.currentValue + num;
        }
        this.updateDisplay();
    }

    handleOperation(op) {
        const inputValue = parseFloat(this.currentValue);

        if (this.previousValue === null) {
            this.previousValue = inputValue;
        } else if (this.operation) {
            const result = this.calculate(this.previousValue, inputValue, this.operation);
            this.currentValue = String(result);
            this.previousValue = result;
        }

        this.waitingForOperand = true;
        this.operation = op;
        this.updateOperationDisplay();
        this.updateDisplay();
    }

    handleAction(action) {
        const actions = {
            clear: () => this.clear(),
            sign: () => this.toggleSign(),
            percent: () => this.percent(),
            decimal: () => this.addDecimal(),
            equals: () => this.equals()
        };

        actions[action]?.();
    }

    calculate(a, b, op) {
        const operations = {
            '+': (x, y) => x + y,
            '-': (x, y) => x - y,
            '*': (x, y) => x * y,
            '/': (x, y) => y !== 0 ? x / y : 0
        };

        return operations[op]?.(a, b) ?? b;
    }

    clear() {
        this.currentValue = '0';
        this.previousValue = null;
        this.operation = null;
        this.waitingForOperand = false;
        this.updateOperationDisplay();
        this.updateDisplay();
        this.flashDisplay();
    }

    toggleSign() {
        this.currentValue = String(parseFloat(this.currentValue) * -1);
        this.updateDisplay();
    }

    percent() {
        this.currentValue = String(parseFloat(this.currentValue) / 100);
        this.updateDisplay();
    }

    addDecimal() {
        if (this.waitingForOperand) {
            this.currentValue = '0.';
            this.waitingForOperand = false;
        } else if (!this.currentValue.includes('.')) {
            this.currentValue += '.';
        }
        this.updateDisplay();
    }

    backspace() {
        if (this.currentValue.length > 1) {
            this.currentValue = this.currentValue.slice(0, -1);
        } else {
            this.currentValue = '0';
        }
        this.updateDisplay();
    }

    equals() {
        const inputValue = parseFloat(this.currentValue);

        if (this.previousValue !== null && this.operation) {
            const result = this.calculate(this.previousValue, inputValue, this.operation);
            this.currentValue = String(result);
            this.previousValue = null;
            this.operation = null;
            this.waitingForOperand = true;
            this.updateOperationDisplay();
            this.updateDisplay();
            this.flashDisplay();
        }
    }

    updateDisplay() {
        this.display.textContent = this.formatNumber(this.currentValue);
    }

    updateOperationDisplay() {
        if (this.previousValue !== null && this.operation) {
            const opSymbols = {'+': '+', '-': '−', '*': '×', '/': '÷'};
            this.operationDisplay.textContent = `${this.formatNumber(String(this.previousValue))} ${opSymbols[this.operation]}`;
        } else {
            this.operationDisplay.textContent = '';
        }
    }

    formatNumber(value) {
        const num = parseFloat(value);
        if (isNaN(num)) return value;
        if (Math.abs(num) > 999999999) return num.toExponential(6);
        return value;
    }

    flashDisplay() {
        this.display.classList.add('flash');
        setTimeout(() => this.display.classList.remove('flash'), 300);
    }
}

document.addEventListener('DOMContentLoaded', () => {
    const bgContainer = document.getElementById('animatedBg');
    new AnimatedBackground(bgContainer);
    new Calculator();
});