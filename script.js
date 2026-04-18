const ADMIN_CODE = "ADMIN123";


// SIGNUP

const signupForm = document.getElementById("signupForm");
const roleSelect = document.getElementById("role");
const unitField = document.getElementById("unitField");
const adminCodeField = document.getElementById("adminCodeField");

if (roleSelect) {
  roleSelect.addEventListener("change", function () {
    if (this.value === "tenant") {
      unitField.style.display = "block";
      adminCodeField.style.display = "none";
    } else if (this.value === "admin") {
      unitField.style.display = "none";
      adminCodeField.style.display = "block";
    } else {
      unitField.style.display = "none";
      adminCodeField.style.display = "none";
    }
  });
}

if (signupForm) {
  signupForm.addEventListener("submit", function (e) {
    e.preventDefault();

    const name = document.getElementById("name").value.trim();
    const surname = document.getElementById("surname").value.trim();
    const email = document.getElementById("email").value.trim().toLowerCase();
    const role = document.getElementById("role").value;
    const unit = document.getElementById("unit").value;
    const adminCode = document.getElementById("adminCode").value.trim();
    const password = document.getElementById("password").value;
    const confirmPassword = document.getElementById("confirmPassword").value;
    const message = document.getElementById("message");

    let users = JSON.parse(localStorage.getItem("users")) || [];

    if (!name || !surname || !email || !role || !password || !confirmPassword) {
      message.textContent = "Please fill in all required fields.";
      message.style.color = "red";
      return;
    }

    if (password !== confirmPassword) {
      message.textContent = "Passwords do not match.";
      message.style.color = "red";
      return;
    }

    const emailExists = users.some(user => user.email === email);
    if (emailExists) {
      message.textContent = "Email already exists.";
      message.style.color = "red";
      return;
    }

    if (role === "tenant") {
      if (!unit) {
        message.textContent = "Please select a unit.";
        message.style.color = "red";
        return;
      }

      const unitTaken = users.some(
        user => user.role === "tenant" && user.unit === unit
      );

      if (unitTaken) {
        message.textContent = "This unit is already registered.";
        message.style.color = "red";
        return;
      }
    }

    if (role === "admin") {
      if (adminCode !== ADMIN_CODE) {
        message.textContent = "Invalid admin access code.";
        message.style.color = "red";
        return;
      }
    }

    const newUser = {
      name,
      surname,
      email,
      password,
      role,
      unit: role === "tenant" ? unit : null
    };

    users.push(newUser);
    localStorage.setItem("users", JSON.stringify(users));

    message.textContent = "Signup successful. You can now log in.";
    message.style.color = "green";

    signupForm.reset();

    if (unitField) unitField.style.display = "none";
    if (adminCodeField) adminCodeField.style.display = "none";
  });
}


// LOGIN

const loginForm = document.getElementById("loginForm");

if (loginForm) {
  loginForm.addEventListener("submit", function (e) {
    e.preventDefault();

    const email = document.getElementById("loginEmail").value.trim().toLowerCase();
    const password = document.getElementById("loginPassword").value;
    const message = document.getElementById("loginMessage");

    const users = JSON.parse(localStorage.getItem("users")) || [];

    const user = users.find(u => u.email === email && u.password === password);

    if (!user) {
      message.textContent = "Invalid email or password.";
      message.style.color = "red";
      return;
    }

    localStorage.setItem("loggedInUser", JSON.stringify(user));

    message.textContent = "Login successful!";
    message.style.color = "green";

    setTimeout(() => {
      if (user.role === "admin") {
        window.location.href = "admin.html";
      } else {
        window.location.href = "tenantdashboard.html";  //CHANHED ONE
      }
    }, 800);
  });
}


// HELPERS

function getLoggedInUser() {
  return JSON.parse(localStorage.getItem("loggedInUser"));
}

function calculateRiskFromValues(pressure, temperature, gasLevel, leakDetected, valveOpen) {
  let risk = 0;

  if (pressure >= 30 && pressure < 60) {
    risk += 25;
  } else if (pressure >= 60 && pressure < 70) {
    risk += 50;
  } else if (pressure >= 70) {
    risk += 70;
  }

  if (temperature >= 40 && temperature < 55) {
    risk += 15;
  } else if (temperature >= 55) {
    risk += 30;
  }

  if (gasLevel < 30) {
    risk += 10;
  }

  if (leakDetected) {
    risk += 40;
  }

  if (!valveOpen) {
    risk -= 10;
  }

  if (risk < 0) risk = 0;
  if (risk > 100) risk = 100;

  return risk;
}

function getStatusFromValues(pressure, temperature, gasLevel, leakDetected, valveOpen) {
  const risk = calculateRiskFromValues(
    pressure,
    temperature,
    gasLevel,
    leakDetected,
    valveOpen
  );

  if (leakDetected && pressure >= 70) {
    return "Auto Shutdown";
  } else if (risk >= 80) {
    return "Emergency";
  } else if (risk >= 60) {
    return "Critical";
  } else if (risk >= 35) {
    return "Warning";
  } else {
    return "Normal";
  }
}

function getStatusClass(statusText) {
  if (statusText === "Normal") return "normal";
  if (statusText === "Warning") return "warning";
  if (statusText === "Critical") return "critical";
  if (statusText === "Emergency") return "emergency";
  if (statusText === "Auto Shutdown") return "shutdown";
  return "nodata";
}


// ADMIN DASHBOARD
async function loadAdminDashboard() {
  const totalUnitsEl = document.getElementById("totalUnits");
  const normalCountEl = document.getElementById("normalCount");
  const warningCountEl = document.getElementById("warningCount");
  const criticalCountEl = document.getElementById("criticalCount");
  const emergencyCountEl = document.getElementById("emergencyCount");
  const shutdownCountEl = document.getElementById("shutdownCount");

  const unitCardsEl = document.getElementById("unitCards");

  const unitDetailsEl = document.getElementById("unitDetails");
  const detailUnitEl = document.getElementById("detailUnit");
  const detailPressureEl = document.getElementById("detailPressure");
  const detailTemperatureEl = document.getElementById("detailTemperature");
  const detailGasLevelEl = document.getElementById("detailGasLevel");
  const detailValveEl = document.getElementById("detailValve");
  const detailLeakEl = document.getElementById("detailLeak");
  const detailRiskEl = document.getElementById("detailRisk");
  const detailStatusEl = document.getElementById("detailStatus");
  const detailUpdatedEl = document.getElementById("detailUpdated");
  const closeDetailsBtn = document.getElementById("closeDetails");

  const alertsListEl = document.getElementById("alertsList");
  const logsListEl = document.getElementById("logsList");

  if (
    !totalUnitsEl ||
    !normalCountEl ||
    !warningCountEl ||
    !criticalCountEl ||
    !emergencyCountEl ||
    !shutdownCountEl ||
    !unitCardsEl ||
    !unitDetailsEl ||
    !detailUnitEl ||
    !detailPressureEl ||
    !detailTemperatureEl ||
    !detailGasLevelEl ||
    !detailValveEl ||
    !detailLeakEl ||
    !detailRiskEl ||
    !detailStatusEl ||
    !detailUpdatedEl ||
    !closeDetailsBtn ||
    !alertsListEl ||
    !logsListEl
  ) {
    return;
  }

  const channelID = "3324751";
  const apiKey = "KAG5KA4LFC1NXN0R";
  const url = `https://api.thingspeak.com/channels/${channelID}/feeds/last.json?api_key=${apiKey}`;

  try {
    const response = await fetch(url);
    const data = await response.json();

    const units = [
      {
        unit: "Unit 101",
        pressure: Number(data.field1) || 0,
        temperature: 30,
        gasLevel: 70,
        valveOpen: true,
        leakDetected: false
      },
      {
        unit: "Unit 102",
        pressure: Number(data.field2) || 0,
        temperature: 45,
        gasLevel: 55,
        valveOpen: true,
        leakDetected: false
      },
      {
        unit: "Unit 103",
        pressure: Number(data.field3) || 0,
        temperature: 58,
        gasLevel: 40,
        valveOpen: true,
        leakDetected: true
      },
      {
        unit: "Unit 104",
        pressure: Number(data.field4) || 0,
        temperature: 27,
        gasLevel: 80,
        valveOpen: true,
        leakDetected: false
      },
      {
        unit: "Unit 105",
        pressure: Number(data.field5) || 0,
        temperature: 60,
        gasLevel: 25,
        valveOpen: true,
        leakDetected: true
      }
    ];

    let normalCount = 0;
    let warningCount = 0;
    let criticalCount = 0;
    let emergencyCount = 0;
    let shutdownCount = 0;

    unitCardsEl.innerHTML = "";
    alertsListEl.innerHTML = "";
    logsListEl.innerHTML = "";

    units.forEach(unitData => {
      const riskScore = calculateRiskFromValues(
        unitData.pressure,
        unitData.temperature,
        unitData.gasLevel,
        unitData.leakDetected,
        unitData.valveOpen
      );

      let statusText = getStatusFromValues(
        unitData.pressure,
        unitData.temperature,
        unitData.gasLevel,
        unitData.leakDetected,
        unitData.valveOpen
      );

      if (statusText === "Auto Shutdown") {
        unitData.valveOpen = false;
      }

      const statusClass = getStatusClass(statusText);

      if (statusText === "Normal") normalCount++;
      else if (statusText === "Warning") warningCount++;
      else if (statusText === "Critical") criticalCount++;
      else if (statusText === "Emergency") emergencyCount++;
      else if (statusText === "Auto Shutdown") shutdownCount++;

      const card = document.createElement("div");
      card.className = "unit-card";
      card.innerHTML = `
        <h3>${unitData.unit}</h3>
        <p><strong>Gas Pressure:</strong> ${unitData.pressure}</p>
        <p><strong>Temperature:</strong> ${unitData.temperature}°C</p>
        <p><strong>Gas Level:</strong> ${unitData.gasLevel}%</p>
        <p><strong>Valve:</strong> ${unitData.valveOpen ? "Open" : "Closed"}</p>
        <p><strong>Risk Score:</strong> ${riskScore}%</p>
        <p><strong>Status:</strong> <span class="${statusClass}">${statusText}</span></p>
      `;

      card.addEventListener("click", () => {
        detailUnitEl.textContent = unitData.unit;
        detailPressureEl.textContent = unitData.pressure;
        detailTemperatureEl.textContent = unitData.temperature + "°C";
        detailGasLevelEl.textContent = unitData.gasLevel + "%";
        detailValveEl.textContent = unitData.valveOpen ? "Open" : "Closed";
        detailLeakEl.textContent = unitData.leakDetected ? "Yes" : "No";
        detailRiskEl.textContent = riskScore + "%";
        detailStatusEl.textContent = statusText;
        detailStatusEl.className = statusClass;
        detailUpdatedEl.textContent = data.created_at ?? "-";
        unitDetailsEl.style.display = "block";
      });

      unitCardsEl.appendChild(card);

      if (statusText !== "Normal") {
        const alertCard = document.createElement("div");
        alertCard.className = "report-card";
        alertCard.innerHTML = `
          <h3>${unitData.unit}</h3>
          <p><strong>Alert:</strong> ${statusText}</p>
          <p><strong>Risk Score:</strong> ${riskScore}%</p>
          <p><strong>Pressure:</strong> ${unitData.pressure}</p>
        `;
        alertsListEl.appendChild(alertCard);
      }

      const logCard = document.createElement("div");
      logCard.className = "report-card";
      logCard.innerHTML = `
        <p>${unitData.unit} is in <strong>${statusText}</strong> state. Valve is <strong>${unitData.valveOpen ? "Open" : "Closed"}</strong>.</p>
      `;
      logsListEl.appendChild(logCard);
    });

    totalUnitsEl.textContent = units.length;
    normalCountEl.textContent = normalCount;
    warningCountEl.textContent = warningCount;
    criticalCountEl.textContent = criticalCount;
    emergencyCountEl.textContent = emergencyCount;
    shutdownCountEl.textContent = shutdownCount;

    closeDetailsBtn.onclick = function () {
      unitDetailsEl.style.display = "none";
    };
  } catch (error) {
    unitCardsEl.innerHTML = `<p>Failed to load dashboard data.</p>`;
    console.error("Admin dashboard error:", error);
  }
}


// TENANT DASHBOARD

async function loadTenantDashboard() {
  const tenantUnitCard = document.getElementById("tenantUnitCard");
  const tenantSafetyMessage = document.getElementById("tenantSafetyMessage");

  if (!tenantUnitCard || !tenantSafetyMessage) return;

  const loggedInUser = getLoggedInUser();

  if (!loggedInUser || loggedInUser.role !== "tenant") {
    tenantUnitCard.innerHTML = "<p>No tenant is logged in.</p>";
    tenantSafetyMessage.textContent = "Unable to load tenant data.";
    return;
  }

  const unitNumber = loggedInUser.unit;

  const channelID = "3324751";
  const apiKey = "KAG5KA4LFC1NXN0R";
  const url = `https://api.thingspeak.com/channels/${channelID}/feeds/last.json?api_key=${apiKey}`;

  const unitFieldMap = {
    "101": "field1",
    "102": "field2",
    "103": "field3",
    "104": "field4",
    "105": "field5"
  };

  const unitDefaults = {
    "101": { temperature: 30, gasLevel: 70, valveOpen: true, leakDetected: false },
    "102": { temperature: 45, gasLevel: 55, valveOpen: true, leakDetected: false },
    "103": { temperature: 58, gasLevel: 40, valveOpen: true, leakDetected: true },
    "104": { temperature: 27, gasLevel: 80, valveOpen: true, leakDetected: false },
    "105": { temperature: 60, gasLevel: 25, valveOpen: true, leakDetected: true }
  };

  try {
    const response = await fetch(url);
    const data = await response.json();

    const fieldName = unitFieldMap[String(unitNumber)];
    const defaults = unitDefaults[String(unitNumber)];

    if (!fieldName || !defaults) {
      tenantUnitCard.innerHTML = "<p>Unit data not found.</p>";
      tenantSafetyMessage.textContent = "Unit configuration missing.";
      return;
    }

    const pressure = Number(data[fieldName]) || 0;
    let valveOpen = defaults.valveOpen;
    const temperature = defaults.temperature;
    const gasLevel = defaults.gasLevel;
    const leakDetected = defaults.leakDetected;

    const riskScore = calculateRiskFromValues(
      pressure,
      temperature,
      gasLevel,
      leakDetected,
      valveOpen
    );

    let statusText = getStatusFromValues(
      pressure,
      temperature,
      gasLevel,
      leakDetected,
      valveOpen
    );

    if (statusText === "Auto Shutdown") {
      valveOpen = false;
    }

    const statusClass = getStatusClass(statusText);

    tenantUnitCard.innerHTML = `
      <h3>Unit ${unitNumber}</h3>
      <p><strong>Gas Pressure:</strong> ${pressure}</p>
      <p><strong>Temperature:</strong> ${temperature}°C</p>
      <p><strong>Gas Level:</strong> ${gasLevel}%</p>
      <p><strong>Valve:</strong> ${valveOpen ? "Open" : "Closed"}</p>
      <p><strong>Leak Detected:</strong> ${leakDetected ? "Yes" : "No"}</p>
      <p><strong>Risk Score:</strong> ${riskScore}%</p>
      <p><strong>Status:</strong> <span class="${statusClass}">${statusText}</span></p>
    `;

    if (statusText === "Normal") {
      tenantSafetyMessage.textContent = "System safe. No immediate issue detected.";
    } else if (statusText === "Warning") {
      tenantSafetyMessage.textContent = "Warning: Please monitor your gas system closely.";
    } else if (statusText === "Critical") {
      tenantSafetyMessage.textContent = "Critical: Your unit needs urgent attention.";
    } else if (statusText === "Emergency") {
      tenantSafetyMessage.textContent = "Emergency: Dangerous gas condition detected.";
    } else if (statusText === "Auto Shutdown") {
      tenantSafetyMessage.textContent = "Auto Shutdown activated. Gas supply has been closed for safety.";
    } else {
      tenantSafetyMessage.textContent = "Status unavailable.";
    }
  } catch (error) {
    tenantUnitCard.innerHTML = "<p>Failed to load tenant dashboard data.</p>";
    tenantSafetyMessage.textContent = "Could not load safety information.";
    console.error("Tenant dashboard error:", error);
  }
}


// TENANT REPORTS

function loadTenantReports() {
  const tenantReportsList = document.getElementById("tenantReportsList");
  if (!tenantReportsList) return;

  const loggedInUser = getLoggedInUser();
  if (!loggedInUser) {
    tenantReportsList.innerHTML = "<p>No logged in user found.</p>";
    return;
  }

  const reports = JSON.parse(localStorage.getItem("reports")) || [];
  const myReports = reports.filter(report => report.unit === loggedInUser.unit);

  if (myReports.length === 0) {
    tenantReportsList.innerHTML = "<p>No reports submitted yet.</p>";
    return;
  }

  tenantReportsList.innerHTML = "";

  myReports.forEach(report => {
    const card = document.createElement("div");
    card.className = "report-card";
    card.innerHTML = `
      <h3>${report.issueType}</h3>
      <p><strong>Unit:</strong> ${report.unit}</p>
      <p><strong>Description:</strong> ${report.description}</p>
      <p><strong>Date:</strong> ${report.date}</p>
      <p><strong>Status:</strong> ${report.status}</p>
    `;
    tenantReportsList.appendChild(card);
  });
}


// REPORT FORM

function setupReportForm() {
  const reportForm = document.getElementById("reportForm");
  if (!reportForm) return;

  reportForm.addEventListener("submit", function (e) {
    e.preventDefault();

    const issueType = document.getElementById("issueType").value;
    const issueDescription = document.getElementById("issueDescription").value.trim();
    const reportMessage = document.getElementById("reportMessage");
    const loggedInUser = getLoggedInUser();

    if (!loggedInUser) {
      reportMessage.textContent = "No logged in tenant found.";
      reportMessage.style.color = "red";
      return;
    }

    if (!issueType || !issueDescription) {
      reportMessage.textContent = "Please complete all fields.";
      reportMessage.style.color = "red";
      return;
    }

    const reports = JSON.parse(localStorage.getItem("reports")) || [];

    const newReport = {
      id: Date.now(),
      unit: loggedInUser.unit,
      tenantEmail: loggedInUser.email,
      issueType: issueType,
      description: issueDescription,
      date: new Date().toLocaleString(),
      status: "Pending"
    };

    reports.push(newReport);
    localStorage.setItem("reports", JSON.stringify(reports));

    reportMessage.textContent = "Report submitted successfully.";
    reportMessage.style.color = "green";

    reportForm.reset();
    loadTenantReports();
    loadAdminReports();
  });
}


// ADMIN REPORTS

function loadAdminReports() {
  const adminReportsList = document.getElementById("adminReportsList");
  if (!adminReportsList) return;

  const reports = JSON.parse(localStorage.getItem("reports")) || [];

  if (reports.length === 0) {
    adminReportsList.innerHTML = "<p>No reports submitted yet.</p>";
    return;
  }

  adminReportsList.innerHTML = "";

  reports.forEach(report => {
    const card = document.createElement("div");
    card.className = "report-card";
    card.innerHTML = `
      <h3>${report.issueType}</h3>
      <p><strong>Unit:</strong> ${report.unit}</p>
      <p><strong>Tenant Email:</strong> ${report.tenantEmail}</p>
      <p><strong>Description:</strong> ${report.description}</p>
      <p><strong>Date:</strong> ${report.date}</p>
      <p><strong>Status:</strong> ${report.status}</p>
    `;
    adminReportsList.appendChild(card);
  });
}


// PAGE LOADS

setupReportForm();
loadTenantDashboard();
loadTenantReports();
loadAdminReports();
loadAdminDashboard();

setInterval(() => {
  loadTenantDashboard();
  loadAdminDashboard();
}, 5000);