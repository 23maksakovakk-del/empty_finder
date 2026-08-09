// EmptyFinder.java
import java.io.IOException;
import java.nio.file.*;
import java.nio.file.attribute.BasicFileAttributes;
import java.util.*;
import java.util.stream.*;

public class EmptyFinder {
    private static final String RESET = "\033[0m";
    private static final String RED = "\033[91m";
    private static final String GREEN = "\033[92m";
    private static final String YELLOW = "\033[93m";
    private static final String CYAN = "\033[96m";

    public static boolean isDirEmpty(Path path, boolean includeHidden) throws IOException {
        try (DirectoryStream<Path> stream = Files.newDirectoryStream(path)) {
            for (Path entry : stream) {
                String name = entry.getFileName().toString();
                if (!includeHidden && name.startsWith(".")) {
                    continue;
                }
                return false;
            }
            return true;
        }
    }

    public static List<Path> findEmptyDirs(Path root, boolean includeHidden) throws IOException {
        List<Path> emptyDirs = new ArrayList<>();
        Files.walkFileTree(root, new SimpleFileVisitor<Path>() {
            @Override
            public FileVisitResult postVisitDirectory(Path dir, IOException exc) {
                if (dir.equals(root) || dir.toString().equals("/") || dir.toString().equals("C:") || dir.toString().equals("D:")) {
                    return FileVisitResult.CONTINUE;
                }
                try {
                    if (isDirEmpty(dir, includeHidden)) {
                        emptyDirs.add(dir);
                    }
                } catch (IOException e) {
                    // пропускаем
                }
                return FileVisitResult.CONTINUE;
            }
        });
        return emptyDirs;
    }

    public static void main(String[] args) throws IOException {
        Path root = Paths.get(".");
        boolean dryRun = false;
        boolean force = false;
        boolean interactive = false;
        boolean includeHidden = false;

        for (int i=0; i<args.length; i++) {
            switch (args[i]) {
                case "--dry-run": dryRun = true; break;
                case "--force": force = true; break;
                case "--interactive": interactive = true; break;
                case "--include-hidden": includeHidden = true; break;
                default:
                    root = Paths.get(args[i]).toAbsolutePath();
                    if (!Files.exists(root)) {
                        System.err.println(RED + "Ошибка: путь " + root + " не существует" + RESET);
                        System.exit(1);
                    }
            }
        }

        System.out.println(CYAN + "Поиск пустых папок в: " + root + RESET);
        if (dryRun) {
            System.out.println(YELLOW + "Режим сухого прогона (изменения не будут применены)" + RESET);
        }

        List<Path> emptyDirs = findEmptyDirs(root, includeHidden);

        if (emptyDirs.isEmpty()) {
            System.out.println(GREEN + "Пустых папок не найдено." + RESET);
            return;
        }

        System.out.println(YELLOW + "Найдено пустых папок: " + emptyDirs.size() + RESET);
        for (Path d : emptyDirs) {
            System.out.println("  " + d);
        }

        if (dryRun) {
            return;
        }

        Scanner scanner = new Scanner(System.in);
        if (force && !interactive) {
            for (Path d : emptyDirs) {
                try {
                    Files.delete(d);
                    System.out.println(GREEN + "Удалено: " + d + RESET);
                } catch (IOException e) {
                    System.out.println(RED + "Ошибка удаления " + d + ": " + e.getMessage() + RESET);
                }
            }
            System.out.println(GREEN + "Удалено " + emptyDirs.size() + " папок." + RESET);
        } else {
            for (Path d : emptyDirs) {
                if (interactive) {
                    System.out.print(YELLOW + "Удалить " + d + "? (y/n): " + RESET);
                    String answer = scanner.nextLine().trim().toLowerCase();
                    if (!answer.equals("y")) {
                        System.out.println(CYAN + "Пропущено: " + d + RESET);
                        continue;
                    }
                }
                try {
                    Files.delete(d);
                    System.out.println(GREEN + "Удалено: " + d + RESET);
                } catch (IOException e) {
                    System.out.println(RED + "Ошибка удаления " + d + ": " + e.getMessage() + RESET);
                }
            }
        }
        scanner.close();
    }
}
