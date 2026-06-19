// SMED Application State & Logic

const ORIGINAL_CASES = {
    stamping: {
        title: "Arjun Cycles Stamping Press",
        industry: "Discrete Manufacturing",
        defaultTimeUnit: "minutes",
        downtimeBefore: 60, // in minutes
        targetTime: 8,
        batchBefore: 500,
        batchAfter: 100,
        runRatePartTime: 4.8, // Released capacity calculation baseline
        pceBefore: 0.032,
        pceAfter: 0.15,
        leadTimeBefore: 14.1,
        leadTimeAfter: 3.0,
        overview: `
            <div class="info-item"><span class="info-label">Current Changeover:</span><span class="info-value">60.0 mins (machine stopped)</span></div>
            <div class="info-item"><span class="info-label">Current Run Batch:</span><span class="info-value">500 units</span></div>
            <div class="info-item"><span class="info-label">Bottleneck Process:</span><span class="info-value">Press Station (Eff. C/T = 61.4s > 57.6s Takt)</span></div>
            <div class="info-item"><span class="info-label">Queue Accumulation:</span><span class="info-value">5.4 days of inventory between Press &amp; Weld</span></div>
        `,
        targets: `
            <li><i class="fa-solid fa-circle-check"></i> Eliminate 2,700-pc queue (5.4 days) by shrinking batch sizes to 100</li>
            <li><i class="fa-solid fa-circle-check"></i> Lower changeover downtime from 60 mins to &lt; 10 mins (Single Digit)</li>
            <li><i class="fa-solid fa-circle-check"></i> Release capacity at bottleneck Press to pull effective C/T below Takt</li>
        `,
        tasks: [
            { id: 1, name: "Search for mold tools & bolts", duration: 8.0, state: "internal", prereqId: "", constraint: "" },
            { id: 2, name: "Physical removal of old die", duration: 6.0, state: "internal", prereqId: "1", constraint: "physical" },
            { id: 3, name: "Clean press platens & parts", duration: 5.0, state: "internal", prereqId: "2", constraint: "physical" },
            { id: 4, name: "Fetch the new stamping die", duration: 7.0, state: "internal", prereqId: "", constraint: "",
              strategies: [
                { id: "pre_stage", name: "Pre-stage new die on trolley while machine runs", timeSaved: 100, targetState: "external" }
              ] 
            },
            { id: 5, name: "Install & bolt the new die", duration: 11.0, state: "internal", prereqId: "3", constraint: "physical" },
            { id: 6, name: "Pre-heat die to operating temp", duration: 15.0, state: "internal", prereqId: "5", constraint: "safety",
              strategies: [
                { id: "pre_heat", name: "Pre-heat die on offline heater before machine stops", timeSaved: 100, targetState: "external" }
              ]
            },
            { id: 7, name: "Calibrate die height & adjust center", duration: 13.0, state: "internal", prereqId: "5", constraint: "tools",
              strategies: [
                { id: "pre_calibrate", name: "Pre-calibrate height using offline calibration jig", timeSaved: 100, targetState: "external" }
              ]
            },
            { id: 8, name: "Trial runs & gauge corrections", duration: 10.0, state: "internal", prereqId: "7", constraint: "physical" }
        ]
    },
    hospital: {
        title: "Apollo Hospital Inpatient Operating Room (OR)",
        industry: "Healthcare Services",
        defaultTimeUnit: "minutes",
        downtimeBefore: 90,
        targetTime: 25,
        batchBefore: 1,
        batchAfter: 1,
        runRatePartTime: 45,
        pceBefore: 11.5,
        pceAfter: 28.0,
        leadTimeBefore: 6.5,
        leadTimeAfter: 2.0,
        overview: `
            <div class="info-item"><span class="info-label">Room Turnover Time:</span><span class="info-value">90.0 mins (Patient to Patient)</span></div>
            <div class="info-item"><span class="info-label">Daily Capacity:</span><span class="info-value">4 surgeries/day</span></div>
            <div class="info-item"><span class="info-label">Key Constraint:</span><span class="info-value">Long sanitization and kit checkouts inside the OR room</span></div>
            <div class="info-item"><span class="info-label">NVA Waste:</span><span class="info-value">Surgeon &amp; scrub nurses waiting for surgical tools</span></div>
        `,
        targets: `
            <li><i class="fa-solid fa-circle-check"></i> Cut turnover downtime to under 30 minutes</li>
            <li><i class="fa-solid fa-circle-check"></i> Add 2 extra surgical procedures per day inside same room layout</li>
            <li><i class="fa-solid fa-circle-check"></i> Move surgical kit setup completely out of the room stoppages</li>
        `,
        tasks: [
            { id: 1, name: "Sterilize and mop the empty OR", duration: 25.0, state: "internal", prereqId: "", constraint: "physical" },
            { id: 2, name: "Retrieve specific surgical tools from supply", duration: 15.0, state: "internal", prereqId: "", constraint: "",
              strategies: [
                { id: "retrieve_supplies", name: "Pre-stage sterile trays outside OR door during previous procedure", timeSaved: 100, targetState: "external" }
              ]
            },
            { id: 3, name: "Verify surgical checklist & consent forms", duration: 10.0, state: "internal", prereqId: "", constraint: "",
              strategies: [
                { id: "paperwork_ext", name: "Complete patient intake checklist in pre-op ward", timeSaved: 100, targetState: "external" }
              ]
            },
            { id: 4, name: "Calibrate anesthesia machine monitors", duration: 15.0, state: "internal", prereqId: "1", constraint: "safety" },
            { id: 5, name: "Arrange surgical kit trays on table", duration: 15.0, state: "internal", prereqId: "2", constraint: "tools",
              strategies: [
                { id: "sterile_pack", name: "Pre-pack standard surgical kits on sterile mobile trays outside", timeSaved: 100, targetState: "external" }
              ]
            },
            { id: 6, name: "Position new patient in OR", duration: 10.0, state: "internal", prereqId: "4", constraint: "physical" }
        ]
    },
    pitstop: {
        title: "Formula 1 Pit Stop Sequence",
        industry: "Elite Sports / Service",
        defaultTimeUnit: "seconds",
        downtimeBefore: 22.0,
        targetTime: 2.2,
        batchBefore: 1,
        batchAfter: 1,
        runRatePartTime: 0.1,
        pceBefore: 5.0,
        pceAfter: 90.0,
        leadTimeBefore: 30.0,
        leadTimeAfter: 3.0,
        overview: `
            <div class="info-item"><span class="info-label">Car Stoppage Time:</span><span class="info-value">22.0 seconds</span></div>
            <div class="info-item"><span class="info-label">Critical Constraint:</span><span class="info-value">Searching for wheel guns and unboxing spares inside the pit slot</span></div>
            <div class="info-item"><span class="info-label">Safety Factor:</span><span class="info-value">High risk of cross-threaded wheel nuts</span></div>
        `,
        targets: `
            <li><i class="fa-solid fa-circle-check"></i> Shrink pitstop time below 3.0 seconds</li>
            <li><i class="fa-solid fa-circle-check"></i> Standardize tool layouts for immediate reach</li>
            <li><i class="fa-solid fa-circle-check"></i> Choreograph parallel mechanics working in synchronized roles</li>
        `,
        tasks: [
            { id: 1, name: "Carry replacement tires out to pit lane", duration: 5.0, state: "internal", prereqId: "", constraint: "",
              strategies: [
                { id: "tire_stage", name: "Stand in pit lane ready with tires before car arrives", timeSaved: 100, targetState: "external" }
              ]
            },
            { id: 2, name: "Connect pneumatic hoses & set gun torque", duration: 4.0, state: "internal", prereqId: "", constraint: "",
              strategies: [
                { id: "hose_ext", name: "Pre-pressurize pneumatic systems and lines", timeSaved: 100, targetState: "external" }
              ]
            },
            { id: 3, name: "Jack up car to release tires", duration: 3.0, state: "internal", prereqId: "", constraint: "physical" },
            { id: 4, name: "Unscrew wheel nut using pneumatic gun", duration: 4.0, state: "internal", prereqId: "3", constraint: "physical" },
            { id: 5, name: "Pull off old tire and slide new tire on hub", duration: 4.0, state: "internal", prereqId: "4", constraint: "physical" },
            { id: 6, name: "Tighten wheel nut & inspect release status", duration: 2.0, state: "internal", prereqId: "5", constraint: "physical" }
        ]
    },
    molding: {
        title: "Plastics Injection Molding Line",
        industry: "Process Manufacturing",
        defaultTimeUnit: "minutes",
        downtimeBefore: 80.0,
        targetTime: 9.5,
        batchBefore: 1000,
        batchAfter: 200,
        runRatePartTime: 2.5,
        pceBefore: 0.12,
        pceAfter: 0.55,
        leadTimeBefore: 8.5,
        leadTimeAfter: 1.8,
        overview: `
            <div class="info-item"><span class="info-label">Changeover Stop:</span><span class="info-value">80.0 mins</span></div>
            <div class="info-item"><span class="info-label">Average Molding Batch:</span><span class="info-value">1,000 shots</span></div>
            <div class="info-item"><span class="info-label">Bottleneck Process:</span><span class="info-value">Barrel heating &amp; mold mounting alignment</span></div>
        `,
        targets: `
            <li><i class="fa-solid fa-circle-check"></i> Convert mold heating offline and preheat replacement dies</li>
            <li><i class="fa-solid fa-circle-check"></i> Standardize mold widths to eliminate tie-bar resetting</li>
        `,
        tasks: [
            { id: 1, name: "Clean molding clamps and platens", duration: 10.0, state: "internal", prereqId: "", constraint: "physical" },
            { id: 2, name: "Drain water cooling lines from mold", duration: 10.0, state: "internal", prereqId: "1", constraint: "physical" },
            { id: 3, name: "Mount new injection mold blocks", duration: 25.0, state: "internal", prereqId: "2", constraint: "physical" },
            { id: 4, name: "Fetch resin bags for new batch", duration: 10.0, state: "internal", prereqId: "", constraint: "",
              strategies: [
                { id: "resin_stage", name: "Pre-stage resin hopper dryer packages before stop", timeSaved: 100, targetState: "external" }
              ]
            },
            { id: 5, name: "Pre-heat cylinder barrel to 220C", duration: 20.0, state: "internal", prereqId: "3", constraint: "safety",
              strategies: [
                { id: "barrel_preheat", name: "Install offline band heaters to mold before shut-down", timeSaved: 100, targetState: "external" }
              ]
            },
            { id: 6, name: "Align nozzles & calibrate injection stroke", duration: 5.0, state: "internal", prereqId: "5", constraint: "tools" }
        ]
    },
    bottling: {
        title: "Beverage Bottling Line Flavor Swap",
        industry: "Food & Beverage",
        defaultTimeUnit: "minutes",
        downtimeBefore: 45.0,
        targetTime: 5.0,
        batchBefore: 5000,
        batchAfter: 1000,
        runRatePartTime: 0.2,
        pceBefore: 0.45,
        pceAfter: 1.95,
        leadTimeBefore: 4.2,
        leadTimeAfter: 0.9,
        overview: `
            <div class="info-item"><span class="info-label">Washout Stoppage:</span><span class="info-value">45.0 mins</span></div>
            <div class="info-item"><span class="info-label">Bottle Run Batch:</span><span class="info-value">5,000 cases</span></div>
        `,
        targets: `
            <li><i class="fa-solid fa-circle-check"></i> Standardize sensor metrics offline to reduce setup errors</li>
            <li><i class="fa-solid fa-circle-check"></i> Pre-stage all flavor packaging labels in feed drawers</li>
        `,
        tasks: [
            { id: 1, name: "CIP (Clean-in-place) pipe flavor flush", duration: 15.0, state: "internal", prereqId: "", constraint: "safety" },
            { id: 2, name: "Adjust guide rails for new bottle size", duration: 10.0, state: "internal", prereqId: "1", constraint: "physical" },
            { id: 3, name: "Retrieve rolls of new flavor labels", duration: 5.0, state: "internal", prereqId: "", constraint: "",
              strategies: [
                { id: "label_stage", name: "Pre-load label reels on active spindles while line runs", timeSaved: 100, targetState: "external" }
              ]
            },
            { id: 4, name: "Calibrate fill sensors and optical eyes", duration: 10.0, state: "internal", prereqId: "2", constraint: "tools",
              strategies: [
                { id: "preset_sensors", name: "Utilize quick-turn dial presets for line width rails", timeSaved: 100, targetState: "external" }
              ]
            },
            { id: 5, name: "Trial fills and bottle-cap torque checks", duration: 5.0, state: "internal", prereqId: "4", constraint: "physical" }
        ]
    },
    cnc: {
        title: "CNC Machining Fixture Calibration",
        industry: "Precision Engineering",
        defaultTimeUnit: "minutes",
        downtimeBefore: 35.0,
        targetTime: 4.5,
        batchBefore: 300,
        batchAfter: 50,
        runRatePartTime: 12.0,
        pceBefore: 2.1,
        pceAfter: 9.2,
        leadTimeBefore: 5.8,
        leadTimeAfter: 1.2,
        overview: `
            <div class="info-item"><span class="info-label">Total Setup Stoppage:</span><span class="info-value">35.0 mins</span></div>
            <div class="info-item"><span class="info-label">Run Lot Batch:</span><span class="info-value">300 pieces</span></div>
        `,
        targets: `
            <li><i class="fa-solid fa-circle-check"></i> Use modular sub-plates (offline grid fixture pins)</li>
            <li><i class="fa-solid fa-circle-check"></i> Preset tool height offsets using offline digital optics</li>
        `,
        tasks: [
            { id: 1, name: "Clean aluminum shavings from vise grips", duration: 5.0, state: "internal", prereqId: "", constraint: "physical" },
            { id: 2, name: "Load machining G-code profile program", duration: 5.0, state: "internal", prereqId: "", constraint: "",
              strategies: [
                { id: "code_net", name: "Network upload next configuration file during run", timeSaved: 100, targetState: "external" }
              ]
            },
            { id: 3, name: "Mount heavy raw block fixtures in vise", duration: 10.0, state: "internal", prereqId: "1", constraint: "physical" },
            { id: 4, name: "Set drill bit offsets and height indices", duration: 10.0, state: "internal", prereqId: "3", constraint: "tools",
              strategies: [
                { id: "preset_tools", name: "Use standardized tool holders with preset offsets", timeSaved: 100, targetState: "external" }
              ]
            },
            { id: 5, name: "Perform first-cut dry run inspection", duration: 5.0, state: "internal", prereqId: "4", constraint: "physical" }
        ]
    },
    aviation: {
        title: "Commercial Aircraft Gate Turnaround",
        industry: "Aviation Services",
        defaultTimeUnit: "minutes",
        downtimeBefore: 55.0,
        targetTime: 25.0,
        batchBefore: 1,
        batchAfter: 1,
        runRatePartTime: 180.0,
        pceBefore: 15.0,
        pceAfter: 45.0,
        overview: `
            <div class="info-item"><span class="info-label">Gate Stoppage Time:</span><span class="info-value">55.0 mins</span></div>
            <div class="info-item"><span class="info-label">Revenue Impact:</span><span class="info-value">Late turns trigger airport slot penalty fines</span></div>
        `,
        targets: `
            <li><i class="fa-solid fa-circle-check"></i> Run fueling, baggage, and catering in parallel</li>
            <li><i class="fa-solid fa-circle-check"></i> Standardize trolley kits for rapid swap</li>
        `,
        tasks: [
            { id: 1, name: "Deboard deplaning passengers", duration: 15.0, state: "internal", prereqId: "", constraint: "physical" },
            { id: 2, name: "Refuel aircraft wing tanks", duration: 20.0, state: "internal", prereqId: "1", constraint: "safety" },
            { id: 3, name: "Unload check-in passenger baggage", duration: 10.0, state: "internal", prereqId: "", constraint: "",
              strategies: [
                { id: "luggage_carts", name: "Pre-position empty luggage tractors at gate carts slot", timeSaved: 100, targetState: "external" }
              ]
            },
            { id: 4, name: "Restock cabin galleys & beverage trays", duration: 5.0, state: "internal", prereqId: "1", constraint: "",
              strategies: [
                { id: "pre_cart", name: "Pre-pack galley catering carts in flight kitchen", timeSaved: 100, targetState: "external" }
              ]
            },
            { id: 5, name: "Board incoming passenger line", duration: 5.0, state: "internal", prereqId: "2", constraint: "physical" }
        ]
    },
    hotel: {
        title: "Luxury Hotel Room Clean-Over",
        industry: "Hospitality Services",
        defaultTimeUnit: "minutes",
        downtimeBefore: 40.0,
        targetTime: 15.0,
        batchBefore: 1,
        batchAfter: 1,
        runRatePartTime: 120.0,
        pceBefore: 8.5,
        pceAfter: 22.0,
        overview: `
            <div class="info-item"><span class="info-label">Turnover Stoppage:</span><span class="info-value">40.0 mins (Room empty)</span></div>
            <div class="info-item"><span class="info-label">Labor Constraint:</span><span class="info-value">Housekeeper travel time searching for sheets</span></div>
        `,
        targets: `
            <li><i class="fa-solid fa-circle-check"></i> Pre-stage linen kits directly outside the guest room door</li>
            <li><i class="fa-solid fa-circle-check"></i> Pre-pack minibar baskets for drop-in restocking swaps</li>
        `,
        tasks: [
            { id: 1, name: "Strip bed linen sheets and wet towels", duration: 8.0, state: "internal", prereqId: "", constraint: "physical" },
            { id: 2, name: "Search for and fetch replacement bedding", duration: 5.0, state: "internal", prereqId: "", constraint: "",
              strategies: [
                { id: "stage_linen", name: "Pre-stage clean laundry bundles on cleaning carts outside", timeSaved: 100, targetState: "external" }
              ]
            },
            { id: 3, name: "Disinfect restroom toilets & showers", duration: 12.0, state: "internal", prereqId: "1", constraint: "physical" },
            { id: 4, name: "Check minibar items and replenish count", duration: 5.0, state: "internal", prereqId: "", constraint: "",
              strategies: [
                { id: "minibar_tray", name: "Pre-pack standard snack baskets in central storage room", timeSaved: 100, targetState: "external" }
              ]
            },
            { id: 5, name: "Make bed and vacuum guest floor carpeting", duration: 10.0, state: "internal", prereqId: "2", constraint: "physical" }
        ]
    },
    database: {
        title: "Server Database Schema Migration",
        industry: "Software Operations",
        defaultTimeUnit: "minutes",
        downtimeBefore: 30.0,
        targetTime: 5.0,
        batchBefore: 1,
        batchAfter: 1,
        runRatePartTime: 30.0,
        pceBefore: 3.5,
        pceAfter: 18.0,
        overview: `
            <div class="info-item"><span class="info-label">Deployment Window:</span><span class="info-value">30.0 mins (API Offline)</span></div>
            <div class="info-item"><span class="info-label">Operational Risk:</span><span class="info-value">Rollback delay on corrupt index tables</span></div>
        `,
        targets: `
            <li><i class="fa-solid fa-circle-check"></i> Pre-compile migrations and backup transactions live</li>
            <li><i class="fa-solid fa-circle-check"></i> Automate verification scripts to execute in parallel</li>
        `,
        tasks: [
            { id: 1, name: "Redirect traffic & take cluster offline", duration: 5.0, state: "internal", prereqId: "", constraint: "safety" },
            { id: 2, name: "Compile raw database table backup", duration: 10.0, state: "internal", prereqId: "", constraint: "",
              strategies: [
                { id: "live_backup", name: "Run incremental backup before maintenance starts", timeSaved: 100, targetState: "external" }
              ]
            },
            { id: 3, name: "Apply SQL schema table mutations", duration: 10.0, state: "internal", prereqId: "1", constraint: "tools",
              strategies: [
                { id: "pre_compiled", name: "Pre-test migration schema locally on staging environment", timeSaved: 100, targetState: "external" }
              ]
            },
            { id: 4, name: "Verify connection pool server health", duration: 5.0, state: "internal", prereqId: "3", constraint: "physical" }
        ]
    },
    logistics: {
        title: "E-Commerce Packing Station Shift Swap",
        industry: "Warehouse Logistics",
        defaultTimeUnit: "minutes",
        downtimeBefore: 20.0,
        targetTime: 3.0,
        batchBefore: 100,
        batchAfter: 10,
        runRatePartTime: 1.5,
        pceBefore: 4.5,
        pceAfter: 18.0,
        overview: `
            <div class="info-item"><span class="info-label">Station Stoppage:</span><span class="info-value">20.0 mins (Packing stopped)</span></div>
            <div class="info-item"><span class="info-label">Wasted Motion:</span><span class="info-value">Packers search for carton tapes and sizes</span></div>
        `,
        targets: `
            <li><i class="fa-solid fa-circle-check"></i> Pre-load packaging materials during operation</li>
            <li><i class="fa-solid fa-circle-check"></i> Standardize station locations via tape zones</li>
        `,
        tasks: [
            { id: 1, name: "Clear station residues & clean printers", duration: 3.0, state: "internal", prereqId: "", constraint: "physical" },
            { id: 2, name: "Retrieve box tape and refill dispenser", duration: 5.0, state: "internal", prereqId: "", constraint: "",
              strategies: [
                { id: "pre_load_tape", name: "Install dual-dispensers to swap reels on active station", timeSaved: 100, targetState: "external" }
              ]
            },
            { id: 3, name: "Restock carton sizes of sizes S, M, L", duration: 8.0, state: "internal", prereqId: "", constraint: "",
              strategies: [
                { id: "pre_stage_box", name: "Use gravity-fed carton racks pre-loaded by material handlers", timeSaved: 100, targetState: "external" }
              ]
            },
            { id: 4, name: "Login packer account & calibrate scale", duration: 4.0, state: "internal", prereqId: "1", constraint: "tools" }
        ]
    },
    custom: {
        title: "Custom Sandbox Workspace",
        industry: "User-Defined Operations",
        defaultTimeUnit: "minutes",
        downtimeBefore: 0,
        targetTime: 10,
        batchBefore: 100,
        batchAfter: 20,
        runRatePartTime: 5,
        pceBefore: 1.0,
        pceAfter: 5.0,
        leadTimeBefore: 10,
        leadTimeAfter: 2,
        overview: `
            <div class="info-item"><span class="info-label">Setup Mode:</span><span class="info-value">Custom user-defined task sandbox</span></div>
            <div class="info-item"><span class="info-label">Instructions:</span><span class="info-value">Add tasks on Step 1. Then use Step 2-4 to design your own SMED optimizer!</span></div>
        `,
        targets: `
            <li><i class="fa-solid fa-circle-check"></i> Design custom setup operations and classifications</li>
            <li><i class="fa-solid fa-circle-check"></i> Optimize timeline and calculate released downtime</li>
        `,
        tasks: []
    }
};

// Runtime Case Copy (supporting full flexibility)
let CASES = JSON.parse(JSON.stringify(ORIGINAL_CASES));

// Global App State
let currentState = {
    selectedCaseKey: "stamping",
    selectedTimeUnit: "minutes", // minutes, seconds, hours
    tasks: [],
    conversionsApplied: {}, // taskID: strategyID
    streamlineOptions: {
        fasteners: false,
        parallel: false,
        standardize: false
    }
};

// Initialize Application
document.addEventListener("DOMContentLoaded", () => {
    initNavigation();
    initCaseSelector();
    initUnitSelector();
    initResetBtn();
    initTaskForm();
    initDragAndDrop();
    initConversionHandlers();
    initStreamlineToggles();
    initPdfBtn();
    initRecommendationsListener();
    initFlowCanvas();
    
    // Load default case
    loadCase(currentState.selectedCaseKey);

    // Initial Math Render
    renderEquations();
});

// Navigation Bar
function initNavigation() {
    const navLinks = document.querySelectorAll(".pipeline-nav .nav-step");
    navLinks.forEach(link => {
        link.addEventListener("click", (e) => {
            e.preventDefault();
            const stepId = link.getAttribute("href").replace("#", "");
            activateSection(stepId);
        });
    });
}

function activateSection(sectionId) {
    const navLinks = document.querySelectorAll(".pipeline-nav .nav-step");
    navLinks.forEach(link => {
        if (link.getAttribute("href") === `#${sectionId}`) {
            link.classList.add("active");
        } else {
            link.classList.remove("active");
        }
    });

    const sections = document.querySelectorAll(".section-view");
    sections.forEach(sec => {
        if (sec.id === sectionId) {
            sec.classList.add("active");
        } else {
            sec.classList.remove("active");
        }
    });

    if (sectionId === "step2") {
        renderDragLists();
    } else if (sectionId === "step3") {
        renderConversionPanel();
    } else if (sectionId === "spaghetti") {
        const canvas = document.getElementById("flow-canvas");
        if (canvas) {
            canvas.width = canvasBlueprints.width || 1200;
            canvas.height = canvasBlueprints.height || 750;
            redrawAllCanvas();
        }
    } else if (sectionId === "step4" || sectionId === "results" || sectionId === "rag") {
        updateResults();
    }
}

// Reset and Case Actions
function initCaseSelector() {
    const selector = document.getElementById("case-select");
    selector.addEventListener("change", (e) => {
        currentState.selectedCaseKey = e.target.value;
        loadCase(currentState.selectedCaseKey);
        activateSection("welcome");
    });
}

function initUnitSelector() {
    const selectors = document.querySelectorAll(".unit-select-trigger");
    selectors.forEach(sel => {
        sel.addEventListener("change", (e) => {
            const oldUnit = currentState.selectedTimeUnit;
            const newUnit = e.target.value;
            currentState.selectedTimeUnit = newUnit;

            // Synchronize all dropdown values across sections
            selectors.forEach(s => {
                s.value = newUnit;
            });

            // Update HTML units labels
            document.querySelectorAll(".time-unit-label").forEach(lbl => {
                lbl.innerText = newUnit === "minutes" ? "min" : (newUnit === "seconds" ? "sec" : "hr");
            });

            // Convert duration of all current tasks in place
            currentState.tasks.forEach(t => {
                t.duration = convertTimeUnit(t.duration, oldUnit, newUnit);
            });

            // Also convert case-specific target and baseline times
            const c = CASES[currentState.selectedCaseKey];
            c.downtimeBefore = convertTimeUnit(c.downtimeBefore, oldUnit, newUnit);
            c.targetTime = convertTimeUnit(c.targetTime, oldUnit, newUnit);
            c.defaultTimeUnit = newUnit;

            // Save back changes
            CASES[currentState.selectedCaseKey].tasks = JSON.parse(JSON.stringify(currentState.tasks));

            renderTaskTable();
            updateResults();
        });
    });
}

function convertTimeUnit(val, from, to) {
    if (from === to) return val;
    let inMinutes = val;
    // Step 1: Normalize to minutes
    if (from === "seconds") inMinutes = val / 60;
    if (from === "hours") inMinutes = val * 60;

    // Step 2: Convert to target
    if (to === "minutes") return inMinutes;
    if (to === "seconds") return inMinutes * 60;
    if (to === "hours") return inMinutes / 60;
    return val;
}

function getUnitSuffix() {
    const unit = currentState.selectedTimeUnit;
    return unit === "minutes" ? "min" : (unit === "seconds" ? "sec" : "hr");
}

function getUnitAbbr() {
    const unit = currentState.selectedTimeUnit;
    return unit === "minutes" ? "mins" : (unit === "seconds" ? "secs" : "hrs");
}

function initResetBtn() {
    const btn = document.getElementById("reset-case-btn");
    btn.addEventListener("click", () => {
        // Restore default template copies
        CASES = JSON.parse(JSON.stringify(ORIGINAL_CASES));
        loadCase(currentState.selectedCaseKey);
        alert(`Successfully reset ${CASES[currentState.selectedCaseKey].title} data to template defaults.`);
    });
}

function loadCase(caseKey) {
    const caseData = CASES[caseKey];
    currentState.selectedTimeUnit = caseData.defaultTimeUnit || "minutes";
    
    // Synchronize unit selectors
    document.querySelectorAll(".unit-select-trigger").forEach(sel => {
        sel.value = currentState.selectedTimeUnit;
    });
    
    // Update HTML unit labels
    document.querySelectorAll(".time-unit-label").forEach(lbl => {
        lbl.innerText = currentState.selectedTimeUnit === "minutes" ? "min" : (currentState.selectedTimeUnit === "seconds" ? "sec" : "hr");
    });

    currentState.tasks = JSON.parse(JSON.stringify(caseData.tasks));
    currentState.conversionsApplied = {};
    currentState.streamlineOptions = { fasteners: false, parallel: false, standardize: false };
    
    document.getElementById("streamline-fasteners").checked = false;
    document.getElementById("streamline-parallel").checked = false;
    document.getElementById("streamline-standardize").checked = false;

    document.getElementById("case-study-overview").innerHTML = caseData.overview;
    document.getElementById("case-study-targets").innerHTML = caseData.targets;

    // Reset Canvas Blueprints
    if (typeof canvasBlueprints !== "undefined") {
        canvasBlueprints.undoStack = [];
        initializeDefaultObjects();
        const canvas = document.getElementById("flow-canvas");
        if (canvas) {
            const ctx = canvas.getContext("2d");
            ctx.fillStyle = "#ffffff";
            ctx.fillRect(0, 0, canvas.width, canvas.height);
        }
    }

    // Reset Editing Mode
    resetForm();
    populatePrereqDropdown();
    renderTaskTable();
    updateResults();
}

// Populate Prerequisite dropdown options
function populatePrereqDropdown(excludeTaskId = "") {
    const select = document.getElementById("task-prereq");
    select.innerHTML = '<option value="">None</option>';
    
    currentState.tasks.forEach(t => {
        if (t.id.toString() !== excludeTaskId.toString()) {
            const opt = document.createElement("option");
            opt.value = t.id;
            opt.innerText = t.name;
            select.appendChild(opt);
        }
    });
}

// Manage Task Observables
function renderTaskTable() {
    const tbody = document.getElementById("task-list-tbody");
    tbody.innerHTML = "";
    
    currentState.tasks.forEach((task, index) => {
        const row = document.createElement("tr");
        
        const badgeClass = task.state === "internal" ? "state-internal" : "state-external";
        const stateText = task.state === "internal" ? "Internal" : "External";

        // Find prerequisite name
        const prereqTask = currentState.tasks.find(t => t.id.toString() === task.prereqId?.toString());
        const prereqName = prereqTask ? prereqTask.name : '<span style="color:var(--text-secondary)">None</span>';

        // Constraint Representation
        let constraintHtml = '<span style="color:var(--success)">No Constraint</span>';
        if (task.constraint === "physical") constraintHtml = '<span style="color:var(--danger)">Physical Lock (Touch machine)</span>';
        if (task.constraint === "safety") constraintHtml = '<span style="color:var(--warning)">Safety Locked (Hot/HV)</span>';
        if (task.constraint === "tools") constraintHtml = '<span style="color:var(--warning)">Tooling Alignment Lock</span>';

        const actionsHtml = `
            <button class="badge-edit-btn" style="padding: 6px 10px;" onclick="editTask(${task.id})" title="Edit Task"><i class="fa-solid fa-pen-to-square"></i></button>
            <button class="btn btn-danger" style="padding: 6px 10px; font-size: 0.75rem;" onclick="deleteTask(${task.id})" title="Delete Task"><i class="fa-solid fa-trash"></i></button>
        `;

        // Dynamic unit suffix
        const unitSuffix = currentState.selectedTimeUnit === "minutes" ? "mins" : (currentState.selectedTimeUnit === "seconds" ? "secs" : "hrs");

        row.innerHTML = `
            <td>${index + 1}</td>
            <td><strong>${task.name}</strong></td>
            <td>${task.duration.toFixed(1)} ${unitSuffix}</td>
            <td><span class="state-badge ${badgeClass}">${stateText}</span></td>
            <td>${prereqName}</td>
            <td>${constraintHtml}</td>
            <td class="actions-col">${actionsHtml}</td>
        `;
        tbody.appendChild(row);
    });

    renderInitialTimeline();
    populatePrereqDropdown();
}

function initTaskForm() {
    const form = document.getElementById("add-task-form");
    form.addEventListener("submit", (e) => {
        e.preventDefault();
        
        const editId = document.getElementById("edit-task-id").value;
        const name = document.getElementById("task-name").value;
        const duration = parseFloat(document.getElementById("task-duration").value);
        const state = document.getElementById("task-default-state").value;
        const prereqId = document.getElementById("task-prereq").value;
        const constraint = document.getElementById("task-constraint").value;

        if (editId) {
            // Edit existing task
            const task = currentState.tasks.find(t => t.id.toString() === editId.toString());
            if (task) {
                task.name = name;
                task.duration = duration;
                task.state = state;
                task.prereqId = prereqId;
                task.constraint = constraint;
                
                // If it now has a constraint, check if we should clear strategies unless pre-existing
                if (constraint && !task.strategies) {
                    task.strategies = [
                        { id: `strat_${task.id}`, name: `Redesign process setup offline to resolve ${constraint} lock`, timeSaved: 100, targetState: "external" }
                    ];
                }
            }
        } else {
            // Add new task
            const newId = Date.now();
            const newTask = {
                id: newId,
                name: name,
                duration: duration,
                state: state,
                prereqId: prereqId,
                constraint: constraint
            };

            // If it has a constraint, dynamically define a conversion strategy
            if (constraint) {
                newTask.strategies = [
                    { id: `strat_${newId}`, name: `Redesign process setup offline to resolve ${constraint} lock`, timeSaved: 100, targetState: "external" }
                ];
            } else {
                // Pre-populate conversion strategies for standard task moves
                newTask.strategies = [
                    { id: `strat_${newId}`, name: `Pre-stage checklist / materials while machine is running`, timeSaved: 100, targetState: "external" }
                ];
            }

            currentState.tasks.push(newTask);
        }

        // Save current tasks state back to local CASES array for flexibility persistence
        CASES[currentState.selectedCaseKey].tasks = JSON.parse(JSON.stringify(currentState.tasks));

        resetForm();
        renderTaskTable();
        updateResults();
    });

    document.getElementById("cancel-edit-btn").addEventListener("click", resetForm);
}

window.editTask = function(taskId) {
    const task = currentState.tasks.find(t => t.id.toString() === taskId.toString());
    if (!task) return;

    document.getElementById("edit-task-id").value = task.id;
    document.getElementById("task-name").value = task.name;
    document.getElementById("task-duration").value = task.duration;
    document.getElementById("task-default-state").value = task.state;
    document.getElementById("task-constraint").value = task.constraint || "";

    populatePrereqDropdown(task.id);
    document.getElementById("task-prereq").value = task.prereqId || "";

    // Toggle button layout
    document.getElementById("submit-task-btn").innerHTML = '<i class="fa-solid fa-floppy-disk"></i> Update Task';
    document.getElementById("cancel-edit-btn").style.display = "inline-flex";
};

function resetForm() {
    document.getElementById("edit-task-id").value = "";
    document.getElementById("add-task-form").reset();
    document.getElementById("submit-task-btn").innerHTML = '<i class="fa-solid fa-plus"></i> Add Task';
    document.getElementById("cancel-edit-btn").style.display = "none";
    populatePrereqDropdown();
}

window.deleteTask = function(taskId) {
    // Check if other tasks depend on this one as prerequisite
    const hasDependency = currentState.tasks.some(t => t.prereqId?.toString() === taskId.toString());
    if (hasDependency) {
        alert("Cannot delete this task: other tasks depend on it as a prerequisite. Remove dependencies first.");
        return;
    }

    currentState.tasks = currentState.tasks.filter(t => t.id !== taskId);
    CASES[currentState.selectedCaseKey].tasks = JSON.parse(JSON.stringify(currentState.tasks));
    renderTaskTable();
    updateResults();
};

// Render Initial Timeline (Step 1)
function renderInitialTimeline() {
    const container = document.getElementById("initial-timeline-segments");
    container.innerHTML = "";
    
    const totalDuration = currentState.tasks.reduce((sum, t) => sum + t.duration, 0);
    if (totalDuration === 0) return;

    currentState.tasks.forEach(task => {
        const pct = (task.duration / totalDuration) * 100;
        const segment = document.createElement("div");
        segment.className = `timeline-segment segment-${task.state}`;
        segment.style.width = `${pct}%`;
        segment.setAttribute("data-tooltip", `${task.name}: ${task.duration} min`);
        container.appendChild(segment);
    });
}

// Step 2: Separate Internal / External drag zones
function initDragAndDrop() {
    const internalDz = document.getElementById("internal-dropzone");
    const externalDz = document.getElementById("external-dropzone");

    [internalDz, externalDz].forEach(zone => {
        zone.addEventListener("dragover", (e) => {
            e.preventDefault();
            zone.classList.add("dragover");
        });
        zone.addEventListener("dragleave", () => {
            zone.classList.remove("dragover");
        });
        zone.addEventListener("drop", (e) => {
            e.preventDefault();
            zone.classList.remove("dragover");
            const taskId = parseInt(e.dataTransfer.getData("text/plain"));
            const targetState = zone.id === "internal-dropzone" ? "internal" : "external";
            
            const task = currentState.tasks.find(t => t.id === taskId);
            if (task) {
                // Enforce prerequisite constraint: Cannot move task to external if its prerequisite is internal
                if (targetState === "external" && task.prereqId) {
                    const prereq = currentState.tasks.find(t => t.id.toString() === task.prereqId.toString());
                    if (prereq && prereq.state === "internal") {
                        alert(`Sequence Constraint: Cannot classify "${task.name}" as External while its prerequisite task "${prereq.name}" is still classified as Internal.`);
                        return;
                    }
                }

                // Enforce inverse dependency: If we move this to internal, any dependent task that is external must also move to internal
                if (targetState === "internal") {
                    const dependents = currentState.tasks.filter(t => t.prereqId?.toString() === task.id.toString());
                    dependents.forEach(dep => {
                        if (dep.state === "external") {
                            dep.state = "internal";
                        }
                    });
                }

                // Enforce hard constraint check for external operations
                if (targetState === "external" && task.constraint) {
                    let constraintLabel = "Physical Lock";
                    if (task.constraint === "safety") constraintLabel = "Safety Lock";
                    if (task.constraint === "tools") constraintLabel = "Tooling Alignment Lock";
                    
                    alert(`Constraint Blocked: "${task.name}" cannot be separated directly because it is locked by a [${constraintLabel}]. Go to Step 3 to resolve this lock through offline engineering conversions.`);
                    return;
                }

                task.state = targetState;
                if (targetState === "internal") {
                    delete currentState.conversionsApplied[task.id];
                }
                renderDragLists();
                updateResults();
            }
        });
    });
}

function renderDragLists() {
    const internalDz = document.getElementById("internal-dropzone");
    const externalDz = document.getElementById("external-dropzone");
    
    internalDz.innerHTML = "";
    externalDz.innerHTML = "";

    currentState.tasks.forEach(task => {
        const card = document.createElement("div");
        card.className = "task-card";
        card.draggable = true;

        let iconLabel = "";
        if (task.constraint) {
            iconLabel = ` <span style="font-size:0.75rem; color:var(--warning);" title="Constraint Lock"><i class="fa-solid fa-lock"></i></span>`;
        }

        card.innerHTML = `
            <div class="task-card-header">
                <span class="task-card-title">${task.name}${iconLabel}</span>
                <span class="task-card-duration">${task.duration.toFixed(1)} ${getUnitSuffix()}</span>
            </div>
        `;
        
        card.addEventListener("dragstart", (e) => {
            e.dataTransfer.setData("text/plain", task.id);
        });

        if (task.state === "internal") {
            internalDz.appendChild(card);
        } else {
            externalDz.appendChild(card);
        }
    });

    renderStep2Timeline();
}

function renderStep2Timeline() {
    const container = document.getElementById("step2-timeline-segments");
    container.innerHTML = "";
    
    const internalTasks = currentState.tasks.filter(t => t.state === "internal");
    const totalStoppage = internalTasks.reduce((sum, t) => sum + t.duration, 0);
    const totalAll = currentState.tasks.reduce((sum, t) => sum + t.duration, 0);
    
    document.getElementById("step2-summary-text").innerHTML = 
        `Total Machine Stoppage Downtime: <strong>${totalStoppage.toFixed(1)} ${getUnitAbbr()}</strong> (Removed ${ (totalAll - totalStoppage).toFixed(1) } ${getUnitAbbr()} to External)`;

    internalTasks.forEach(task => {
        const pct = (task.duration / totalAll) * 100;
        const segment = document.createElement("div");
        segment.className = "timeline-segment segment-internal";
        segment.style.width = `${pct}%`;
        segment.setAttribute("data-tooltip", `${task.name}: ${task.duration.toFixed(1)} ${getUnitSuffix()}`);
        container.appendChild(segment);
    });
}

// Step 3: Conversions
let selectedConversionTaskId = null;

function initConversionHandlers() {
    const applyBtn = document.getElementById("apply-conversion-btn");
    applyBtn.addEventListener("click", () => {
        if (!selectedConversionTaskId) return;
        const select = document.getElementById("intervention-select");
        const strategyId = select.value;

        // Apply conversion
        currentState.conversionsApplied[selectedConversionTaskId] = strategyId;
        
        // Find task and set state to external
        const task = currentState.tasks.find(t => t.id === selectedConversionTaskId);
        if (task) {
            task.state = "external";
        }

        selectedConversionTaskId = null;
        renderConversionPanel();
        updateResults();
    });
}

function renderConversionPanel() {
    const list = document.getElementById("conversion-candidates-list");
    list.innerHTML = "";

    // Internal tasks that can be converted
    const candidates = currentState.tasks.filter(t => t.state === "internal");

    if (candidates.length === 0) {
        list.innerHTML = `<p style="color:var(--text-secondary);font-size:0.85rem;padding:12px;">No internal tasks remaining. Continue to Step 4.</p>`;
    }

    candidates.forEach(task => {
        const item = document.createElement("div");
        item.className = `conversion-item ${selectedConversionTaskId === task.id ? 'active' : ''}`;
        
        let warningLabel = "";
        if (task.constraint) {
            warningLabel = ` <span style="font-size:0.75rem; color:var(--warning);" title="Locked Constraint"><i class="fa-solid fa-lock"></i></span>`;
        }

        item.innerHTML = `
            <span class="conversion-item-title">${task.name}${warningLabel}</span>
            <span class="badge badge-step">${task.duration} min</span>
        `;
        item.addEventListener("click", () => {
            selectedConversionTaskId = task.id;
            renderConversionPanel();
            showConversionControl(task);
        });
        list.appendChild(item);
    });

    if (!selectedConversionTaskId) {
        document.querySelector(".no-selection-message").style.display = "block";
        document.querySelector(".conversion-active-content").style.display = "none";
    }

    renderStep3Timeline();
}

function showConversionControl(task) {
    document.querySelector(".no-selection-message").style.display = "none";
    document.querySelector(".conversion-active-content").style.display = "flex";

    document.getElementById("selected-conversion-title").innerText = task.name;
    const constraintBox = document.getElementById("selected-conversion-constraint-box");
    
    // Prereq Check before letting them convert:
    if (task.prereqId) {
        const prereq = currentState.tasks.find(t => t.id.toString() === task.prereqId.toString());
        if (prereq && prereq.state === "internal") {
            constraintBox.innerHTML = `<i class="fa-solid fa-circle-exclamation"></i> <strong>Prerequisite Lock:</strong> You must first convert prerequisite task "${prereq.name}" before converting this task.`;
            document.getElementById("conversion-fields-group").style.display = "none";
            return;
        }
    }

    // Constraint visual check
    if (task.constraint) {
        let constraintText = "";
        if (task.constraint === "physical") constraintText = "Physical Lock (must touch internal machine plates)";
        if (task.constraint === "safety") constraintText = "Safety Hazard (high temperatures/voltage lock)";
        if (task.constraint === "tools") constraintText = "Tooling Alignment Lock";
        
        constraintBox.innerHTML = `<i class="fa-solid fa-lock"></i> <strong>Constraint Detected:</strong> locked by [${constraintText}]. Converting offline resolves this hazard.`;
    } else {
        constraintBox.innerHTML = `<i class="fa-solid fa-circle-info"></i> No structural constraints. Simple organizational move.`;
    }

    document.getElementById("conversion-fields-group").style.display = "block";

    const select = document.getElementById("intervention-select");
    select.innerHTML = "";

    // Generate dynamic strategies if not defined
    const strategies = task.strategies || [
        { id: `strat_${task.id}`, name: "Setup tools & stage checklist in advance", timeSaved: 100, targetState: "external" }
    ];

    strategies.forEach(strat => {
        const opt = document.createElement("option");
        opt.value = strat.id;
        opt.innerText = strat.name;
        select.appendChild(opt);
    });

    updateInterventionDetails(task, strategies);
    
    select.onchange = () => {
        updateInterventionDetails(task, strategies);
    };
}

function updateInterventionDetails(task, strategies) {
    const select = document.getElementById("intervention-select");
    const strategy = strategies.find(s => s.id === select.value);
    
    if (strategy) {
        document.getElementById("intervention-desc-box").innerHTML = `
            <strong>Intervention Description:</strong> Move this task offline. Once configured as an external setup operation, this task no longer stops the machine runtime.
        `;
        document.getElementById("intervention-savings-label").innerText = `Transfers ${task.duration.toFixed(1)} ${getUnitAbbr()} to External`;
    }
}

function renderStep3Timeline() {
    const container = document.getElementById("step3-timeline-segments");
    container.innerHTML = "";
    
    const internalTasks = currentState.tasks.filter(t => t.state === "internal");
    const totalStoppage = internalTasks.reduce((sum, t) => sum + t.duration, 0);
    const totalAll = currentState.tasks.reduce((sum, t) => sum + t.duration, 0);
    
    document.getElementById("step3-summary-text").innerHTML = 
        `Total Machine Stoppage Downtime: <strong>${totalStoppage.toFixed(1)} ${getUnitAbbr()}</strong>`;

    internalTasks.forEach(task => {
        const pct = (task.duration / totalAll) * 100;
        const segment = document.createElement("div");
        segment.className = "timeline-segment segment-internal";
        segment.style.width = `${pct}%`;
        segment.setAttribute("data-tooltip", `${task.name}: ${task.duration.toFixed(1)} ${getUnitSuffix()}`);
        container.appendChild(segment);
    });
}

// Step 4: Streamlining
function initStreamlineToggles() {
    const fastenersInput = document.getElementById("streamline-fasteners");
    const parallelInput = document.getElementById("streamline-parallel");
    const standardizeInput = document.getElementById("streamline-standardize");

    fastenersInput.addEventListener("change", (e) => {
        currentState.streamlineOptions.fasteners = e.target.checked;
        updateResults();
    });

    parallelInput.addEventListener("change", (e) => {
        currentState.streamlineOptions.parallel = e.target.checked;
        updateResults();
    });

    standardizeInput.addEventListener("change", (e) => {
        currentState.streamlineOptions.standardize = e.target.checked;
        updateResults();
    });
}

function getOptimizedDowntime() {
    const internalTasks = currentState.tasks.filter(t => t.state === "internal");
    let baselineInternalTime = internalTasks.reduce((sum, t) => sum + t.duration, 0);

    if (currentState.streamlineOptions.fasteners) {
        baselineInternalTime *= 0.70;
    }
    if (currentState.streamlineOptions.standardize) {
        baselineInternalTime *= 0.80;
    }
    if (currentState.streamlineOptions.parallel) {
        baselineInternalTime *= 0.50;
    }

    return baselineInternalTime;
}

// Update Results and Render Dashboard
function updateResults() {
    const totalAll = currentState.tasks.reduce((sum, t) => sum + t.duration, 0);
    const caseData = CASES[currentState.selectedCaseKey];
    
    const origCase = ORIGINAL_CASES[currentState.selectedCaseKey];
    const origUnit = origCase.defaultTimeUnit || "minutes";
    const currentUnit = currentState.selectedTimeUnit;
    const initialInternalTime = origCase.tasks
        .filter(t => t.state === "internal")
        .reduce((sum, t) => sum + convertTimeUnit(t.duration, origUnit, currentUnit), 0);
        
    const finalStoppage = getOptimizedDowntime();
    
    // Percent Reduction
    const reductionPct = initialInternalTime > 0 
        ? ((initialInternalTime - finalStoppage) / initialInternalTime) * 100 
        : 0;

    // Capacity release calculation (downtime difference converted back to minutes)
    const releasedDiffInActiveUnit = Math.max(0, initialInternalTime - finalStoppage);
    const releasedMinutes = convertTimeUnit(releasedDiffInActiveUnit, currentUnit, "minutes");
    const releasesPerDay = releasedMinutes * 5; 
    const releasedTimeUnits = releasesPerDay / caseData.runRatePartTime;

    // Batch size optimization impact
    const initialBatch = caseData.batchBefore;
    const afterBatch = Math.max(1, Math.round(initialBatch * (finalStoppage / Math.max(initialInternalTime, 1))));

    const unitAbbr = getUnitAbbr();

    // Side mini KPIs
    document.getElementById("kpi-mini-pct").innerText = `${reductionPct.toFixed(1)}%`;
    document.getElementById("kpi-mini-progress").style.width = `${reductionPct}%`;
    document.getElementById("kpi-mini-time").innerText = `${initialInternalTime.toFixed(1)}${unitAbbr} &rarr; ${finalStoppage.toFixed(1)}${unitAbbr}`;

    // Step 4 widgets
    document.getElementById("step4-current-val").innerText = `${initialInternalTime.toFixed(1)} ${unitAbbr}`;
    document.getElementById("step4-future-val").innerText = `${finalStoppage.toFixed(1)} ${unitAbbr}`;

    // Segment comparison bars
    renderComparisonTimelines(initialInternalTime, finalStoppage);

    // Goal indicator
    const targetTime = caseData.targetTime;
    const alertBox = document.getElementById("smed-success-alert");
    if (alertBox) {
        if (finalStoppage <= targetTime) {
            alertBox.style.display = "flex";
            document.getElementById("target-reached-span").innerText = `${finalStoppage.toFixed(1)} ${unitAbbr}`;
        } else {
            alertBox.style.display = "none";
        }
    }

    // Results Dashboard Step 5
    document.getElementById("result-downtime").innerText = `${finalStoppage.toFixed(1)} ${unitAbbr}`;
    document.getElementById("result-downtime-change").innerText = `from ${initialInternalTime.toFixed(1)} ${unitAbbr} (-${reductionPct.toFixed(0)}%)`;

    const capacityValText = releasedTimeUnits > 10 
        ? `${Math.round(releasedTimeUnits)} units/day` 
        : `${releasedTimeUnits.toFixed(1)} procedures/day`;
    document.getElementById("result-capacity").innerText = capacityValText;
    document.getElementById("result-capacity-sub").innerText = `from released machine downtime of ${releasedDiffInActiveUnit.toFixed(1)} ${unitAbbr}`;

    document.getElementById("result-batch").innerText = `${afterBatch} units`;
    document.getElementById("result-batch-sub").innerText = `reduced from ${initialBatch} (-${(100 - (afterBatch/initialBatch*100)).toFixed(0)}% batch size)`;

    // Before/After comparison Table
    document.getElementById("table-before-time").innerText = `${initialInternalTime.toFixed(0)} ${unitAbbr}`;
    document.getElementById("table-after-time").innerText = `${finalStoppage.toFixed(1)} ${unitAbbr}`;
    document.getElementById("table-improve-time").innerText = `-${reductionPct.toFixed(1)}%`;

    document.getElementById("table-before-batch").innerText = `${initialBatch} units`;
    document.getElementById("table-after-batch").innerText = `${afterBatch} units`;
    document.getElementById("table-improve-batch").innerText = `-${(100 - (afterBatch/initialBatch*100)).toFixed(1)}%`;

    const pceBefore = caseData.pceBefore;
    const pceAfter = caseData.pceAfter;
    const pceMultiple = (pceAfter / pceBefore).toFixed(1);

    document.getElementById("table-before-pce").innerText = `${pceBefore.toFixed(3)}%`;
    document.getElementById("table-after-pce").innerText = `${pceAfter.toFixed(3)}%`;
    document.getElementById("table-improve-pce").innerText = `${pceMultiple}x Increase`;

    const leadTimeBefore = caseData.leadTimeBefore;
    const leadTimeAfter = caseData.leadTimeAfter;
    const ltImprove = ((leadTimeBefore - leadTimeAfter) / leadTimeBefore * 100).toFixed(1);

    document.getElementById("table-before-queue").innerText = `${leadTimeBefore} days`;
    document.getElementById("table-after-queue").innerText = `${leadTimeAfter} days`;
    document.getElementById("table-improve-queue").innerText = `-${ltImprove}%`;
}

function renderComparisonTimelines(currentVal, futureVal) {
    const currentContainer = document.getElementById("step4-current-segments");
    const futureContainer = document.getElementById("step4-future-segments");
    
    currentContainer.innerHTML = "";
    futureContainer.innerHTML = "";

    const maxVal = Math.max(currentVal, futureVal, 1);

    const currentPct = (currentVal / maxVal) * 100;
    const segmentCur = document.createElement("div");
    segmentCur.className = "timeline-segment segment-internal";
    segmentCur.style.width = `${currentPct}%`;
    currentContainer.appendChild(segmentCur);

    const futurePct = (futureVal / maxVal) * 100;
    const segmentFut = document.createElement("div");
    segmentFut.className = "timeline-segment segment-external";
    segmentFut.style.width = `${futurePct}%`;
    futureContainer.appendChild(segmentFut);
}

// Math Equations Rendering
function renderEquations() {
    const div = document.getElementById("latex-smed-formula");
    if (div) {
        div.innerHTML = `\\[ \\text{Economic Lot Size } (Q^*) \\propto \\sqrt{\\frac{\\text{Setup Time } (S)}{\\text{Carrying Cost } (H)}} \\]`;
    }
    
    if (typeof renderMathInElement === "function") {
        renderMathInElement(document.body, {
            delimiters: [
                {left: "$$", right: "$$", display: true},
                {left: "\\[", right: "\\]", display: true},
                {left: "\\(", right: "\\)", display: false}
            ]
        });
    }
}

// PDF Exporter
function initPdfBtn() {
    const btn = document.getElementById("pdf-export-btn");
    btn.addEventListener("click", () => {
        // Generate recommendations dynamically before export so they aren't blank
        const recList = document.getElementById("dynamic-recommendations-list");
        if (recList && recList.children.length === 0) {
            const genBtn = document.getElementById("generate-recommendations-btn");
            if (genBtn) genBtn.click();
        }

        const element = document.getElementById("pdf-content");
        element.classList.add("pdf-export-mode");

        const activeSection = document.querySelector(".section-view.active");
        const allSections = document.querySelectorAll(".section-view");
        
        // Canvas serialization to guarantee its visibility in exported html2pdf
        const canvas = document.getElementById("flow-canvas");
        let canvasImage = null;
        if (canvas) {
            canvasImage = document.createElement("img");
            canvasImage.src = canvas.toDataURL("image/png");
            canvasImage.style.width = "100%";
            canvasImage.style.height = "auto";
            canvasImage.className = "pdf-canvas-replacement";
            canvas.style.display = "none";
            canvas.parentElement.appendChild(canvasImage);
        }

        allSections.forEach(sec => {
            sec.style.display = "block";
            sec.style.opacity = "1";
        });

        const opt = {
            margin: 10,
            filename: `${CASES[currentState.selectedCaseKey].title.replace(/\s+/g, '_')}_SMED_Report.pdf`,
            image: { type: 'jpeg', quality: 0.98 },
            html2canvas: { scale: 2, useCORS: true, backgroundColor: "#ffffff" },
            jsPDF: { unit: 'mm', format: 'a4', orientation: 'portrait' }
        };

        html2pdf().set(opt).from(element).save().then(() => {
            element.classList.remove("pdf-export-mode");
            allSections.forEach(sec => {
                sec.style.display = "";
                sec.style.opacity = "";
            });
            if (canvas && canvasImage) {
                canvas.style.display = "block";
                canvasImage.remove();
            }
            activeSection.classList.add("active");
        });
    });
}



function initRecommendationsListener() {
    const btn = document.getElementById("generate-recommendations-btn");
    btn.addEventListener("click", () => {
        const container = document.getElementById("recommendations-results-container");
        const list = document.getElementById("dynamic-recommendations-list");
        list.innerHTML = "";

        const finalStoppage = getOptimizedDowntime();
        const origCase = ORIGINAL_CASES[currentState.selectedCaseKey];
        const origUnit = origCase.defaultTimeUnit || "minutes";
        const currentUnit = currentState.selectedTimeUnit;
        const initialInternalTime = origCase.tasks
            .filter(t => t.state === "internal")
            .reduce((sum, t) => sum + convertTimeUnit(t.duration, origUnit, currentUnit), 0);
        
        const reductionPct = initialInternalTime > 0 
            ? ((initialInternalTime - finalStoppage) / initialInternalTime) * 100 
            : 0;

        let recs = [];
        const caseKey = currentState.selectedCaseKey;

        // Contextual analysis 1: Has setup optimized under target?
        const targetTime = CASES[caseKey].targetTime;
        const unitAbbr = getUnitAbbr();

        if (finalStoppage <= targetTime) {
            recs.push(`🎉 <strong>Goal Achieved:</strong> Setup optimized to ${finalStoppage.toFixed(1)} ${unitAbbr} (Target: <= ${targetTime.toFixed(1)} ${unitAbbr}). This is a world-class single-digit changeover.`);
        } else {
            recs.push(`⚠️ <strong>Optimization Needed:</strong> Current setup of ${finalStoppage.toFixed(1)} ${unitAbbr} is above the target of ${targetTime.toFixed(1)} ${unitAbbr}. Go back to Step 3 and 4 to apply conversion and streamlining options.`);
        }

        // Contextual analysis 2: Industry-specific recommendations
        if (caseKey === "stamping") {
            recs.push(`🔩 <strong>Manufacturing Fastening Rule:</strong> The hex-bolt mold connections on your stamping platen take up ${convertTimeUnit(11, "minutes", currentUnit).toFixed(1)} ${unitAbbr} of internal bolting time. Replacing these bolts with slide-key U-washers or quick-action hydraulic clamps will directly streamline this stage.`);
            recs.push(`📏 <strong>Standardization Rule:</strong> Use offline pre-setting gauges to set mold height metrics. If the shut-height of the press is standardized, height adjustments are reduced to zero.`);
        } else if (caseKey === "hospital") {
            recs.push(`🩺 <strong>OR Sterile Setup Rule:</strong> Sterilization and tray placements take up ${convertTimeUnit(25, "minutes", currentUnit).toFixed(1)} ${unitAbbr} and ${convertTimeUnit(15, "minutes", currentUnit).toFixed(1)} ${unitAbbr} respectively. Staging surgical tools on pre-packed mobile trays outside the OR door allows you to wheel in sterile kits in under 30 seconds.`);
            recs.push(`👥 <strong>OR Parallelization Rule:</strong> Transition the OR nurse and anesthesiologist to work in parallel rather than sequentially. While one performs patient positioning, the other can run anesthesia calibrations concurrently.`);
        } else if (caseKey === "pitstop") {
            recs.push(`🏎️ <strong>Elite Performance Rule:</strong> Stand ready with tires in the pit lane. Synchronizing the tire carrier, wheel gun operator, and car jack crew to execute tasks in parallel is the key to shrinking pit stops under ${convertTimeUnit(3, "seconds", currentUnit).toFixed(1)} ${unitAbbr}.`);
        } else if (caseKey === "molding") {
            recs.push(`🧴 <strong>Molding Barrel Pre-heating:</strong> Barrel preheating takes ${convertTimeUnit(20, "minutes", currentUnit).toFixed(1)} ${unitAbbr} of internal stoppage. Implementing offline electric heating cartridges on molds before mounting drops pre-heating stop time to zero.`);
        } else if (caseKey === "bottling") {
            recs.push(`🥤 <strong>Bottling Calibration Rule:</strong> Calibrating fill sensors offline using standardized test jigs completely eliminates trial runs and capping adjustments.`);
        } else if (caseKey === "cnc") {
            recs.push(`🛠️ <strong>Precision Tooling Presets:</strong> Setting cutter offset indexes offline on laser presetter blocks reduces CNC setup tool height calibrations to seconds.`);
        } else if (caseKey === "aviation") {
            recs.push(`✈️ <strong>Turnaround Parallel Operations:</strong> Refueling and luggage offloading must run in parallel. Dedicating separate teams to cabin galleys and ground marshaling prevents serial task delays.`);
        } else if (caseKey === "hotel") {
            recs.push(`🏨 <strong>Housekeeping Pre-staging:</strong> Pre-staging room supplies and linen packets directly outside guest room doors prevents housekeepers from leaving rooms to fetch supplies.`);
        } else if (caseKey === "database") {
            recs.push(`🖥️ <strong>DevOps Release Automation:</strong> Pre-compiling schema code migrations and taking live backups outside the maintenance window cuts API downtime to under ${convertTimeUnit(5, "minutes", currentUnit).toFixed(1)} ${unitAbbr}.`);
        } else if (caseKey === "logistics") {
            recs.push(`📦 <strong>Logistics Station Standardization:</strong> Pre-staging carton sizes using gravity-fed bins pre-loaded by material handlers cuts box-fetch waste completely.`);
        } else if (caseKey === "custom") {
            recs.push(`⚙️ <strong>Custom Process Rule:</strong> For user-defined steps, audit your task prerequisites list. If tasks are sequential, look for opportunities to co-locate tools or run step-activities in parallel with a two-operator crew.`);
        }

        // Contextual analysis 3: Safety and Stoppage Constraints
        const internalTasks = currentState.tasks.filter(t => t.state === "internal");
        const safetyLocked = internalTasks.filter(t => t.constraint === "safety");
        if (safetyLocked.length > 0) {
            recs.push(`🛡️ <strong>Safety Hazards Detected:</strong> You have ${safetyLocked.length} internal tasks marked as Safety Locked. Recommendations: Implement structured LOTO (Lock-Out Tag-Out) checklists and pre-cool hot tooling before changeover starts to remove safety hazards during machine stoppage.`);
        }

        // Add to list
        recs.forEach(rec => {
            const li = document.createElement("li");
            li.innerHTML = rec;
            list.appendChild(li);
        });

        // Show panel
        container.style.display = "block";
    });
}

let canvasBlueprints = {
    showBlueprint: true,
    width: 1200,
    height: 750,
    undoStack: [],
    currentColor: "#1a73e8",
    currentSize: 3,
    currentTool: "free", // "free", "erase", "select", "connect"
    objects: [],
    connections: [],
    freehandLines: [],
    selectedObjectId: null,
    selectedConnectionId: null,
    
    // Interaction states
    isDrawing: false,
    draggedObjectId: null,
    dragOffset: { x: 0, y: 0 },
    connectionStartId: null,
    tempConnectionEnd: null
};

function initializeDefaultObjects() {
    const caseKey = currentState.selectedCaseKey;
    canvasBlueprints.objects = [];
    canvasBlueprints.connections = [];
    canvasBlueprints.freehandLines = [];
    canvasBlueprints.selectedObjectId = null;
    canvasBlueprints.selectedConnectionId = null;

    if (caseKey === "stamping") {
        canvasBlueprints.objects = [
            { id: "press", label: "Stamping Press", type: "machine", x: 450, y: 180, w: 200, h: 100 },
            { id: "rack", label: "Mold Storage Rack", type: "storage", x: 50, y: 80, w: 150, h: 70 },
            { id: "tooling", label: "Tooling Station", type: "storage", x: 50, y: 320, w: 150, h: 70 },
            { id: "operator", label: "Operator A", type: "operator", x: 250, y: 200, w: 100, h: 50 }
        ];
    } else if (caseKey === "hospital") {
        canvasBlueprints.objects = [
            { id: "table", label: "Operating Table", type: "machine", x: 380, y: 200, w: 180, h: 100 },
            { id: "anesthesia", label: "Anesthesia System", type: "machine", x: 80, y: 50, w: 140, h: 70 },
            { id: "sterile", label: "Sterile Trolley", type: "storage", x: 580, y: 50, w: 140, h: 70 },
            { id: "cleanup", label: "Cleanup Station", type: "storage", x: 80, y: 360, w: 140, h: 70 },
            { id: "nurse", label: "Scrub Nurse", type: "operator", x: 280, y: 150, w: 100, h: 50 }
        ];
    } else if (caseKey === "pitstop") {
        canvasBlueprints.objects = [
            { id: "chassis", label: "F1 Car Chassis", type: "machine", x: 260, y: 210, w: 280, h: 80 },
            { id: "fjack", label: "Front Jack Crew", type: "operator", x: 100, y: 225, w: 110, h: 50 },
            { id: "rjack", label: "Rear Jack Crew", type: "operator", x: 590, y: 225, w: 110, h: 50 },
            { id: "gun_l", label: "Wheel Gun Station", type: "machine", x: 345, y: 70, w: 120, h: 50 }
        ];
    } else if (caseKey === "molding") {
        canvasBlueprints.objects = [
            { id: "press", label: "Molding Press", type: "machine", x: 420, y: 170, w: 200, h: 100 },
            { id: "storage", label: "Mold Storage Rack", type: "storage", x: 60, y: 70, w: 160, h: 70 },
            { id: "hopper", label: "Resin Hopper", type: "storage", x: 60, y: 330, w: 160, h: 70 },
            { id: "op", label: "Molding Operator", type: "operator", x: 280, y: 200, w: 110, h: 50 }
        ];
    } else if (caseKey === "bottling") {
        canvasBlueprints.objects = [
            { id: "filler", label: "Filling & Capper", type: "machine", x: 420, y: 160, w: 200, h: 100 },
            { id: "spindles", label: "Label Spindles", type: "storage", x: 60, y: 60, w: 150, h: 70 },
            { id: "cleaner", label: "CIP Flush Station", type: "storage", x: 60, y: 340, w: 150, h: 70 },
            { id: "op", label: "Bottling Tech", type: "operator", x: 270, y: 210, w: 110, h: 50 }
        ];
    } else if (caseKey === "cnc") {
        canvasBlueprints.objects = [
            { id: "mill", label: "CNC Mill Vise", type: "machine", x: 420, y: 160, w: 200, h: 100 },
            { id: "toolholder", label: "Tool Carousel", type: "storage", x: 80, y: 60, w: 150, h: 70 },
            { id: "billets", label: "Raw Billets Storage", type: "storage", x: 80, y: 320, w: 150, h: 70 },
            { id: "machinist", label: "Machinist A", type: "operator", x: 270, y: 200, w: 110, h: 50 }
        ];
    } else if (caseKey === "aviation") {
        canvasBlueprints.objects = [
            { id: "door", label: "Jet Bridge Doorway", type: "machine", x: 420, y: 170, w: 180, h: 80 },
            { id: "fuel", label: "Fueling Truck Zone", type: "storage", x: 60, y: 60, w: 160, h: 70 },
            { id: "luggage", label: "Luggage Tractor", type: "storage", x: 60, y: 320, w: 160, h: 70 },
            { id: "crew", label: "Gate Ground Marshall", type: "operator", x: 260, y: 210, w: 120, h: 50 }
        ];
    } else if (caseKey === "hotel") {
        canvasBlueprints.objects = [
            { id: "restroom", label: "Bathroom / Toilet", type: "machine", x: 400, y: 150, w: 180, h: 90 },
            { id: "bed", label: "Bed Linen Setup", type: "machine", x: 600, y: 160, w: 160, h: 90 },
            { id: "cart_dirty", label: "Laundry Bin cart", type: "storage", x: 60, y: 60, w: 160, h: 70 },
            { id: "cart_clean", label: "Housekeeper Cart", type: "storage", x: 60, y: 320, w: 160, h: 70 },
            { id: "keeper", label: "Room Cleaner", type: "operator", x: 250, y: 210, w: 110, h: 50 }
        ];
    } else if (caseKey === "database") {
        canvasBlueprints.objects = [
            { id: "server", label: "Production Database", type: "machine", x: 420, y: 160, w: 180, h: 100 },
            { id: "backup", label: "Transaction Backup", type: "storage", x: 60, y: 60, w: 160, h: 70 },
            { id: "staging", label: "Staging Replica", type: "storage", x: 60, y: 320, w: 160, h: 70 },
            { id: "devops", label: "DevOps Engineer", type: "operator", x: 260, y: 210, w: 120, h: 50 }
        ];
    } else if (caseKey === "logistics") {
        canvasBlueprints.objects = [
            { id: "table", label: "Packing Station Table", type: "machine", x: 420, y: 160, w: 200, h: 100 },
            { id: "boxcart", label: "Box carton Racks", type: "storage", x: 60, y: 60, w: 160, h: 70 },
            { id: "paper", label: "Packing Tape Dispenser", type: "storage", x: 60, y: 320, w: 160, h: 70 },
            { id: "packer", label: "Associate packer", type: "operator", x: 260, y: 210, w: 120, h: 50 }
        ];
    } else if (caseKey === "custom") {
        canvasBlueprints.objects = [
            { id: "op", label: "Primary Operator", type: "operator", x: 100, y: 120, w: 120, h: 50 },
            { id: "station", label: "Main Station", type: "machine", x: 320, y: 180, w: 150, h: 80 }
        ];
    } else {
        canvasBlueprints.objects = [];
    }

    // Auto-populate relevant process step nodes and sequence arrows for the chosen case
    const tasks = currentState.tasks || [];
    if (tasks.length > 0) {
        tasks.forEach((task, idx) => {
            const col = idx % 4;
            const row = Math.floor(idx / 4);
            const x = 50 + col * 280;
            const y = 485 + row * 75;
            canvasBlueprints.objects.push({
                id: `task_${task.id}`,
                label: `${idx + 1}. ${task.name}`,
                type: "label",
                x: x,
                y: y,
                w: 240,
                h: 48
            });
            if (idx > 0) {
                canvasBlueprints.connections.push({
                    id: `conn_task_${idx}`,
                    fromId: `task_${tasks[idx - 1].id}`,
                    toId: `task_${task.id}`
                });
            }
        });
    }
}

function initFlowCanvas() {
    const canvas = document.getElementById("flow-canvas");
    if (!canvas) return;
    const ctx = canvas.getContext("2d");

    // Initialize with stored state size or premium defaults
    canvas.width = canvasBlueprints.width || 1200;
    canvas.height = canvasBlueprints.height || 750;

    // Load defaults if empty
    if (canvasBlueprints.objects.length === 0) {
        initializeDefaultObjects();
    }

    saveCanvasState();
    redrawAllCanvas();

    // Listeners for mouse/drag drawing operations
    canvas.addEventListener("mousedown", handleMouseDown);
    canvas.addEventListener("mousemove", handleMouseMove);
    canvas.addEventListener("mouseup", handleMouseUp);
    canvas.addEventListener("mouseleave", handleMouseUp);

    // Touch support
    canvas.addEventListener("touchstart", (e) => {
        if (e.touches.length !== 1) return;
        const rect = canvas.getBoundingClientRect();
        const touchX = e.touches[0].clientX - rect.left;
        const touchY = e.touches[0].clientY - rect.top;
        simulatePointerDown(touchX, touchY);
    });

    canvas.addEventListener("touchmove", (e) => {
        if (e.touches.length !== 1) return;
        e.preventDefault();
        const rect = canvas.getBoundingClientRect();
        const touchX = e.touches[0].clientX - rect.left;
        const touchY = e.touches[0].clientY - rect.top;
        simulatePointerMove(touchX, touchY);
    });

    canvas.addEventListener("touchend", () => {
        simulatePointerUp();
    });

    // Toolbar swatches selector
    const swatches = document.querySelectorAll(".color-swatches .swatch");
    swatches.forEach(sw => {
        sw.addEventListener("click", () => {
            swatches.forEach(s => s.classList.remove("active"));
            sw.classList.add("active");
            canvasBlueprints.currentColor = sw.getAttribute("data-color");
        });
    });

    // Brush size selectors
    const brushBtns = document.querySelectorAll(".brush-sizes .brush-btn");
    brushBtns.forEach(btn => {
        btn.addEventListener("click", () => {
            brushBtns.forEach(b => b.classList.remove("active"));
            btn.classList.add("active");
            canvasBlueprints.currentSize = parseInt(btn.getAttribute("data-size"));
        });
    });

    // Tool modes selectors
    const toolBtns = document.querySelectorAll(".tool-modes .tool-btn");
    toolBtns.forEach(btn => {
        btn.addEventListener("click", () => {
            toolBtns.forEach(b => b.classList.remove("active"));
            btn.classList.add("active");
            canvasBlueprints.currentTool = btn.getAttribute("data-tool");
            
            // Clear connections draft if switching modes
            canvasBlueprints.connectionStartId = null;
            canvasBlueprints.tempConnectionEnd = null;
            redrawAllCanvas();
        });
    });

    // Adding dynamic nodes
    const addNodeBtns = document.querySelectorAll(".add-node-btn");
    addNodeBtns.forEach(btn => {
        btn.addEventListener("click", () => {
            const type = btn.getAttribute("data-type");
            const typeLabel = type.charAt(0).toUpperCase() + type.slice(1);
            const label = prompt(`Enter name/label for the new ${typeLabel}:`, `New ${typeLabel}`);
            
            if (label && label.trim() !== "") {
                const node = {
                    id: "obj_" + Date.now(),
                    label: label.trim(),
                    type: type,
                    x: 150 + Math.random() * 100,
                    y: 150 + Math.random() * 100,
                    w: type === "operator" ? 100 : (type === "machine" ? 140 : (type === "text" ? Math.max(80, label.trim().length * 8 + 16) : 120)),
                    h: type === "label" ? 40 : (type === "text" ? 28 : 60)
                };
                
                canvasBlueprints.objects.push(node);
                saveCanvasState();
                redrawAllCanvas();
            }
        });
    });

    // Edit Selected Node Text
    const editBtn = document.getElementById("edit-node-text-btn");
    editBtn.addEventListener("click", () => {
        if (canvasBlueprints.selectedObjectId) {
            const obj = canvasBlueprints.objects.find(o => o.id === canvasBlueprints.selectedObjectId);
            if (obj) {
                const newLabel = prompt(`Edit name/label for the node:`, obj.label);
                if (newLabel && newLabel.trim() !== "") {
                    obj.label = newLabel.trim();
                    if (obj.type === "text") {
                        obj.w = Math.max(80, obj.label.length * 8 + 16);
                    }
                    saveCanvasState();
                    redrawAllCanvas();
                }
            }
        }
    });

    // Remove selected element
    const deleteBtn = document.getElementById("delete-selected-btn");
    deleteBtn.addEventListener("click", () => {
        if (canvasBlueprints.selectedObjectId) {
            // Delete node
            canvasBlueprints.objects = canvasBlueprints.objects.filter(o => o.id !== canvasBlueprints.selectedObjectId);
            // Delete associated links
            canvasBlueprints.connections = canvasBlueprints.connections.filter(
                c => c.fromId !== canvasBlueprints.selectedObjectId && c.toId !== canvasBlueprints.selectedObjectId
            );
            canvasBlueprints.selectedObjectId = null;
            deleteBtn.style.display = "none";
            editBtn.style.display = "none";
            saveCanvasState();
            redrawAllCanvas();
        } else if (canvasBlueprints.selectedConnectionId) {
            // Delete connection link
            canvasBlueprints.connections = canvasBlueprints.connections.filter(c => c.id !== canvasBlueprints.selectedConnectionId);
            canvasBlueprints.selectedConnectionId = null;
            deleteBtn.style.display = "none";
            editBtn.style.display = "none";
            saveCanvasState();
            redrawAllCanvas();
        }
    });

    // Clear Canvas
    document.getElementById("clear-canvas-btn").addEventListener("click", () => {
        if (confirm("Are you sure you want to clear the sketch pathways and links? Blueprint machines will remain.")) {
            canvasBlueprints.freehandLines = [];
            canvasBlueprints.connections = [];
            canvasBlueprints.selectedObjectId = null;
            canvasBlueprints.selectedConnectionId = null;
            document.getElementById("delete-selected-btn").style.display = "none";
            document.getElementById("edit-node-text-btn").style.display = "none";
            saveCanvasState();
            redrawAllCanvas();
        }
    });

    // Undo Actions
    document.getElementById("undo-canvas-btn").addEventListener("click", () => {
        if (canvasBlueprints.undoStack.length > 1) {
            canvasBlueprints.undoStack.pop(); // Pop current state
            const prevState = canvasBlueprints.undoStack[canvasBlueprints.undoStack.length - 1];
            restoreState(prevState);
            redrawAllCanvas();
        }
    });

    // Toggle blueprint background
    document.getElementById("toggle-blueprint-btn").addEventListener("click", () => {
        canvasBlueprints.showBlueprint = !canvasBlueprints.showBlueprint;
        const btn = document.getElementById("toggle-blueprint-btn");
        const span = btn.querySelector("span");
        if (canvasBlueprints.showBlueprint) {
            span.innerText = "Hide Blueprint Layout";
            btn.style.color = "var(--primary)";
        } else {
            span.innerText = "Show Blueprint Layout";
            btn.style.color = "";
        }
        redrawAllCanvas();
    });

    // Save sketch
    document.getElementById("save-canvas-btn").addEventListener("click", () => {
        alert("Process Flow Spaghetti Sketch locked successfully. This layout has been cached to memory.");
    });

    // Grid Size Resizing Listeners
    document.getElementById("resize-w-minus").addEventListener("click", () => {
        canvasBlueprints.width = Math.max(600, (canvasBlueprints.width || 1200) - 200);
        canvas.width = canvasBlueprints.width;
        saveCanvasState();
        redrawAllCanvas();
    });
    document.getElementById("resize-w-plus").addEventListener("click", () => {
        canvasBlueprints.width = (canvasBlueprints.width || 1200) + 200;
        canvas.width = canvasBlueprints.width;
        saveCanvasState();
        redrawAllCanvas();
    });
    document.getElementById("resize-h-minus").addEventListener("click", () => {
        canvasBlueprints.height = Math.max(400, (canvasBlueprints.height || 750) - 150);
        canvas.height = canvasBlueprints.height;
        saveCanvasState();
        redrawAllCanvas();
    });
    document.getElementById("resize-h-plus").addEventListener("click", () => {
        canvasBlueprints.height = (canvasBlueprints.height || 750) + 150;
        canvas.height = canvasBlueprints.height;
        saveCanvasState();
        redrawAllCanvas();
    });

    // Interaction functions
    function handleMouseDown(e) {
        const rect = canvas.getBoundingClientRect();
        const mX = e.clientX - rect.left;
        const mY = e.clientY - rect.top;
        simulatePointerDown(mX, mY);
    }

    function handleMouseMove(e) {
        const rect = canvas.getBoundingClientRect();
        const mX = e.clientX - rect.left;
        const mY = e.clientY - rect.top;
        simulatePointerMove(mX, mY);
    }

    function handleMouseUp() {
        simulatePointerUp();
    }

    function simulatePointerDown(x, y) {
        const clickedObj = getObjectAt(x, y);
        const clickedConn = getConnectionAt(x, y);
        const deleteBtn = document.getElementById("delete-selected-btn");
        const editBtn = document.getElementById("edit-node-text-btn");

        if (clickedObj) {
            canvasBlueprints.selectedObjectId = clickedObj.id;
            canvasBlueprints.selectedConnectionId = null;
            deleteBtn.style.display = "inline-flex";
            editBtn.style.display = "inline-flex";

            if (canvasBlueprints.currentTool === "select") {
                canvasBlueprints.draggedObjectId = clickedObj.id;
                canvasBlueprints.dragOffset = { x: x - clickedObj.x, y: y - clickedObj.y };
            } else if (canvasBlueprints.currentTool === "connect") {
                canvasBlueprints.connectionStartId = clickedObj.id;
                canvasBlueprints.tempConnectionEnd = { x: x, y: y };
            }
            redrawAllCanvas();
            return;
        } else if (clickedConn) {
            canvasBlueprints.selectedConnectionId = clickedConn.id;
            canvasBlueprints.selectedObjectId = null;
            deleteBtn.style.display = "inline-flex";
            editBtn.style.display = "none";
            redrawAllCanvas();
            return;
        }

        // Clicked empty area
        canvasBlueprints.selectedObjectId = null;
        canvasBlueprints.selectedConnectionId = null;
        deleteBtn.style.display = "none";
        editBtn.style.display = "none";

        if (canvasBlueprints.currentTool === "free") {
            canvasBlueprints.isDrawing = true;
            canvasBlueprints.freehandLines.push({
                points: [{ x: x, y: y }],
                color: canvasBlueprints.currentColor,
                size: canvasBlueprints.currentSize
            });
        } else if (canvasBlueprints.currentTool === "erase") {
            canvasBlueprints.isDrawing = true;
            erasePathsNear(x, y);
        }
        redrawAllCanvas();
    }

    function simulatePointerMove(x, y) {
        if (canvasBlueprints.draggedObjectId && canvasBlueprints.currentTool === "select") {
            const obj = canvasBlueprints.objects.find(o => o.id === canvasBlueprints.draggedObjectId);
            if (obj) {
                obj.x = Math.max(10, Math.min(canvas.width - obj.w - 10, x - canvasBlueprints.dragOffset.x));
                obj.y = Math.max(10, Math.min(canvas.height - obj.h - 10, y - canvasBlueprints.dragOffset.y));
                redrawAllCanvas();
            }
        } else if (canvasBlueprints.connectionStartId && canvasBlueprints.currentTool === "connect") {
            canvasBlueprints.tempConnectionEnd = { x: x, y: y };
            redrawAllCanvas();
        } else if (canvasBlueprints.isDrawing && canvasBlueprints.currentTool === "free") {
            const currentLine = canvasBlueprints.freehandLines[canvasBlueprints.freehandLines.length - 1];
            if (currentLine) {
                currentLine.points.push({ x: x, y: y });
                redrawAllCanvas();
            }
        } else if (canvasBlueprints.isDrawing && canvasBlueprints.currentTool === "erase") {
            erasePathsNear(x, y);
            redrawAllCanvas();
        }
    }

    function simulatePointerUp() {
        if (canvasBlueprints.draggedObjectId) {
            canvasBlueprints.draggedObjectId = null;
            saveCanvasState();
        }
        if (canvasBlueprints.connectionStartId) {
            if (canvasBlueprints.tempConnectionEnd) {
                const targetObj = getObjectAt(canvasBlueprints.tempConnectionEnd.x, canvasBlueprints.tempConnectionEnd.y);
                if (targetObj && targetObj.id !== canvasBlueprints.connectionStartId) {
                    // Prevent duplicate links
                    const exists = canvasBlueprints.connections.some(
                        c => c.fromId === canvasBlueprints.connectionStartId && c.toId === targetObj.id
                    );
                    if (!exists) {
                        canvasBlueprints.connections.push({
                            id: "conn_" + Date.now(),
                            fromId: canvasBlueprints.connectionStartId,
                            toId: targetObj.id
                        });
                        saveCanvasState();
                    }
                }
            }
            canvasBlueprints.connectionStartId = null;
            canvasBlueprints.tempConnectionEnd = null;
            redrawAllCanvas();
        }
        if (canvasBlueprints.isDrawing) {
            canvasBlueprints.isDrawing = false;
            saveCanvasState();
        }
    }

    function getObjectAt(x, y) {
        // Iterate backwards to select top object first
        for (let i = canvasBlueprints.objects.length - 1; i >= 0; i--) {
            const obj = canvasBlueprints.objects[i];
            if (x >= obj.x && x <= obj.x + obj.w && y >= obj.y && y <= obj.y + obj.h) {
                return obj;
            }
        }
        return null;
    }

    function getConnectionAt(x, y) {
        // Check if cursor is near connection arrow line segments
        for (let conn of canvasBlueprints.connections) {
            const from = canvasBlueprints.objects.find(o => o.id === conn.fromId);
            const to = canvasBlueprints.objects.find(o => o.id === conn.toId);
            if (from && to) {
                const fromX = from.x + from.w / 2;
                const fromY = from.y + from.h / 2;
                const toX = to.x + to.w / 2;
                const toY = to.y + to.h / 2;
                
                // Distance from point to line segment formula
                const A = x - fromX;
                const B = y - fromY;
                const C = toX - fromX;
                const D = toY - fromY;
                const dot = A * C + B * D;
                const lenSq = C * C + D * D;
                let param = -1;
                if (lenSq !== 0) param = dot / lenSq;
                
                let xx, yy;
                if (param < 0) {
                    xx = fromX;
                    yy = fromY;
                } else if (param > 1) {
                    xx = toX;
                    yy = toY;
                } else {
                    xx = fromX + param * C;
                    yy = fromY + param * D;
                }
                
                const distance = Math.sqrt((x - xx) * (x - xx) + (y - yy) * (y - yy));
                if (distance < 10) {
                    return conn;
                }
            }
        }
        return null;
    }

    function erasePathsNear(x, y) {
        const eraseRadius = 18;
        // Erase freehand points. If a line is touched, we remove it.
        canvasBlueprints.freehandLines = canvasBlueprints.freehandLines.filter(line => {
            const hit = line.points.some(pt => {
                const dist = Math.sqrt((pt.x - x) * (pt.x - x) + (pt.y - y) * (pt.y - y));
                return dist < eraseRadius;
            });
            return !hit;
        });
    }
}

function saveCanvasState() {
    const snapshot = {
        objects: JSON.parse(JSON.stringify(canvasBlueprints.objects)),
        connections: JSON.parse(JSON.stringify(canvasBlueprints.connections)),
        freehandLines: JSON.parse(JSON.stringify(canvasBlueprints.freehandLines))
    };
    canvasBlueprints.undoStack.push(snapshot);
    if (canvasBlueprints.undoStack.length > 20) {
        canvasBlueprints.undoStack.shift();
    }
}

function restoreState(state) {
    if (!state) return;
    canvasBlueprints.objects = JSON.parse(JSON.stringify(state.objects));
    canvasBlueprints.connections = JSON.parse(JSON.stringify(state.connections));
    canvasBlueprints.freehandLines = JSON.parse(JSON.stringify(state.freehandLines));
}

function redrawAllCanvas() {
    const canvas = document.getElementById("flow-canvas");
    if (!canvas) return;
    const ctx = canvas.getContext("2d");
    
    // Clear
    ctx.fillStyle = "#ffffff";
    ctx.fillRect(0, 0, canvas.width, canvas.height);
    
    // 1. Draw Blueprint Background layout
    if (canvasBlueprints.showBlueprint) {
        renderBlueprintFloorplan();
    }

    // 2. Draw Connection Link Arrows on Boundaries
    canvasBlueprints.connections.forEach(conn => {
        const from = canvasBlueprints.objects.find(o => o.id === conn.fromId);
        const to = canvasBlueprints.objects.find(o => o.id === conn.toId);
        if (from && to) {
            const pts = getArrowPoints(from, to);
            const isSelected = canvasBlueprints.selectedConnectionId === conn.id;
            drawArrow(ctx, pts.start.x, pts.start.y, pts.end.x, pts.end.y, isSelected ? "#ea4335" : "#334155", isSelected ? 4 : 2.5);
        }
    });

    // Draw active temporary connection line starting at boundary
    if (canvasBlueprints.connectionStartId && canvasBlueprints.tempConnectionEnd) {
        const startNode = canvasBlueprints.objects.find(o => o.id === canvasBlueprints.connectionStartId);
        if (startNode) {
            const startPt = getRectIntersection(canvasBlueprints.tempConnectionEnd.x, canvasBlueprints.tempConnectionEnd.y, startNode);
            drawArrow(ctx, startPt.x, startPt.y, canvasBlueprints.tempConnectionEnd.x, canvasBlueprints.tempConnectionEnd.y, "#cbd5e1", 2, true);
        }
    }

    // 3. Draw Nodes/Objects
    canvasBlueprints.objects.forEach(obj => {
        drawNode(ctx, obj);
    });

    // 4. Draw Freehand Lines
    canvasBlueprints.freehandLines.forEach(line => {
        if (line.points.length < 2) return;
        ctx.save();
        ctx.strokeStyle = line.color;
        ctx.lineWidth = line.size;
        ctx.lineCap = "round";
        ctx.lineJoin = "round";
        
        ctx.beginPath();
        ctx.moveTo(line.points[0].x, line.points[0].y);
        for (let i = 1; i < line.points.length; i++) {
            ctx.lineTo(line.points[i].x, line.points[i].y);
        }
        ctx.stroke();
        ctx.restore();
    });
}

function drawNode(ctx, obj) {
    const isSelected = canvasBlueprints.selectedObjectId === obj.id;
    
    ctx.save();
    
    if (obj.type === "text") {
        if (isSelected) {
            ctx.strokeStyle = "#ea4335";
            ctx.lineWidth = 1.5;
            ctx.setLineDash([4, 4]);
            ctx.strokeRect(obj.x, obj.y, obj.w, obj.h);
        } else {
            ctx.strokeStyle = "rgba(148, 163, 184, 0.4)";
            ctx.lineWidth = 1;
            ctx.setLineDash([2, 2]);
            ctx.strokeRect(obj.x, obj.y, obj.w, obj.h);
        }
        ctx.fillStyle = "#0f172a";
        ctx.font = "bold 13px 'Inter', sans-serif";
        ctx.fillText(obj.label, obj.x + 8, obj.y + 18);
        ctx.restore();
        return;
    }
    
    // Choose colors based on node type
    let strokeColor = "#475569";
    let fillColor = "rgba(71, 85, 105, 0.12)";
    let icon = "⚙️";
    
    if (obj.type === "operator") {
        strokeColor = "#16a34a";
        fillColor = "rgba(22, 163, 74, 0.15)";
        icon = "👤";
    } else if (obj.type === "machine") {
        strokeColor = "#1e293b";
        fillColor = "rgba(30, 41, 59, 0.12)";
        icon = "⚙️";
    } else if (obj.type === "storage") {
        strokeColor = "#2563eb";
        fillColor = "rgba(37, 99, 235, 0.15)";
        icon = "📦";
    } else if (obj.type === "label") {
        strokeColor = "#d97706";
        fillColor = "rgba(217, 119, 6, 0.15)";
        icon = "🏷️";
    }

    // Draw box border with rounded corners
    ctx.lineWidth = isSelected ? 3 : 1.8;
    ctx.strokeStyle = isSelected ? "#ea4335" : strokeColor;
    ctx.fillStyle = fillColor;

    // Rounded rectangle path
    const radius = 6;
    ctx.beginPath();
    ctx.moveTo(obj.x + radius, obj.y);
    ctx.lineTo(obj.x + obj.w - radius, obj.y);
    ctx.quadraticCurveTo(obj.x + obj.w, obj.y, obj.x + obj.w, obj.y + radius);
    ctx.lineTo(obj.x + obj.w, obj.y + obj.h - radius);
    ctx.quadraticCurveTo(obj.x + obj.w, obj.y + obj.h, obj.x + obj.w - radius, obj.y + obj.h);
    ctx.lineTo(obj.x + radius, obj.y + obj.h);
    ctx.quadraticCurveTo(obj.x, obj.y + obj.h, obj.x, obj.y + obj.h - radius);
    ctx.lineTo(obj.x, obj.y + radius);
    ctx.quadraticCurveTo(obj.x, obj.y, obj.x + radius, obj.y);
    ctx.closePath();
    ctx.fill();
    ctx.stroke();

    // Render Icon and Labels - Force high-contrast text color
    ctx.fillStyle = isSelected ? "#ea4335" : "#0f172a";
    ctx.font = "bold 12px 'Inter', sans-serif";
    ctx.fillText(`${icon} ${obj.label}`, obj.x + 10, obj.y + 24);
    
    ctx.fillStyle = isSelected ? "#ea4335" : "#475569";
    ctx.font = "bold 10px 'Inter', sans-serif";
    ctx.fillText(obj.type.toUpperCase(), obj.x + 10, obj.y + 44);
    ctx.restore();
}

function getRectIntersection(fromX, fromY, rect) {
    const toX = rect.x + rect.w / 2;
    const toY = rect.y + rect.h / 2;
    
    const dx = toX - fromX;
    const dy = toY - fromY;
    
    if (dx === 0) {
        return {
            x: toX,
            y: fromY < toY ? rect.y : rect.y + rect.h
        };
    }
    
    if (dy === 0) {
        return {
            x: fromX < toX ? rect.x : rect.x + rect.w,
            y: toY
        };
    }
    
    const slope = dy / dx;
    
    // Left edge (x = rect.x)
    let yLeft = fromY + (rect.x - fromX) * slope;
    if (yLeft >= rect.y && yLeft <= rect.y + rect.h && fromX < toX) {
        return { x: rect.x, y: yLeft };
    }
    
    // Right edge (x = rect.x + rect.w)
    let yRight = fromY + (rect.x + rect.w - fromX) * slope;
    if (yRight >= rect.y && yRight <= rect.y + rect.h && fromX > toX) {
        return { x: rect.x + rect.w, y: yRight };
    }
    
    // Top edge (y = rect.y)
    let xTop = fromX + (rect.y - fromY) / slope;
    if (xTop >= rect.x && xTop <= rect.x + rect.w && fromY < toY) {
        return { x: xTop, y: rect.y };
    }
    
    // Bottom edge (y = rect.y + rect.h)
    let xBottom = fromX + (rect.y + rect.h - fromY) / slope;
    if (xBottom >= rect.x && xBottom <= rect.x + rect.w && fromY > toY) {
        return { x: xBottom, y: rect.y + rect.h };
    }
    
    return { x: toX, y: toY };
}

function getArrowPoints(from, to) {
    const fromCenterX = from.x + from.w / 2;
    const fromCenterY = from.y + from.h / 2;
    const toCenterX = to.x + to.w / 2;
    const toCenterY = to.y + to.h / 2;
    
    const endPoint = getRectIntersection(fromCenterX, fromCenterY, to);
    const startPoint = getRectIntersection(toCenterX, toCenterY, from);
    
    return { start: startPoint, end: endPoint };
}

function drawArrow(ctx, fromX, fromY, toX, toY, color = "#64748b", width = 2, isDotted = false) {
    const headlen = 10;
    const dx = toX - fromX;
    const dy = toY - fromY;
    const dist = Math.sqrt(dx * dx + dy * dy);
    
    if (dist < 5) return;
    
    const angle = Math.atan2(dy, dx);
    
    ctx.save();
    ctx.strokeStyle = color;
    ctx.fillStyle = color;
    ctx.lineWidth = width;
    
    if (isDotted) {
        ctx.setLineDash([4, 4]);
    }
    
    // Line path
    ctx.beginPath();
    ctx.moveTo(fromX, fromY);
    ctx.lineTo(toX, toY);
    ctx.stroke();
    
    // Arrowhead shape
    ctx.setLineDash([]);
    ctx.beginPath();
    ctx.moveTo(toX, toY);
    ctx.lineTo(toX - headlen * Math.cos(angle - Math.PI / 6), toY - headlen * Math.sin(angle - Math.PI / 6));
    ctx.lineTo(toX - headlen * Math.cos(angle + Math.PI / 6), toY - headlen * Math.sin(angle + Math.PI / 6));
    ctx.closePath();
    ctx.fill();
    ctx.restore();
}

function renderBlueprintFloorplan() {
    const canvas = document.getElementById("flow-canvas");
    if (!canvas) return;
    const ctx = canvas.getContext("2d");
    const caseKey = currentState.selectedCaseKey;
    const width = canvas.width;
    const height = canvas.height;

    ctx.save();
    ctx.strokeStyle = "#e2e8f0";
    ctx.lineWidth = 1;

    // Draw generic floor grid for standard feel
    for (let x = 0; x < width; x += 50) {
        ctx.beginPath();
        ctx.moveTo(x, 0);
        ctx.lineTo(x, height);
        ctx.stroke();
    }
    for (let y = 0; y < height; y += 50) {
        ctx.beginPath();
        ctx.moveTo(0, y);
        ctx.lineTo(width, y);
        ctx.stroke();
    }

    ctx.font = "bold 13px 'Inter', sans-serif";
    ctx.fillStyle = "#94a3b8";

    if (caseKey === "stamping") {
        ctx.fillText("🏭 Cycle Factory Floor Layout", 20, 30);
    } else if (caseKey === "hospital") {
        ctx.fillText("🏥 Sterile Clinic Room Blueprint", 20, 30);
    } else if (caseKey === "pitstop") {
        ctx.fillText("🏎️ Pit Lane Allocation Slot Grid", 20, 30);
    } else if (caseKey === "molding") {
        ctx.fillText("🧴 Injection Molding Shopfloor Layout", 20, 30);
    } else if (caseKey === "bottling") {
        ctx.fillText("🥤 Soda Bottling Pipeline Blueprint", 20, 30);
    } else if (caseKey === "cnc") {
        ctx.fillText("🛠️ CNC Vise Milling Shopfloor Grid", 20, 30);
    } else if (caseKey === "aviation") {
        ctx.fillText("✈️ Airport Terminal Gate Layout", 20, 30);
    } else if (caseKey === "hotel") {
        ctx.fillText("🏨 Suite Room Cleaning Guide Blueprint", 20, 30);
    } else if (caseKey === "database") {
        ctx.fillText("🖥️ Cloud Infrastructure cluster Node Map", 20, 30);
    } else if (caseKey === "logistics") {
        ctx.fillText("📦 E-Commerce Packing Station layout", 20, 30);
    } else {
        ctx.fillText("⚙️ Custom Production Cell Sandbox", 20, 30);
    }

    ctx.restore();
}


