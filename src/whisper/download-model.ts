import { select } from "@inquirer/prompts";
import { mkdir, exists } from "node:fs/promises";
import { join } from "node:path";
import { WHISPER_MODELS, MODELS_DIR, type WhisperModel } from "./types";

async function downloadWithProgress(
    url: string,
    destPath: string,
    totalSize: number
): Promise<void> {
    const response = await fetch(url);

    if (!response.ok) {
        throw new Error(`Failed to download: ${response.statusText}`);
    }

    const reader = response.body?.getReader();
    if (!reader) throw new Error("No response body");

    const chunks: Uint8Array[] = [];
    let downloaded = 0;

    while (true) {
        const { done, value } = await reader.read();
        if (done) break;

        chunks.push(value);
        downloaded += value.length;

        const percent = ((downloaded / totalSize) * 100).toFixed(1);
        const downloadedMB = (downloaded / (1024 * 1024)).toFixed(1);
        const totalMB = (totalSize / (1024 * 1024)).toFixed(1);

        process.stdout.write(
            `\r⬇️  Baixando: ${downloadedMB}/${totalMB} MB (${percent}%)`
        );
    }

    console.log("\n✅ Download concluído!");

    const buffer = Buffer.concat(chunks);
    await Bun.write(destPath, buffer);
}

async function main() {
    console.log("\n🎤 Whisper Model Downloader\n");

    // Build choices for select prompt
    const choices = WHISPER_MODELS.map((model) => ({
        name: `${model.name.padEnd(15)} ${model.size.padEnd(8)} ${model.language === "multi" ? "🌍" : "🇺🇸"} ${model.description}`,
        value: model,
    }));

    const selectedModel: WhisperModel = await select({
        message: "Selecione o modelo para baixar:",
        choices,
        pageSize: 10,
    });

    console.log(`\n📦 Modelo selecionado: ${selectedModel.name}`);
    console.log(`📏 Tamanho: ${selectedModel.size}`);

    // Create models directory
    const modelsDir = join(process.cwd(), MODELS_DIR);
    await mkdir(modelsDir, { recursive: true });

    const destPath = join(modelsDir, `ggml-${selectedModel.name}.bin`);

    // Check if already exists
    if (await exists(destPath)) {
        console.log(`\n⚠️  Modelo já existe em: ${destPath}`);
        const overwrite = await select({
            message: "Deseja sobrescrever?",
            choices: [
                { name: "Não", value: false },
                { name: "Sim", value: true },
            ],
        });

        if (!overwrite) {
            console.log("❌ Download cancelado.");
            return;
        }
    }

    console.log(`\n🔗 URL: ${selectedModel.url}\n`);

    await downloadWithProgress(selectedModel.url, destPath, selectedModel.sizeBytes);

    console.log(`\n📁 Salvo em: ${destPath}`);
    console.log("\n✨ Pronto para usar!\n");
}

main().catch(console.error);
