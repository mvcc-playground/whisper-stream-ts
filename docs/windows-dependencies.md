# Whisper.cpp Issues and Dependencies

## 1. Silent Failure (Exit Code 53)
When running `whisper-stream.exe` or `whisper-cli.exe`, the process might exit immediately with code 53 and no output.

### Cause: Missing Visual C++ Runtime
This is a common issue on Windows where the necessary C++ runtime libraries are not installed. The official binaries are compiled with MSVC and require the redistributable package.

### Solution
Install the **Microsoft Visual C++ Redistributable (x64)**:
- **Direct Download**: [https://aka.ms/vs/17/release/vc_redist.x64.exe](https://aka.ms/vs/17/release/vc_redist.x64.exe)
- After installing, restart the terminal and try again.

---

## 2. Missing SDL2.dll
The `whisper-stream.exe` tool requires `SDL2.dll` to access the microphone.

### Cause: Binary not bundled with SDL2
The official `whisper-bin-x64.zip` from `ggml-org/whisper.cpp` contains the executables but not the required SDL2 runtime DLL.

### Solution
Use the provided download script which now automatically fetches `SDL2.dll` from the official libsdl-org repository and places it in the same directory as the executables.

---

## 3. Audio Input Errors
If the program runs but fails to capture audio, ensure your microphone is set as the default recording device in Windows and that the application has permission to access it.
