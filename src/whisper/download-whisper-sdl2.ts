/**
 * SDL2 (Simple DirectMedia Layer)
 * 
 * O que é esta lib?
 * SDL2 é uma biblioteca de desenvolvimento multiplataforma que fornece acesso de baixo nível ao hardware de 
 * áudio, teclado, mouse, joystick e gráficos via OpenGL e Direct3D.
 * 
 * No contexto do whisper.cpp:
 * Ela é OBRIGATÓRIA para o `whisper-stream.exe` funcionar, pois é a biblioteca responsável por capturar 
 * o áudio do seu microfone em tempo real. Sem a `SDL2.dll`, o executável fecha imediatamente.
 */

import { mkdir, exists } from "node:fs/promises";
import { join } from "node:path";
import { WHISPER_BIN_URL, BIN_DIR } from "./types";

// SDL2 runtime URL (required for whisper-stream)
const SDL2_URL = "https://github.com/libsdl-org/SDL/releases/download/release-2.30.10/SDL2-2.30.10-win32-x64.zip";

async function downloadWithProgress(url: string, label: string): Promise<ArrayBuffer> {
    console.log(`🔗 ${label}: ${url}\n`);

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

async function extractZip(
    zipBuffer: ArrayBuffer,
    destDir: string,
    filter?: (filename: string) => boolean
): Promise<number> {
    const JSZip = (await import("jszip")).default;
    const zip = await JSZip.loadAsync(zipBuffer);

    const files = Object.keys(zip.files);
    let extracted = 0;

    for (const filename of files) {
        const file = zip.files[filename];
        if (!file || file.dir) continue;

        const basename = filename.split("/").pop() || filename;

        if (filter && !filter(basename)) continue;

        const content = await file.async("nodebuffer");
        const destPath = join(destDir, basename);

        await Bun.write(destPath, content);
        console.log(`  ✓ ${basename}`);
        extracted++;
    }

    return extracted;
}

async function main() {
    console.log("\n🔧 Whisper.cpp Binary Downloader\n");
    console.log("📦 Versão: v1.8.3 (oficial)");
    console.log("🔗 Fonte: github.com/ggml-org/whisper.cpp\n");

    // Create bin directory
    const binDir = join(process.cwd(), BIN_DIR);
    await mkdir(binDir, { recursive: true });

    const streamExePath = join(binDir, "whisper-stream.exe");
    const sdl2DllPath = join(binDir, "SDL2.dll");

    // Download whisper binaries if needed
    if (!(await exists(streamExePath))) {
        console.log("📥 Baixando whisper.cpp binários...\n");
        const zipBuffer = await downloadWithProgress(WHISPER_BIN_URL, "Whisper");

        console.log("\n📦 Extraindo executáveis...\n");
        const extracted = await extractZip(zipBuffer, binDir, (name) =>
            name.endsWith(".exe")
        );
        console.log(`\n📁 ${extracted} arquivo(s) extraído(s)`);
    } else {
        console.log("✅ whisper-stream.exe já existe");
    }

    // Download SDL2 DLL if needed (required for audio capture)
    if (!(await exists(sdl2DllPath))) {
        console.log("\n📥 Baixando SDL2 runtime (necessário para áudio)...\n");
        const sdlBuffer = await downloadWithProgress(SDL2_URL, "SDL2");

        console.log("\n📦 Extraindo SDL2.dll...\n");
        const extracted = await extractZip(sdlBuffer, binDir, (name) =>
            name === "SDL2.dll"
        );

        if (extracted === 0) {
            console.log("⚠️  SDL2.dll não encontrado no ZIP!");
        }
    } else {
        console.log("✅ SDL2.dll já existe");
    }

    console.log(`\n📁 Arquivos em: ${binDir}`);
    console.log("\n✨ Pronto! whisper-stream.exe disponível.\n");
}

main().catch(console.error);
