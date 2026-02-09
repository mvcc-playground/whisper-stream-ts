import { rm } from "node:fs/promises";
import { existsSync } from "node:fs";
import { join } from "node:path";
import { CACHE_DIR } from "./types";

const target = join(process.cwd(), CACHE_DIR);

async function clean() {
    console.log("\n🧹 Limpando ambiente Whisper...\n");

    if (existsSync(target)) {
        console.log(`🗑️  Removendo pasta de cache: ${target}`);
        try {
            await rm(target, { recursive: true, force: true });
            console.log("✅ Limpeza concluída!");
        } catch (err) {
            console.error(`❌ Erro ao remover ${target}:`, err);
            process.exit(1);
        }
    } else {
        console.log(`➖ Pasta .cache não encontrada. Nada para limpar.`);
    }

    console.log("");
}

clean();
