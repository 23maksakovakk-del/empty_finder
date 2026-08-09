# empty_finder.py
import os
import sys
import argparse
import colorama
from colorama import Fore, Style

colorama.init(autoreset=True)

def is_empty(dir_path, include_hidden=False):
    """Проверяет, пуста ли папка."""
    try:
        with os.scandir(dir_path) as it:
            for entry in it:
                if not include_hidden and entry.name.startswith('.'):
                    continue
                return False
        return True
    except PermissionError:
        return False

def find_empty_dirs(root, include_hidden=False):
    """Рекурсивно находит все пустые папки."""
    empty_dirs = []
    for dirpath, dirnames, filenames in os.walk(root, topdown=False):
        # Пропускаем системные папки
        if os.name == 'nt' and dirpath.lower() in ('c:\\', 'd:\\', 'c:', 'd:'):
            continue
        if is_empty(dirpath, include_hidden):
            empty_dirs.append(dirpath)
    return empty_dirs

def main():
    parser = argparse.ArgumentParser(description='Поиск и удаление пустых папок')
    parser.add_argument('path', nargs='?', default='.', help='Путь для поиска')
    parser.add_argument('--dry-run', action='store_true', help='Только показать, не удалять')
    parser.add_argument('--force', action='store_true', help='Удалять без подтверждения')
    parser.add_argument('--interactive', action='store_true', help='Подтверждать каждую папку')
    parser.add_argument('--include-hidden', action='store_true', help='Считать скрытые файлы')
    args = parser.parse_args()

    root = os.path.abspath(args.path)
    if not os.path.exists(root):
        print(f"{Fore.RED}Ошибка: путь {root} не существует")
        sys.exit(1)

    print(f"{Fore.CYAN}Поиск пустых папок в: {root}")
    if args.dry_run:
        print(f"{Fore.YELLOW}Режим сухого прогона (изменения не будут применены)")

    empty_dirs = find_empty_dirs(root, args.include_hidden)

    if not empty_dirs:
        print(f"{Fore.GREEN}Пустых папок не найдено.")
        return

    print(f"{Fore.YELLOW}Найдено пустых папок: {len(empty_dirs)}")
    for d in empty_dirs:
        print(f"  {d}")

    if args.dry_run:
        return

    if args.force and not args.interactive:
        # Автоматическое удаление
        for d in empty_dirs:
            try:
                os.rmdir(d)
                print(f"{Fore.GREEN}Удалено: {d}")
            except Exception as e:
                print(f"{Fore.RED}Ошибка удаления {d}: {e}")
        print(f"{Fore.GREEN}Удалено {len(empty_dirs)} папок.")
    else:
        # Интерактивное или подтверждение всех
        confirm = args.interactive
        for d in empty_dirs:
            if confirm:
                answer = input(f"{Fore.YELLOW}Удалить {d}? (y/n): ").strip().lower()
                if answer != 'y':
                    print(f"{Fore.CYAN}Пропущено: {d}")
                    continue
            try:
                os.rmdir(d)
                print(f"{Fore.GREEN}Удалено: {d}")
            except Exception as e:
                print(f"{Fore.RED}Ошибка удаления {d}: {e}")

if __name__ == '__main__':
    main()
