const display = document.getElementById("display");
    const buttons = document.querySelectorAll(".btn");

    let currentInput = "0";
    let shouldResetInput = false;
    let lastResult = null;

    buttons.forEach(button => {
      button.addEventListener("click", () => {
        const action = button.dataset.action;
        const value = button.textContent;
        
       
        button.classList.add("btn-press");
        setTimeout(() => button.classList.remove("btn-press"), 200);

        if (button.classList.contains("number") && !action) {
          handleNumberInput(value);
        } else if (action) {
          handleAction(action, value);
        }
      });
    });

    function handleNumberInput(value) {
      if (currentInput === "0" || shouldResetInput) {
        currentInput = value;
        shouldResetInput = false;
      } else {

        if (currentInput.replace(/[^0-9]/g, '').length < 12) {
          currentInput += value;
        }
      }
      updateDisplay(currentInput);
    }

    function handleAction(action, value) {
      switch (action) {
        case "clear":
          currentInput = "0";
          lastResult = null;
          break;
        case "delete":
          if (currentInput.length > 1) {
            currentInput = currentInput.slice(0, -1);
          } else {
            currentInput = "0";
          }
          break;
        case "percent":
          try {
            currentInput = (parseFloat(currentInput) / 100).toString();
          } catch {
            currentInput = "Error";
          }
          break;
        case "add":
        case "subtract":
        case "multiply":
        case "divide":
          handleOperator(action);
          break;
        case "equals":
          calculateResult();
          break;
        case "decimal":
          if (!currentInput.includes(".")) {
            currentInput += ".";
          }
          break;
        case "parenthesis":
          handleParenthesis(value);
          break;
        case "sqrt":
          try {
            const num = parseFloat(currentInput);
            if (num >= 0) {
              currentInput = Math.sqrt(num).toString();
            } else {
              currentInput = "Error";
            }
          } catch {
            currentInput = "Error";
          }
          break;
        case "cube":
          try {
            const num = parseFloat(currentInput);
            currentInput = Math.pow(num, 3).toString();
          } catch {
            currentInput = "Error";
          }
          break;
        case "power":
          currentInput += "^";
          break;
        case "log":
          try {
            const num = parseFloat(currentInput);
            if (num > 0) {
              currentInput = Math.log10(num).toString();
            } else {
              currentInput = "Error";
            }
          } catch {
            currentInput = "Error";
          }
          break;
      }
      updateDisplay(currentInput);
    }

    function handleOperator(action) {
      const operators = {
        "add": "+",
        "subtract": "-",
        "multiply": "*",
        "divide": "/"
      };
      
      if (shouldResetInput) {
        shouldResetInput = false;
      }
      
  
      if (["+", "-", "*", "/"].includes(currentInput.slice(-1))) {
        currentInput = currentInput.slice(0, -1) + operators[action];
      } else {
        currentInput += operators[action];
      }
      
      updateDisplay(currentInput);
    }

    function handleParenthesis(value) {
      const openParenCount = (currentInput.match(/\(/g) || []).length;
      const closeParenCount = (currentInput.match(/\)/g) || []).length;
      
      if (value === "(") {
        if (currentInput === "0") {
          currentInput = "(";
        } else {
          currentInput += "(";
        }
      } else if (value === ")") {
        if (openParenCount > closeParenCount) {
          currentInput += ")";
        }
      }
    }

    function calculateResult() {
      try {
        let expression = currentInput
          .replace(/×/g, "*")
          .replace(/÷/g, "/")
          .replace(/\^/g, "**");
        
  
        const openParenCount = (expression.match(/\(/g) || []).length;
        const closeParenCount = (expression.match(/\)/g) || []).length;
        
        for (let i = 0; i < openParenCount - closeParenCount; i++) {
          expression += ")";
        }
        
        const result = eval(expression);
        
        if (isFinite(result)) {
          currentInput = parseFloat(result.toPrecision(12)).toString();
          lastResult = result;
          shouldResetInput = true;
        } else {
          currentInput = "Error";
        }
      } catch (error) {
        currentInput = "Error";
      }
    }

    function updateDisplay(value) {
      let displayValue = value;
      
      displayValue = displayValue
        .replace(/\*/g, "×")
        .replace(/\//g, "÷")
        .replace(/\*\*/g, "^");
      
      if (displayValue.length > 12) {
        display.style.fontSize = "28px";
      } else {
        display.style.fontSize = "36px";
      }
      
      display.textContent = displayValue;
    }

    document.addEventListener("keydown", function(event) {
      const key = event.key;
      
      if (/[0-9]/.test(key)) {
        handleNumberInput(key);
      } else if (key === ".") {
        handleAction("decimal");
      } else if (key === "+") {
        handleAction("add");
      } else if (key === "-") {
        handleAction("subtract");
      } else if (key === "*") {
        handleAction("multiply");
      } else if (key === "/") {
        event.preventDefault();
        handleAction("divide");
      } else if (key === "Enter" || key === "=") {
        handleAction("equals");
      } else if (key === "Backspace") {
        handleAction("delete");
      } else if (key === "Escape") {
        handleAction("clear");
      } else if (key === "(" || key === ")") {
        handleAction("parenthesis", key);
      } else if (key === "%") {
        handleAction("percent");
      }
    });