// empty_finder.js
const fs = require('fs');
const path = require('path');
const readline = require('readline');

const COLORS = {
    reset: '\x1b[0m',
    red: '\x1b[91m',
    green: '\x1b[92m',
    yellow: '\x1b[93m',
    cyan: '\x1b[96m'
};

function isDirEmpty(dirPath, includeHidden) {
    try {
        const entries = fs.readdirSync(dirPath);
        for (const entry of entries) {
            if (!includeHidden && entry.startsWith('.')) {
                continue;
            }
            return false;
        }
        return true;
    } catch (e) {
        return false;
    }
}

function findEmptyDirs(root, includeHidden) {
    const emptyDirs = [];
    function walk(dir) {
        const entries = fs.readdirSync(dir, { withFileTypes: true });
        const dirs = entries.filter(e => e.isDirectory()).map(e => path.join(dir, e.name));
        for (const d of dirs) {
            // Защита от удаления корневых системных папок
            if (d === root || d === '/' || /^[A-Z]:\\$/.test(d)) {
                continue;
            }
            walk(d);
        }
        // Проверка после обхода дочерних папок (снизу вверх)
        if (isDirEmpty(dir, includeHidden) && dir !== root) {
            emptyDirs.push(dir);
        }
    }
    walk(root);
    return emptyDirs;
}

function main() {
    const args = process.argv.slice(2);
    let root = '.';
    let dryRun = false;
    let force = false;
    let interactive = false;
    let includeHidden = false;

    for (let i=0; i<args.length; i++) {
        switch (args[i]) {
            case '--dry-run': dryRun = true; break;
            case '--force': force = true; break;
            case '--interactive': interactive = true; break;
            case '--include-hidden': includeHidden = true; break;
            default:
                root = path.resolve(args[i]);
                if (!fs.existsSync(root)) {
                    console.log(`${COLORS.red}Ошибка: путь ${root} не существует${COLORS.reset}`);
                    process.exit(1);
                }
        }
    }

    console.log(`${COLORS.cyan}Поиск пустых папок в: ${root}${COLORS.reset}`);
    if (dryRun) {
        console.log(`${COLORS.yellow}Режим сухого прогона (изменения не будут применены)${COLORS.reset}`);
    }

    const emptyDirs = findEmptyDirs(root, includeHidden);

    if (emptyDirs.length === 0) {
        console.log(`${COLORS.green}Пустых папок не найдено.${COLORS.reset}`);
        return;
    }

    console.log(`${COLORS.yellow}Найдено пустых папок: ${emptyDirs.length}${COLORS.reset}`);
    emptyDirs.forEach(d => console.log(`  ${d}`));

    if (dryRun) {
        return;
    }

    const rl = readline.createInterface({
        input: process.stdin,
        output: process.stdout
    });

    if (force && !interactive) {
        emptyDirs.forEach(d => {
            try {
                fs.rmdirSync(d);
                console.log(`${COLORS.green}Удалено: ${d}${COLORS.reset}`);
            } catch (e) {
                console.log(`${COLORS.red}Ошибка удаления ${d}: ${e.message}${COLORS.reset}`);
            }
        });
        console.log(`${COLORS.green}Удалено ${emptyDirs.length} папок.${COLORS.reset}`);
        rl.close();
    } else {
        let i = 0;
        function processNext() {
            if (i >= emptyDirs.length) {
                rl.close();
                return;
            }
            const d = emptyDirs[i++];
            if (!interactive) {
                try {
                    fs.rmdirSync(d);
                    console.log(`${COLORS.green}Удалено: ${d}${COLORS.reset}`);
                } catch (e) {
                    console.log(`${COLORS.red}Ошибка удаления ${d}: ${e.message}${COLORS.reset}`);
                }
                processNext();
            } else {
                rl.question(`${COLORS.yellow}Удалить ${d}? (y/n): ${COLORS.reset}`, (answer) => {
                    if (answer.trim().toLowerCase() === 'y') {
                        try {
                            fs.rmdirSync(d);
                            console.log(`${COLORS.green}Удалено: ${d}${COLORS.reset}`);
                        } catch (e) {
                            console.log(`${COLORS.red}Ошибка удаления ${d}: ${e.message}${COLORS.reset}`);
                        }
                    } else {
                        console.log(`${COLORS.cyan}Пропущено: ${d}${COLORS.reset}`);
                    }
                    processNext();
                });
            }
        }
        processNext();
    }
}

main();
