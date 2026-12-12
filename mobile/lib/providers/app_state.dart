import 'dart:convert';
import 'package:flutter/foundation.dart';
import 'package:shared_preferences/shared_preferences.dart';
import '../services/api_service.dart';

class AppState extends ChangeNotifier {
  final ApiService api = ApiService();
  String? token;
  Map<String, dynamic>? user;
  Map<String, dynamic> data = {'subjects': <dynamic>[], 'notes': <dynamic>[], 'tasks': <dynamic>[], 'quizzes': <dynamic>[], 'stats': <String,dynamic>{}};
  bool loading = false;
  String? error;
  bool get signedIn => token != null && token!.isNotEmpty;

  Future<void> restoreSession() async {
    final p = await SharedPreferences.getInstance();
    token = p.getString('st_token');
    final raw = p.getString('st_user');
    if (raw != null) { try { user = Map<String,dynamic>.from(jsonDecode(raw)); } catch (_) { user = null; } }
    if (signedIn) {
      try { final me = await api.get('/auth/me', token: token); user = Map<String,dynamic>.from(me['user']); await refresh(); }
      catch (_) { await logout(); }
    }
  }
  Future<void> authenticate(String path, Map<String,dynamic> body) async {
    final result = await api.post(path, body, auth: false);
    token = result['token'] as String?;
    user = Map<String,dynamic>.from(result['user'] as Map);
    final p = await SharedPreferences.getInstance();
    await p.setString('st_token', token!);
    await p.setString('st_user', jsonEncode(user));
    await refresh();
    notifyListeners();
  }
  Future<void> logout() async {
    token = null; user = null;
    data = {'subjects': <dynamic>[], 'notes': <dynamic>[], 'tasks': <dynamic>[], 'quizzes': <dynamic>[], 'stats': <String,dynamic>{}};
    final p = await SharedPreferences.getInstance();
    await p.remove('st_token'); await p.remove('st_user'); notifyListeners();
  }
  Future<void> refresh() async {
    if (!signedIn) return;
    loading = true; error = null; notifyListeners();
    try { final result = await api.get('/learning/overview', token: token); data = {'subjects': result['subjects'] ?? [], 'notes': result['notes'] ?? [], 'tasks': result['tasks'] ?? [], 'quizzes': result['quizzes'] ?? [], 'stats': result['stats'] ?? {}}; }
    catch (e) { error = e.toString(); }
    loading = false; notifyListeners();
  }
  Future<void> create(String path, Map<String,dynamic> body) async { await api.post(path, body, token: token); await refresh(); }
  Future<void> remove(String kind, String id) async { await api.delete('/learning/$kind/$id', token: token); await refresh(); }
  Future<void> toggleTask(Map item) async { await api.patch('/learning/tasks/${item['_id']}', {'completed': !(item['completed'] == true)}, token: token); await refresh(); }
  Future<Map<String,dynamic>> ai(String endpoint, Map<String,dynamic> body) => api.post('/ai/$endpoint', body, token: token);
  Future<void> saveQuiz(String title, int score, int total) async { await create('/learning/quizzes', {'title': title, 'score': score, 'total': total}); }
}
