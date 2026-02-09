import { mkdir, exists } from "node:fs/promises";
import { join } from "node:path";
import { WHISPER_BIN_URL, BIN_DIR, CACHE_DIR } from "./types";

async function downloadWithProgress(url: string): Promise<ArrayBuffer> {
    console.log(`🔗 URL: ${url}\n`);

    const response = await fetch(url, { redirect: "follow" });

    if (!response.ok) {
        throw new Error(`Failed to download: ${response.statusText}`);
    }

    const contentLength = response.headers.get("content-length");
    const totalSize = contentLength ? parseInt(contentLength, 10) : 0;

    const reader = response.body?.getReader();
    if (!reader) throw new Error("No response body");

    const chunks: Uint8Array[] = [];
    let downloaded = 0;

    while (true) {
        const { done, value } = await reader.read();
        if (done) break;

        chunks.push(value);
        downloaded += value.length;

        if (totalSize > 0) {
            const percent = ((downloaded / totalSize) * 100).toFixed(1);
            const downloadedMB = (downloaded / (1024 * 1024)).toFixed(1);
            const totalMB = (totalSize / (1024 * 1024)).toFixed(1);
            process.stdout.write(
                `\r⬇️  Baixando: ${downloadedMB}/${totalMB} MB (${percent}%)`
            );
        } else {
            const downloadedMB = (downloaded / (1024 * 1024)).toFixed(1);
            process.stdout.write(`\r⬇️  Baixando: ${downloadedMB} MB`);
        }
    }

    console.log("\n✅ Download concluído!");

    const buffer = new Uint8Array(downloaded);
    let offset = 0;
    for (const chunk of chunks) {
        buffer.set(chunk, offset);
        offset += chunk.length;
    }

    return buffer.buffer;
}

async function extractZip(zipBuffer: ArrayBuffer, destDir: string): Promise<void> {
    const JSZip = (await import("jszip")).default;
    const zip = await JSZip.loadAsync(zipBuffer);

    console.log("\n📦 Extraindo arquivos...\n");

    const files = Object.keys(zip.files);
    let extracted = 0;

    for (const filename of files) {
        const file = zip.files[filename];
        if (!file) continue;

        if (file.dir) continue;

        // Only extract whisper-stream.exe and whisper-cli.exe
        const basename = filename.split("/").pop() || filename;
        if (!basename.endsWith(".exe")) continue;

        const content = await file.async("nodebuffer");
        const destPath = join(destDir, basename);

        await Bun.write(destPath, content);
        console.log(`  ✓ ${basename}`);
        extracted++;
    }

    console.log(`\n📁 ${extracted} arquivo(s) extraído(s) para: ${destDir}`);
}

async function main() {
    console.log("\n🔧 Whisper.cpp Binary Downloader\n");
    console.log("📦 Versão: v1.8.3 (oficial)");
    console.log("🔗 Fonte: github.com/ggml-org/whisper.cpp\n");

    // Create bin directory
    const binDir = join(process.cwd(), BIN_DIR);
    await mkdir(binDir, { recursive: true });

    const streamExePath = join(binDir, "whisper-stream.exe");

    // Check if already exists
    if (await exists(streamExePath)) {
        console.log(`⚠️  whisper-stream.exe já existe em: ${binDir}`);
        console.log("   Delete manualmente para re-baixar.\n");
        return;
    }

    const zipBuffer = await downloadWithProgress(WHISPER_BIN_URL);
    await extractZip(zipBuffer, binDir);

    console.log("\n✨ Pronto! whisper-stream.exe disponível.\n");
}

main().catch(console.error);
