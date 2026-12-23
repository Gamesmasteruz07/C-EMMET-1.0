
const vscode = require('vscode');
const { spawn } = require('child_process');
const path = require('path');

/**
 * @param {vscode.ExtensionContext} context
 */
function activate(context) {

    // C++ Completion Provider
    const provider = vscode.languages.registerCompletionItemProvider(
        'cpp',
        {
            provideCompletionItems(document, position) {

                const line = document.lineAt(position.line).text;
                const before = line.slice(0, position.character);

                const match = before.match(/(?:[a-zA-Z]+\$\d+|switch\([a-zA-Z]+\)>case\$\d+|for\([a-zA-Z0-9_]+,[a-zA-Z0-9_]+\)|for\[[a-zA-Z0-9_]+,[a-zA-Z0-9_]+\]|lib>[a-zA-Z0-9_]+(?:>[a-zA-Z0-9_]+)*)(?:>(?:[a-zA-Z]+\$\d+|switch\([a-zA-Z]+\)>case\$\d+|for\([a-zA-Z0-9_]+,[a-zA-Z0-9_]+\)|for\[[a-zA-Z0-9_]+,[a-zA-Z0-9_]+\]))*$/);

                if (!match) return [];

                const text = match[0];

                const start = new vscode.Position(
                    position.line,
                    position.character - text.length
                );

                const item = new vscode.CompletionItem(
                    'C++: ' + text,
                    vscode.CompletionItemKind.Snippet
                );

                item.detail = 'C++ Code Generator';
                item.range = new vscode.Range(start, position);
                item.insertText = text;

                item.command = {
                    command: 'gmuz.generate',
                    title: 'Generate Code',
                    arguments: [text]
                };

                return [item];
            }
        },
        '$', '0', '1', '2', '3', '4', '5', '6', '7', '8', '9', '(', '[', ',', ')', ']'
    );

    // C++ Code Generator
    const generate = vscode.commands.registerCommand(
        'gmuz.generate',
        async function (text) {

            const editor = vscode.window.activeTextEditor;

            if (!editor) {
                vscode.window.showErrorMessage('No active editor found!');
                return;
            }

            const position = editor.selection.active;
            const line = editor.document.lineAt(position.line).text;

            const startIndex = line.lastIndexOf(text);

            if (startIndex === -1) {
                vscode.window.showErrorMessage('Command not found!');
                return;
            }

            const start = new vscode.Position(
                position.line,
                startIndex
            );

            const end = new vscode.Position(
                position.line,
                startIndex + text.length
            );

            const range = new vscode.Range(start, end);

            const exePath = path.join(__dirname, 'gmuz.exe');

            const child = spawn(exePath);

            let output = '';
            let errorOutput = '';

            child.stdout.on('data', data => {
                output += data.toString();
            });

            child.stderr.on('data', data => {
                errorOutput += data.toString();
            });

            child.on('error', error => {
                vscode.window.showErrorMessage(
                    'Failed to start the generator: ' + error.message
                );
            });

            child.on('close', async code => {

                if (code !== 0) {
                    vscode.window.showErrorMessage(
                        errorOutput || 'Code generation failed!'
                    );
                    return;
                }

                const success = await editor.edit(editBuilder => {
                    editBuilder.replace(range, output.trimEnd());
                });

                if (!success) {
                    vscode.window.showErrorMessage(
                        'Failed to write to the file!'
                    );
                }
            });

            child.stdin.write(text + '\n');
            child.stdin.end();
        }
    );

    context.subscriptions.push(provider, generate);
}

function deactivate() {}

module.exports = {
    activate,
    deactivate
};
