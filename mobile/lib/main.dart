import 'package:flutter/material.dart';
import 'package:provider/provider.dart';
import 'app.dart';
import 'providers/app_state.dart';
import 'providers/theme_state.dart';

Future<void> main() async {
  WidgetsFlutterBinding.ensureInitialized();
  final theme = ThemeState();
  await theme.load();
  final state = AppState();
  await state.restoreSession();
  runApp(MultiProvider(
    providers: [ChangeNotifierProvider.value(value: theme), ChangeNotifierProvider.value(value: state)],
    child: const StudyTwinApp(),
  ));
}
