"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.activate = activate;
exports.deactivate = deactivate;
const vscode = require("vscode");
const path = require("path");
const fs = require("fs");
const node_1 = require("vscode-languageclient/node");
let client;
function activate(context) {
    console.log('Activating Ark Language Server...');
    // 1. Resolve the absolute path to the executable
    const config = vscode.workspace.getConfiguration('ark');
    let compilerPath = config.get('compilerPath');
    // If it's the default relative path, resolve it dynamically based on the extension's location
    if (!compilerPath || compilerPath.startsWith('../bin')) {
        compilerPath = path.resolve(context.extensionPath, '..', 'bin', 'arknet-0.1.0-alpha-linux-amd64');
    }
    // 2. Sanity check: Ensure the binary actually exists
    if (!fs.existsSync(compilerPath)) {
        vscode.window.showErrorMessage(`[Ark LSP] Could not find compiler binary at: ${compilerPath}`);
        console.error(`Missing binary: ${compilerPath}`);
        return;
    }
    console.log(`[Ark LSP] Found compiler at: ${compilerPath}`);
    // 3. Configure how to launch the C++ binary
    const serverOptions = {
        command: compilerPath,
        args: ['lsp'],
        options: {
            cwd: vscode.workspace.workspaceFolders?.[0]?.uri.fsPath
        }
    };
    // 4. Configure the VS Code client
    const clientOptions = {
        documentSelector: [{ scheme: 'file', language: 'ark' }],
        synchronize: {
            fileEvents: vscode.workspace.createFileSystemWatcher('**/ark.toml')
        }
    };
    // 5. Create and start the LSP client
    client = new node_1.LanguageClient('arkLanguageServer', 'Ark Language Server', serverOptions, clientOptions);
    client.start();
}
function deactivate() {
    if (!client) {
        return undefined;
    }
    return client.stop();
}
//# sourceMappingURL=extension.js.map