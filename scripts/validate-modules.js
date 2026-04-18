/**
 * Per-module validation: ensures every project has valid task validation
 * and that module completion can be computed correctly.
 * Run from repo root: node scripts/validate-modules.js
 */

const fs = require("fs");
const path = require("path");

const CONTENT_DIR = path.join(__dirname, "..", "content");
const MODULES_INDEX = path.join(CONTENT_DIR, "modules", "index.json");

const VALID_TASK_VALIDATION_TYPES = new Set([
  "manual_check",
  "file_exists",
  "command",
  "file_contains_all",
  "file_contains_any",
  "file_contains", // legacy alias for single-pattern file_contains_any
]);

function loadJSON(filePath) {
  if (!fs.existsSync(filePath)) return null;
  try {
    return JSON.parse(fs.readFileSync(filePath, "utf-8"));
  } catch (e) {
    return null;
  }
}

function getProjectPathsFromSubtopic(moduleId, subtopic, moduleData) {
  const raw = subtopic.projects ?? [];
  return raw.map((p) => {
    if (typeof p === "string") return p;
    return `${moduleId}/${subtopic.id}/${p.id}`;
  });
}

/**
 * A task is valid if it has checkText (current app model: no in-app verification)
 * or the legacy validation object with a valid type.
 */
function validateTaskValidation(task, projectId, taskIndex) {
  const errors = [];
  const hasCheckText = task.checkText != null && String(task.checkText).trim() !== "";
  const v = task.validation;
  if (hasCheckText) {
    return errors;
  }
  if (!v) {
    errors.push(`Task ${taskIndex + 1} (${task.id}): missing checkText or validation`);
    return errors;
  }
  if (!v.type || typeof v.type !== "string") {
    errors.push(`Task ${taskIndex + 1} (${task.id}): validation.type required`);
    return errors;
  }
  if (!VALID_TASK_VALIDATION_TYPES.has(v.type)) {
    errors.push(`Task ${taskIndex + 1} (${task.id}): unknown validation type "${v.type}"`);
  }
  if (v.type === "file_exists" && v.value == null) {
    errors.push(`Task ${taskIndex + 1} (${task.id}): file_exists requires value (filename)`);
  }
  if (v.type === "command" && v.value == null) {
    errors.push(`Task ${taskIndex + 1} (${task.id}): command requires value (command string)`);
  }
  if ((v.type === "file_contains_all" || v.type === "file_contains_any") && (v.value == null || (Array.isArray(v.value) && v.value.length === 0))) {
    errors.push(`Task ${taskIndex + 1} (${task.id}): ${v.type} requires value (array of strings)`);
  }
  return errors;
}

function validateProject(projectPath, projectId) {
  const data = loadJSON(path.join(projectPath, "project.json"));
  const errors = [];
  if (!data) {
    errors.push("project.json missing or invalid JSON");
    return errors;
  }
  if (!data.id) errors.push("missing id");
  if (!data.title) errors.push("missing title");
  if (!data.scenario) errors.push("missing scenario");
  if (!data.objective) errors.push("missing objective");
  if (!Array.isArray(data.tasks) || data.tasks.length === 0) {
    errors.push("tasks must be a non-empty array");
    return errors;
  }
  data.tasks.forEach((task, i) => {
    errors.push(...validateTaskValidation(task, projectId, i));
  });
  return errors;
}

function validateModule(moduleId, moduleMeta) {
  const modulePath = path.join(CONTENT_DIR, "modules", moduleId);
  const indexPath = path.join(modulePath, "index.json");
  const index = loadJSON(indexPath);
  const report = { moduleId, title: moduleMeta?.title ?? moduleId, projects: 0, errors: [], projectErrors: {} };

  if (!index) {
    report.errors.push("module index.json missing or invalid");
    return report;
  }

  const subtopics = index.subtopics ?? [];
  const projectPaths = [];

  subtopics.forEach((sub) => {
    getProjectPathsFromSubtopic(moduleId, sub, index).forEach((projPath) => {
      projectPaths.push(projPath);
    });
  });

  report.projects = projectPaths.length;

  projectPaths.forEach((projPath) => {
    const parts = projPath.split("/").filter(Boolean);
    const projectDir = path.join(CONTENT_DIR, "modules", ...parts);
    const errs = validateProject(projectDir, projPath);
    if (errs.length) report.projectErrors[projPath] = errs;
  });

  return report;
}

function main() {
  const rootIndex = loadJSON(MODULES_INDEX);
  if (!rootIndex || !Array.isArray(rootIndex)) {
    console.error("content/modules/index.json missing or not an array");
    process.exit(1);
  }

  let totalErrors = 0;
  const moduleReports = [];

  rootIndex.forEach((mod) => {
    const id = mod.id ?? mod.title;
    const report = validateModule(id, mod);
    const projectErrCount = Object.keys(report.projectErrors).length;
    const indexMismatch =
      mod.projectCount != null && report.projects !== mod.projectCount
        ? ` (index says projectCount=${mod.projectCount}, actual=${report.projects})`
        : "";

    moduleReports.push({ report, indexMismatch, projectErrCount });
    totalErrors += report.errors.length + Object.values(report.projectErrors).flat().length;
    if (indexMismatch) totalErrors += 1;
  });

  // Per-module output
  console.log("Per-module validation\n");
  moduleReports.forEach(({ report, indexMismatch, projectErrCount }) => {
    const ok = report.errors.length === 0 && projectErrCount === 0 && !indexMismatch;
    console.log(`Module: ${report.title} (${report.moduleId})`);
    console.log(`  Projects: ${report.projects}${indexMismatch || ""}`);
    if (report.errors.length) {
      console.log(`  Module-level errors:`);
      report.errors.forEach((e) => console.log(`    - ${e}`));
    }
    if (projectErrCount > 0) {
      console.log(`  Project-level errors (${projectErrCount} projects):`);
      Object.entries(report.projectErrors).forEach(([proj, errs]) => {
        console.log(`    ${proj}:`);
        errs.forEach((e) => console.log(`      - ${e}`));
      });
    }
    console.log(`  Result: ${ok ? "OK" : "FAIL"}\n`);
  });

  if (totalErrors > 0) {
    console.log(`Total issues: ${totalErrors}`);
    process.exit(1);
  }
  console.log("All modules passed validation.");
}

main();
