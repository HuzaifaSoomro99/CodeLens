import { spawn } from "child_process";

const EXECUTION_TIMEOUT = 20000;
const MAX_OUTPUT_SIZE = 50000;

export const executeCpp = (sourceCode) => {
  return new Promise((resolve) => {
    if (
      typeof sourceCode !== "string" ||
      !sourceCode.trim()
    ) {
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
      "256m",
      "--cpus",
      "0.5",
      "--pids-limit",
      "64",
      "--read-only",
      "--tmpfs",
      "/tmp:rw,exec,nosuid,size=32m",
      "--security-opt",
      "no-new-privileges",
      "--cap-drop",
      "ALL",
      "--user",
      "1000:1000",
      "gcc:13",
      "sh",
      "-c",
      "g++ -x c++ -std=c++17 -O2 -pipe -o /tmp/program - && /tmp/program",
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

      if (output.length > MAX_OUTPUT_SIZE) {
        container.kill();

        finish({
          success: false,
          output: output.slice(0, MAX_OUTPUT_SIZE),
          error: "Output limit exceeded",
        });
      }
    });

    container.stderr.on("data", (data) => {
      error += data.toString().slice(
        0,
        MAX_OUTPUT_SIZE - error.length
      );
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
    container.stdin.end(sourceCode);
  });
};
