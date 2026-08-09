// empty_finder.rs
use std::fs;
use std::io::{self, Write};
use std::path::{Path, PathBuf};
use std::env;
use walkdir::WalkDir;

#[derive(Debug)]
struct Config {
    path: PathBuf,
    dry_run: bool,
    force: bool,
    interactive: bool,
    include_hidden: bool,
}

fn is_dir_empty(path: &Path, include_hidden: bool) -> bool {
    if let Ok(entries) = fs::read_dir(path) {
        for entry in entries.flatten() {
            if let Ok(metadata) = entry.metadata() {
                let name = entry.file_name();
                if !include_hidden && name.to_str().map_or(false, |s| s.starts_with('.')) {
                    continue;
                }
                return false;
            }
        }
        true
    } else {
        false
    }
}

fn find_empty_dirs(root: &Path, include_hidden: bool) -> Vec<PathBuf> {
    let mut empty_dirs = Vec::new();
    for entry in WalkDir::new(root).into_iter().filter_entry(|e| e.file_type().is_dir()) {
        let entry = match entry {
            Ok(e) => e,
            Err(_) => continue,
        };
        let path = entry.path();
        // Защита от удаления корневых системных папок
        if path == root || path == Path::new("/") || path == Path::new("C:\\") {
            continue;
        }
        if is_dir_empty(path, include_hidden) {
            empty_dirs.push(path.to_path_buf());
        }
    }
    empty_dirs
}

fn print_colored(text: &str, color: &str) {
    println!("{}{}{}", color, text, "\x1b[0m");
}

fn main() {
    let args: Vec<String> = env::args().collect();
    let mut config = Config {
        path: PathBuf::from("."),
        dry_run: false,
        force: false,
        interactive: false,
        include_hidden: false,
    };

    let mut i = 1;
    while i < args.len() {
        match args[i].as_str() {
            "--dry-run" => config.dry_run = true,
            "--force" => config.force = true,
            "--interactive" => config.interactive = true,
            "--include-hidden" => config.include_hidden = true,
            _ => {
                config.path = PathBuf::from(&args[i]);
            }
        }
        i += 1;
    }

    let root = config.path.canonicalize().unwrap_or_else(|_| {
        eprintln!("Ошибка: путь не существует");
        std::process::exit(1);
    });

    println!("\x1b[96mПоиск пустых папок в: {}\x1b[0m", root.display());
    if config.dry_run {
        println!("\x1b[93mРежим сухого прогона (изменения не будут применены)\x1b[0m");
    }

    let empty_dirs = find_empty_dirs(&root, config.include_hidden);

    if empty_dirs.is_empty() {
        println!("\x1b[92mПустых папок не найдено.\x1b[0m");
        return;
    }

    println!("\x1b[93mНайдено пустых папок: {}\x1b[0m", empty_dirs.len());
    for d in &empty_dirs {
        println!("  {}", d.display());
    }

    if config.dry_run {
        return;
    }

    let mut stdin = io::stdin();
    let mut stdout = io::stdout();

    if config.force && !config.interactive {
        // Автоматическое удаление
        for d in &empty_dirs {
            match fs::remove_dir(d) {
                Ok(_) => println!("\x1b[92mУдалено: {}\x1b[0m", d.display()),
                Err(e) => println!("\x1b[91mОшибка удаления {}: {}\x1b[0m", d.display(), e),
            }
        }
        println!("\x1b[92mУдалено {} папок.\x1b[0m", empty_dirs.len());
    } else {
        for d in &empty_dirs {
            if config.interactive {
                print!("\x1b[93mУдалить {}? (y/n): \x1b[0m", d.display());
                stdout.flush().unwrap();
                let mut answer = String::new();
                stdin.read_line(&mut answer).unwrap();
                if answer.trim().to_lowercase() != "y" {
                    println!("\x1b[96mПропущено: {}\x1b[0m", d.display());
                    continue;
                }
            }
            match fs::remove_dir(d) {
                Ok(_) => println!("\x1b[92mУдалено: {}\x1b[0m", d.display()),
                Err(e) => println!("\x1b[91mОшибка удаления {}: {}\x1b[0m", d.display(), e),
            }
        }
    }
}
