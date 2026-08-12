import 'package:flutter/foundation.dart';

import '../models/analytics_summary.dart';
import '../services/api_service.dart';

class AnalyticsController extends ChangeNotifier {
  final ApiService apiService;

  AnalyticsController({required this.apiService});

  bool isLoading = false;
  String? errorMessage;
  AnalyticsSummary summary = const AnalyticsSummary(total: 0, succeeded: 0, failed: 0);
  DateTime? from;
  DateTime? to;

  Future<void> load() async {
    isLoading = true;
    errorMessage = null;
    notifyListeners();

    try {
      summary = await apiService.getAnalytics(from: from, to: to);
    } catch (err) {
      errorMessage = err.toString();
    } finally {
      isLoading = false;
      notifyListeners();
    }
  }

  Future<void> setDateRange(DateTime? newFrom, DateTime? newTo) async {
    from = newFrom;
    to = newTo;
    await load();
  }
}
