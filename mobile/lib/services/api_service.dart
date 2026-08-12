import 'dart:convert';
import 'package:http/http.dart' as http;

import '../models/post.dart';
import '../models/analytics_summary.dart';
import 'auth_service.dart';

class ApiException implements Exception {
  final int statusCode;
  final String message;
  ApiException(this.statusCode, this.message);

  @override
  String toString() => 'ApiException($statusCode): $message';
}

class ApiService {
  final String baseUrl;
  final AuthService authService;
  final http.Client _client;

  ApiService({required this.baseUrl, required this.authService, http.Client? client})
      : _client = client ?? http.Client();

  Future<Map<String, String>> _headers() async {
    final token = await authService.idToken;
    return {
      'Content-Type': 'application/json',
      if (token != null) 'Authorization': 'Bearer $token',
    };
  }

  Map<String, dynamic> _decode(http.Response response) {
    final body = response.body.isEmpty ? '{}' : jsonDecode(response.body) as Map<String, dynamic>;
    if (response.statusCode >= 400) {
      final message = (body['error']?['message'] as String?) ?? 'Request failed';
      throw ApiException(response.statusCode, message);
    }
    return body;
  }

  Future<Post> createPost({required String topic, required String tone, required List<String> platforms}) async {
    final response = await _client.post(
      Uri.parse('$baseUrl/api/posts/create'),
      headers: await _headers(),
      body: jsonEncode({'topic': topic, 'tone': tone, 'platforms': platforms}),
    );
    final body = _decode(response);
    return Post.fromJson(body['post'] as Map<String, dynamic>);
  }

  Future<Map<String, PlatformContent>> optimizePost({
    required String postId,
    required String topic,
    required String tone,
    required List<String> platforms,
  }) async {
    final response = await _client.post(
      Uri.parse('$baseUrl/api/posts/optimize'),
      headers: await _headers(),
      body: jsonEncode({'postId': postId, 'topic': topic, 'tone': tone, 'platforms': platforms}),
    );
    final body = _decode(response);
    final optimized = body['optimized'] as Map<String, dynamic>;
    return optimized.map((key, value) => MapEntry(key, PlatformContent.fromJson(value as Map<String, dynamic>)));
  }

  Future<Map<String, PlatformDistributionStatus>> distributePost({
    required String postId,
    required Map<String, PlatformContent> platforms,
  }) async {
    final response = await _client.post(
      Uri.parse('$baseUrl/api/posts/distribute'),
      headers: await _headers(),
      body: jsonEncode({
        'postId': postId,
        'platforms': platforms.map((key, value) => MapEntry(key, {'content': value.content, 'hashtags': value.hashtags})),
      }),
    );
    final body = _decode(response);
    final results = body['results'] as Map<String, dynamic>;
    return results.map((key, value) => MapEntry(key, PlatformDistributionStatus.fromJson(value as Map<String, dynamic>)));
  }

  Future<AnalyticsSummary> getAnalytics({DateTime? from, DateTime? to}) async {
    final query = <String, String>{
      if (from != null) 'from': from.toIso8601String(),
      if (to != null) 'to': to.toIso8601String(),
    };
    final uri = Uri.parse('$baseUrl/api/analytics').replace(queryParameters: query.isEmpty ? null : query);
    final response = await _client.get(uri, headers: await _headers());
    final body = _decode(response);
    return AnalyticsSummary.fromJson(body['summary'] as Map<String, dynamic>);
  }
}
