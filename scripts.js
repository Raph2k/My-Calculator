const expressionEl = document.getElementById("expression");
const resultEl = document.getElementById("result");
const themeBtn = document.getElementById("themeBtn");
const themeIcon = document.getElementById("themeIcon");

let expr = "";
let lastResult = "";

/* --- Expression Sanitizer --- */
const sanitizeExpression = (s) => {
  s = s
  .replace(/[x×]/g, "*") //support both "x" and "×"
  .replace(/÷/g, "/");

   // allow only safe characters
   if (!/^[0-9+\-*/().%\s]*$/.test(s)) throw "invalid characters";

   return s;
};

const safeEval = (s) => {
  // convert % -> /100
  s = s.replace(/(\d+(\.\d+)?)%/g, "($1/100)");
  s = sanitizeExpression(s);

  // Safe Evaluation
  return Function('"use strict";return(' + s + ")")();
};

/* --- UI Update --- */
function updateDisplay() {
  expressionEl.textContent = expr || "0";
  resultEl.textContent = lastResult || "0";
}

// Key Handlers
document.querySelectorAll(".key").forEach((btn) => {
  btn.onclick = () => {
    const val = btn.dataset.value;
    const act = btn.dataset.action;

    if (act === "clear") {
      expr = "";
      lastResult = "";
      return updateDisplay();
    }
    if (act === "equals") {
      return doEquals();
    }
    if (act === "percent") {
      expr += "%";
      return updateDisplay();
    }
    if (act === "plusminus") {
      expr = toggleSign(expr);
      return updateDisplay();
    }
    if (val) {
      expr += val;
      return updateDisplay();
    }
  };
});

/* --- Toggle Sign Helper --- */
function toggleSign(s) {
    const m = s.match(/(.*?)([-]?\d+(\.\d+)?)$/);
    if(!m) return s;
    const before=m[1], 
      num = m[2];
    return before + (num.startsWith("-") ? num.slice(1) : "-" + num);
}


/* --- Calculate --- */
function doEquals(){
    try{
        let r=safeEval(expr || "0")
        lastResult=r.toString();
        updateDisplay();
        expr=lastResult;
    } catch {
        resultEl.textContent = "Error";
    }
}

/* =========================
   THEME LOGIC
========================= */
function renderIcon(theme) {
  themeIcon.innerHTML =
    theme === "dark"
      ? `<path d="M21.64 13a1 1 0 0 0-1.05-.14 8 8 0 1 1-9.45-9.45 1 1 0 0 0-.14-1.05A1 1 0 0 0 9 2a10 10 0 1 0 13 13 1 1 0 0 0-.36-2Z"/>`
      : `<path d="M12 18a6 6 0 1 0 0-12 6 6 0 0 0 0 12Zm0-16v2m0 12v2m8-8h-2M6 12H4m11.66-5.66L16.95 7.34m-9.9 9.9 1.29-1.29m9.9 0-1.29-1.29M7.34 7.34 6.05 6.05"/>`;
}

function loadTheme(){
    let t = localStorage.getItem("theme") || "light";
    document.documentElement.setAttribute("data-theme", t);
    renderIcon(t);
}
loadTheme();

themeBtn.onclick = () =>{
    let current = document.documentElement.getAttribute("data-theme");
    let next = current === "light" ? "dark" : "light";
    document.documentElement.setAttribute("data-theme", next);
    localStorage.setItem("theme", next);
    renderIcon(next);
};
