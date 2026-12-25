import { spawn } from "child_process";

const EXECUTION_TIMEOUT = 15000;

export const executeJavaScript = (sourceCode) => {
  return new Promise((resolve) => {
    if (typeof sourceCode !== "string" || !sourceCode.trim()) {
      return resolve({
        success: false,
        output: "",
        error: "Source code is required",
      });
    }

    if (sourceCode.length > 100000) {
      return resolve({
        success: false,
        output: "",
        error: "Source code exceeds the allowed size",
      });
    }

    const container = spawn("docker", [
      "run",
      "--rm",
      "-i",
      "--network",
      "none",
      "--memory",
      "128m",
      "--cpus",
      "0.5",
      "--pids-limit",
      "64",
      "--read-only",
      "--tmpfs",
      "/tmp:rw,noexec,nosuid,size=16m",
      "--security-opt",
      "no-new-privileges",
      "--cap-drop",
      "ALL",
      "--user",
      "1000:1000",
      "node:22-alpine",
      "node",
      "-e",
      "eval(" + JSON.stringify(sourceCode) + ")",
    ]);

    let output = "";
    let error = "";
    let settled = false;

    const finish = (result) => {
      if (settled) return;
      settled = true;
      clearTimeout(timer);
      resolve(result);
    };

    const timer = setTimeout(() => {
      container.kill();
      finish({
        success: false,
        output,
        error: "Code execution timed out",
      });
    }, EXECUTION_TIMEOUT);

    container.stdout.on("data", (data) => {
      output += data.toString();
      if (output.length > 50000) {
        container.kill();
        finish({
          success: false,
          output: output.slice(0, 50000),
          error: "Output limit exceeded",
        });
      }
    });

    container.stderr.on("data", (data) => {
      error += data.toString().slice(0, 50000 - error.length);
    });

    container.on("error", (err) => {
      finish({
        success: false,
        output,
        error: err.message,
      });
    });

    container.on("close", (code) => {
      finish({
        success: code === 0,
        output: output.trim(),
        error: error.trim() || null,
      });
    });

    container.stdin.on("error", () => {});
    container.stdin.end();
  });
};
