// empty_finder.cs
using System;
using System.Collections.Generic;
using System.IO;
using System.Linq;

class EmptyFinder
{
    private static readonly string RESET = "\x1b[0m";
    private static readonly string RED = "\x1b[91m";
    private static readonly string GREEN = "\x1b[92m";
    private static readonly string YELLOW = "\x1b[93m";
    private static readonly string CYAN = "\x1b[96m";

    static bool IsDirEmpty(string path, bool includeHidden)
    {
        try
        {
            foreach (var entry in Directory.EnumerateFileSystemEntries(path))
            {
                string name = Path.GetFileName(entry);
                if (!includeHidden && name.StartsWith("."))
                    continue;
                return false;
            }
            return true;
        }
        catch
        {
            return false;
        }
    }

    static List<string> FindEmptyDirs(string root, bool includeHidden)
    {
        var emptyDirs = new List<string>();
        foreach (string dir in Directory.EnumerateDirectories(root, "*", SearchOption.AllDirectories))
        {
            if (dir == root || dir == "/" || dir == "C:\\" || dir == "D:\\")
                continue;
            if (IsDirEmpty(dir, includeHidden))
                emptyDirs.Add(dir);
        }
        return emptyDirs;
    }

    static void Main(string[] args)
    {
        string root = ".";
        bool dryRun = false;
        bool force = false;
        bool interactive = false;
        bool includeHidden = false;

        for (int i = 0; i < args.Length; i++)
        {
            switch (args[i])
            {
                case "--dry-run": dryRun = true; break;
                case "--force": force = true; break;
                case "--interactive": interactive = true; break;
                case "--include-hidden": includeHidden = true; break;
                default:
                    root = Path.GetFullPath(args[i]);
                    if (!Directory.Exists(root))
                    {
                        Console.WriteLine($"{RED}Ошибка: путь {root} не существует{RESET}");
                        Environment.Exit(1);
                    }
                    break;
            }
        }

        Console.WriteLine($"{CYAN}Поиск пустых папок в: {root}{RESET}");
        if (dryRun)
            Console.WriteLine($"{YELLOW}Режим сухого прогона (изменения не будут применены){RESET}");

        var emptyDirs = FindEmptyDirs(root, includeHidden);

        if (emptyDirs.Count == 0)
        {
            Console.WriteLine($"{GREEN}Пустых папок не найдено.{RESET}");
            return;
        }

        Console.WriteLine($"{YELLOW}Найдено пустых папок: {emptyDirs.Count}{RESET}");
        foreach (var d in emptyDirs)
            Console.WriteLine($"  {d}");

        if (dryRun)
            return;

        if (force && !interactive)
        {
            foreach (var d in emptyDirs)
            {
                try
                {
                    Directory.Delete(d, false);
                    Console.WriteLine($"{GREEN}Удалено: {d}{RESET}");
                }
                catch (Exception e)
                {
                    Console.WriteLine($"{RED}Ошибка удаления {d}: {e.Message}{RESET}");
                }
            }
            Console.WriteLine($"{GREEN}Удалено {emptyDirs.Count} папок.{RESET}");
        }
        else
        {
            foreach (var d in emptyDirs)
            {
                if (interactive)
                {
                    Console.Write($"{YELLOW}Удалить {d}? (y/n): {RESET}");
                    string answer = Console.ReadLine().Trim().ToLower();
                    if (answer != "y")
                    {
                        Console.WriteLine($"{CYAN}Пропущено: {d}{RESET}");
                        continue;
                    }
                }
                try
                {
                    Directory.Delete(d, false);
                    Console.WriteLine($"{GREEN}Удалено: {d}{RESET}");
                }
                catch (Exception e)
                {
                    Console.WriteLine($"{RED}Ошибка удаления {d}: {e.Message}{RESET}");
                }
            }
        }
    }
}
