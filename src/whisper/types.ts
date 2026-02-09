export interface WhisperModel {
    name: string;
    size: string;
    sizeBytes: number;
    language: "multi" | "en";
    description: string;
    url: string;
}

export const WHISPER_MODELS: WhisperModel[] = [
    {
        name: "tiny",
        size: "75 MB",
        sizeBytes: 75 * 1024 * 1024,
        language: "multi",
        description: "Mais rápido, menor precisão",
        url: "https://huggingface.co/ggerganov/whisper.cpp/resolve/main/ggml-tiny.bin",
    },
    {
        name: "tiny.en",
        size: "75 MB",
        sizeBytes: 75 * 1024 * 1024,
        language: "en",
        description: "Inglês apenas, rápido",
        url: "https://huggingface.co/ggerganov/whisper.cpp/resolve/main/ggml-tiny.en.bin",
    },
    {
        name: "base",
        size: "142 MB",
        sizeBytes: 142 * 1024 * 1024,
        language: "multi",
        description: "Bom balanço velocidade/precisão",
        url: "https://huggingface.co/ggerganov/whisper.cpp/resolve/main/ggml-base.bin",
    },
    {
        name: "base.en",
        size: "142 MB",
        sizeBytes: 142 * 1024 * 1024,
        language: "en",
        description: "Inglês apenas, balanceado",
        url: "https://huggingface.co/ggerganov/whisper.cpp/resolve/main/ggml-base.en.bin",
    },
    {
        name: "small",
        size: "466 MB",
        sizeBytes: 466 * 1024 * 1024,
        language: "multi",
        description: "⭐ Recomendado para PT-BR",
        url: "https://huggingface.co/ggerganov/whisper.cpp/resolve/main/ggml-small.bin",
    },
    {
        name: "small.en",
        size: "466 MB",
        sizeBytes: 466 * 1024 * 1024,
        language: "en",
        description: "Inglês apenas, boa precisão",
        url: "https://huggingface.co/ggerganov/whisper.cpp/resolve/main/ggml-small.en.bin",
    },
    {
        name: "medium",
        size: "1.5 GB",
        sizeBytes: 1.5 * 1024 * 1024 * 1024,
        language: "multi",
        description: "Alta qualidade",
        url: "https://huggingface.co/ggerganov/whisper.cpp/resolve/main/ggml-medium.bin",
    },
    {
        name: "large-v3",
        size: "2.9 GB",
        sizeBytes: 2.9 * 1024 * 1024 * 1024,
        language: "multi",
        description: "Máxima precisão",
        url: "https://huggingface.co/ggerganov/whisper.cpp/resolve/main/ggml-large-v3.bin",
    },
    {
        name: "large-v3-turbo",
        size: "809 MB",
        sizeBytes: 809 * 1024 * 1024,
        language: "multi",
        description: "⭐ Turbo - rápido e preciso",
        url: "https://huggingface.co/ggerganov/whisper.cpp/resolve/main/ggml-large-v3-turbo.bin",
    },
];

export const WHISPER_BIN_URL =
    "https://github.com/ggml-org/whisper.cpp/releases/download/v1.8.3/whisper-bin-x64.zip";

export const CACHE_DIR = ".cache/whisper";
export const MODELS_DIR = `${CACHE_DIR}/models`;
export const BIN_DIR = `${CACHE_DIR}/bin`;
