import 'dart:async';
import 'dart:convert';
import 'package:http/http.dart' as http;

class ApiService {
  // Existing StudyTwin production backend. Never place the Gemini key in this app.
  static const String baseUrl = 'https://studytwin-backend-4xpn.onrender.com/api';
  Map<String,String> _headers(String? token) => {'Content-Type':'application/json', if (token != null && token.isNotEmpty) 'Authorization':'Bearer $token'};
  Future<Map<String,dynamic>> _send(Future<http.Response> request) async {
    late http.Response response;
    try { response = await request.timeout(const Duration(seconds: 60)); }
    on TimeoutException { throw Exception('The server is taking too long. Please try again.'); }
    catch (e) { throw Exception('Could not connect to StudyTwin. Check your internet connection.'); }
    Map<String,dynamic> payload = {};
    try { final decoded = jsonDecode(response.body); if (decoded is Map) payload = Map<String,dynamic>.from(decoded); }
    catch (_) { payload = {}; }
    if (response.statusCode < 200 || response.statusCode >= 300) {
      throw Exception(payload['message']?.toString() ?? payload['error']?.toString() ?? 'Request failed (${response.statusCode}).');
    }
    return payload;
  }
  Future<Map<String,dynamic>> get(String path, {String? token}) => _send(http.get(Uri.parse('$baseUrl$path'), headers: _headers(token)));
  Future<Map<String,dynamic>> post(String path, Map<String,dynamic> body, {String? token, bool auth = true}) => _send(http.post(Uri.parse('$baseUrl$path'), headers: _headers(auth ? token : null), body: jsonEncode(body)));
  Future<Map<String,dynamic>> patch(String path, Map<String,dynamic> body, {String? token}) => _send(http.patch(Uri.parse('$baseUrl$path'), headers: _headers(token), body: jsonEncode(body)));
  Future<Map<String,dynamic>> delete(String path, {String? token}) => _send(http.delete(Uri.parse('$baseUrl$path'), headers: _headers(token)));
}
