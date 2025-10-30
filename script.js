const generateBtn = document.getElementById('generate');
const calculateBtn = document.getElementById('calculate');
const matricesSection = document.getElementById('matrices');
const resultSection = document.getElementById('result');
const resultsTable = document.getElementById('resultsTable');

generateBtn.addEventListener('click', generateMatrices);

function generateMatrices() {
    const rows = parseInt(document.getElementById('rows').value);
    const cols = parseInt(document.getElementById('cols').value);
    createMatrix('A', rows, cols);
    createMatrix('B', rows, cols);
    matricesSection.classList.remove('hidden');
    resultSection.classList.add('hidden');
}

function createMatrix(id, rows, cols) {
    const container = document.getElementById('matrix' + id);
    container.innerHTML = '';
    container.style.gridTemplateColumns = `repeat(${cols}, 1fr)`;

    for (let i = 0; i < rows * cols; i++) {
        const input = document.createElement('input');
        input.type = 'number';
        input.value = 0;
        container.appendChild(input);
    }
}

calculateBtn.addEventListener('click', calculateAll);

function getMatrix(id) {
    const inputs = document.querySelectorAll(`#matrix${id} input`);
    const rows = parseInt(document.getElementById('rows').value);
    const cols = parseInt(document.getElementById('cols').value);
    const matrix = [];
    for (let r = 0; r < rows; r++) {
        matrix[r] = [];
        for (let c = 0; c < cols; c++) {
            matrix[r][c] = parseFloat(inputs[r * cols + c].value);
        }
    }
    return matrix;
}

function displayMatrix(matrix) {
    const div = document.createElement('div');
    div.classList.add('result-matrix');
    div.style.gridTemplateColumns = `repeat(${matrix[0].length}, 1fr)`;
    matrix.forEach(row => {
        row.forEach(val => {
            const cell = document.createElement('div');
            cell.textContent = isNaN(val) ? '-' : val.toFixed(2);
            div.appendChild(cell);
        });
    });
    return div;
}

function displayResult(title, content) {
    const section = document.createElement('div');
    section.classList.add('result-section');
    const heading = document.createElement('h3');
    heading.textContent = title;
    section.appendChild(heading);
    section.appendChild(content);
    resultsTable.appendChild(section);
}

// --- Semua Operasi Matriks ---

function calculateAll() {
    resultsTable.innerHTML = '';
    const A = getMatrix('A');
    const B = getMatrix('B');
    resultSection.classList.remove('hidden');

    try {
        displayResult('A + B', displayMatrix(addMatrix(A, B)));
        displayResult('A - B', displayMatrix(subMatrix(A, B)));
        displayResult('A × B', displayMatrix(mulMatrix(A, B)));
    } catch {
        displayResult('A × B', document.createTextNode('Tidak dapat dikalikan (ukuran tidak cocok)'));
    }

    displayResult('Transpose A', displayMatrix(transpose(A)));
    displayResult('Transpose B', displayMatrix(transpose(B)));

    if (A.length === A[0].length) {
        displayResult('Determinan A', document.createTextNode(getDeterminant(A).toFixed(2)));
        displayResult('Invers A', displayMatrix(inverse(A)));
    } else {
        displayResult('Determinan A', document.createTextNode('Tidak persegi'));
        displayResult('Invers A', document.createTextNode('Tidak persegi'));
    }

    if (B.length === B[0].length) {
        displayResult('Determinan B', document.createTextNode(getDeterminant(B).toFixed(2)));
        displayResult('Invers B', displayMatrix(inverse(B)));
    } else {
        displayResult('Determinan B', document.createTextNode('Tidak persegi'));
        displayResult('Invers B', document.createTextNode('Tidak persegi'));
    }
}

// --- Operasi Dasar ---

function addMatrix(A, B) {
    return A.map((r, i) => r.map((v, j) => v + B[i][j]));
}

function subMatrix(A, B) {
    return A.map((r, i) => r.map((v, j) => v - B[i][j]));
}

function mulMatrix(A, B) {
    if (A[0].length !== B.length) throw new Error();
    const res = Array.from({ length: A.length }, () => Array(B[0].length).fill(0));
    for (let i = 0; i < A.length; i++) {
        for (let j = 0; j < B[0].length; j++) {
            for (let k = 0; k < A[0].length; k++) {
                res[i][j] += A[i][k] * B[k][j];
            }
        }
    }
    return res;
}

function transpose(M) {
    return M[0].map((_, i) => M.map(r => r[i]));
}

function getDeterminant(m) {
    if (m.length === 1) return m[0][0];
    if (m.length === 2) return m[0][0]*m[1][1] - m[0][1]*m[1][0];
    let det = 0;
    for (let i = 0; i < m[0].length; i++) {
        const sub = m.slice(1).map(r => r.filter((_, j) => j !== i));
        det += m[0][i] * getDeterminant(sub) * (i % 2 === 0 ? 1 : -1);
    }
    return det;
}

function inverse(M) {
    const det = getDeterminant(M);
    if (det === 0) return [[NaN]];
    const adj = M.map((row, i) =>
        row.map((_, j) => {
            const sub = M.filter((_, r) => r !== i).map(r => r.filter((_, c) => c !== j));
            const minor = getDeterminant(sub);
            return ((i + j) % 2 === 0 ? 1 : -1) * minor;
        })
    );
    const adjT = transpose(adj);
    return adjT.map(row => row.map(v => v / det));
}
