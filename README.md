# 🎤 WhisperStream TS

Uma implementação em TypeScript para transcrição de áudio em tempo real usando o `whisper.cpp`. Este projeto permite capturar sua voz via microfone e processar o texto instantaneamente no terminal usando o motor Whisper de alta performance.

## 🚀 Funcionalidades

- **Streaming em tempo real**: Transcrição instantânea com baixíssima latência.
- **Gerenciador Interativo de Modelos**: Escolha entre diferentes tamanhos de modelos (Tiny, Base, Small, Medium, Large) com visualização de tamanho e idioma.
- **Instalação Automatizada**: Scripts para baixar os binários oficiais e dependências necessárias (SDL2).
- **Suporte nativo ao Bun**: Rápido e eficiente.

## 🛠️ Instalação

### Pré-requisitos
- [Bun](https://bun.sh/) instalado.
- **Importante**: No Windows, é necessário o **Visual C++ Redistributable**. Veja o guia em [docs/windows-dependencies.md](docs/windows-dependencies.md).

### Passo a Passo

1. **Instale as dependências**:
   ```bash
   bun install
   ```

2. **Baixe os binários e bibliotecas**:
   ```bash
   bun run whisper:download-bin
   ```
   *Este comando baixa o executável `whisper-stream.exe` e a `SDL2.dll` necessária para capturar o áudio.*

3. **Baixe um modelo de áudio**:
   ```bash
   bun run whisper:download-model
   ```
   *Recomendamos o modelo **small** para português (PT-BR) ou **base.en** para inglês.*

## 🎙️ Como usar

Inicie a transcrição com o seguinte comando:

```bash
bun run whisper:stream
```

Fale no microfone e o texto aparecerá no seu terminal em tempo real. Pressione `Ctrl+C` para parar.

## 📂 Estrutura de Pastas

- `src/whisper/`: Código fonte TypeScript dos scripts.
- `.cache/whisper/bin/`: Binários oficiais e DLLs.
- `.cache/whisper/models/`: Modelos de IA baixados.
- `docs/`: Documentação técnica e de solução de problemas.

## 🧹 Limpeza

Para remover todos os arquivos baixados (modelos e binários):
```bash
bun run whisper:clean
```

## 📄 Licença
Licença MIT - Veja o repositório original [whisper.cpp](https://github.com/ggml-org/whisper.cpp) para termos do motor de inferência.
