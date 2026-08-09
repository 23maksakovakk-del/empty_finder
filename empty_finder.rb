# empty_finder.rb
require 'find'
require 'optparse'

COLORS = {
  reset: "\e[0m",
  red: "\e[91m",
  green: "\e[92m",
  yellow: "\e[93m",
  cyan: "\e[96m"
}

def is_dir_empty?(path, include_hidden)
  Dir.entries(path).each do |entry|
    next if entry == '.' || entry == '..'
    next if !include_hidden && entry.start_with?('.')
    return false
  end
  true
rescue
  false
end

def find_empty_dirs(root, include_hidden)
  empty_dirs = []
  Find.find(root) do |path|
    next unless File.directory?(path)
    next if path == root || path == '/' || path =~ /^[A-Z]:\\$/
    if is_dir_empty?(path, include_hidden)
      empty_dirs << path
    end
  end
  empty_dirs
end

def main
  options = {
    path: '.',
    dry_run: false,
    force: false,
    interactive: false,
    include_hidden: false
  }

  OptionParser.new do |opts|
    opts.banner = "Использование: ruby empty_finder.rb [опции] [путь]"
    opts.on("--dry-run", "Режим сухого прогона") { options[:dry_run] = true }
    opts.on("--force", "Удалять без подтверждения") { options[:force] = true }
    opts.on("--interactive", "Подтверждать каждую папку") { options[:interactive] = true }
    opts.on("--include-hidden", "Считать скрытые файлы") { options[:include_hidden] = true }
  end.parse!

  if ARGV.size > 0
    options[:path] = ARGV[0]
  end

  root = File.expand_path(options[:path])
  unless Dir.exist?(root)
    puts "#{COLORS[:red]}Ошибка: путь #{root} не существует#{COLORS[:reset]}"
    exit 1
  end

  puts "#{COLORS[:cyan]}Поиск пустых папок в: #{root}#{COLORS[:reset]}"
  if options[:dry_run]
    puts "#{COLORS[:yellow]}Режим сухого прогона (изменения не будут применены)#{COLORS[:reset]}"
  end

  empty_dirs = find_empty_dirs(root, options[:include_hidden])

  if empty_dirs.empty?
    puts "#{COLORS[:green]}Пустых папок не найдено.#{COLORS[:reset]}"
    return
  end

  puts "#{COLORS[:yellow]}Найдено пустых папок: #{empty_dirs.size}#{COLORS[:reset]}"
  empty_dirs.each { |d| puts "  #{d}" }

  if options[:dry_run]
    return
  end

  if options[:force] && !options[:interactive]
    empty_dirs.each do |d|
      begin
        Dir.rmdir(d)
        puts "#{COLORS[:green]}Удалено: #{d}#{COLORS[:reset]}"
      rescue => e
        puts "#{COLORS[:red]}Ошибка удаления #{d}: #{e.message}#{COLORS[:reset]}"
      end
    end
    puts "#{COLORS[:green]}Удалено #{empty_dirs.size} папок.#{COLORS[:reset]}"
  else
    empty_dirs.each do |d|
      if options[:interactive]
        print "#{COLORS[:yellow]}Удалить #{d}? (y/n): #{COLORS[:reset]}"
        answer = gets.chomp.strip.downcase
        next unless answer == 'y'
      end
      begin
        Dir.rmdir(d)
        puts "#{COLORS[:green]}Удалено: #{d}#{COLORS[:reset]}"
      rescue => e
        puts "#{COLORS[:red]}Ошибка удаления #{d}: #{e.message}#{COLORS[:reset]}"
      end
    end
  end
end

main if __FILE__ == $0
