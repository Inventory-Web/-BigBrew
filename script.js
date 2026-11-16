/* ============================================================
   BIGBREW INVENTORY SYSTEM
   MAIN JAVASCRIPT
   ------------------------------------------------------------
   This file controls:
   - Inventory data
   - Navigation
   - Dashboard
   - Inventory table
   - Stock in / stock out
   - Unit validation
   - Anomaly detection
   - Alerts
   - Forecast
   - Reports
   - Settings
   - Dark mode
   - Local storage
============================================================ */


/* ============================================================
   1. EASY SETTINGS
   ------------------------------------------------------------
   Change these values if you want to customize the system.
============================================================ */

const APP_NAME = "BigBrew Inventory";

let CURRENCY = "₱";

let DEFAULT_MINIMUM_STOCK = 5;

let ANOMALY_LIMIT = 100;

const FORECAST_DAYS = 7;


/* ============================================================
   2. DEFAULT INVENTORY DATA
   ------------------------------------------------------------
   You can add, remove, or edit ingredients here.

   quantity:
   Current amount of stock.

   unit:
   g, kg, ml, L, or pcs.

   minimumStock:
   When quantity reaches this number, the item becomes LOW STOCK.
============================================================ */

const DEFAULT_INVENTORY = [

    {
        id: 1,
        name: "Fresh Milk",
        category: "Dairy",
        quantity: 12,
        unit: "L",
        minimumStock: 5,
        lastUpdated: "Today"
    },

    {
        id: 2,
        name: "Brown Sugar",
        category: "Powder",
        quantity: 8,
        unit: "kg",
        minimumStock: 3,
        lastUpdated: "Today"
    },

    {
        id: 3,
        name: "Chocolate Syrup",
        category: "Syrup",
        quantity: 4,
        unit: "L",
        minimumStock: 2,
        lastUpdated: "Today"
    },

    {
        id: 4,
        name: "Tapioca Pearls",
        category: "Toppings",
        quantity: 1.5,
        unit: "kg",
        minimumStock: 2,
        lastUpdated: "Yesterday"
    },

    {
        id: 5,
        name: "Coffee Powder",
        category: "Powder",
        quantity: 4,
        unit: "kg",
        minimumStock: 2,
        lastUpdated: "Yesterday"
    },

    {
        id: 6,
        name: "Plastic Cups",
        category: "Packaging",
        quantity: 450,
        unit: "pcs",
        minimumStock: 100,
        lastUpdated: "Today"
    },

    {
        id: 7,
        name: "Cheese Foam",
        category: "Dairy",
        quantity: 1,
        unit: "kg",
        minimumStock: 2,
        lastUpdated: "Today"
    },

    {
        id: 8,
        name: "Strawberry Syrup",
        category: "Syrup",
        quantity: 3,
        unit: "L",
        minimumStock: 2,
        lastUpdated: "Yesterday"
    }

];


/* ============================================================
   3. SAMPLE MOVEMENT DATA
============================================================ */

const DEFAULT_MOVEMENTS = [

    {
        id: 1,
        date: new Date().toLocaleString(),
        ingredientId: 1,
        ingredientName: "Fresh Milk",
        type: "out",
        quantity: 2,
        unit: "L",
        reason: "Usage",
        user: "Admin",
        notes: ""
    },

    {
        id: 2,
        date: new Date().toLocaleString(),
        ingredientId: 6,
        ingredientName: "Plastic Cups",
        type: "out",
        quantity: 50,
        unit: "pcs",
        reason: "Usage",
        user: "Admin",
        notes: ""
    },

    {
        id: 3,
        date: new Date().toLocaleString(),
        ingredientId: 2,
        ingredientName: "Brown Sugar",
        type: "in",
        quantity: 5,
        unit: "kg",
        reason: "Purchase",
        user: "Admin",
        notes: "New delivery"
    }

];


/* ============================================================
   4. APPLICATION STATE
   ------------------------------------------------------------
   These variables hold the current application data.
============================================================ */

let inventory = [];

let movements = [];

let settings = {

    cafeName: "BigBrew Cafe",

    currency: "₱",

    minimumStock: 5,

    anomalyLimit: 100

};


/* ============================================================
   5. DOM ELEMENTS
============================================================ */

const pages = document.querySelectorAll(".page");

const navButtons = document.querySelectorAll(".nav-button");

const pageTitle = document.getElementById("pageTitle");

const pageSubtitle = document.getElementById("pageSubtitle");

const sidebar = document.getElementById("sidebar");

const mobileMenuButton = document.getElementById("mobileMenuButton");

const themeButton = document.getElementById("themeButton");


/* ============================================================
   6. PAGE INFORMATION
============================================================ */

const PAGE_INFORMATION = {

    dashboard: {
        title: "Dashboard",
        subtitle: "Overview of your inventory"
    },

    inventory: {
        title: "Inventory",
        subtitle: "Manage and monitor your ingredients"
    },

    movements: {
        title: "Stock Movements",
        subtitle: "History of stock in and stock out"
    },

    alerts: {
        title: "Alerts",
        subtitle: "Inventory issues that need your attention"
    },

    forecast: {
        title: "AI Forecast",
        subtitle: "Estimated future ingredient usage"
    },

    reports: {
        title: "Reports",
        subtitle: "Inventory performance and summaries"
    },

    settings: {
        title: "Settings",
        subtitle: "Customize the inventory system"
    }

};


/* ============================================================
   7. START APPLICATION
============================================================ */

document.addEventListener("DOMContentLoaded", function () {

    setupAuth();

    loadData();

    setupNavigation();

    setupButtons();

    setupFilters();

    setupModal();

    setupSettings();

    setupTheme();

    updateAllPages();

});


/* PROTOTYPE LOGIN — replace with server-side authentication before public deployment. */
const DEMO_ACCOUNT = { email:"admin@bigbrew.com", password:"BigBrew123", name:"Admin" };
function setupAuth() {
    const loginScreen=document.getElementById("loginScreen");
    const loginForm=document.getElementById("loginForm");
    const loginError=document.getElementById("loginError");
    const logoutButton=document.getElementById("logoutButton");
    const loggedIn=sessionStorage.getItem("bigbrew_logged_in")==="true";
    loginScreen.hidden=loggedIn;
    loginForm.addEventListener("submit",function(event){
        event.preventDefault();
        const email=document.getElementById("loginEmail").value.trim().toLowerCase();
        const password=document.getElementById("loginPassword").value;
        if(email===DEMO_ACCOUNT.email && password===DEMO_ACCOUNT.password){
            sessionStorage.setItem("bigbrew_logged_in","true");
            loginError.textContent="";loginScreen.hidden=true;updateSignedInUser(DEMO_ACCOUNT.name);
        } else { loginError.textContent="Incorrect email or password. Use the demo account shown below."; }
    });
    logoutButton.addEventListener("click",function(){
        sessionStorage.removeItem("bigbrew_logged_in");loginForm.reset();loginScreen.hidden=false;document.getElementById("loginPassword").focus();
    });
    if(loggedIn) updateSignedInUser(DEMO_ACCOUNT.name);
}
function updateSignedInUser(name){
    const nameElement=document.getElementById("currentUserName");
    const avatarElement=document.getElementById("userAvatar");
    if(nameElement) nameElement.textContent=name;
    if(avatarElement) avatarElement.textContent=name.charAt(0).toUpperCase();
}

/* ============================================================
   8. LOAD DATA
   ------------------------------------------------------------
   The system uses localStorage.

   This means your browser remembers the data even after
   refreshing the page.
============================================================ */

function loadData() {

    const savedInventory =
        localStorage.getItem("bigbrew_inventory");

    const savedMovements =
        localStorage.getItem("bigbrew_movements");

    const savedSettings =
        localStorage.getItem("bigbrew_settings");


    if (savedInventory) {

        inventory = JSON.parse(savedInventory);

    } else {

        inventory = [...DEFAULT_INVENTORY];

    }


    if (savedMovements) {

        movements = JSON.parse(savedMovements);

    } else {

        movements = [...DEFAULT_MOVEMENTS];

    }


    if (savedSettings) {

        settings = JSON.parse(savedSettings);

    }


    CURRENCY = settings.currency;

    DEFAULT_MINIMUM_STOCK = settings.minimumStock;

    ANOMALY_LIMIT = settings.anomalyLimit;

}


/* ============================================================
   9. SAVE DATA
============================================================ */

function saveData() {

    localStorage.setItem(
        "bigbrew_inventory",
        JSON.stringify(inventory)
    );


    localStorage.setItem(
        "bigbrew_movements",
        JSON.stringify(movements)
    );


    localStorage.setItem(
        "bigbrew_settings",
        JSON.stringify(settings)
    );

}


/* ============================================================
   10. NAVIGATION
============================================================ */

function setupNavigation() {

    navButtons.forEach(function (button) {

        button.addEventListener("click", function () {

            const pageName =
                button.dataset.page;

            showPage(pageName);

            sidebar.classList.remove("mobile-open");

        });

    });


    document.querySelectorAll("[data-page-link]").forEach(function (button) {

        button.addEventListener("click", function () {

            const pageName =
                button.dataset.pageLink;

            showPage(pageName);

        });

    });

}


/* ============================================================
   11. SHOW PAGE
============================================================ */

function showPage(pageName) {

    pages.forEach(function (page) {

        page.classList.remove("active");

    });


    const selectedPage =
        document.getElementById(
            "page-" + pageName
        );


    if (selectedPage) {

        selectedPage.classList.add("active");

    }


    navButtons.forEach(function (button) {

        button.classList.remove("active");


        if (button.dataset.page === pageName) {

            button.classList.add("active");

        }

    });


    const information =
        PAGE_INFORMATION[pageName];


    if (information) {

        pageTitle.textContent =
            information.title;

        pageSubtitle.textContent =
            information.subtitle;

    }

}


/* ============================================================
   12. BUTTON SETUP
============================================================ */

function setupButtons() {

    document
        .getElementById("dashboardStockButton")
        .addEventListener(
            "click",
            openStockModal
        );


    document
        .getElementById("inventoryAddButton")
        .addEventListener(
            "click",
            openStockModal
        );


    document
        .getElementById("movementAddButton")
        .addEventListener(
            "click",
            openStockModal
        );


    document
        .getElementById("refreshForecastButton")
        .addEventListener(
            "click",
            function () {

                updateForecast();

                showToast(
                    "Forecast updated.",
                    "🤖"
                );

            }
        );


    document
        .getElementById("generateReportButton")
        .addEventListener(
            "click",
            generateReport
        );


    document
        .getElementById("saveSettingsButton")
        .addEventListener(
            "click",
            saveSystemSettings
        );


    document
        .getElementById("saveRulesButton")
        .addEventListener(
            "click",
            saveInventoryRules
        );

}


/* ============================================================
   13. UPDATE ALL PAGES
============================================================ */

function updateAllPages() {

    updateDashboard();

    updateInventoryTable();

    updateMovementsTable();

    updateAlerts();

    updateForecast();

    updateReports();

    updateSettingsInputs();

    updateIngredientSelect();

}


/* ============================================================
   14. GET ITEM STATUS
============================================================ */

function getStockStatus(item) {

    if (item.quantity <= 0) {

        return "out";

    }


    if (item.quantity <= item.minimumStock) {

        return "low";

    }


    return "normal";

}


/* ============================================================
   15. GET STATUS LABEL
============================================================ */

function getStatusLabel(status) {

    if (status === "out") {

        return "Out of Stock";

    }


    if (status === "low") {

        return "Low Stock";

    }


    return "Normal";

}


/* ============================================================
   16. GET STATUS HTML
============================================================ */

function getStatusHTML(status) {

    return `
        <span class="status-badge status-${status}">
            ${getStatusLabel(status)}
        </span>
    `;

}


/* ============================================================
   17. DASHBOARD
============================================================ */

function updateDashboard() {

    const totalItems =
        inventory.length;


    const lowStockItems =
        inventory.filter(function (item) {

            return getStockStatus(item) === "low";

        }).length;


    const outOfStockItems =
        inventory.filter(function (item) {

            return getStockStatus(item) === "out";

        }).length;


    const aiAlerts =
        getAnomalyCount();


    document.getElementById(
        "totalItems"
    ).textContent = totalItems;


    document.getElementById(
        "lowStockItems"
    ).textContent = lowStockItems;


    document.getElementById(
        "outOfStockItems"
    ).textContent = outOfStockItems;


    document.getElementById(
        "aiAlertCount"
    ).textContent = aiAlerts;


    updateDashboardInventory();

    updateRecentActivity();

    updateDashboardAIMessage();

}


/* ============================================================
   18. DASHBOARD INVENTORY
============================================================ */

function updateDashboardInventory() {

    const container =
        document.getElementById(
            "dashboardInventoryList"
        );


    const items =
        [...inventory]
            .sort(function (a, b) {

                return (
                    getStatusPriority(
                        getStockStatus(a)
                    )
                    -
                    getStatusPriority(
                        getStockStatus(b)
                    )
                );

            })
            .slice(0, 6);


    if (items.length === 0) {

        container.innerHTML =
            createEmptyState(
                "📦",
                "No inventory",
                "Add your first ingredient."
            );

        return;

    }


    container.innerHTML =
        items.map(function (item) {

            const status =
                getStockStatus(item);


            return `
                <div class="inventory-summary-item">

                    <div class="ingredient-info">

                        <div class="ingredient-icon">
                            ${getIngredientEmoji(item.category)}
                        </div>

                        <div>
                            <div class="ingredient-name">
                                ${escapeHTML(item.name)}
                            </div>

                            <span class="ingredient-category">
                                ${escapeHTML(item.category)}
                            </span>
                        </div>

                    </div>

                    <div class="quantity-info">

                        <strong>
                            ${formatNumber(item.quantity)}
                            ${escapeHTML(item.unit)}
                        </strong>

                        ${getStatusHTML(status)}

                    </div>

                </div>
            `;

        }).join("");

}


/* ============================================================
   19. STATUS PRIORITY
============================================================ */

function getStatusPriority(status) {

    if (status === "out") {
        return 1;
    }

    if (status === "low") {
        return 2;
    }

    return 3;

}


/* ============================================================
   20. RECENT ACTIVITY
============================================================ */

function updateRecentActivity() {

    const container =
        document.getElementById(
            "recentActivityList"
        );


    const recent =
        [...movements]
            .reverse()
            .slice(0, 5);


    if (recent.length === 0) {

        container.innerHTML =
            createEmptyState(
                "🔄",
                "No movements",
                "Stock activity will appear here."
            );

        return;

    }


    container.innerHTML =
        recent.map(function (movement) {

            const isStockIn =
                movement.type === "in";


            return `
                <div class="activity-item">

                    <div class="activity-icon ${
                        isStockIn
                            ? "stock-in"
                            : "stock-out"
                    }">
                        ${isStockIn ? "↓" : "↑"}
                    </div>

                    <div class="activity-details">

                        <strong>
                            ${isStockIn ? "Stock In" : "Stock Out"}:
                            ${escapeHTML(movement.ingredientName)}
                        </strong>

                        <p>
                            ${isStockIn ? "+" : "-"}
                            ${formatNumber(movement.quantity)}
                            ${escapeHTML(movement.unit)}
                            · ${escapeHTML(movement.reason)}
                        </p>

                    </div>

                    <span class="activity-time">
                        ${formatDate(movement.date)}
                    </span>

                </div>
            `;

        }).join("");

}


/* ============================================================
   21. DASHBOARD AI MESSAGE
============================================================ */

function updateDashboardAIMessage() {

    const lowItems =
        inventory.filter(function (item) {

            return getStockStatus(item) === "low";

        });


    const outItems =
        inventory.filter(function (item) {

            return getStockStatus(item) === "out";

        });


    const anomalies =
        getAnomalyCount();


    let message =
        "Inventory levels are currently stable.";


    if (outItems.length > 0) {

        message =
            `${outItems.length} item(s) are out of stock. ` +
            `Immediate replenishment is recommended.`;

    } else if (lowItems.length > 0) {

        message =
            `${lowItems.length} item(s) have reached their minimum stock level. ` +
            `Consider restocking soon.`;

    } else if (anomalies > 0) {

        message =
            `${anomalies} unusual stock movement(s) were detected. ` +
            `Review the Alerts page for more information.`;

    }


    document.getElementById(
        "dashboardAIMessage"
    ).textContent = message;

}


/* ============================================================
   22. INVENTORY TABLE
============================================================ */

function updateInventoryTable() {

    const tableBody =
        document.getElementById(
            "inventoryTableBody"
        );


    const searchText =
        document.getElementById(
            "inventorySearch"
        ).value.toLowerCase();


    const category =
        document.getElementById(
            "categoryFilter"
        ).value;


    const stockStatus =
        document.getElementById(
            "stockFilter"
        ).value;


    const filteredItems =
        inventory.filter(function (item) {

            const matchesSearch =
                item.name
                    .toLowerCase()
                    .includes(searchText);


            const matchesCategory =
                category === "all"
                ||
                item.category === category;


            const matchesStatus =
                stockStatus === "all"
                ||
                getStockStatus(item) === stockStatus;


            return (
                matchesSearch
                &&
                matchesCategory
                &&
                matchesStatus
            );

        });


    if (filteredItems.length === 0) {

        tableBody.innerHTML = `
            <tr>
                <td colspan="7">
                    ${createEmptyState(
                        "🔍",
                        "No ingredients found",
                        "Try changing your search or filters."
                    )}
                </td>
            </tr>
        `;

        return;

    }


    tableBody.innerHTML =
        filteredItems.map(function (item) {

            const status =
                getStockStatus(item);


            return `
                <tr>

                    <td>
                        <span class="table-item-name">
                            ${escapeHTML(item.name)}
                        </span>

                        <span class="table-subtext">
                            ID: ${item.id}
                        </span>
                    </td>

                    <td>
                        ${escapeHTML(item.category)}
                    </td>

                    <td>
                        <strong>
                            ${formatNumber(item.quantity)}
                            ${escapeHTML(item.unit)}
                        </strong>
                    </td>

                    <td>
                        ${formatNumber(item.minimumStock)}
                        ${escapeHTML(item.unit)}
                    </td>

                    <td>
                        ${getStatusHTML(status)}
                    </td>

                    <td>
                        ${escapeHTML(item.lastUpdated)}
                    </td>

                    <td>

                        <div class="action-buttons">

                            <button
                                class="small-button"
                                onclick="quickStockIn(${item.id})"
                            >
                                + Stock
                            </button>

                            <button
                                class="small-button"
                                onclick="quickStockOut(${item.id})"
                            >
                                − Use
                            </button>

                        </div>

                    </td>

                </tr>
            `;

        }).join("");

}


/* ============================================================
   23. INVENTORY FILTERS
============================================================ */

function setupFilters() {

    document
        .getElementById("inventorySearch")
        .addEventListener(
            "input",
            updateInventoryTable
        );


    document
        .getElementById("categoryFilter")
        .addEventListener(
            "change",
            updateInventoryTable
        );


    document
        .getElementById("stockFilter")
        .addEventListener(
            "change",
            updateInventoryTable
        );

}


/* ============================================================
   24. MOVEMENTS TABLE
============================================================ */

function updateMovementsTable() {

    const tableBody =
        document.getElementById(
            "movementsTableBody"
        );


    const sortedMovements =
        [...movements].reverse();


    if (sortedMovements.length === 0) {

        tableBody.innerHTML = `
            <tr>
                <td colspan="6">
                    ${createEmptyState(
                        "🔄",
                        "No movements",
                        "Stock movement history will appear here."
                    )}
                </td>
            </tr>
        `;

        return;

    }


    tableBody.innerHTML =
        sortedMovements.map(function (movement) {

            const isStockIn =
                movement.type === "in";


            return `
                <tr>

                    <td>
                        ${escapeHTML(movement.date)}
                    </td>

                    <td>
                        <strong>
                            ${escapeHTML(movement.ingredientName)}
                        </strong>
                    </td>

                    <td>
                        <span class="status-badge ${
                            isStockIn
                                ? "status-normal"
                                : "status-low"
                        }">
                            ${
                                isStockIn
                                    ? "Stock In"
                                    : "Stock Out"
                            }
                        </span>
                    </td>

                    <td>
                        ${isStockIn ? "+" : "-"}
                        ${formatNumber(movement.quantity)}
                        ${escapeHTML(movement.unit)}
                    </td>

                    <td>
                        ${escapeHTML(movement.reason)}
                    </td>

                    <td>
                        ${escapeHTML(movement.user)}
                    </td>

                </tr>
            `;

        }).join("");

}


/* ============================================================
   25. STOCK MODAL SETUP
============================================================ */

function setupModal() {

    document
        .getElementById("closeStockModal")
        .addEventListener(
            "click",
            closeStockModal
        );


    document
        .getElementById("cancelStockButton")
        .addEventListener(
            "click",
            closeStockModal
        );


    document
        .getElementById("stockModal")
        .addEventListener(
            "click",
            function (event) {

                if (
                    event.target.id ===
                    "stockModal"
                ) {

                    closeStockModal();

                }

            }
        );


    document
        .getElementById("stockForm")
        .addEventListener(
            "submit",
            handleStockFormSubmit
        );


    document
        .getElementById("ingredientSelect")
        .addEventListener(
            "change",
            validateStockForm
        );


    document
        .getElementById("quantityInput")
        .addEventListener(
            "input",
            validateStockForm
        );


    document
        .getElementById("unitInput")
        .addEventListener(
            "change",
            validateStockForm
        );

}


/* ============================================================
   26. OPEN STOCK MODAL
============================================================ */

function openStockModal() {

    updateIngredientSelect();


    document
        .getElementById("stockForm")
        .reset();


    document
        .getElementById("unitValidationMessage")
        .className =
            "validation-message";


    document
        .getElementById("unitValidationMessage")
        .textContent =
            "Select an ingredient and enter a quantity.";


    document
        .getElementById("stockModal")
        .classList.add("show");

}


/* ============================================================
   27. CLOSE STOCK MODAL
============================================================ */

function closeStockModal() {

    document
        .getElementById("stockModal")
        .classList.remove("show");

}


/* ============================================================
   28. INGREDIENT SELECT
============================================================ */

function updateIngredientSelect() {

    const select =
        document.getElementById(
            "ingredientSelect"
        );


    select.innerHTML =
        inventory.map(function (item) {

            return `
                <option value="${item.id}">
                    ${escapeHTML(item.name)}
                    (${formatNumber(item.quantity)} ${escapeHTML(item.unit)})
                </option>
            `;

        }).join("");

}


/* ============================================================
   29. UNIT VALIDATION
   ------------------------------------------------------------
   The unit entered must match the ingredient's expected unit
   or be convertible to it.

   Examples:
   kg <-> g
   L  <-> ml
   pcs only works with pcs
============================================================ */

function validateStockForm() {

    const ingredientId =
        Number(
            document.getElementById(
                "ingredientSelect"
            ).value
        );


    const quantity =
        Number(
            document.getElementById(
                "quantityInput"
            ).value
        );


    const enteredUnit =
        document.getElementById(
            "unitInput"
        ).value;


    const message =
        document.getElementById(
            "unitValidationMessage"
        );


    const item =
        inventory.find(function (inventoryItem) {

            return inventoryItem.id === ingredientId;

        });


    if (!item || !quantity) {

        message.className =
            "validation-message";

        message.textContent =
            "Select an ingredient and enter a quantity.";

        return false;

    }


    const canConvert =
        canConvertUnit(
            enteredUnit,
            item.unit
        );


    if (!canConvert) {

        message.className =
            "validation-message invalid";

        message.textContent =
            `Invalid unit. ${item.name} uses ${item.unit}.`;

        return false;

    }


    message.className =
        "validation-message valid";


    message.textContent =
        `✓ Valid unit. ${quantity} ${enteredUnit} can be converted to ${item.unit}.`;


    return true;

}


/* ============================================================
   30. UNIT CONVERSION CHECK
============================================================ */

function canConvertUnit(fromUnit, toUnit) {

    if (fromUnit === toUnit) {
        return true;
    }


    const weightUnits =
        ["g", "kg"];


    const volumeUnits =
        ["ml", "L"];


    if (
        weightUnits.includes(fromUnit)
        &&
        weightUnits.includes(toUnit)
    ) {

        return true;

    }


    if (
        volumeUnits.includes(fromUnit)
        &&
        volumeUnits.includes(toUnit)
    ) {

        return true;

    }


    return false;

}


/* ============================================================
   31. CONVERT UNITS
============================================================ */

function convertQuantity(
    quantity,
    fromUnit,
    toUnit
) {

    if (fromUnit === toUnit) {

        return quantity;

    }


    /* g -> kg */
    if (
        fromUnit === "g"
        &&
        toUnit === "kg"
    ) {

        return quantity / 1000;

    }


    /* kg -> g */
    if (
        fromUnit === "kg"
        &&
        toUnit === "g"
    ) {

        return quantity * 1000;

    }


    /* ml -> L */
    if (
        fromUnit === "ml"
        &&
        toUnit === "L"
    ) {

        return quantity / 1000;

    }


    /* L -> ml */
    if (
        fromUnit === "L"
        &&
        toUnit === "ml"
    ) {

        return quantity * 1000;

    }


    return null;

}


/* ============================================================
   32. HANDLE STOCK FORM
============================================================ */

function handleStockFormSubmit(event) {

    event.preventDefault();


    const isValid =
        validateStockForm();


    if (!isValid) {

        showToast(
            "Please correct the unit.",
            "⚠️"
        );

        return;

    }


    const ingredientId =
        Number(
            document.getElementById(
                "ingredientSelect"
            ).value
        );


    const movementType =
        document.getElementById(
            "movementType"
        ).value;


    const quantity =
        Number(
            document.getElementById(
                "quantityInput"
            ).value
        );


    const enteredUnit =
        document.getElementById(
            "unitInput"
        ).value;


    const reason =
        document.getElementById(
            "movementReason"
        ).value;


    const notes =
        document.getElementById(
            "movementNotes"
        ).value.trim();


    const item =
        inventory.find(function (inventoryItem) {

            return inventoryItem.id === ingredientId;

        });


    if (!item) {

        showToast(
            "Ingredient not found.",
            "❌"
        );

        return;

    }


    /* Convert quantity to the ingredient's unit. */

    const convertedQuantity =
        convertQuantity(
            quantity,
            enteredUnit,
            item.unit
        );


    if (convertedQuantity === null) {

        showToast(
            "Invalid unit conversion.",
            "❌"
        );

        return;

    }


    /* Prevent negative inventory. */

    if (
        movementType === "out"
        &&
        convertedQuantity > item.quantity
    ) {

        showToast(
            "Not enough stock available.",
            "⚠️"
        );

        return;

    }


    /* Update quantity. */

    if (movementType === "in") {

        item.quantity +=
            convertedQuantity;

    } else {

        item.quantity -=
            convertedQuantity;

    }


    /* Round quantity to avoid long decimal numbers. */

    item.quantity =
        Number(
            item.quantity.toFixed(3)
        );


    item.lastUpdated =
        "Just now";


    /* Create movement record. */

    const movement = {

        id:
            Date.now(),

        date:
            new Date().toLocaleString(),

        ingredientId:
            item.id,

        ingredientName:
            item.name,

        type:
            movementType,

        quantity:
            convertedQuantity,

        unit:
            item.unit,

        reason:
            reason,

        user:
            "Admin",

        notes:
            notes

    };


    movements.push(movement);


    saveData();

    updateAllPages();

    closeStockModal();


    showToast(
        movementType === "in"
            ? "Stock added successfully."
            : "Stock removed successfully.",
        "✓"
    );

}


/* ============================================================
   33. QUICK STOCK IN
============================================================ */

function quickStockIn(itemId) {

    openStockModal();


    document
        .getElementById("movementType")
        .value = "in";


    document
        .getElementById("ingredientSelect")
        .value = itemId;


    validateStockForm();

}


/* ============================================================
   34. QUICK STOCK OUT
============================================================ */

function quickStockOut(itemId) {

    openStockModal();


    document
        .getElementById("movementType")
        .value = "out";


    document
        .getElementById("ingredientSelect")
        .value = itemId;


    validateStockForm();

}


/* ============================================================
   35. ALERTS
============================================================ */

function updateAlerts() {

    const container =
        document.getElementById(
            "alertsContainer"
        );


    const alerts = [];


    /* Low / out of stock alerts */

    inventory.forEach(function (item) {

        const status =
            getStockStatus(item);


        if (status === "out") {

            alerts.push({

                type: "danger",

                icon: "🚨",

                title:
                    `${item.name} is out of stock`,

                message:
                    `Current stock is 0 ${item.unit}. ` +
                    `Please replenish this ingredient.`

            });

        } else if (status === "low") {

            alerts.push({

                type: "warning",

                icon: "⚠️",

                title:
                    `${item.name} is low on stock`,

                message:
                    `Only ${formatNumber(item.quantity)} ${item.unit} remains. ` +
                    `Minimum stock is ${formatNumber(item.minimumStock)} ${item.unit}.`

            });

        }

    });


    /* Anomaly alerts */

    const anomalyMovements =
        movements.filter(function (movement) {

            return (
                movement.quantity >=
                ANOMALY_LIMIT
            );

        });


    anomalyMovements
        .slice(-5)
        .forEach(function (movement) {

            alerts.push({

                type: "info",

                icon: "🤖",

                title:
                    "Unusual stock movement detected",

                message:
                    `${movement.ingredientName} had a ` +
                    `${movement.quantity} ${movement.unit} ` +
                    `${movement.type === "in" ? "stock-in" : "stock-out"} movement. ` +
                    `The system flagged this for review.`

            });

        });


    if (alerts.length === 0) {

        container.innerHTML =
            createEmptyState(
                "✅",
                "No active alerts",
                "Your inventory currently has no detected issues."
            );

        return;

    }


    container.innerHTML =
        alerts.map(function (alert) {

            return `
                <div class="alert-card ${alert.type}">

                    <div class="alert-icon">
                        ${alert.icon}
                    </div>

                    <div class="alert-content">

                        <h3>
                            ${escapeHTML(alert.title)}
                        </h3>

                        <p>
                            ${escapeHTML(alert.message)}
                        </p>

                    </div>

                </div>
            `;

        }).join("");

}


/* ============================================================
   36. ANOMALY COUNT
============================================================ */

function getAnomalyCount() {

    return movements.filter(function (movement) {

        return (
            movement.quantity >=
            ANOMALY_LIMIT
        );

    }).length;

}


/* ============================================================
   37. FORECAST
   ------------------------------------------------------------
   This is a simple prototype forecast.

   It calculates average daily stock-out usage from the
   recorded "Stock Out" movements.

   It is NOT a real machine-learning model yet.
   You can later connect a Python/AI backend here.
============================================================ */

function updateForecast() {

    const tableBody =
        document.getElementById(
            "forecastTableBody"
        );


    if (inventory.length === 0) {

        tableBody.innerHTML = `
            <tr>
                <td colspan="6">
                    ${createEmptyState(
                        "🤖",
                        "No data",
                        "Add inventory first."
                    )}
                </td>
            </tr>
        `;

        return;

    }


    tableBody.innerHTML =
        inventory.map(function (item) {

            const dailyUsage =
                calculateDailyUsage(item.id);


            let daysLeft = Infinity;


            if (dailyUsage > 0) {

                daysLeft =
                    item.quantity /
                    dailyUsage;

            }


            const risk =
                getForecastRisk(
                    item,
                    daysLeft
                );


            const recommendation =
                getForecastRecommendation(
                    item,
                    daysLeft
                );


            return `
                <tr>

                    <td>
                        <strong>
                            ${escapeHTML(item.name)}
                        </strong>

                        <span class="table-subtext">
                            ${escapeHTML(item.category)}
                        </span>
                    </td>

                    <td>
                        ${formatNumber(item.quantity)}
                        ${escapeHTML(item.unit)}
                    </td>

                    <td>
                        ${formatNumber(dailyUsage)}
                        ${escapeHTML(item.unit)}/day
                    </td>

                    <td>
                        ${
                            daysLeft === Infinity
                                ? "No data"
                                : `${daysLeft.toFixed(1)} days`
                        }
                    </td>

                    <td>
                        ${getForecastRiskHTML(risk)}
                    </td>

                    <td>
                        ${escapeHTML(recommendation)}
                    </td>

                </tr>
            `;

        }).join("");

}


/* ============================================================
   38. CALCULATE DAILY USAGE
============================================================ */

function calculateDailyUsage(itemId) {

    const itemMovements =
        movements.filter(function (movement) {

            return (
                movement.ingredientId === itemId
                &&
                movement.type === "out"
                &&
                movement.reason === "Usage"
            );

        });


    if (itemMovements.length === 0) {

        return 0;

    }


    let totalUsage = 0;


    itemMovements.forEach(function (movement) {

        totalUsage +=
            movement.quantity;

    });


    /*
       Prototype assumption:
       We use the number of recorded usage events
       as a simple sample period.

       Later you can replace this with a proper
       date-based time-series calculation.
    */

    const sampleDays =
        Math.max(
            itemMovements.length,
            1
        );


    return totalUsage / sampleDays;

}


/* ============================================================
   39. FORECAST RISK
============================================================ */

function getForecastRisk(
    item,
    daysLeft
) {

    if (
        getStockStatus(item) === "out"
        ||
        daysLeft <= 1
    ) {

        return "high";

    }


    if (
        getStockStatus(item) === "low"
        ||
        daysLeft <= 3
    ) {

        return "medium";

    }


    return "low";

}


/* ============================================================
   40. FORECAST RISK HTML
============================================================ */

function getForecastRiskHTML(risk) {

    if (risk === "high") {

        return `
            <span class="status-badge status-out">
                High Risk
            </span>
        `;

    }


    if (risk === "medium") {

        return `
            <span class="status-badge status-low">
                Medium Risk
            </span>
        `;

    }


    return `
        <span class="status-badge status-normal">
            Low Risk
        </span>
    `;

}


/* ============================================================
   41. FORECAST RECOMMENDATION
============================================================ */

function getForecastRecommendation(
    item,
    daysLeft
) {

    if (getStockStatus(item) === "out") {

        return "Restock immediately.";

    }


    if (daysLeft <= 1) {

        return "Restock today.";

    }


    if (daysLeft <= 3) {

        return "Prepare a reorder.";

    }


    if (getStockStatus(item) === "low") {

        return "Monitor and restock soon.";

    }


    return "Stock level looks stable.";

}


/* ============================================================
   42. REPORTS
============================================================ */

function updateReports() {

    const lowStock =
        inventory.filter(function (item) {

            return getStockStatus(item) === "low";

        }).length;


    document.getElementById(
        "reportTotalItems"
    ).textContent =
        inventory.length;


    document.getElementById(
        "reportTotalMovements"
    ).textContent =
        movements.length;


    document.getElementById(
        "reportLowStock"
    ).textContent =
        lowStock;


    document.getElementById(
        "reportAIAlerts"
    ).textContent =
        getAnomalyCount();

}


/* ============================================================
   43. GENERATE REPORT
============================================================ */

function generateReport() {

    const totalItems =
        inventory.length;


    const lowStock =
        inventory.filter(function (item) {

            return getStockStatus(item) === "low";

        }).length;


    const outOfStock =
        inventory.filter(function (item) {

            return getStockStatus(item) === "out";

        }).length;


    const totalStockIn =
        movements
            .filter(function (movement) {

                return movement.type === "in";

            })
            .reduce(function (total, movement) {

                return total + movement.quantity;

            }, 0);


    const totalStockOut =
        movements
            .filter(function (movement) {

                return movement.type === "out";

            })
            .reduce(function (total, movement) {

                return total + movement.quantity;

            }, 0);


    document.getElementById(
        "reportGeneratedDate"
    ).textContent =
        `Generated: ${new Date().toLocaleString()}`;


    document.getElementById(
        "reportContent"
    ).innerHTML = `

        <div class="report-content-list">

            <div class="report-row">
                <span>Total Ingredients</span>
                <strong>${totalItems}</strong>
            </div>

            <div class="report-row">
                <span>Low Stock Items</span>
                <strong>${lowStock}</strong>
            </div>

            <div class="report-row">
                <span>Out of Stock Items</span>
                <strong>${outOfStock}</strong>
            </div>

            <div class="report-row">
                <span>Total Stock-In Quantity</span>
                <strong>${formatNumber(totalStockIn)}</strong>
            </div>

            <div class="report-row">
                <span>Total Stock-Out Quantity</span>
                <strong>${formatNumber(totalStockOut)}</strong>
            </div>

            <div class="report-row">
                <span>Detected AI Anomalies</span>
                <strong>${getAnomalyCount()}</strong>
            </div>

        </div>
    `;


    showToast(
        "Report generated.",
        "📊"
    );

}


/* ============================================================
   44. SETTINGS INPUTS
============================================================ */

function updateSettingsInputs() {

    document.getElementById(
        "cafeNameInput"
    ).value =
        settings.cafeName;


    document.getElementById(
        "currencyInput"
    ).value =
        settings.currency;


    document.getElementById(
        "minimumStockInput"
    ).value =
        settings.minimumStock;


    document.getElementById(
        "anomalyLimitInput"
    ).value =
        settings.anomalyLimit;

}


/* ============================================================
   45. SAVE SYSTEM SETTINGS
============================================================ */

function saveSystemSettings() {

    const cafeName =
        document.getElementById(
            "cafeNameInput"
        ).value.trim();


    const currency =
        document.getElementById(
            "currencyInput"
        ).value.trim();


    if (!cafeName) {

        showToast(
            "Cafe name cannot be empty.",
            "⚠️"
        );

        return;

    }


    settings.cafeName =
        cafeName;


    settings.currency =
        currency || "₱";


    CURRENCY =
        settings.currency;


    saveData();


    showToast(
        "System settings saved.",
        "✓"
    );

}


/* ============================================================
   46. SAVE INVENTORY RULES
============================================================ */

function saveInventoryRules() {

    const minimumStock =
        Number(
            document.getElementById(
                "minimumStockInput"
            ).value
        );


    const anomalyLimit =
        Number(
            document.getElementById(
                "anomalyLimitInput"
            ).value
        );


    if (
        minimumStock < 0
        ||
        anomalyLimit <= 0
    ) {

        showToast(
            "Please enter valid values.",
            "⚠️"
        );

        return;

    }


    settings.minimumStock =
        minimumStock;


    settings.anomalyLimit =
        anomalyLimit;


    DEFAULT_MINIMUM_STOCK =
        minimumStock;


    ANOMALY_LIMIT =
        anomalyLimit;


    saveData();

    updateAllPages();


    showToast(
        "Inventory rules saved.",
        "✓"
    );

}


/* ============================================================
   47. DARK MODE
============================================================ */

function setupTheme() {
    let savedTheme = "light";
    try {
        savedTheme = localStorage.getItem("bigbrew_theme") || "light";
    } catch (error) {
        savedTheme = "light";
    }

    applyTheme(savedTheme === "dark" ? "dark" : "light");
}

function applyTheme(theme) {
    const isDark = theme === "dark";
    document.body.classList.toggle("dark-mode", isDark);
    document.documentElement.setAttribute("data-theme", isDark ? "dark" : "light");

    if (themeButton) {
        const icon = themeButton.querySelector(".theme-toggle-icon");
        const label = themeButton.querySelector(".theme-toggle-label");
        if (icon) icon.textContent = isDark ? "☀" : "☾";
        if (label) label.textContent = isDark ? "Light mode" : "Dark mode";
        themeButton.title = isDark ? "Switch to light mode" : "Switch to dark mode";
        themeButton.setAttribute("aria-label", themeButton.title);
        themeButton.setAttribute("aria-pressed", String(isDark));
    }

    try {
        localStorage.setItem("bigbrew_theme", isDark ? "dark" : "light");
    } catch (error) {
        // The selected theme still applies for the current page.
    }
}

/* ============================================================
   49. MOBILE MENU
============================================================ */

mobileMenuButton.addEventListener(
    "click",
    function () {

        sidebar.classList.toggle(
            "mobile-open"
        );

    }
);


/* ============================================================
   50. TOAST MESSAGE
============================================================ */

let toastTimeout;


function showToast(
    message,
    icon = "✓"
) {

    const toast =
        document.getElementById(
            "toast"
        );


    const toastMessage =
        document.getElementById(
            "toastMessage"
        );


    const toastIcon =
        document.getElementById(
            "toastIcon"
        );


    toastMessage.textContent =
        message;


    toastIcon.textContent =
        icon;


    toast.classList.add(
        "show"
    );


    clearTimeout(toastTimeout);


    toastTimeout =
        setTimeout(function () {

            toast.classList.remove(
                "show"
            );

        }, 2500);

}


/* ============================================================
   51. INGREDIENT EMOJIS
============================================================ */

function getIngredientEmoji(category) {

    const emojis = {

        Dairy: "🥛",

        Syrup: "🍓",

        Powder: "🥄",

        Toppings: "🧋",

        Packaging: "🥤",

        Other: "📦"

    };


    return (
        emojis[category]
        ||
        "📦"
    );

}


/* ============================================================
   52. FORMAT NUMBER
============================================================ */

function formatNumber(number) {

    return Number(number).toLocaleString(
        undefined,
        {
            maximumFractionDigits: 3
        }
    );

}


/* ============================================================
   53. FORMAT DATE
============================================================ */

function formatDate(dateString) {

    const date =
        new Date(dateString);


    if (
        Number.isNaN(
            date.getTime()
        )
    ) {

        return dateString;

    }


    return date.toLocaleDateString();

}


/* ============================================================
   54. EMPTY STATE
============================================================ */

function createEmptyState(
    icon,
    title,
    message
) {

    return `
        <div class="empty-state">

            <span>${icon}</span>

            <h3>
                ${escapeHTML(title)}
            </h3>

            <p>
                ${escapeHTML(message)}
            </p>

        </div>
    `;

}


/* ============================================================
   55. ESCAPE HTML
   ------------------------------------------------------------
   This prevents user-entered text from becoming HTML.
============================================================ */

function escapeHTML(value) {

    return String(value)
        .replaceAll("&", "&amp;")
        .replaceAll("<", "&lt;")
        .replaceAll(">", "&gt;")
        .replaceAll('"', "&quot;")
        .replaceAll("'", "&#039;");

}


/* ============================================================
   56. RESET DEMO DATA
   ------------------------------------------------------------
   This function is useful during development.

   Open the browser console and run:

   resetDemoData()

   It will restore the original sample inventory.
============================================================ */

function resetDemoData() {

    const confirmed =
        confirm(
            "Reset all inventory data to the original demo data?"
        );


    if (!confirmed) {
        return;
    }


    inventory =
        JSON.parse(
            JSON.stringify(
                DEFAULT_INVENTORY
            )
        );


    movements =
        JSON.parse(
            JSON.stringify(
                DEFAULT_MOVEMENTS
            )
        );


    saveData();

    updateAllPages();


    showToast(
        "Demo data has been reset.",
        "🔄"
    );

}


/* ============================================================
   END OF SCRIPT
============================================================ */
