import { spawn } from "node:child_process";
import { exists, readdir } from "node:fs/promises";
import { join } from "node:path";
import { BIN_DIR, MODELS_DIR } from "./types";

const COLORS = {
    reset: "\x1b[0m",
    bright: "\x1b[1m",
    dim: "\x1b[2m",
    green: "\x1b[32m",
    yellow: "\x1b[33m",
    blue: "\x1b[34m",
    cyan: "\x1b[36m",
    white: "\x1b[37m",
};

async function findModel(modelsDir: string): Promise<string | null> {
    if (!(await exists(modelsDir))) return null;

    const files = await readdir(modelsDir);
    const models = files.filter((f) => f.startsWith("ggml-") && f.endsWith(".bin"));

    if (models.length === 0) return null;

    // Prefer small > base > tiny for multilingual
    const preferred = ["ggml-small.bin", "ggml-base.bin", "ggml-tiny.bin"];
    for (const pref of preferred) {
        if (models.includes(pref)) {
            return join(modelsDir, pref);
        }
    }

    // Return first available
    const firstModel = models[0];
    return firstModel ? join(modelsDir, firstModel) : null;
}

async function main() {
    console.log(`\n${COLORS.cyan}${COLORS.bright}🎤 Whisper Real-time Transcription${COLORS.reset}\n`);

    const binDir = join(process.cwd(), BIN_DIR);
    const modelsDir = join(process.cwd(), MODELS_DIR);
    const streamExe = join(binDir, "whisper-stream.exe");

    // Check whisper-stream.exe
    if (!(await exists(streamExe))) {
        console.log(`${COLORS.yellow}⚠️  whisper-stream.exe não encontrado!${COLORS.reset}`);
        console.log(`   Execute: ${COLORS.cyan}bun run src/whisper/download-whisper.ts${COLORS.reset}\n`);
        process.exit(1);
    }

    // Find model
    const modelPath = await findModel(modelsDir);
    if (!modelPath) {
        console.log(`${COLORS.yellow}⚠️  Nenhum modelo encontrado!${COLORS.reset}`);
        console.log(`   Execute: ${COLORS.cyan}bun run src/whisper/download-model.ts${COLORS.reset}\n`);
        process.exit(1);
    }

    const modelName = modelPath.split(/[\\/]/).pop();
    console.log(`${COLORS.dim}📦 Modelo: ${modelName}${COLORS.reset}`);
    console.log(`${COLORS.dim}🔧 Binário: whisper-stream.exe${COLORS.reset}`);
    console.log(`\n${COLORS.green}▶ Iniciando transcrição... (Ctrl+C para parar)${COLORS.reset}\n`);
    console.log(`${COLORS.dim}─────────────────────────────────────────${COLORS.reset}\n`);

    // Spawn whisper-stream
    const args = [
        "-m", modelPath,
        "-t", "4",           // threads
        "--step", "500",     // sample every 500ms
        "--length", "5000",  // process 5 seconds
        "-l", "auto",        // auto-detect language
        "--vad-thold", "0.6" // voice activity detection threshold
    ];

    const child = spawn(streamExe, args, {
        stdio: ["inherit", "pipe", "pipe"],
    });

    let currentLine = "";

    child.stdout.on("data", (data: Buffer) => {
        const text = data.toString();

        // Parse whisper output - usually in format [timestamp] text
        const lines = text.split("\n");

        for (const line of lines) {
            const trimmed = line.trim();
            if (!trimmed) continue;

            // Skip system messages
            if (trimmed.startsWith("whisper_") ||
                trimmed.startsWith("main:") ||
                trimmed.startsWith("system_info:") ||
                trimmed.includes("model loaded")) {
                console.log(`${COLORS.dim}${trimmed}${COLORS.reset}`);
                continue;
            }

            // Extract text from timestamp format [00:00:00.000 --> 00:00:00.000] text
            const match = trimmed.match(/\[\d{2}:\d{2}:\d{2}\.\d{3}\s*-->\s*\d{2}:\d{2}:\d{2}\.\d{3}\]\s*(.*)/);
            if (match && match[1]) {
                const transcribedText = match[1].trim();
                if (transcribedText && transcribedText !== currentLine) {
                    currentLine = transcribedText;
                    process.stdout.write(`\r${COLORS.white}${COLORS.bright}${transcribedText}${COLORS.reset}   `);
                }
            } else if (!trimmed.startsWith("[")) {
                // Plain text output
                console.log(`${COLORS.white}${trimmed}${COLORS.reset}`);
            }
        }
    });

    child.stderr.on("data", (data: Buffer) => {
        const text = data.toString().trim();
        if (text) {
            console.log(`${COLORS.dim}${text}${COLORS.reset}`);
        }
    });

    child.on("close", (code) => {
        console.log(`\n\n${COLORS.dim}─────────────────────────────────────────${COLORS.reset}`);
        console.log(`${COLORS.cyan}⏹  Transcrição finalizada (código: ${code})${COLORS.reset}\n`);
    });

    child.on("error", (err) => {
        console.error(`${COLORS.yellow}❌ Erro: ${err.message}${COLORS.reset}`);
    });

    // Handle Ctrl+C gracefully
    process.on("SIGINT", () => {
        console.log(`\n\n${COLORS.yellow}⏹  Parando...${COLORS.reset}`);
        child.kill("SIGTERM");
    });
}

main().catch(console.error);
