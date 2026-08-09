📁 Поиск пустых папок — автоматическое удаление
Версия: 1.0.0 | Лицензия: MIT | Статус: ✅ Активная разработка

https://img.shields.io/github/repo-size/yourusername/empty-finder https://img.shields.io/github/last-commit/yourusername/empty-finder https://img.shields.io/github/languages/count/yourusername/empty-finder

🧹 Описание
Поиск пустых папок — это консольная утилита для обнаружения и автоматического удаления пустых директорий. Программа рекурсивно обходит указанные папки, находит все пустые каталоги (не содержащие файлов или подпапок) и предлагает их удалить — с подтверждением или автоматически.

Возможности:

✅ Рекурсивный обход всех подпапок

✅ Определение пустых папок (без файлов и поддиректорий)

✅ Учёт скрытых файлов (опционально)

✅ Режим «сухого прогона» — только показать, без удаления

✅ Интерактивное подтверждение перед удалением

✅ Автоматическое удаление с флагом --force

✅ Цветной вывод и подробная статистика

✅ Исключение корневых папок от удаления (защита)

✅ Кроссплатформенность (Linux, macOS, Windows)

Проект содержит 8 полноценных реализаций на разных языках программирования. Все версии используют нативные API файловой системы и предоставляют единый интерфейс командной строки.

✨ Возможности
Функция	Описание
Поиск пустых папок	Обход всех поддиректорий и обнаружение пустых
Режим просмотра	--dry-run — показать, что будет удалено, без изменений
Интерактивный режим	Запрос подтверждения для каждой папки (--interactive)
Автоудаление	--force — удалять без подтверждения
Учёт скрытых файлов	Опция --include-hidden — считать скрытые файлы (по умолчанию игнорируются)
Безопасность	Защита от удаления корневых системных папок
Статистика	Количество найденных, удалённых, пропущенных папок
Цветной вывод	Удобное отображение результатов
📦 Установка и запуск
Каждая реализация находится в отдельной папке. Для запуска требуется соответствующий компилятор/интерпретатор.

Язык	Файл	Команда запуска
Python	empty_finder.py	python3 empty_finder.py [папка] [опции]
Go	empty_finder.go	go run empty_finder.go [папка] [опции]
Rust	empty_finder.rs	cargo run -- [папка] [опции]
C++	empty_finder.cpp	g++ -std=c++17 -o empty_finder empty_finder.cpp && ./empty_finder [папка] [опции]
Java	EmptyFinder.java	javac EmptyFinder.java && java EmptyFinder [папка] [опции]
C#	empty_finder.cs	dotnet run [папка] [опции]
Ruby	empty_finder.rb	ruby empty_finder.rb [папка] [опции]
Node.js	empty_finder.js	node empty_finder.js [папка] [опции]
📂 Структура репозитория
text
.
├── README.md
├── python/
│   └── empty_finder.py
├── go/
│   └── empty_finder.go
├── rust/
│   ├── Cargo.toml
│   └── src/
│       └── main.rs
├── cpp/
│   └── empty_finder.cpp
├── java/
│   └── EmptyFinder.java
├── csharp/
│   └── empty_finder.cs
├── ruby/
│   └── empty_finder.rb
└── javascript/
    ├── package.json
    └── empty_finder.js
🎮 Использование
bash
# Найти пустые папки в текущей директории
empty_finder .

# Рекурсивный поиск с выводом списка
empty_finder ./my_project

# Режим сухого прогона (только показать)
empty_finder . --dry-run

# Удалить пустые папки с подтверждением каждой
empty_finder . --interactive

# Автоматическое удаление всех пустых папок
empty_finder . --force

# Включая скрытые файлы (не считать папки с .files пустыми)
empty_finder . --include-hidden

# Комбинация опций
empty_finder ./src --dry-run --include-hidden
🛠️ Особенности реализаций
Python – os.walk и os.rmdir, встроенный argparse.

Go – filepath.Walk, os.Remove с рекурсивным обходом.

Rust – walkdir и std::fs, безопасная работа с файловой системой.

C++ – std::filesystem (C++17) для удобного обхода.

Java – java.nio.file с Files.walkFileTree.

C# – Directory.EnumerateDirectories и рекурсивный обход.

Ruby – Find.find и Dir.empty? (Ruby 2.4+).

Node.js – fs.readdir с рекурсивным обходом.

🤝 Вклад
PR и issues приветствуются. Добавляйте поддержку других платформ, улучшайте алгоритмы, расширяйте функциональность.

📄 Лицензия
MIT License.
