// ============================================
// SECUREOPS AIOPS - COMPLETE AUTOMATED DASHBOARD
// Synthetic telemetry and simulated responses
// ============================================

const $ = (id) => document.getElementById(id);

const THRESHOLDS = {
  cpu: 75,
  memory: 75,
  network: 75
};

let monitoring = false;
let problemMode = false;
let autoRecovery = false;
let timer = null;
let pipelineRunning = false;
let incidentOpen = false;
let currentIncident = null;

let latestMetrics = {
  cpu: 30,
  memory: 40,
  network: 35
};

let logs = [];
let incidents = [];

const MAX_HISTORY = 20;

// ============================================
// CHART
// ============================================

const ctx = $("performanceChart").getContext("2d");

const chart = new Chart(ctx, {
  type: "line",
  data: {
    labels: [],
    datasets: [
      {
        label: "CPU",
        data: [],
        borderColor: "#38bdf8",
        tension: 0.3
      },
      {
        label: "Memory",
        data: [],
        borderColor: "#a78bfa",
        tension: 0.3
      },
      {
        label: "Network",
        data: [],
        borderColor: "#fbbf24",
        tension: 0.3
      }
    ]
  },
  options: {
    responsive: true,
    animation: false,
    scales: {
      y: {
        min: 0,
        max: 100,
        ticks: { color: "#e5e7eb" },
        grid: { color: "#334155" }
      },
      x: {
        ticks: { color: "#e5e7eb" },
        grid: { color: "#334155" }
      }
    },
    plugins: {
      legend: {
        labels: { color: "#e5e7eb" }
      }
    }
  }
});

// ============================================
// EVENT LOGS
// ============================================

function addLog(message) {
  const time = new Date().toLocaleTimeString();

  logs.unshift(`${time} - ${message}`);
  logs = logs.slice(0, 30);

  $("logs").innerHTML = logs
    .map(item => `<li>${item}</li>`)
    .join("");
}

// ============================================
// RANDOM METRICS
// ============================================

function randomValue(min, max) {
  return Math.floor(Math.random() * (max - min + 1)) + min;
}

function updateMetrics() {

  if (problemMode) {

    latestMetrics = {
      cpu: randomValue(90, 98),
      memory: randomValue(82, 95),
      network: randomValue(85, 97)
    };

  } else if (autoRecovery) {

    latestMetrics = {
      cpu: randomValue(25, 40),
      memory: randomValue(30, 45),
      network: randomValue(25, 40)
    };

  } else {

    latestMetrics = {
      cpu: randomValue(25, 55),
      memory: randomValue(30, 60),
      network: randomValue(20, 55)
    };

  }

  $("cpuValue").textContent = latestMetrics.cpu + "%";
  $("memoryValue").textContent = latestMetrics.memory + "%";
  $("networkValue").textContent = latestMetrics.network + "%";

  updateChart();
  updateOverview();
}

// ============================================
// CHART UPDATE
// ============================================

function updateChart() {

  const time = new Date().toLocaleTimeString();

  chart.data.labels.push(time);

  chart.data.datasets[0].data.push(latestMetrics.cpu);
  chart.data.datasets[1].data.push(latestMetrics.memory);
  chart.data.datasets[2].data.push(latestMetrics.network);

  if (chart.data.labels.length > MAX_HISTORY) {

    chart.data.labels.shift();

    chart.data.datasets.forEach(dataset => {
      dataset.data.shift();
    });

  }

  chart.update();
}

// ============================================
// AUTOMATIC THRESHOLD DETECTION
// ============================================

function checkThresholds() {

  const alerts = [];

  if (latestMetrics.cpu >= THRESHOLDS.cpu) {
    alerts.push("CPU usage is high");
  }

  if (latestMetrics.memory >= THRESHOLDS.memory) {
    alerts.push("Memory usage is high");
  }

  if (latestMetrics.network >= THRESHOLDS.network) {
    alerts.push("Network load is high");
  }

  return alerts;
}

// ============================================
// SEVERITY
// ============================================

function calculateSeverity(metrics) {

  const values = [
    metrics.cpu,
    metrics.memory,
    metrics.network
  ];

  const extremeCount = values.filter(
    value => value >= 90
  ).length;

  if (extremeCount >= 2) return "High";

  if (extremeCount === 1) return "Medium";

  return "Low";
}

// ============================================
// PROBABLE CAUSE ANALYSIS
// ============================================

function determineCause(alerts) {

  if (alerts.length === 3) {

    return "Multiple resource utilization spikes detected. " +
      "The simulated workload may be placing excessive demand " +
      "on the infrastructure.";

  }

  if (alerts.includes("CPU usage is high")) {

    return "Possible excessive processing workload or " +
      "resource-intensive tasks.";

  }

  if (alerts.includes("Memory usage is high")) {

    return "Possible memory-intensive workload or " +
      "increased memory consumption.";

  }

  if (alerts.includes("Network load is high")) {

    return "Possible increase in traffic or " +
      "network resource demand.";

  }

  return "No abnormal condition identified.";
}

// ============================================
// INCIDENT CREATION
// ============================================

function createIncident(alerts) {

  currentIncident = {
    id: Date.now(),
    description: alerts.join(", "),
    status: "Active",
    time: new Date().toLocaleString(),
    detectedMetrics: { ...latestMetrics },
    severity: calculateSeverity(latestMetrics),
    probableCause: determineCause(alerts)
  };

  incidents.unshift(currentIncident);

  incidentOpen = true;

  renderIncidents();
  updateOverview();
}

// ============================================
// INCIDENT RESOLUTION
// ============================================

function resolveIncident() {

  if (!currentIncident) return;

  currentIncident.status = "Resolved";

  currentIncident.resolvedTime =
    new Date().toLocaleString();

  renderIncidents();
  updateOverview();
}

// ============================================
// INCIDENT HISTORY
// ============================================

function renderIncidents() {

  if (incidents.length === 0) {

    $("incidentHistory").innerHTML =
      "No incidents recorded.";

    return;
  }

  $("incidentHistory").innerHTML = incidents
    .map(item => `
      <div class="incident ${item.status.toLowerCase()}">

        <strong>Incident #${item.id}</strong><br>

        ${item.description}<br>

        Status: ${item.status}<br>

        Detected: ${item.time}

        ${item.resolvedTime
          ? `<br>Resolved: ${item.resolvedTime}`
          : ""}

      </div>
    `)
    .join("");
}

// ============================================
// INCIDENT INTELLIGENCE REPORT
// ============================================

function generateReport(incident) {

  if (!incident) return;

  const metrics = incident.detectedMetrics;

  $("incidentReport").innerHTML = `

    <div class="report-card">

      <h3>Incident Summary</h3>

      <div class="report-row">
        <span class="report-label">Incident ID</span>
        <span class="report-value">${incident.id}</span>
      </div>

      <div class="report-row">
        <span class="report-label">Severity</span>
        <span class="report-value severity-${incident.severity.toLowerCase()}">
          ${incident.severity}
        </span>
      </div>

      <div class="report-row">
        <span class="report-label">Detected At</span>
        <span class="report-value">${incident.time}</span>
      </div>

      <div class="report-row">
        <span class="report-label">Alert</span>
        <span class="report-value">${incident.description}</span>
      </div>

    </div>

    <div class="report-card">

      <h3>Detected Metrics</h3>

      <div class="report-row">
        <span class="report-label">CPU</span>
        <span class="report-value">${metrics.cpu}%</span>
      </div>

      <div class="report-row">
        <span class="report-label">Memory</span>
        <span class="report-value">${metrics.memory}%</span>
      </div>

      <div class="report-row">
        <span class="report-label">Network</span>
        <span class="report-value">${metrics.network}%</span>
      </div>

    </div>

    <div class="report-card">

      <h3>Analysis</h3>

      <div class="report-row">
        <span class="report-label">Probable Cause</span>
        <span class="report-value">${incident.probableCause}</span>
      </div>

      <div class="report-row">
        <span class="report-label">Analysis Method</span>
        <span class="report-value">
          Automatic rule-based Tier 2 analysis
        </span>
      </div>

    </div>

    <div class="report-card">

      <h3>Response & Recovery</h3>

      <div class="report-row">
        <span class="report-label">Actions</span>
        <span class="report-value">
          Simulated workload optimization, memory optimization
          and traffic analysis
        </span>
      </div>

      <div class="report-row">
        <span class="report-label">Recovery Status</span>
        <span class="report-value severity-low">
          ${incident.status}
        </span>
      </div>

      <div class="report-row">
        <span class="report-label">Resolved At</span>
        <span class="report-value">
          ${incident.resolvedTime || "Recovery in progress"}
        </span>
      </div>

    </div>

    <div class="report-card">

      <h3>Conclusion</h3>

      <p>
        The monitoring system detected abnormal synthetic
        measurements, performed rule-based analysis and
        triggered a simulated response. Recovery was monitored
        using synthetic metrics.
      </p>

    </div>

  `;

  $("reportStatus").className = "info success";

  $("reportStatus").textContent =
    "Incident Intelligence Report generated automatically.";
}

// ============================================
// DASHBOARD OVERVIEW
// ============================================

function updateOverview() {

  const total = incidents.length;

  const active = incidents.filter(
    item => item.status === "Active"
  ).length;

  const resolved = incidents.filter(
    item => item.status === "Resolved"
  ).length;

  // Calculate health from the current metrics
  const exceeded = [
    latestMetrics.cpu,
    latestMetrics.memory,
    latestMetrics.network
  ].filter(value => value >= 75);

  let health = 100;

  if (exceeded.length > 0) {

    health = Math.max(
      0,
      100 - exceeded.reduce(
        (sum, value) => sum + (value - 75),
        0
      )
    );

  }

  if (!monitoring) {
    health = 100;
  }

  $("healthScore").textContent = health + "%";

  $("totalIncidents").textContent = total;

  $("activeIncidents").textContent = active;

  $("resolvedIncidents").textContent = resolved;

  $("monitoringOverview").textContent =
    monitoring ? "Running" : "Stopped";

  const scoreElement = $("healthScore");

  const labelElement = $("healthLabel");

  scoreElement.classList.remove(
    "health-warning",
    "health-critical"
  );

  labelElement.classList.remove(
    "health-warning",
    "health-critical"
  );

  if (health >= 80) {

    labelElement.textContent = "Healthy";

  } else if (health >= 50) {

    labelElement.textContent = "Warning";

    scoreElement.classList.add("health-warning");

    labelElement.classList.add("health-warning");

  } else {

    labelElement.textContent = "Critical";

    scoreElement.classList.add("health-critical");

    labelElement.classList.add("health-critical");

  }
}

// ============================================
// AUTOMATIC TIER 1 + TIER 2 + RESPONSE
// ============================================

function runAutomaticPipeline(alerts) {

  if (pipelineRunning || incidentOpen) return;

  pipelineRunning = true;

  $("detectionStatus").className = "info alert";

  $("detectionStatus").textContent =
    "Abnormal metrics detected! Automatic processing started.";

  $("tier1Result").className = "result alert";

  $("tier1Result").textContent =
    "Tier 1: Alert detected automatically.";

  addLog("Tier 1 detected: " + alerts.join(", "));

  createIncident(alerts);

  // Tier 2 Analysis
  setTimeout(() => {

    if (!monitoring || !incidentOpen) return;

    $("tier2Result").className = "result alert";

    $("tier2Result").textContent =
      "Tier 2: Analysis completed. " +
      currentIncident.probableCause;

    addLog("Tier 2 automatically analyzed the incident.");

    // Automated response
    setTimeout(() => {

      if (!monitoring || !incidentOpen) return;

      $("responseStatus").className = "info success";

      $("responseStatus").textContent =
        "Automated response triggered: Simulated workload " +
        "optimization, memory optimization and traffic analysis.";

      addLog("Automatic response rules triggered.");

      // Recovery monitoring
      setTimeout(() => {

        if (!monitoring || !incidentOpen) return;

        problemMode = false;

        autoRecovery = true;

        $("detectionStatus").className = "info success";

        $("detectionStatus").textContent =
          "System recovery detected. Metrics are returning to normal.";

        $("tier1Result").className = "result success";

        $("tier1Result").textContent =
          "Tier 1: Recovery monitoring completed.";

        $("tier2Result").className = "result success";

        $("tier2Result").textContent =
          "Tier 2: Incident analysis completed.";

        $("responseStatus").className = "info success";

        $("responseStatus").textContent =
          "Simulated recovery completed. Monitoring continues.";

        addLog("Simulated recovery initiated.");

        resolveIncident();

        generateReport(currentIncident);

        addLog("Incident Intelligence Report generated.");

        // Complete cycle
        setTimeout(() => {

          autoRecovery = false;

          incidentOpen = false;

          currentIncident = null;

          pipelineRunning = false;

          $("detectionStatus").className = "info";

          $("detectionStatus").textContent =
            "System operating normally. Automatic monitoring continues.";

          $("tier1Result").className = "result";

          $("tier1Result").textContent =
            "Tier 1: Waiting for the next alert.";

          $("tier2Result").className = "result";

          $("tier2Result").textContent =
            "Tier 2: Waiting for the next incident.";

          updateOverview();

          addLog("Incident cycle completed.");

        }, 5000);

      }, 4000);

    }, 2000);

  }, 2000);
}

// ============================================
// MONITORING CYCLE
// ============================================

function monitoringCycle() {

  updateMetrics();

  if (!monitoring || incidentOpen) return;

  const alerts = checkThresholds();

  if (alerts.length > 0) {

    runAutomaticPipeline(alerts);

  } else {

    $("detectionStatus").className = "info";

    $("detectionStatus").textContent =
      "System normal. Automatic detection is active.";

    $("tier1Result").className = "result";

    $("tier1Result").textContent =
      "Tier 1: No abnormal values detected.";

    $("tier2Result").className = "result";

    $("tier2Result").textContent =
      "Tier 2: No incident requiring analysis.";

    $("responseStatus").className = "info";

    $("responseStatus").textContent =
      "Waiting for automatic response triggers.";

  }
}

// ============================================
// START MONITORING
// ============================================

function startMonitoring() {

  if (monitoring) return;

  monitoring = true;

  $("systemStatus").textContent = "RUNNING";

  $("systemStatus").classList.add("running");

  $("startBtn").disabled = true;

  $("monitorMessage").textContent =
    "Automatic monitoring is running.";

  addLog("Automatic monitoring started.");

  updateOverview();

  monitoringCycle();

  timer = setInterval(monitoringCycle, 2000);
}

// ============================================
// SIMULATE PROBLEM
// ============================================

function simulateProblem() {

  if (!monitoring) {
    startMonitoring();
  }

  problemMode = true;

  autoRecovery = false;

  $("monitorMessage").textContent =
    "Synthetic infrastructure problem injected.";

  $("detectionStatus").className = "info alert";

  $("detectionStatus").textContent =
    "Synthetic problem created. Automatic detection is checking metrics.";

  addLog("Synthetic problem simulated.");
}

// ============================================
// RESET SYSTEM
// ============================================

function resetSystem() {

  monitoring = false;

  problemMode = false;

  autoRecovery = false;

  pipelineRunning = false;

  incidentOpen = false;

  currentIncident = null;

  if (timer) {

    clearInterval(timer);

    timer = null;

  }

  latestMetrics = {
    cpu: 30,
    memory: 40,
    network: 35
  };

  logs = [];

  incidents = [];

  chart.data.labels = [];

  chart.data.datasets.forEach(dataset => {
    dataset.data = [];
  });

  chart.update();

  $("cpuValue").textContent = "30%";

  $("memoryValue").textContent = "40%";

  $("networkValue").textContent = "35%";

  $("systemStatus").textContent = "STOPPED";

  $("systemStatus").classList.remove("running");

  $("startBtn").disabled = false;

  $("monitorMessage").textContent =
    "Monitoring is currently stopped.";

  $("detectionStatus").className = "info";

  $("detectionStatus").textContent =
    "Waiting for monitoring...";

  $("tier1Result").className = "result";

  $("tier1Result").textContent =
    "Tier 1: Waiting";

  $("tier2Result").className = "result";

  $("tier2Result").textContent =
    "Tier 2: Waiting";

  $("responseStatus").className = "info";

  $("responseStatus").textContent =
    "No response actions yet.";

  $("reportStatus").className = "info";

  $("reportStatus").textContent =
    "No incident report generated yet.";

  $("incidentReport").innerHTML = `
    <p class="small">
      Reports will be generated automatically after an incident.
    </p>
  `;

  $("logs").innerHTML = "";

  $("incidentHistory").textContent =
    "No incidents recorded.";

  updateOverview();

  addLog("System reset.");
}

// ============================================
// BUTTON EVENTS
// ============================================

$("startBtn").addEventListener("click", startMonitoring);

$("problemBtn").addEventListener("click", simulateProblem);

$("resetBtn").addEventListener("click", resetSystem);

// ============================================
// INITIALIZATION
// ============================================

resetSystem();
// ================= INCIDENT REPORT DOWNLOAD =================

function downloadIncidentReport() {
    const report = document.getElementById("incidentReport");

    if (!report || !report.innerText.trim()) {
        alert("No incident report is available yet. Simulate a problem first.");
        return;
    }

    const reportText = `
SECUREOPS - INCIDENT INTELLIGENCE REPORT
=======================================

Generated: ${new Date().toLocaleString()}

${report.innerText}

=======================================
SecureOps Synthetic Monitoring Prototype
`;

    const blob = new Blob([reportText], {
        type: "text/plain"
    });

    const url = URL.createObjectURL(blob);
    const link = document.createElement("a");

    link.href = url;
    link.download = "SecureOps-Incident-Report.txt";

    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);

    URL.revokeObjectURL(url);
}

// Automatically add download button to report section
(function addReportDownloadButton() {
    const report = document.getElementById("incidentReport");

    if (!report) return;

    if (document.getElementById("downloadReportBtn")) return;

    const button = document.createElement("button");

    button.id = "downloadReportBtn";
    button.innerText = "⬇ Download Incident Report";
    button.style.marginTop = "12px";
    button.style.padding = "12px 18px";
    button.style.background = "#38bdf8";
    button.style.color = "#101827";
    button.style.border = "none";
    button.style.borderRadius = "8px";
    button.style.cursor = "pointer";
    button.style.fontWeight = "bold";

    button.onclick = downloadIncidentReport;

    report.parentElement.appendChild(button);
})();