import 'package:flutter/material.dart';
import 'package:shared_preferences/shared_preferences.dart';

class ThemeState extends ChangeNotifier {
  String selected = 'Light';
  final Map<String, Color> accents = {
    'Light': const Color(0xFF6757D9),
    'Dark': const Color(0xFF9B8CFF),
    'Purple': const Color(0xFF8B5CF6),
    'Ocean': const Color(0xFF0891B2),
    'Emerald': const Color(0xFF059669),
    'Rose': const Color(0xFFE11D74),
  };
  Future<void> load() async {
    final p = await SharedPreferences.getInstance();
    selected = p.getString('st_theme') ?? 'Light';
  }
  Future<void> setTheme(String value) async {
    selected = accents.containsKey(value) ? value : 'Light';
    final p = await SharedPreferences.getInstance();
    await p.setString('st_theme', selected);
    notifyListeners();
  }
  bool get dark => selected == 'Dark';
  Color get accent => accents[selected]!;
  ThemeData get theme {
    final base = dark ? ThemeData.dark(useMaterial3: true) : ThemeData.light(useMaterial3: true);
    final bg = dark ? const Color(0xFF10121A) : const Color(0xFFF6F7FB);
    final surface = dark ? const Color(0xFF1A1D29) : Colors.white;
    return base.copyWith(
      scaffoldBackgroundColor: bg,
      colorScheme: ColorScheme.fromSeed(seedColor: accent, brightness: dark ? Brightness.dark : Brightness.light, surface: surface),
      cardTheme: CardThemeData(color: surface, elevation: 0, shape: RoundedRectangleBorder(borderRadius: BorderRadius.circular(22), side: BorderSide(color: dark ? Colors.white10 : const Color(0xFFE9EAF2)))),
      inputDecorationTheme: InputDecorationTheme(filled: true, fillColor: dark ? const Color(0xFF252938) : const Color(0xFFF5F6FA), border: OutlineInputBorder(borderRadius: BorderRadius.circular(14), borderSide: BorderSide.none), enabledBorder: OutlineInputBorder(borderRadius: BorderRadius.circular(14), borderSide: BorderSide.none), focusedBorder: OutlineInputBorder(borderRadius: BorderRadius.circular(14), borderSide: BorderSide(color: accent, width: 1.5)), contentPadding: const EdgeInsets.symmetric(horizontal: 16, vertical: 15)),
      appBarTheme: AppBarTheme(backgroundColor: bg, surfaceTintColor: Colors.transparent, elevation: 0, foregroundColor: dark ? Colors.white : const Color(0xFF202236)),
      navigationBarTheme: NavigationBarThemeData(backgroundColor: surface, indicatorColor: accent.withOpacity(.14)),
      filledButtonTheme: FilledButtonThemeData(style: FilledButton.styleFrom(backgroundColor: accent, foregroundColor: Colors.white, padding: const EdgeInsets.symmetric(horizontal: 20, vertical: 14), shape: RoundedRectangleBorder(borderRadius: BorderRadius.circular(14)))),
    );
  }
}
