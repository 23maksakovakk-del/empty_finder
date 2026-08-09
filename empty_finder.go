// empty_finder.go
package main

import (
	"bufio"
	"flag"
	"fmt"
	"os"
	"path/filepath"
	"strings"
)

const (
	colorReset  = "\033[0m"
	colorRed    = "\033[91m"
	colorGreen  = "\033[92m"
	colorYellow = "\033[93m"
	colorCyan   = "\033[96m"
)

func isDirEmpty(path string, includeHidden bool) (bool, error) {
	entries, err := os.ReadDir(path)
	if err != nil {
		return false, err
	}
	for _, e := range entries {
		if !includeHidden && strings.HasPrefix(e.Name(), ".") {
			continue
		}
		return false, nil
	}
	return true, nil
}

func findEmptyDirs(root string, includeHidden bool) ([]string, error) {
	var emptyDirs []string
	err := filepath.Walk(root, func(path string, info os.FileInfo, err error) error {
		if err != nil {
			return err
		}
		if !info.IsDir() {
			return nil
		}
		// Защита от удаления корневых системных папок
		if path == root || path == "/" || path == "C:\\" || path == "D:\\" {
			return nil
		}
		empty, err := isDirEmpty(path, includeHidden)
		if err != nil {
			return nil // пропускаем ошибки доступа
		}
		if empty {
			emptyDirs = append(emptyDirs, path)
		}
		return nil
	})
	return emptyDirs, err
}

func main() {
	path := flag.String("path", ".", "Путь для поиска")
	dryRun := flag.Bool("dry-run", false, "Режим сухого прогона")
	force := flag.Bool("force", false, "Удалять без подтверждения")
	interactive := flag.Bool("interactive", false, "Подтверждать каждую папку")
	includeHidden := flag.Bool("include-hidden", false, "Считать скрытые файлы")
	flag.Parse()

	root, err := filepath.Abs(*path)
	if err != nil {
		fmt.Printf("%sОшибка: %v%s\n", colorRed, err, colorReset)
		os.Exit(1)
	}
	if _, err := os.Stat(root); os.IsNotExist(err) {
		fmt.Printf("%sОшибка: путь %s не существует%s\n", colorRed, root, colorReset)
		os.Exit(1)
	}

	fmt.Printf("%sПоиск пустых папок в: %s%s\n", colorCyan, root, colorReset)
	if *dryRun {
		fmt.Printf("%sРежим сухого прогона (изменения не будут применены)%s\n", colorYellow, colorReset)
	}

	emptyDirs, err := findEmptyDirs(root, *includeHidden)
	if err != nil {
		fmt.Printf("%sОшибка обхода: %v%s\n", colorRed, err, colorReset)
		os.Exit(1)
	}

	if len(emptyDirs) == 0 {
		fmt.Printf("%sПустых папок не найдено.%s\n", colorGreen, colorReset)
		return
	}

	fmt.Printf("%sНайдено пустых папок: %d%s\n", colorYellow, len(emptyDirs), colorReset)
	for _, d := range emptyDirs {
		fmt.Printf("  %s\n", d)
	}

	if *dryRun {
		return
	}

	scanner := bufio.NewScanner(os.Stdin)
	if *force && !*interactive {
		// Автоматическое удаление
		for _, d := range emptyDirs {
			if err := os.Remove(d); err != nil {
				fmt.Printf("%sОшибка удаления %s: %v%s\n", colorRed, d, err, colorReset)
			} else {
				fmt.Printf("%sУдалено: %s%s\n", colorGreen, d, colorReset)
			}
		}
		fmt.Printf("%sУдалено %d папок.%s\n", colorGreen, len(emptyDirs), colorReset)
	} else {
		for _, d := range emptyDirs {
			if *interactive {
				fmt.Printf("%sУдалить %s? (y/n): %s", colorYellow, d, colorReset)
				scanner.Scan()
				answer := scanner.Text()
				if strings.ToLower(answer) != "y" {
					fmt.Printf("%sПропущено: %s%s\n", colorCyan, d, colorReset)
					continue
				}
			}
			if err := os.Remove(d); err != nil {
				fmt.Printf("%sОшибка удаления %s: %v%s\n", colorRed, d, err, colorReset)
			} else {
				fmt.Printf("%sУдалено: %s%s\n", colorGreen, d, colorReset)
			}
		}
	}
}
