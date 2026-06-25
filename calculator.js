const displayElement = document.getElementById('display');
const previewElement = document.getElementById('preview');

let currentInput = '0';
let shouldResetDisplay = false;

// Append numbers to the display
function appendNumber(number) {
    if (currentInput === '0' || shouldResetDisplay) {
        currentInput = number;
        shouldResetDisplay = false;
    } else {
        // Prevent double decimals
        if (number === '.' && currentInput.includes('.')) {
            // Check if there's an operator after the decimal before blocking
            const lastPart = currentInput.split(/[\+\-\*\/]/).pop();
            if (lastPart.includes('.')) return;
        }
        currentInput += number;
    }
    updateDisplay();
    updatePreview();
}

// Append operators smoothly
function appendOperator(operator) {
    shouldResetDisplay = false;
    const lastChar = currentInput.slice(-1);

    // If last character is an operator, replace it instead of stacking
    if (['+', '-', '*', '/'].includes(lastChar)) {
        currentInput = currentInput.slice(0, -1) + operator;
    } else {
        currentInput += operator;
    }
    updateDisplay();
}

// Clear the entire screen
function clearScreen() {
    currentInput = '0';
    previewElement.innerText = '';
    updateDisplay();
}

// Backspace function
function deleteLast() {
    if (currentInput.length > 1) {
        currentInput = currentInput.slice(0, -1);
    } else {
        currentInput = '0';
    }
    updateDisplay();
    updatePreview();
}

// Calculate the final math equation safely
function calculate() {
    try {
        // Sanitize trailing operator before calculation
        let expression = currentInput;
        if (['+', '-', '*', '/'].includes(expression.slice(-1))) {
            expression = expression.slice(0, -1);
        }

        // Using Function construction instead of eval for better hygiene
        const result = new Function(`return ${expression}`)();
        
        if (result === Infinity || isNaN(result)) {
            displayElement.innerText = "Error";
            currentInput = '0';
        } else {
            // Limit floating point issues (e.g., 0.1 + 0.2)
            currentInput = Math.round(result * 10000000) / 10000000;
            displayElement.innerText = currentInput;
            previewElement.innerText = '';
            shouldResetDisplay = true;
        }
    } catch (error) {
        displayElement.innerText = "Error";
        currentInput = '0';
    }
}

// Real-time evaluation display helper
function updatePreview() {
    const lastChar = currentInput.slice(-1);
    // Don't evaluate if it ends in an operator or is just default zero
    if (['+', '-', '*', '/'].includes(lastChar) || currentInput === '0') {
        return;
    }
    try {
        const previewResult = new Function(`return ${currentInput}`)();
        previewElement.innerText = previewResult;
    } catch (e) {
        previewElement.innerText = '';
    }
}

// Standard View Controller
function updateDisplay() {
    // Format display for visual comfort
    let formatted = currentInput.replace(/\*/g, '×').replace(/\//g, '÷');
    displayElement.innerText = formatted;
}

// BONUS: Full Keyboard Event Listeners
document.addEventListener('keydown', (event) => {
    const key = event.key;

    if (key >= '0' && key <= '9' || key === '.') {
        appendNumber(key);
    } else if (key === '+' || key === '-' || key === '*' || key === '/') {
        appendOperator(key);
    } else if (key === 'Enter' || key === '=') {
        event.preventDefault(); // Stop default browser scrolling
        calculate();
    } else if (key === 'Backspace') {
        deleteLast();
    } else if (key === 'Escape' || key.toLowerCase() === 'c') {
        clearScreen();
    }
});