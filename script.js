
// Get HTML Elements
const form = document.getElementById("transactionForm");
const descriptionInput = document.getElementById("description");
const amountInput = document.getElementById("amount");
const typeInput = document.getElementById("type");
const categoryInput = document.getElementById("category");
const dateInput = document.getElementById("date");

const transactionList = document.getElementById("transactionList");
const totalIncomeElement = document.getElementById("totalIncome");
const totalExpenseElement = document.getElementById("totalExpense");
const balanceElement = document.getElementById("balance");
const errorMessage = document.getElementById("errorMessage");
const filterType = document.getElementById("filterType");

// Load saved transactions
let transactions = JSON.parse(
    localStorage.getItem("transactions")
) || [];

// Set today's date
dateInput.value = new Date().toLocaleDateString("en-CA");

// Format currency
const formatCurrency = (amount) => {
    return new Intl.NumberFormat("en-IN", {
        style: "currency",
        currency: "INR"
    }).format(amount);
};

// Save transactions
const saveTransactions = () => {
    localStorage.setItem(
        "transactions",
        JSON.stringify(transactions)
    );
};

// Add transaction
form.addEventListener("submit", (event) => {
    event.preventDefault();

    const description = descriptionInput.value.trim();
    const amount = Number(amountInput.value);
    const type = typeInput.value;
    const category = categoryInput.value;
    const date = dateInput.value;

    // Form validation
    if (!description || !amountInput.value ||
        !type || !category || !date) {
        errorMessage.textContent = "Please fill all fields.";
        return;
    }

    if (!Number.isFinite(amount) || amount <= 0) {
        errorMessage.textContent =
            "Amount must be a positive number.";
        return;
    }

    if (new Date(date + "T00:00:00") > new Date()) {
        errorMessage.textContent =
            "Future dates are not allowed.";
        return;
    }

    errorMessage.textContent = "";

    // Create transaction object
    const transaction = {
        id: Date.now() + Math.random(),
        description,
        amount,
        type,
        category,
        date
    };

    transactions.push(transaction);

    saveTransactions();
    updateDashboard();

    form.reset();
    dateInput.value = new Date().toLocaleDateString("en-CA");
});

// Update Dashboard
const updateDashboard = () => {

    const income = transactions
        .filter(item => item.type === "income")
        .reduce((total, item) => total + item.amount, 0);

    const expenses = transactions
        .filter(item => item.type === "expense")
        .reduce((total, item) => total + item.amount, 0);

    const balance = income - expenses;

    totalIncomeElement.textContent = formatCurrency(income);
    totalExpenseElement.textContent = formatCurrency(expenses);
    balanceElement.textContent = formatCurrency(balance);

    displayTransactions();
};

// Display Transactions
const displayTransactions = () => {

    transactionList.innerHTML = "";

    const selectedType = filterType.value;

    const filteredTransactions = transactions
        .filter(item =>
            selectedType === "all" ||
            item.type === selectedType
        )
        .sort((a, b) =>
            b.date.localeCompare(a.date) || b.id - a.id
        );

    if (filteredTransactions.length === 0) {
        transactionList.innerHTML = `
            <div class="empty-state">
                <h3>📭 No transactions found</h3>
                <p>Add your first transaction to get started!</p>
            </div>
        `;
        return;
    }

    filteredTransactions.forEach(item => {

        const transactionElement = document.createElement("div");
        transactionElement.className = "transaction";

        const info = document.createElement("div");
        info.className = "transaction-info";

        const title = document.createElement("h3");
        title.textContent = item.description;

        const details = document.createElement("p");
        details.textContent =
            `${item.category} • ${item.date}`;

        info.append(title, details);

        const right = document.createElement("div");
        right.className = "transaction-right";

        const amount = document.createElement("span");

        amount.className = item.type === "income"
            ? "transaction-amount income-text"
            : "transaction-amount expense-text";

        const sign = item.type === "income" ? "+" : "-";

        amount.textContent =
            sign + formatCurrency(item.amount);

        // Delete button
        const deleteButton = document.createElement("button");
        deleteButton.className = "delete-btn";
        deleteButton.textContent = "🗑";
        deleteButton.setAttribute(
            "aria-label",
            `Delete ${item.description}`
        );

        deleteButton.addEventListener("click", () => {
            deleteTransaction(item.id);
        });

        right.append(amount, deleteButton);
        transactionElement.append(info, right);

        transactionList.appendChild(transactionElement);
    });
};

// Delete Transaction
const deleteTransaction = (id) => {

    transactions = transactions.filter(
        item => item.id !== id
    );

    saveTransactions();
    updateDashboard();
};

// Filter Transactions
filterType.addEventListener("change", displayTransactions);

// Dark Mode Toggle
const themeToggle = document.getElementById("themeToggle");

themeToggle.addEventListener("click", () => {

    document.body.classList.toggle("dark");

    const isDark = document.body.classList.contains("dark");

    themeToggle.textContent = isDark ? "☀️" : "🌙";

    localStorage.setItem("darkMode", isDark);
});

// Restore Theme
if (localStorage.getItem("darkMode") === "true") {
    document.body.classList.add("dark");
    themeToggle.textContent = "☀️";
}

// Export CSV
const exportBtn = document.getElementById("exportBtn");

exportBtn.addEventListener("click", () => {

    if (transactions.length === 0) {
        alert("No transactions available to export!");
        return;
    }

    const headers = [
        "Description",
        "Amount",
        "Type",
        "Category",
        "Date"
    ];

    const rows = transactions.map(item => [
        item.description,
        item.amount,
        item.type,
        item.category,
        item.date
    ]);

    const csvContent = [headers, ...rows]
        .map(row =>
            row.map(value =>
                `"${String(value).replace(/"/g, '""')}"`
            ).join(",")
        )
        .join("\n");

    const blob = new Blob(
        ["\uFEFF" + csvContent],
        { type: "text/csv;charset=utf-8;" }
    );

    const url = URL.createObjectURL(blob);

    const link = document.createElement("a");
    link.href = url;
    link.download = "money-transactions.csv";

    link.click();

    URL.revokeObjectURL(url);
});

// Initial Dashboard
updateDashboard();
