// empty_finder.cpp
#include <iostream>
#include <string>
#include <vector>
#include <filesystem>
#include <algorithm>
#include <cctype>

namespace fs = std::filesystem;

using namespace std;

bool isDirEmpty(const fs::path& path, bool includeHidden) {
    try {
        for (const auto& entry : fs::directory_iterator(path)) {
            string name = entry.path().filename().string();
            if (!includeHidden && name.size() > 0 && name[0] == '.') {
                continue;
            }
            return false;
        }
        return true;
    } catch (...) {
        return false;
    }
}

vector<fs::path> findEmptyDirs(const fs::path& root, bool includeHidden) {
    vector<fs::path> emptyDirs;
    for (auto& entry : fs::recursive_directory_iterator(root, fs::directory_options::skip_permission_denied)) {
        if (!entry.is_directory()) continue;
        const fs::path& path = entry.path();
        // Защита от удаления корневых системных папок
        if (path == root || path == "/" || path == "C:" || path == "D:") continue;
        if (isDirEmpty(path, includeHidden)) {
            emptyDirs.push_back(path);
        }
    }
    return emptyDirs;
}

void printColored(const string& text, const string& color) {
    cout << color << text << "\033[0m" << endl;
}

int main(int argc, char* argv[]) {
    fs::path root = ".";
    bool dryRun = false;
    bool force = false;
    bool interactive = false;
    bool includeHidden = false;

    for (int i=1; i<argc; ++i) {
        string arg = argv[i];
        if (arg == "--dry-run") dryRun = true;
        else if (arg == "--force") force = true;
        else if (arg == "--interactive") interactive = true;
        else if (arg == "--include-hidden") includeHidden = true;
        else {
            root = fs::absolute(arg);
            if (!fs::exists(root)) {
                cerr << "\033[91mОшибка: путь " << root << " не существует\033[0m" << endl;
                return 1;
            }
        }
    }

    cout << "\033[96mПоиск пустых папок в: " << root << "\033[0m" << endl;
    if (dryRun) {
        cout << "\033[93mРежим сухого прогона (изменения не будут применены)\033[0m" << endl;
    }

    auto emptyDirs = findEmptyDirs(root, includeHidden);

    if (emptyDirs.empty()) {
        cout << "\033[92mПустых папок не найдено.\033[0m" << endl;
        return 0;
    }

    cout << "\033[93mНайдено пустых папок: " << emptyDirs.size() << "\033[0m" << endl;
    for (const auto& d : emptyDirs) {
        cout << "  " << d << endl;
    }

    if (dryRun) {
        return 0;
    }

    if (force && !interactive) {
        for (const auto& d : emptyDirs) {
            try {
                fs::remove(d);
                cout << "\033[92mУдалено: " << d << "\033[0m" << endl;
            } catch (const exception& e) {
                cout << "\033[91mОшибка удаления " << d << ": " << e.what() << "\033[0m" << endl;
            }
        }
        cout << "\033[92mУдалено " << emptyDirs.size() << " папок.\033[0m" << endl;
    } else {
        for (const auto& d : emptyDirs) {
            if (interactive) {
                cout << "\033[93mУдалить " << d << "? (y/n): \033[0m";
                string answer;
                getline(cin, answer);
                if (answer != "y" && answer != "Y") {
                    cout << "\033[96mПропущено: " << d << "\033[0m" << endl;
                    continue;
                }
            }
            try {
                fs::remove(d);
                cout << "\033[92mУдалено: " << d << "\033[0m" << endl;
            } catch (const exception& e) {
                cout << "\033[91mОшибка удаления " << d << ": " << e.what() << "\033[0m" << endl;
            }
        }
    }
    return 0;
}
