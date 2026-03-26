import * as vscode from 'vscode';
import * as path from 'path';
import * as fs from 'fs';
import {
    LanguageClient,
    LanguageClientOptions,
    ServerOptions
} from 'vscode-languageclient/node';

let client: LanguageClient;

export function activate(context: vscode.ExtensionContext) {
    console.log('Activating Ark Language Server...');

    // 1. Resolve the absolute path to the executable
    const config = vscode.workspace.getConfiguration('ark');
    let compilerPath = config.get<string>('compilerPath');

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
    const serverOptions: ServerOptions = {
        command: compilerPath,
        args: ['lsp'],
        options: {
            cwd: vscode.workspace.workspaceFolders?.[0]?.uri.fsPath
        }
    };

    // 4. Configure the VS Code client
    const clientOptions: LanguageClientOptions = {
        documentSelector: [{ scheme: 'file', language: 'ark' }],
        synchronize: {
            fileEvents: vscode.workspace.createFileSystemWatcher('**/ark.toml')
        }
    };

    // 5. Create and start the LSP client
    client = new LanguageClient(
        'arkLanguageServer',
        'Ark Language Server',
        serverOptions,
        clientOptions
    );

    client.start();
}

export function deactivate(): Thenable<void> | undefined {
    if (!client) {
        return undefined;
    }
    return client.stop();
}